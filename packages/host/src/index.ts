/**
 * Host-side Orb plugin.
 * The ball is a separate Electron process. This plugin owns the socket, the preferences, and the Computer Use session.
 */

import { TccMonitor } from './tcc.ts'
import { suppressDockTile } from './dock-suppression.ts'
import { profileDirectory, ProfileStore } from './preferences.ts'
import { registerOrbRoutes } from './routes.ts'
import { openSystemUrl } from './selection.ts'
import { installOrbServices, watchOrbPermissions } from './services.ts'
import { computeOrbAvatarVersion, readRemoteOrbAvatar } from './remote-orb-avatar.ts'
import { watchAppearance } from './appearance.ts'
import { OrbRuntime, type OrbContext } from './orb.ts'
import { exemptReleaseAge, ownPackage, UpdateChecker } from './update.ts'
import { DEFERRED_INSTALL_CEILING_MS, deferredInstallInProgress } from './deferred-install.ts'
import { KOFFI_DIR_ENV, ownPackageRoot, removeStaleStages, stageKoffi } from './native-images.ts'
import { dshHomePath } from '@deepseek-ai/dsh-home-paths'

/** Cordis plugin name. */
export const name = 'orb-host'

/** Official services this plugin reads. Missing ones keep it pending. */
export const inject = [
  'webServer',
  'connection',
  'sessionController',
  'workspaceController',
  'sessions',
  'agentDefaultModel',
]

export type { OrbContext }

/**
 * Register preferences, Computer Use services, and settings routes, then start the ball.
 * Linux never starts the helper. `autoStart: false` and `ball-enabled.json` leave Computer Use in the main window.
 * @param ctx - host services named in {@link inject}.
 * @param config - patch config. `autoStart: false` skips the helper until settings turn it back on.
 */
export function apply(ctx: OrbContext, config: { autoStart?: boolean; defaultServer?: string } = {}): void {
  // Before any UI work: this process shares the app's bundle identity, so the first
  // UI transaction (a selection) makes the Dock grow a second identical icon.
  suppressDockTile()
  logWebPort(ctx)
  const own = ownPackage()
  const profile = profileDirectory(ctx)
  const installing = deferredInstallInProgress(profile)
  if (installing) {
    // The after-exit script is replacing this package right now. Staging koffi, loading it,
    // or starting the helper would fight the running pnpm, so the ball waits for the outcome.
    console.error('dsh-orb: an update install is running; the ball waits for it to finish')
  } else if (process.platform === 'win32' && own !== undefined) {
    // Before anything loads koffi: a loaded addon inside the package locks it against
    // the next update on Windows (see native-images.ts).
    stageNativeImages()
  }
  // A track the user never picked in the ball follows the model fallback the runtime
  // refreshes from the live catalog and the main window's default — the route the
  // official sign-in points at the account once the profile has no API key.
  const store = new ProfileStore(profile)
  // pnpm appends a `name@version` rule for every young release it installs and reads
  // only the first rule per package name, so a profile that installed this plugin
  // through the market or `dsh plugin install` holds an exemption that shadows the
  // installed version — and then removing ANY other plugin fails with
  // ERR_PNPM_RESOLUTION_POLICY_VIOLATIONS_UNHANDLED. Re-canonicalise the list at
  // start, whatever route installed the version. While an install runs, the after-exit
  // script writes build approvals into the same file, so this waits for the outcome
  // rather than racing it (see the wait branch below).
  if (own !== undefined && !installing) exemptReleaseAge(store.dir, own.name)
  const tcc = new TccMonitor()
  const runtime = new OrbRuntime(ctx, store, { tcc })
  // Warm the unpicked-track fallback before anything reads a model, so the settings page
  // shows what a session would use even when the ball never starts.
  void runtime.refreshModelDefaults()
  // In dsh 0.3+, `modelController` mounts from `dsh-web-app` and may activate after `orb-host`;
  // re-warm defaults and push the catalog to any connected ball helper once it registers.
  ctx.inject?.(['modelController'], () => {
    void runtime.publishChrome()
  })
  const remoteInput = installOrbServices(ctx, store, {
    openAndPin: () => runtime.openAndPin(),
    insertDraft: (text) => runtime.insertDraft(text),
    submitPrompt: (text) => runtime.submitRemotePrompt(text),
    openMain: () => runtime.openMainWindow(),
    orbAvatarVersion: () => computeOrbAvatarVersion(store),
    getOrbAvatar: () => readRemoteOrbAvatar(store),
  })
  // The official plugin manager mounts after this plugin, so it is read live and an
  // absent one only costs the one-click upgrade: the check and the notice stay.
  const updater = new UpdateChecker({
    store,
    manager: () => ctx.get('pluginManager'),
    notify: (version) => { runtime.setUpdateAvailable(version) },
  })
  runtime.useUpdater(updater)
  console.error(`dsh-orb: profile ${store.dir}`)
  console.error(`dsh-orb: version ${updater.state().currentVersion || 'unknown'}`)
  ctx.effect(() => {
    const detachQuestions = runtime.attachQuestions()
    const detachApprovals = runtime.attachApprovals()
    const detachPermissions = watchOrbPermissions(ctx, store)
    const detachRoutes = registerOrbRoutes({
      ctx, store, tcc, control: runtime,
      ...(config.defaultServer === undefined ? {} : { defaultServer: config.defaultServer }),
    })
    // Theme and locale follow the official settings document; a missing
    // settings service leaves the ball on its system defaults.
    const detachAppearance = watchAppearance(ctx, (appearance) => { runtime.setAppearance(appearance) })
    const detachUpdates = updater.start()
    const detachHistory = runtime.startHistory()
    const detachAdapters = watchModelAdapters(ctx, () => {
      void runtime.publishChrome()
    })
    const start = process.platform !== 'linux' && config.autoStart !== false && store.ballEnabled()
    let cancelled = false
    if (installing) {
      void waitForInstall(store.dir, () => cancelled).then(() => {
        if (cancelled) return
        // The outcome (and a stalled status) is collected the way every start collects it.
        updater.adoptDeferredOutcome()
        // The install owns `pnpm-workspace.yaml` until it writes its outcome; the
        // release-age exemption goes in only now, so neither write can drop the other.
        if (own !== undefined) exemptReleaseAge(store.dir, own.name)
        if (process.platform === 'win32' && own !== undefined) {
          // The gate above skipped staging: this start must not map koffi from inside the
          // package, or the next update is locked out of replacing it again. The package is
          // final now, so staging is safe.
          stageNativeImages()
        }
        if (!start) return
        return runtime.start()
      }).catch((error: unknown) => {
        // The chain must never reject: an unhandled rejection exits the official host.
        console.error(`dsh-orb: ${error instanceof Error ? error.message : String(error)}`)
      })
    } else if (start) {
      void runtime.start().catch((error: unknown) => {
        console.error(`dsh-orb: ${error instanceof Error ? error.message : String(error)}`)
      })
    }
    return () => {
      cancelled = true
      detachQuestions()
      detachApprovals()
      detachPermissions()
      detachRoutes()
      detachAppearance()
      detachUpdates()
      detachHistory()
      detachAdapters()
      remoteInput.dispose?.()
      runtime.halt()
    }
  })
}

/**
 * Wait for the after-exit install to write its outcome, at most as long as the script itself
 * can run. A status file past that ceiling is collected as a failed outcome by
 * {@link deferredInstallInProgress}, so the wait always ends.
 * @param profileDir - profile that scheduled the install.
 * @param cancelled - true once the plugin was disposed; the wait then stops without starting.
 */
async function waitForInstall(profileDir: string, cancelled: () => boolean): Promise<void> {
  const deadline = Date.now() + DEFERRED_INSTALL_CEILING_MS
  while (!cancelled() && Date.now() < deadline && deferredInstallInProgress(profileDir)) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
}

/** Point every koffi loader at a copy outside the package and clear what failed updates left. */
function stageNativeImages(): void {
  const root = ownPackageRoot()
  try {
    const dir = stageKoffi(root, dshHomePath('dsh-orb', 'native'))
    if (dir !== undefined) process.env[KOFFI_DIR_ENV] = dir
  } catch (error) {
    console.error(`dsh-orb: koffi stays in the package: ${error instanceof Error ? error.message : String(error)}`)
  }
  removeStaleStages(root)
}

/** Print the loopback port. The authenticated URL contains credentials, so it is never logged. */
function logWebPort(ctx: OrbContext): void {
  const port = ctx.webServer.port
  if (typeof ctx.connection.authenticatedUrl === 'function') {
    try {
      const authed = ctx.connection.authenticatedUrl(`http://127.0.0.1:${port}`)
      const hostname = new URL(authed).hostname
      if (hostname !== '127.0.0.1' && hostname !== 'localhost' && hostname !== '[::1]') {
        console.error('dsh-orb: authenticated URL is not loopback')
      }
    } catch {
      console.error('dsh-orb: authenticated URL is unavailable')
    }
  }
  console.error(`dsh-orb: host web port ${port}`)
}

/** Refresh the ball menu catalog whenever provider adapters are added, replaced, or removed. */
function watchModelAdapters(ctx: OrbContext, refresh: () => void): () => void {
  try {
    const dispose = ctx.on('llm/adapters-updated', () => {
      refresh()
    })
    return typeof dispose === 'function' ? dispose : () => {}
  } catch {
    return () => {}
  }
}
