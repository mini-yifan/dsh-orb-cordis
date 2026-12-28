/**
 * Settings routes on the official web port.
 * The main window calls these with a relative fetch, so the existing login cookie is enough.
 * The helper may read only the avatar, and only with its socket token.
 */

import { timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { readFile } from 'node:fs/promises'
import { AVATAR_PRESETS, avatarPresetPath, isAvatarPresetId } from './avatar-presets.ts'
import { EMPTY_BALANCE, type BalanceSnapshot } from './balance.ts'
import { type ModelCatalog } from './catalog.ts'
import { EMPTY_HISTORY_STATE, type HistoryPreview, type HistoryState } from './history.ts'
import { readModelCatalog } from './model-defaults.ts'
import {
  isAgentModelSelection,
  isHistoryRetentionDays,
  MAX_AVATAR_BYTES,
  parseLassoBallPatch,
  sniffAvatarMime,
  type AgentModelSelection,
  type LassoBallPatch,
  type LassoSatelliteState,
  type ProfileStore,
  type WorkspaceState,
} from './preferences.ts'
import { selectionRuntimeAvailable } from '@dsh-orb/native-selection'
import { absentVoiceModels, type VoiceModelKind, type VoiceModels } from '@dsh-orb/voice/manifest'
import { qwenVoiceViews, type QwenVoiceView } from '@dsh-orb/voice/qwen'
import { type VoiceSettings } from '@dsh-orb/voice/settings'
import { defaultAvatarPath } from './helper-path.ts'
import { meshErrorBody, MeshRequestError, resolveMeshService, type MeshService } from './mesh.ts'
import { isTccRight, openMicrophoneSettings, type TccMonitor, type TccStatus } from './tcc.ts'
import type { UpdateState } from './update.ts'
import { visibleWhatsNew, WHATS_NEW_VERSION, type WhatsNewNotice } from './whats-new.ts'

const PREFIX = '/.dsh-orb'
const MESH_PREFIX = `${PREFIX}/mesh`
const HELPER_HEADER = 'x-dsh-orb-helper'

const DEFAULT_MESH_SERVER = 'https://dshorb.top'

/**
 * The default interconnect server for DSH Orb.
 *
 * Precedence: explicit plugin config (`defaultServer`), then
 * `DSH_ORB_DEFAULT_MESH_SERVER`, then `DEFAULT_MESH_SERVER`.
 */
function defaultMeshServer(deps?: { defaultServer?: string }): string {
  const fromConfig = (deps?.defaultServer ?? '').trim()
  if (fromConfig !== '') return fromConfig
  const fromEnv = (process.env.DSH_ORB_DEFAULT_MESH_SERVER ?? '').trim()
  if (fromEnv !== '') return fromEnv
  return DEFAULT_MESH_SERVER
}

type WebAuthPolicy = 'anonymous' | 'required' | 'deny'

interface WebAuthRequestLike {
  readonly headers: Headers | IncomingMessage['headers']
  readonly method?: string | undefined
  readonly url: URL
}

interface AdmittedPeerLike {
  readonly principal?: {
    readonly kind?: string
  }
}

interface RouteContext {
  readonly webServer: {
    register(route: {
      kind: 'prefix'
      path: string
      auth?: WebAuthPolicy | ((request: WebAuthRequestLike) => WebAuthPolicy)
      handler: (req: IncomingMessage, res: ServerResponse, peer?: AdmittedPeerLike) => Promise<void>
    }): () => void
  }
  readonly connection: {
    admit?(request: IncomingMessage): { rejection?: number } | { peer?: unknown }
    isAuthenticated?(request: IncomingMessage): boolean
  }
  readonly modelController?: {
    catalog(): unknown
  } | undefined
  readonly sessionController?: {
    modelCatalog?(): unknown
  } | undefined
  /** Optional service lookup; the desktop host exposes `attachments` and `modelController` this way. */
  get?(name: string): unknown
}

/** Side effects that have to reach the live ball. */
export interface OrbControl {
  helperAuthorized(token: string): boolean
  /**
   * Open an http(s) URL in the user's default browser.
   *
   * The settings page runs inside Electron, where `window.open` is blocked for
   * remote URLs. The host process can open a real browser tab, which is what the
   * interconnect approval flow needs.
   */
  openExternal?(url: string): void
  /** Ask the helper process to focus or open the interconnect window; false when the ball is off or unreachable. */
  openMeshWindow?(view?: 'audit' | 'memory'): boolean
  publishChrome(): Promise<void>
  setOverlayModel(selection: AgentModelSelection): Promise<void>
  setBackgroundModel(selection: AgentModelSelection): Promise<void>
  setSelectionEnabled(enabled: boolean): Promise<void>
  /** Apply the lasso satellite card in one round trip; absent falls back to the store. */
  setLassoConfig?(patch: LassoBallPatch): Promise<LassoSatelliteState>
  /** The current recharge balance, if the account widget has read one. */
  lassoBalance?(): BalanceSnapshot
  lassoBalanceError?(): string
  setMillifractionEnabled(enabled: boolean): Promise<void>
  setObservationFrameEnabled(enabled: boolean): Promise<void>
  setBallEnabled(enabled: boolean): Promise<void>
  /**
   * Fetch the helper runtime again from zero: drop the attempt in flight, delete what an
   * interrupted one left behind, and hand the download a fresh retry budget.
   */
  redownloadRuntime?(): Promise<void>
  helperStatus?(): string
  /** 'downloading'/'extracting' while the helper runtime is prepared; '' otherwise. */
  helperPhase?(): string
  /** The pending ball-initiated jump target, or null once consumed or expired. */
  takeJump(): { sessionId: string; at: number } | null
  /** Consumes the jump target armed by a matching bookmark click. */
  confirmJump(sessionId: string): void
  /** The pending ball-initiated floating-ball-settings target, or null once confirmed or expired. */
  takeSettingsOpen(): { at: number; section: string } | null
  /** Consumes the settings target armed by the ball's menu row. */
  confirmSettingsOpen(at: number): void
  updateState(): UpdateState
  checkUpdate(): Promise<void>
  /** Starts the upgrade and returns at once; the page polls {@link updateState} while it runs. */
  installUpdate(approvedBuilds?: string[]): void
  setAutoCheck(enabled: boolean): void
  historyState?(): HistoryState
  setHistoryRetention?(days: number): void
  previewHistory?(days: number): Promise<HistoryPreview>
  /** Starts the cleanup and returns at once; the page polls `historyState`. */
  cleanHistory?(): void
  workspaceState?(): WorkspaceState
  /** Changes the ball Agent's workspace and returns after the switch is applied. */
  setWorkspaceDirectory?(path: string): Promise<void>
  /** Opens the Host's native directory picker; null means the operator cancelled. */
  pickWorkspaceDirectory?(signal?: AbortSignal): Promise<string | null>
  /** Wake, TTS, and official ASR presence. Absent means the factory "not downloaded" view. */
  voiceModels?(): VoiceModels
  /**
   * Start a model download, or report that one is already running / the files are current.
   * A `busy` result must not start a second transfer.
   */
  downloadVoiceModel?(kind: VoiceModelKind): Promise<'started' | 'busy' | 'present'> | 'started' | 'busy' | 'present'
  /** The profile's voice file changed; the live controller should pick it up. */
  applyVoiceSettings?(): Promise<void> | void
  /** Null until the voice child reports. False means the microphone did not open. */
  voiceMic?(): boolean | null
}

interface RouteDeps {
  readonly ctx: RouteContext
  readonly store: ProfileStore
  readonly tcc: TccMonitor
  readonly control: OrbControl
  /** Tests inject a fresh service; production resolves `mesh` from the plugin or the mock. */
  readonly mesh?: MeshService
  /**
   * Server offered when the interconnect switch is turned on without an address.
   * Comes from the patch config so a distribution can set its own endpoint
   * without the published source tree naming one.
   */
  readonly defaultServer?: string
}

/** Mount `/.dsh-orb` and return the disposer. */
export function registerOrbRoutes(deps: RouteDeps): () => void {
  const mesh = deps.mesh ?? resolveMeshService(deps.ctx)
  return deps.ctx.webServer.register({
    kind: 'prefix',
    path: PREFIX,
    // On Harness >=0.2.3-alpha.2, WebRoute defaults to `auth: 'required'`.
    // The helper process carries its own `x-dsh-orb-helper` token rather than
    // the desktop cookie, so admit allowlisted helper paths to reach `handle`
    // while keeping Host/Origin enforcement and `required` on every other path.
    auth: (request) => (helperAuthRequestOk(deps, request) ? 'anonymous' : 'required'),
    // A rejected handler used to hang the request (the official server does not answer it):
    // a bad body must come back as 400, not as an unhandled rejection.
    handler: (req, res, peer) => handle(deps, mesh, req, res, peer).catch((error: unknown) => {
      if (res.headersSent) {
        res.end()
        return
      }
      const status = errorStatus(error) ?? 500
      if (status === 500) {
        console.error(`dsh-orb: route failed: ${error instanceof Error ? error.message : String(error)}`)
      }
      sendJson(res, status, { error: status === 500 ? 'internal-error' : errorMessage(error) })
    }),
  })
}

/** A status a rejected route asked for: `readBody` sets 413, `readJson` sets 400. */
function errorStatus(error: unknown): number | undefined {
  const status = (error as { status?: unknown } | undefined)?.status
  return typeof status === 'number' && status >= 400 && status < 600 ? status : undefined
}

function historyAvailable(deps: RouteDeps): boolean {
  try {
    return deps.control.historyState?.().available === true
      && typeof deps.control.setHistoryRetention === 'function'
      && typeof deps.control.previewHistory === 'function'
      && typeof deps.control.cleanHistory === 'function'
  } catch {
    return false
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message !== '' ? error.message : 'request-failed'
}

function workspaceErrorStatus(error: unknown): number {
  const code = errorMessage(error)
  if (code === 'workspace-running' || code === 'workspace-unavailable' || code === 'workspace-picker-unavailable') return 409
  if (code === 'workspace-create-failed' || code === 'workspace-picker-failed') return 500
  if (code.startsWith('workspace-')) return 400
  return 500
}

export function orbSupported(platform: NodeJS.Platform = process.platform): boolean {
  return platform === 'darwin' || platform === 'win32'
}

async function handle(
  deps: RouteDeps,
  mesh: MeshService,
  req: IncomingMessage,
  res: ServerResponse,
  peer?: AdmittedPeerLike,
): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  const path = url.pathname
  const helperAsset = isHelperAssetPath(req.method, path) && helperTokenOk(deps, req)
  // The helper token opens the Mesh bridge and nothing else. Keep this an explicit
  // allowlist: widening the avatar/attachment gate would expose settings mutations.
  const helperMesh = path.startsWith(`${MESH_PREFIX}/`) && helperTokenOk(deps, req)
  if (!helperAsset && !helperMesh) {
    const rejection = rejectionStatus(deps.ctx, req, peer)
    if (rejection !== undefined) {
      res.writeHead(rejection)
      res.end()
      return
    }
  }
  const method = req.method ?? 'GET'
  if (method === 'GET' && path === `${PREFIX}/settings`) {
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'GET' && path === `${PREFIX}/models`) {
    sendJson(res, 200, await catalog(deps))
    return
  }
  if (method === 'GET' && path === `${PREFIX}/tcc`) {
    sendJson(res, 200, deps.tcc.status())
    return
  }
  // Update management sits above the platform gate: Linux has no ball but still runs this host.
  if (method === 'GET' && path === `${PREFIX}/update`) {
    sendJson(res, 200, deps.control.updateState())
    return
  }
  if (method === 'POST' && path === `${PREFIX}/update/check`) {
    await deps.control.checkUpdate()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/update/install`) {
    const builds = stringListField(await readJson(req), 'approvedBuilds')
    deps.control.installUpdate(builds)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/update/auto`) {
    const enabled = booleanField(await readJson(req))
    if (enabled === undefined) {
      sendJson(res, 400, { error: 'invalid-auto-check' })
      return
    }
    deps.control.setAutoCheck(enabled)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  // The one-time release note lives on the profile, not on the ball. Its marker is written
  // here even on Linux (which never shows the note), so the route stays platform-neutral.
  if (method === 'POST' && path === `${PREFIX}/whats-new/dismiss`) {
    const id = asRecord(await readJson(req))?.id
    if (id !== WHATS_NEW_VERSION) {
      sendJson(res, 400, { error: 'invalid-whats-new' })
      return
    }
    deps.store.dismissWhatsNew(WHATS_NEW_VERSION)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'GET' && path === `${PREFIX}/history`) {
    sendJson(res, 200, deps.control.historyState?.() ?? EMPTY_HISTORY_STATE)
    return
  }
  if (method === 'POST' && path === `${PREFIX}/history/retention`) {
    const days = integerField(await readJson(req), 'days')
    if (!historyAvailable(deps) || days === undefined || !isHistoryRetentionDays(days)) {
      sendJson(res, historyAvailable(deps) ? 400 : 409, { error: historyAvailable(deps) ? 'invalid-retention' : 'history-unavailable' })
      return
    }
    deps.control.setHistoryRetention?.(days)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/history/preview`) {
    const days = integerField(await readJson(req), 'days')
    if (!historyAvailable(deps) || days === undefined || !isHistoryRetentionDays(days)) {
      sendJson(res, historyAvailable(deps) ? 400 : 409, { error: historyAvailable(deps) ? 'invalid-retention' : 'history-unavailable' })
      return
    }
    sendJson(res, 200, { preview: await deps.control.previewHistory?.(days) })
    return
  }
  if (method === 'POST' && path === `${PREFIX}/history/clean`) {
    if (!historyAvailable(deps)) {
      sendJson(res, 409, { error: 'history-unavailable' })
      return
    }
    deps.control.cleanHistory?.()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/workspace/pick`) {
    if (typeof deps.control.pickWorkspaceDirectory !== 'function') {
      sendJson(res, 409, { error: 'workspace-picker-unavailable' })
      return
    }
    const controller = new AbortController()
    const onClose = (): void => {
      if (!res.writableEnded) controller.abort()
    }
    res.on('close', onClose)
    try {
      const picked = await deps.control.pickWorkspaceDirectory(controller.signal)
      if (!res.writableEnded && !res.destroyed) sendJson(res, 200, { path: picked ?? null })
    } catch (error) {
      if (!res.writableEnded && !res.destroyed) sendJson(res, workspaceErrorStatus(error), { error: errorMessage(error) })
    } finally {
      res.off('close', onClose)
    }
    return
  }
  if (method === 'POST' && path === `${PREFIX}/workspace`) {
    if (typeof deps.control.setWorkspaceDirectory !== 'function' || typeof deps.control.workspaceState !== 'function') {
      sendJson(res, 409, { error: 'workspace-unavailable' })
      return
    }
    const next = asRecord(await readJson(req))?.path
    if (typeof next !== 'string' || next.trim() === '' || next.length > 4096) {
      sendJson(res, 400, { error: 'workspace-invalid-path' })
      return
    }
    try {
      await deps.control.setWorkspaceDirectory(next)
    } catch (error) {
      sendJson(res, workspaceErrorStatus(error), { error: errorMessage(error) })
      return
    }
    sendJson(res, 200, await snapshot(deps))
    return
  }
  // Bookmark jumps sit above the platform gate: the target is armed by the ball,
  // and the client plugin in the main window consumes it with a retain call.
  if (method === 'GET' && path === `${PREFIX}/jump`) {
    const target = deps.control.takeJump()
    sendJson(res, 200, { sessionId: target?.sessionId ?? null, at: target?.at ?? null })
    return
  }
  if (method === 'POST' && path === `${PREFIX}/jump`) {
    const sessionId = asRecord(await readJson(req))?.sessionId
    if (typeof sessionId !== 'string' || sessionId === '') {
      sendJson(res, 400, { error: 'invalid-session' })
      return
    }
    deps.control.confirmJump(sessionId)
    sendJson(res, 200, { ok: true })
    return
  }
  // The ball's settings row rides the same bridge as jumps: the ball arms the request
  // and focuses the main window, whose client plugin opens the requested section. An
  // absent `section` keeps the old payload working; the client falls back to `orb`.
  if (method === 'GET' && path === `${PREFIX}/settings-open`) {
    const target = deps.control.takeSettingsOpen()
    sendJson(res, 200, { at: target?.at ?? null, section: target?.section ?? null })
    return
  }
  if (method === 'POST' && path === `${PREFIX}/settings-open`) {
    const at = asRecord(await readJson(req))?.at
    if (typeof at !== 'number' || !Number.isFinite(at)) {
      sendJson(res, 400, { error: 'invalid-target' })
      return
    }
    deps.control.confirmSettingsOpen(at)
    sendJson(res, 200, { ok: true })
    return
  }
  // The helper's Mesh window talks to this bridge with its socket token. The routes are
  // not platform-gated: settings can read Mesh status on a host without a ball.
  if (path === MESH_PREFIX || path.startsWith(`${MESH_PREFIX}/`)) {
    await handleMesh(mesh, method, path.slice(MESH_PREFIX.length), url, req, res, {
      defaultServer: deps.defaultServer,
      openExternal: deps.control.openExternal?.bind(deps.control),
      openMeshWindow: deps.control.openMeshWindow?.bind(deps.control),
    })
    return
  }
  if ((method === 'GET' || method === 'HEAD') && path === `${PREFIX}/avatar`) {
    await sendAvatar(deps.store, method, res)
    return
  }
  if ((method === 'GET' || method === 'HEAD') && path === `${PREFIX}/attachment`) {
    await sendAttachment(deps, url, method, res)
    return
  }
  if ((method === 'GET' || method === 'HEAD') && path.startsWith(`${PREFIX}/avatar/preset/`)) {
    const id = decodeURIComponent(path.slice(`${PREFIX}/avatar/preset/`.length))
    const file = avatarPresetPath(id)
    if (file === undefined || !await sendFile(res, method, file, 'image/gif')) {
      res.writeHead(404)
      res.end()
    }
    return
  }
  if (!orbSupported()) {
    sendJson(res, 403, { error: 'unsupported' })
    return
  }
  if (method === 'POST' && path === `${PREFIX}/overlay-model`) {
    const selection = selectionFrom(await readJson(req))
    if (selection === undefined) {
      sendJson(res, 400, { error: 'invalid-model' })
      return
    }
    await deps.control.setOverlayModel(selection)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/background-model`) {
    const selection = selectionFrom(await readJson(req))
    if (selection === undefined) {
      sendJson(res, 400, { error: 'invalid-model' })
      return
    }
    await deps.control.setBackgroundModel(selection)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/selection`) {
    const enabled = booleanField(await readJson(req))
    if (enabled === undefined) {
      sendJson(res, 400, { error: 'invalid-selection' })
      return
    }
    await deps.control.setSelectionEnabled(enabled)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/lasso-satellite`) {
    const patch = parseLassoBallPatch(await readJson(req))
    if (patch === undefined) {
      sendJson(res, 400, { error: 'invalid-lasso' })
      return
    }
    if (deps.control.setLassoConfig !== undefined) await deps.control.setLassoConfig(patch)
    else {
      if (patch.enabled !== undefined) deps.store.setLassoEnabled(patch.enabled)
      deps.store.setLassoBall(patch)
    }
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/millifraction`) {
    const enabled = booleanField(await readJson(req))
    if (enabled === undefined) {
      sendJson(res, 400, { error: 'invalid-millifraction' })
      return
    }
    await deps.control.setMillifractionEnabled(enabled)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/observation-frame`) {
    const enabled = booleanField(await readJson(req))
    if (enabled === undefined) {
      sendJson(res, 400, { error: 'invalid-observation-frame' })
      return
    }
    await deps.control.setObservationFrameEnabled(enabled)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/ball`) {
    const enabled = booleanField(await readJson(req))
    if (enabled === undefined) {
      sendJson(res, 400, { error: 'invalid-ball' })
      return
    }
    await deps.control.setBallEnabled(enabled)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/runtime/redownload`) {
    if (typeof deps.control.redownloadRuntime !== 'function') {
      sendJson(res, 404, { error: 'unsupported' })
      return
    }
    await deps.control.redownloadRuntime()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/avatar`) {
    const bytes = await readBody(req, MAX_AVATAR_BYTES + 1).catch((error: unknown) => {
      if (error instanceof Error && error.message === 'too-large') return undefined
      throw error
    })
    if (bytes === undefined || bytes.length > MAX_AVATAR_BYTES) {
      sendJson(res, 413, { error: 'too-large' })
      return
    }
    const mime = sniffAvatarMime(bytes)
    if (mime === undefined) {
      sendJson(res, 400, { error: 'invalid-type' })
      return
    }
    deps.store.writeAvatar(bytes, mime)
    await deps.control.publishChrome()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/avatar/preset`) {
    const preset = asRecord(await readJson(req))?.preset
    if (!isAvatarPresetId(preset)) {
      sendJson(res, 400, { error: 'invalid-preset' })
      return
    }
    deps.store.selectAvatarPreset(preset)
    await deps.control.publishChrome()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/avatar/restore`) {
    deps.store.restoreAvatar()
    await deps.control.publishChrome()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/voice/mic`) {
    await openMicrophoneSettings()
    sendJson(res, 200, await snapshot(deps))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/voice`) {
    const saved = deps.store.setVoice(await readJson(req))
    await deps.control.applyVoiceSettings?.()
    sendJson(res, 200, await snapshot(deps, saved))
    return
  }
  if (method === 'POST' && path === `${PREFIX}/voice/download`) {
    const kind = asRecord(await readJson(req))?.kind
    if (kind !== 'wake' && kind !== 'tts' && kind !== 'asr') {
      sendJson(res, 400, { error: 'invalid-voice-model' })
      return
    }
    const current = await snapshot(deps)
    if (current.voiceModels[kind].downloading) {
      sendJson(res, 200, current)
      return
    }
    const outcome = await deps.control.downloadVoiceModel?.(kind)
    const body = await snapshot(deps)
    if (outcome === 'present') body.voiceModels[kind] = { ...body.voiceModels[kind], notice: 'present' }
    sendJson(res, 200, body)
    return
  }
  if (method === 'POST' && path === `${PREFIX}/tcc`) {
    const right = asRecord(await readJson(req))?.right
    if (!isTccRight(right)) {
      sendJson(res, 400, { error: 'invalid-tcc' })
      return
    }
    await deps.tcc.open(right)
    sendJson(res, 200, await snapshot(deps))
    return
  }
  res.writeHead(404)
  res.end()
}

/**
 * `/.dsh-orb/mesh/*`: a one-to-one adapter over the plugin's `/.dsh-mesh/v1/*` contract
 * (docs/18 §4.3). Responses are passed through unchanged so the helper and the settings
 * section can later point at the plugin's own routes without a UI change.
 */
async function handleMesh(
  mesh: MeshService,
  method: string,
  rest: string,
  url: URL,
  req: IncomingMessage,
  res: ServerResponse,
  options: { defaultServer?: string; openExternal?: (url: string) => void; openMeshWindow?: (view?: 'audit' | 'memory') => boolean } = {},
): Promise<void> {
  try {
    if (method === 'GET' && rest === '/status') {
      // `defaultServer` lets the UI offer "use the default server" without
      // hardcoding a domain in the renderer.
      sendJson(res, 200, { ...mesh.status(), defaultServer: defaultMeshServer(options) })
      return
    }
    if (method === 'GET' && rest === '/nodes') {
      sendJson(res, 200, mesh.nodes())
      return
    }
    if (method === 'GET' && rest === '/tree') {
      sendJson(res, 200, await mesh.tree())
      return
    }
    if (method === 'GET' && rest === '/events') {
      // Long polling belongs to the plugin. The static seam answers at once with an
      // empty batch, which is valid for `{ items, cursor }` consumers.
      sendJson(res, 200, { items: [], cursor: integerParam(url, 'since') ?? 0 })
      return
    }
    if (method === 'GET' && rest === '/interactions') {
      sendJson(res, 200, mesh.interactions())
      return
    }
    if (method === 'GET' && rest === '/tasks') {
      sendJson(res, 200, mesh.tasks())
      return
    }
    if (method === 'GET' && rest === '/audit') {
      const direction = url.searchParams.get('direction') ?? 'all'
      if (direction !== 'all' && direction !== 'outbound' && direction !== 'inbound') {
        throw new MeshRequestError(400, 'invalid_direction', '互联记录筛选参数无效')
      }
      const peerNodeId = url.searchParams.get('peerNodeId') ?? undefined
      sendJson(res, 200, await mesh.auditList({
        direction,
        ...(peerNodeId === undefined ? {} : { peerNodeId }),
        limit: integerParam(url, 'limit') ?? 100,
      }))
      return
    }
    if (method === 'DELETE' && rest === '/audit') {
      sendJson(res, 200, await mesh.auditClear())
      return
    }
    if (method === 'GET' && rest === '/memory/status') {
      sendJson(res, 200, await mesh.memoryStatus?.() ?? { prefs: { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false }, episodeCount: 0, factCount: 0, pendingMailboxCount: 0, syncing: false, serverStorageMode: 'zero-storage' })
      return
    }
    if (method === 'GET' && rest === '/memory/prefs') {
      sendJson(res, 200, await mesh.memoryPrefs?.() ?? { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false })
      return
    }
    if (method === 'PUT' && rest === '/memory/prefs') {
      sendJson(res, 200, await mesh.updateMemoryPrefs?.(await readJson(req)) ?? {})
      return
    }
    if (method === 'POST' && rest === '/memory/incognito') {
      const body = asRecord(await readJson(req))
      const enabled = body?.enabled === true
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId : undefined
      sendJson(res, 200, await mesh.setMemoryIncognito?.(enabled, sessionId) ?? {})
      return
    }
    if (method === 'GET' && rest === '/memory/items') {
      const q = url.searchParams.get('q') ?? undefined
      const kind = url.searchParams.get('kind') ?? 'all'
      const nodeId = url.searchParams.get('nodeId') ?? undefined
      const limit = integerParam(url, 'limit') ?? 80
      sendJson(res, 200, { items: await mesh.memoryItems?.({ q, kind, nodeId, limit }) ?? [] })
      return
    }
    if (method === 'POST' && rest === '/memory/items') {
      sendJson(res, 201, await mesh.addMemoryItem?.(await readJson(req)) ?? {})
      return
    }
    const memItem = /^\/memory\/items\/(episode|fact)\/([^/]+)$/.exec(rest)
    if (memItem !== null) {
      const kind = memItem[1] as 'episode' | 'fact'
      const id = decodeURIComponent(memItem[2] ?? '')
      if (method === 'PUT') {
        const updated = await mesh.updateMemoryItem?.(kind, id, await readJson(req))
        if (!updated) throw new MeshRequestError(404, 'not_found', '记忆不存在')
        sendJson(res, 200, updated)
        return
      }
      if (method === 'DELETE') {
        const deleteBackup = url.searchParams.get('deleteBackup') === 'true'
        sendJson(res, 200, await mesh.forgetMemoryItem?.(kind, id, deleteBackup) ?? { deleted: false })
        return
      }
    }
    if (method === 'POST' && rest === '/memory/sync') {
      sendJson(res, 200, await mesh.syncMemory?.() ?? { peersSynced: 0, pulled: 0, pushed: 0, mailboxPulled: 0 })
      return
    }
    if (method === 'GET' && rest === '/backup/status') {
      sendJson(res, 200, await mesh.backupStatus?.() ?? { prefs: { enabled: false, maxFileBytes: 100 * 1024 * 1024, quotaBytes: 10 * 1024 * 1024 * 1024 }, targetOnline: false, localUsedBytes: 0, localFileCount: 0, jobs: [] })
      return
    }
    if (method === 'PUT' && rest === '/backup/prefs') {
      sendJson(res, 200, await mesh.updateBackupPrefs?.(await readJson(req)) ?? {})
      return
    }
    if (method === 'POST' && rest === '/backup/files') {
      sendJson(res, 200, await mesh.backupFiles?.(await readJson(req)) ?? { receipts: [], skipped: [], failed: [] })
      return
    }
    if (method === 'POST' && rest === '/drop/inspect') {
      const body = asRecord(await readJson(req))
      const paths = Array.isArray(body?.paths) ? body.paths.filter((p): p is string => typeof p === 'string') : []
      sendJson(res, 200, await mesh.dropInspect?.(paths) ?? { items: [], blocked: [], duplicates: [], totalFiles: 0, totalBytes: 0, emptyDirCount: 0, needsConfirmDrop: false, needsConfirmBackup: false })
      return
    }
    if (method === 'POST' && rest === '/drop/send') {
      const body = asRecord(await readJson(req))
      const targetNodeId = typeof body?.targetNodeId === 'string' ? body.targetNodeId.trim() : ''
      const paths = Array.isArray(body?.paths) ? body.paths.filter((p): p is string => typeof p === 'string') : []
      if (targetNodeId === '') throw new MeshRequestError(400, 'invalid_message', 'targetNodeId is required')
      if (paths.length === 0) throw new MeshRequestError(400, 'invalid_message', 'paths is required')
      sendJson(res, 200, await mesh.dropSend?.({
        targetNodeId,
        paths,
        confirmLarge: body?.confirmLarge === true,
      }) ?? { blocked: [] })
      return
    }
    if (method === 'GET' && rest === '/drop/jobs') {
      const jobs = await mesh.dropJobs?.() ?? { items: [] }
      sendJson(res, 200, Array.isArray(jobs) ? { items: jobs } : jobs)
      return
    }
    const dropCancel = /^\/drop\/jobs\/([^/]+)\/cancel$/.exec(rest)
    if (method === 'POST' && dropCancel !== null) {
      sendJson(res, 200, await mesh.dropCancel?.(decodeURIComponent(dropCancel[1]!)) ?? { ok: false })
      return
    }
    if (method === 'GET' && rest === '/drop/events') {
      const rawSince = Number(url.searchParams.get('since') ?? '0')
      const since = Number.isFinite(rawSince) && rawSince >= 0 ? Math.floor(rawSince) : 0
      sendJson(res, 200, await mesh.dropEvents?.(since) ?? { items: [], cursor: since })
      return
    }
    if (method === 'GET' && rest === '/prefs') {
      sendJson(res, 200, mesh.prefs())
      return
    }
    if (method === 'PUT' && rest === '/prefs') {
      sendJson(res, 200, mesh.setPrefs(await readJson(req)))
      return
    }
    if (method === 'POST' && rest === '/pair') {
      const body = asRecord(await readJson(req))
      if (typeof body?.pairing !== 'string') {
        throw new MeshRequestError(400, 'bad_pairing', '配对串格式不对，请从管理页重新复制', 1)
      }
      const name = typeof body.name === 'string' && body.name.trim() !== '' ? body.name : undefined
      sendJson(res, 200, await mesh.pair(body.pairing, name))
      return
    }
    if (method === 'POST' && rest === '/unpair') {
      sendJson(res, 200, await mesh.unpair())
      return
    }
    if (method === 'POST' && rest === '/link') {
      // Hosted mode: create the approval link and wait for the browser. The
      // default server is resolved host-side so no domain is baked into the UI.
      const body = asRecord(await readJson(req))
      const requested = typeof body?.serverUrl === 'string' ? body.serverUrl.trim() : ''
      const serverUrl = requested !== '' ? requested : defaultMeshServer(options)
      if (serverUrl === '') {
        throw new MeshRequestError(400, 'server_required', '没有配置默认互联服务器，请填写服务器地址')
      }
      if (typeof mesh.link !== 'function') {
        throw new MeshRequestError(501, 'not_supported', '当前互联后端不支持网页授权')
      }
      const name = typeof body?.name === 'string' ? body.name.trim() : ''
      sendJson(res, 200, await mesh.link(serverUrl, name === '' ? undefined : name))
      return
    }
    if (method === 'POST' && rest === '/open-external') {
      const body = asRecord(await readJson(req))
      const raw = typeof body?.url === 'string' ? body.url.trim() : ''
      let parsed: URL
      try { parsed = new URL(raw) } catch {
        throw new MeshRequestError(400, 'invalid_url', '链接格式不正确')
      }
      // Only http(s): this route must never launch a local file or app scheme.
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new MeshRequestError(400, 'invalid_url', '只允许打开 http 或 https 链接')
      }
      if (typeof options.openExternal !== 'function') {
        throw new MeshRequestError(501, 'not_supported', '当前环境无法打开浏览器')
      }
      options.openExternal(parsed.toString())
      sendJson(res, 200, { ok: true })
      return
    }
    if (method === 'POST' && rest === '/link/finish') {
      // Step 2: the UI opened the browser, now wait for the approval and adopt
      // the credentials. This call is the long one the spinner covers.
      if (typeof mesh.finishLink !== 'function') {
        throw new MeshRequestError(501, 'not_supported', '当前互联后端不支持网页授权')
      }
      sendJson(res, 200, await mesh.finishLink())
      return
    }
    if (method === 'POST' && rest === '/open') {
      // `{ view: 'audit' }` opens access log; `{ view: 'memory' }` opens Super Memory.
      const body = await readJson(req).catch(() => undefined)
      const rawView = asRecord(body)?.view
      const view = rawView === 'audit' ? 'audit' as const : rawView === 'memory' ? 'memory' as const : undefined
      if (options.openMeshWindow?.(view) !== true) {
        throw new MeshRequestError(409, 'ball_disabled', '请先开启悬浮球后再打开互联窗口')
      }
      sendJson(res, 200, { ok: true })
      return
    }
    if (method === 'POST' && rest === '/name') {
      const name = asRecord(await readJson(req))?.name
      if (typeof name !== 'string') throw new MeshRequestError(400, 'invalid-name', '本机名称不能为空')
      sendJson(res, 200, await mesh.rename(name))
      return
    }
    const create = /^\/sessions\/([^/]+)\/create$/.exec(rest)
    if (method === 'POST' && create !== null) {
      const nodeId = decodeURIComponent(create[1] ?? '')
      const workspaceId = asRecord(await readJson(req))?.workspaceId
      if (typeof workspaceId !== 'string' || workspaceId.trim() === '') {
        throw new MeshRequestError(400, 'invalid_workspace', '工作区不能为空')
      }
      if (typeof mesh.createSession !== 'function') {
        throw new MeshRequestError(501, 'not_supported', '当前互联后端不支持远端新建会话')
      }
      sendJson(res, 200, await mesh.createSession(nodeId, workspaceId.trim()))
      return
    }
    const session = /^\/sessions\/([^/]+)\/([^/]+)\/(page|stream|prompt|cancel)$/.exec(rest)
    if (session !== null) {
      const nodeId = decodeURIComponent(session[1] ?? '')
      const sessionId = decodeURIComponent(session[2] ?? '')
      const action = session[3]
      if (method === 'GET' && (action === 'page' || action === 'stream')) {
        const since = integerParam(url, 'since') ?? 0
        sendJson(res, 200, action === 'page' ? await mesh.page(nodeId, sessionId, since) : await mesh.stream(nodeId, sessionId, since))
        return
      }
      if (method === 'POST' && action === 'prompt') {
        const text = asRecord(await readJson(req))?.text
        if (typeof text !== 'string') throw new MeshRequestError(400, 'invalid-prompt', '指令不能为空')
        sendJson(res, 200, await mesh.prompt(nodeId, sessionId, text))
        return
      }
      if (method === 'POST' && action === 'cancel') {
        sendJson(res, 200, await mesh.cancel(nodeId, sessionId))
        return
      }
    }
    const answer = /^\/interactions\/([^/]+)\/answer$/.exec(rest)
    if (method === 'POST' && answer !== null) {
      const body = asRecord(await readJson(req))
      const outcome = body?.outcome
      if (outcome !== undefined && outcome !== 'allowed-once' && outcome !== 'rejected') {
        throw new MeshRequestError(400, 'invalid_answer', '审批结果无效')
      }
      sendJson(res, 200, mesh.answer({
        eventId: decodeURIComponent(answer[1] ?? ''),
        ...(outcome === undefined ? {} : { outcome }),
        ...(body?.answers === undefined ? {} : { answers: body.answers }),
      }))
      return
    }
    sendJson(res, 404, { error: 'not-found', message: 'unknown mesh route' })
  } catch (error) {
    const { status, body } = meshErrorBody(error)
    if (status === 500) {
      console.error(`dsh-orb: mesh route failed: ${error instanceof Error ? error.message : String(error)}`)
    }
    sendJson(res, status, body)
  }
}

function integerParam(url: URL, name: string): number | undefined {
  const raw = url.searchParams.get(name)
  if (raw === null || raw === '') return undefined
  const value = Number(raw)
  return Number.isSafeInteger(value) && value >= 0 ? value : undefined
}

async function snapshot(deps: RouteDeps, voice: VoiceSettings = deps.store.voice()): Promise<{
  supported: boolean
  ballEnabled: boolean
  voice: VoiceSettings
  voiceModels: VoiceModels
  /** The voice list the Qwen picker renders; the page never keeps its own copy. */
  qwenVoices: QwenVoiceView[]
  voiceMic: boolean | null
  avatarUrl: string
  avatarPresetId: string | null
  avatarPresets: { id: string; url: string }[]
  overlay: AgentModelSelection
  background: AgentModelSelection
  selectionEnabled: boolean
  lassoSatellite: LassoSatelliteState
  lassoBalance: BalanceSnapshot
  lassoBalanceError: string
  millifractionEnabled: boolean
  observationFrameEnabled: boolean
  tcc: TccStatus
  helperError: string
  helperPhase: string
  selectionAvailable: boolean
  permissionFallback: boolean
  update: UpdateState
  whatsNew: WhatsNewNotice | null
  history: HistoryState
  workspace: WorkspaceState
}> {
  const models = deps.store.models()
  const version = Math.trunc(deps.store.avatarVersion())
  const selection = deps.store.avatarSelection()
  const supported = orbSupported()
  const update = deps.control.updateState()
  return {
    supported,
    ballEnabled: deps.store.ballEnabled(),
    voice,
    voiceModels: deps.control.voiceModels?.() ?? absentVoiceModels(),
    qwenVoices: qwenVoiceViews(),
    voiceMic: deps.control.voiceMic?.() ?? null,
    avatarUrl: `${PREFIX}/avatar?v=${version}`,
    avatarPresetId: selection.kind === 'preset' ? selection.id : null,
    // No version on the gallery URLs: the files are the same on every render, and a
    // bump would make the page refetch every multi-megabyte GIF on any avatar change.
    avatarPresets: AVATAR_PRESETS.map((preset) => ({ id: preset.id, url: `${PREFIX}/avatar/preset/${preset.id}` })),
    overlay: models.overlay,
    background: models.background,
    selectionEnabled: deps.store.selectionEnabled(),
    lassoSatellite: deps.store.lassoSatellite(),
    lassoBalance: deps.control.lassoBalance?.() ?? EMPTY_BALANCE,
    lassoBalanceError: deps.control.lassoBalanceError?.() ?? '',
    millifractionEnabled: deps.store.millifractionEnabled(),
    observationFrameEnabled: deps.store.observationFrameEnabled(),
    tcc: deps.tcc.status(),
    helperError: deps.control.helperStatus?.() ?? '',
    helperPhase: deps.control.helperPhase?.() ?? '',
    selectionAvailable: selectionRuntimeAvailable(),
    permissionFallback: deps.store.permissionFallback(),
    update,
    whatsNew: visibleWhatsNew(supported, update.currentVersion, deps.store.whatsNewDismissed(WHATS_NEW_VERSION)),
    history: deps.control.historyState?.() ?? EMPTY_HISTORY_STATE,
    workspace: deps.control.workspaceState?.() ?? { path: '', defaultPath: '', custom: false },
  }
}

async function catalog(deps: RouteDeps): Promise<ModelCatalog> {
  try {
    return await readModelCatalog(deps.ctx)
  } catch (error) {
    console.error(`dsh-orb: model catalog failed: ${error instanceof Error ? error.message : String(error)}`)
    return { groups: [] }
  }
}

/** The profile's avatar: a built-in preset, the uploaded bytes, or the shipped GIF. */
interface AttachmentRefLike {
  readonly attachmentId: string
  readonly mediaType: string
  readonly bytes: number
  readonly width: number
  readonly height: number
}

interface AttachmentReader {
  readImage(ref: AttachmentRefLike): Promise<{ data: Uint8Array }>
  readImageRequest?(
    ref: AttachmentRefLike,
    target: { width: number; height: number; maxBytes: number },
  ): Promise<{ data: Uint8Array; mediaType: string }>
}

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])

/**
 * Serve one durable image to the helper. The helper presents its socket token, so a
 * hostile page cannot enumerate attachments; the bytes are verified by the store.
 */
async function sendAttachment(
  deps: RouteDeps,
  url: URL,
  method: string,
  res: ServerResponse,
): Promise<void> {
  const id = url.searchParams.get('id') ?? ''
  const mediaType = url.searchParams.get('mediaType') ?? ''
  const bytes = Number(url.searchParams.get('bytes'))
  const width = Number(url.searchParams.get('width'))
  const height = Number(url.searchParams.get('height'))
  const thumb = url.searchParams.get('thumb') === '1'
  // Durable image ids carry the content-addressed form `sha256:<hex>`; the store
  // validates the id again, so this only keeps path-like input out of the lookup.
  if (!/^[A-Za-z0-9:_-]{1,120}$/.test(id) || !ALLOWED_IMAGE_TYPES.has(mediaType)) {
    res.writeHead(404)
    res.end()
    return
  }
  if (![bytes, width, height].every(value => Number.isSafeInteger(value) && value > 0)) {
    res.writeHead(404)
    res.end()
    return
  }
  const reader = deps.ctx.get?.('attachments') as AttachmentReader | undefined
  if (reader === undefined) {
    res.writeHead(404)
    res.end()
    return
  }
  const ref: AttachmentRefLike = { attachmentId: id, mediaType, bytes, width, height }
  try {
    if (thumb && typeof reader.readImageRequest === 'function') {
      const image = await reader.readImageRequest(ref, { width: 360, height: 240, maxBytes: 120_000 })
      sendImage(res, method, Buffer.from(image.data), image.mediaType)
      return
    }
    const image = await reader.readImage(ref)
    sendImage(res, method, Buffer.from(image.data), mediaType)
  } catch {
    res.writeHead(404)
    res.end()
  }
}

async function sendAvatar(store: ProfileStore, method: string, res: ServerResponse): Promise<void> {
  const selection = store.avatarSelection()
  if (selection.kind === 'preset') {
    const file = avatarPresetPath(selection.id)
    if (file !== undefined && await sendFile(res, method, file, 'image/gif')) return
  }
  const custom = selection.kind === 'custom' ? store.readAvatar() : undefined
  if (custom !== undefined) {
    sendImage(res, method, custom.bytes, custom.mime)
    return
  }
  if (await sendFile(res, method, defaultAvatarPath(), 'image/gif')) return
  res.writeHead(404)
  res.end()
}

/** Reads the file and answers with the image; false means the caller still has to answer. */
async function sendFile(res: ServerResponse, method: string, file: string, mime: string): Promise<boolean> {
  let body: Buffer
  try {
    body = await readFile(file)
  } catch {
    return false
  }
  sendImage(res, method, body, mime)
  return true
}

function sendImage(res: ServerResponse, method: string, body: Buffer, mime: string): void {
  res.writeHead(200, {
    'content-type': mime,
    'cache-control': 'no-store',
    'content-length': body.length,
  })
  res.end(method === 'HEAD' ? undefined : body)
}

function isHelperAssetPath(method: string | undefined, path: string): boolean {
  return method === 'GET' && (path === `${PREFIX}/avatar` || path === `${PREFIX}/attachment`)
}

function readHelperToken(headers: Headers | IncomingMessage['headers']): string | undefined {
  if (typeof Headers !== 'undefined' && headers instanceof Headers) {
    return headers.get(HELPER_HEADER) ?? undefined
  }
  const value = (headers as IncomingMessage['headers'])[HELPER_HEADER]
  return typeof value === 'string' ? value : undefined
}

function helperAuthRequestOk(deps: RouteDeps, request: WebAuthRequestLike): boolean {
  const path = request.url.pathname
  if (!isHelperAssetPath(request.method, path) && !path.startsWith(`${MESH_PREFIX}/`)) {
    return false
  }
  const token = readHelperToken(request.headers)
  return token !== undefined && deps.control.helperAuthorized(token)
}

function helperTokenOk(deps: RouteDeps, req: IncomingMessage): boolean {
  const header = readHelperToken(req.headers)
  return header !== undefined && deps.control.helperAuthorized(header)
}

export function tokensMatch(given: string, expected: string): boolean {
  const left = Buffer.from(given)
  const right = Buffer.from(expected)
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right)
}

function rejectionStatus(ctx: RouteContext, req: IncomingMessage, peer?: AdmittedPeerLike): number | undefined {
  // On Harness >=0.2.3-alpha.2, `webServer` enforces `webserver/authorize`
  // before calling the route handler and passes the admitted `peer` here.
  // Calling `ctx.connection.admit(req)` again would throw because Cordis
  // redirects `connection.authentication` through `orb-host`'s inject list.
  if (peer !== undefined) {
    return peer.principal?.kind === 'owner' ? undefined : 403
  }
  if (typeof ctx.connection.admit === 'function') {
    const admitted = ctx.connection.admit(req)
    if (typeof admitted === 'object' && admitted !== null && 'rejection' in admitted && typeof admitted.rejection === 'number') {
      return admitted.rejection
    }
    return undefined
  }
  if (typeof ctx.connection.isAuthenticated === 'function') {
    return ctx.connection.isAuthenticated(req) ? undefined : 401
  }
  return 401
}

function selectionFrom(value: unknown): AgentModelSelection | undefined {
  return isAgentModelSelection(value) ? value : undefined
}

function booleanField(value: unknown): boolean | undefined {
  const enabled = asRecord(value)?.enabled
  return typeof enabled === 'boolean' ? enabled : undefined
}

/** One integer field, undefined for a missing/non-integer value. */
function integerField(value: unknown, key: string): number | undefined {
  const item = asRecord(value)?.[key]
  return typeof item === 'number' && Number.isSafeInteger(item) ? item : undefined
}

/** Optional list of package names, absent when the field is missing or empty. */
function stringListField(value: unknown, key: string): string[] | undefined {
  const list = asRecord(value)?.[key]
  if (!Array.isArray(list)) return undefined
  const names = list.filter((item): item is string => typeof item === 'string' && item !== '')
  return names.length === 0 ? undefined : names
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(payload),
  })
  res.end(payload)
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const bytes = await readBody(req, 64 * 1024)
  if (bytes.length === 0) return undefined
  try {
    return JSON.parse(bytes.toString('utf8')) as unknown
  } catch {
    // The route wrapper answers 400; without it the request would hang.
    throw Object.assign(new Error('invalid-json'), { status: 400 })
  }
}

function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > limit) {
        reject(Object.assign(new Error('too-large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : undefined
}
