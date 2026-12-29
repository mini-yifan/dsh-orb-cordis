/**
 * Cross-platform installed AI app scanner, icon extractor, and app launcher with
 * best-effort composer input focus for the phone remote touchpad's customizable
 * quick-launch button.
 *
 * Pure helpers (`classifyDesktopApp`, `sortDesktopApps`) are unit-tested.
 */

import { execFile, spawn } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { openEnvironment } from './open-main.ts'

export interface RemoteDesktopApp {
  readonly id: string
  readonly name: string
  readonly target: string
  readonly isAi: boolean
  readonly isDefault?: boolean
  readonly iconPngBase64?: string
}

export interface RemoteDesktopAppsResult {
  readonly platform: string
  readonly apps: RemoteDesktopApp[]
}

export interface RemoteAppLaunchRequest {
  readonly appId: string
  readonly target?: string
  readonly name?: string
}

export interface RemoteAppLaunchDeps {
  readonly openMain?: () => Promise<void> | void
  readonly sendKeyCombo?: (keys: readonly string[]) => void
  readonly macAccessibilityGranted?: () => boolean
}

export type AppFocusStrategy = 'ide-chat' | 'ax-composer'

interface AiCatalogEntry {
  readonly id: string
  readonly priority: number
  readonly patterns: readonly RegExp[]
  readonly isDefault?: boolean
  readonly focusStrategy: AppFocusStrategy
}

/**
 * Curated mainstream AI desktop applications ordered by display priority.
 * Matches display name or executable/bundle basename case-insensitively.
 */
export const AI_APP_CATALOG: readonly AiCatalogEntry[] = [
  { id: 'deepseek-harness', priority: 0, patterns: [/\bdeepseek\s*harness\b/i, /\bdsh[\s-]*orb\b/i], isDefault: true, focusStrategy: 'ax-composer' },
  { id: 'antigravity', priority: 10, patterns: [/\bantigravity\b/i, /反重力/], focusStrategy: 'ide-chat' },
  { id: 'cursor', priority: 20, patterns: [/^cursor$/i, /\bcursor\.app\b/i, /\bcursor\.exe\b/i], focusStrategy: 'ide-chat' },
  { id: 'doubao', priority: 30, patterns: [/^豆包$/i, /^doubao$/i, /豆包(?!浏览器)/, /\bdoubao\b(?!.*browser)/i], focusStrategy: 'ax-composer' },
  { id: 'doubao-browser', priority: 35, patterns: [/豆包浏览器/], focusStrategy: 'ax-composer' },
  { id: 'qwen', priority: 40, patterns: [/千问/, /通义/, /\bqwen\b/i, /\btongyi\b/i], focusStrategy: 'ax-composer' },
  { id: 'chatgpt', priority: 50, patterns: [/\bchatgpt\b/i], focusStrategy: 'ax-composer' },
  { id: 'claude', priority: 60, patterns: [/\bclaude\b/i], focusStrategy: 'ax-composer' },
  { id: 'yuanbao', priority: 70, patterns: [/元宝/, /\byuanbao\b/i], focusStrategy: 'ax-composer' },
  { id: 'kimi', priority: 80, patterns: [/\bkimi\b/i], focusStrategy: 'ax-composer' },
  { id: 'cherry-studio', priority: 90, patterns: [/\bcherry\s*studio\b/i], focusStrategy: 'ax-composer' },
  { id: 'trae', priority: 100, patterns: [/^trae(\s+cn)?$/i, /\btrae\b/i], focusStrategy: 'ide-chat' },
  { id: 'windsurf', priority: 110, patterns: [/\bwindsurf\b/i], focusStrategy: 'ide-chat' },
  { id: 'codex', priority: 120, patterns: [/\bcodex\b/i], focusStrategy: 'ax-composer' },
  { id: 'kiro', priority: 130, patterns: [/^kiro$/i, /\bkiro\b/i], focusStrategy: 'ide-chat' },
  { id: 'qoder', priority: 140, patterns: [/\bqoder\b/i], focusStrategy: 'ide-chat' },
  { id: 'grok', priority: 150, patterns: [/\bgrok\b/i], focusStrategy: 'ax-composer' },
  { id: 'zcode', priority: 160, patterns: [/\bzcode\b/i], focusStrategy: 'ide-chat' },
  { id: 'deepseek', priority: 170, patterns: [/\bdeepseek\b/i], focusStrategy: 'ax-composer' },
  { id: 'lm-studio', priority: 180, patterns: [/\blm\s*studio\b/i], focusStrategy: 'ax-composer' },
  { id: 'jan', priority: 190, patterns: [/^jan$/i], focusStrategy: 'ax-composer' },
  { id: 'ollama', priority: 200, patterns: [/\bollama\b/i], focusStrategy: 'ax-composer' },
  { id: 'zed', priority: 210, patterns: [/^zed$/i], focusStrategy: 'ide-chat' },
  { id: 'vscode', priority: 220, patterns: [/^visual\s*studio\s*code$/i, /^vscode$/i, /^code$/i], focusStrategy: 'ide-chat' },
]

export interface AppClassification {
  readonly id: string
  readonly isAi: boolean
  readonly isDefault: boolean
  readonly priority: number
  readonly focusStrategy: AppFocusStrategy
}

function slugifyAppId(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/\.(app|exe)$/i, '')
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return cleaned === '' ? 'app' : `app-${cleaned.slice(0, 64)}`
}

export function classifyDesktopApp(name: string, target = ''): AppClassification {
  const baseName = name.trim().replace(/\.(app|exe)$/i, '')
  const targetBase = target ? basename(target).replace(/\.(app|exe)$/i, '') : ''
  for (const entry of AI_APP_CATALOG) {
    if (entry.patterns.some((re) => re.test(baseName) || (targetBase !== '' && re.test(targetBase)))) {
      return {
        id: entry.id,
        isAi: true,
        isDefault: entry.isDefault === true,
        priority: entry.priority,
        focusStrategy: entry.focusStrategy,
      }
    }
  }
  return {
    id: slugifyAppId(baseName || targetBase),
    isAi: false,
    isDefault: false,
    priority: 10_000,
    focusStrategy: 'ax-composer',
  }
}

export function sortDesktopApps(apps: readonly RemoteDesktopApp[]): RemoteDesktopApp[] {
  return [...apps].sort((a, b) => {
    const ca = classifyDesktopApp(a.name, a.target)
    const cb = classifyDesktopApp(b.name, b.target)
    if (a.isAi !== b.isAi) return a.isAi ? -1 : 1
    if (ca.priority !== cb.priority) return ca.priority - cb.priority
    return a.name.localeCompare(b.name, 'zh-CN', { sensitivity: 'base' })
  })
}

export function focusStrategyForApp(appId: string, name = '', target = ''): AppFocusStrategy {
  const byId = AI_APP_CATALOG.find((entry) => entry.id === appId)
  if (byId) return byId.focusStrategy
  return classifyDesktopApp(name, target).focusStrategy
}

// ── Icon Cache ───────────────────────────────────────────────────────────────

interface CachedIcon {
  readonly mtimeMs: number
  readonly icon: string
}

const iconCache = new Map<string, CachedIcon>()
const MAX_NON_AI_APPS = 120
const MAX_NON_AI_ICONS = 60
const ICON_SIZE_PX = 48
const OSASCRIPT = '/usr/bin/osascript'

function readMtimeMs(filePath: string): number {
  try {
    return statSync(filePath).mtimeMs
  } catch {
    return 0
  }
}

// ── macOS Discovery & Icons ──────────────────────────────────────────────────

interface RawAppEntry {
  readonly name: string
  readonly target: string
}

function collectMacAppBundles(rootDir: string, includeUtilities: boolean): RawAppEntry[] {
  const results: RawAppEntry[] = []
  let entries: string[]
  try {
    entries = readdirSync(rootDir)
  } catch {
    return results
  }
  for (const entry of entries) {
    if (entry.startsWith('.')) continue
    const full = join(rootDir, entry)
    if (entry.endsWith('.app')) {
      results.push({ name: entry.slice(0, -4), target: full })
      continue
    }
    if (!includeUtilities && entry.toLowerCase() === 'utilities') continue
    try {
      const st = statSync(full)
      if (!st.isDirectory()) continue
      const children = readdirSync(full)
      for (const child of children) {
        if (child.startsWith('.') || !child.endsWith('.app')) continue
        results.push({ name: child.slice(0, -4), target: join(full, child) })
      }
    } catch {
      // Ignore unreadable directories.
    }
  }
  return results
}

const MAC_BATCH_ICON_SCRIPT = `
ObjC.import('Cocoa')
ObjC.import('Foundation')
const env = $.NSProcessInfo.processInfo.environment
const rawPaths = env.objectForKey('DSH_ICON_PATHS')
const paths = rawPaths ? JSON.parse(ObjC.unwrap(rawPaths)) : []
const out = {}
const size = ${ICON_SIZE_PX}
for (let i = 0; i < paths.length; i++) {
  const p = paths[i]
  try {
    const icon = $.NSWorkspace.sharedWorkspace.iconForFile($(p))
    if (!icon) continue
    icon.setSize($.NSMakeSize(size, size))
    const rep = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
      null, size, size, 8, 4, true, false, $.NSCalibratedRGBColorSpace, 0, 0
    )
    if (!rep) continue
    rep.size = $.NSMakeSize(size, size)
    $.NSGraphicsContext.saveGraphicsState
    const ctx = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep)
    $.NSGraphicsContext.setCurrentContext(ctx)
    icon.drawInRectFromRectOperationFraction(
      $.NSMakeRect(0, 0, size, size),
      $.NSZeroRect,
      $.NSCompositingOperationSourceOver,
      1.0
    )
    $.NSGraphicsContext.restoreGraphicsState
    const data = rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $({}))
    if (data) out[p] = ObjC.unwrap(data.base64EncodedStringWithOptions(0))
  } catch (e) {}
}
JSON.stringify(out)
`

function extractMacIconsBatch(paths: readonly string[]): Promise<Map<string, string>> {
  const resolved = new Map<string, string>()
  const missing: Array<{ path: string; mtimeMs: number }> = []
  for (const p of paths) {
    const mtimeMs = readMtimeMs(p)
    const cached = iconCache.get(p)
    if (cached && cached.mtimeMs === mtimeMs && cached.icon.length > 0) {
      resolved.set(p, cached.icon)
    } else {
      missing.push({ path: p, mtimeMs })
    }
  }
  if (missing.length === 0) return Promise.resolve(resolved)
  return new Promise((resolve) => {
    execFile(
      OSASCRIPT,
      ['-l', 'JavaScript', '-e', MAC_BATCH_ICON_SCRIPT],
      {
        timeout: 12_000,
        maxBuffer: 16 * 1024 * 1024,
        env: {
          ...openEnvironment(),
          DSH_ICON_PATHS: JSON.stringify(missing.map((m) => m.path)),
        },
      },
      (error, stdout) => {
        if (!error && stdout) {
          try {
            const parsed = JSON.parse(stdout.trim()) as Record<string, string>
            for (const item of missing) {
              const icon = parsed[item.path]
              if (typeof icon === 'string' && icon.length > 0) {
                iconCache.set(item.path, { mtimeMs: item.mtimeMs, icon })
                resolved.set(item.path, icon)
              }
            }
          } catch {
            // Leave missing icons unset cleanly.
          }
        }
        resolve(resolved)
      },
    )
  })
}

async function scanMacDesktopApps(includeAll: boolean): Promise<RemoteDesktopAppsResult> {
  const roots = [
    '/Applications',
    join(homedir(), 'Applications'),
  ]
  const raw: RawAppEntry[] = []
  for (const root of roots) {
    raw.push(...collectMacAppBundles(root, includeAll))
  }
  const byId = new Map<string, RemoteDesktopApp>()
  const nonAiByTarget = new Map<string, RemoteDesktopApp>()
  for (const entry of raw) {
    const cls = classifyDesktopApp(entry.name, entry.target)
    if (cls.isAi) {
      if (!byId.has(cls.id)) {
        byId.set(cls.id, {
          id: cls.id,
          name: entry.name,
          target: entry.target,
          isAi: true,
          ...(cls.isDefault ? { isDefault: true } : {}),
        })
      }
    } else if (includeAll) {
      if (!nonAiByTarget.has(entry.target)) {
        nonAiByTarget.set(entry.target, {
          id: cls.id,
          name: entry.name,
          target: entry.target,
          isAi: false,
        })
      }
    }
  }
  if (!byId.has('deepseek-harness')) {
    const dshApp = '/Applications/DeepSeek Harness.app'
    const userDshApp = join(homedir(), 'Applications', 'DeepSeek Harness.app')
    const target = existsSync(dshApp) ? dshApp : (existsSync(userDshApp) ? userDshApp : 'DeepSeek Harness')
    byId.set('deepseek-harness', {
      id: 'deepseek-harness',
      name: 'DeepSeek Harness',
      target,
      isAi: true,
      isDefault: true,
    })
  }
  const aiApps = sortDesktopApps([...byId.values()])
  const nonAiApps = includeAll
    ? sortDesktopApps([...nonAiByTarget.values()]).slice(0, MAX_NON_AI_APPS)
    : []
  const combined = [...aiApps, ...nonAiApps]
  const iconTargets = [
    ...aiApps.map((a) => a.target).filter((t) => t.endsWith('.app')),
    ...nonAiApps.slice(0, MAX_NON_AI_ICONS).map((a) => a.target).filter((t) => t.endsWith('.app')),
  ]
  const icons = await extractMacIconsBatch(iconTargets)
  return {
    platform: 'darwin',
    apps: combined.map((app) => {
      const icon = icons.get(app.target)
      return icon ? { ...app, iconPngBase64: icon } : app
    }),
  }
}

// ── Windows Discovery & Icons ────────────────────────────────────────────────

function encodePowerShell(script: string): string {
  return Buffer.from(script, 'utf16le').toString('base64')
}

function runPowerShell(script: string, timeoutMs = 12_000): Promise<string> {
  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encodePowerShell(script)],
      {
        timeout: timeoutMs,
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
        env: openEnvironment(),
      },
      (error, stdout) => {
        resolve(error ? '' : String(stdout ?? ''))
      },
    )
  })
}

const WIN_SCAN_SCRIPT = `
$ErrorActionPreference = 'SilentlyContinue'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Drawing
$shell = New-Object -ComObject WScript.Shell
$roots = @(
  "$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs",
  "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs"
)
$skipRe = '(?i)(uninstall|卸载|readme|help|manual|website|update|repair|changelog|config)'
$seen = @{}
$items = New-Object System.Collections.Generic.List[object]
foreach ($root in $roots) {
  if (!(Test-Path $root)) { continue }
  Get-ChildItem -Path $root -Recurse -Filter '*.lnk' | ForEach-Object {
    $base = $_.BaseName
    if ($base -match $skipRe) { return }
    try {
      $sc = $shell.CreateShortcut($_.FullName)
      $target = [string]$sc.TargetPath
      if ([string]::IsNullOrWhiteSpace($target)) { return }
      if (!(Test-Path $target)) { return }
      if ($target -notmatch '\\.exe$') { return }
      $key = $target.ToLowerInvariant()
      if ($seen.ContainsKey($key)) { return }
      $seen[$key] = $true
      $items.Add([pscustomobject]@{ name = $base; target = $target })
    } catch {}
  }
}
$common = @(
  @{ name = 'DeepSeek Harness'; target = "$env:LOCALAPPDATA\\Programs\\DeepSeek Harness\\DeepSeek Harness.exe" },
  @{ name = 'Cursor'; target = "$env:LOCALAPPDATA\\Programs\\cursor\\Cursor.exe" },
  @{ name = 'Antigravity'; target = "$env:LOCALAPPDATA\\Programs\\Antigravity\\Antigravity.exe" },
  @{ name = 'Trae'; target = "$env:LOCALAPPDATA\\Programs\\Trae\\Trae.exe" },
  @{ name = 'Windsurf'; target = "$env:LOCALAPPDATA\\Programs\\Windsurf\\Windsurf.exe" },
  @{ name = 'Cherry Studio'; target = "$env:LOCALAPPDATA\\Programs\\Cherry Studio\\Cherry Studio.exe" },
  @{ name = 'Doubao'; target = "$env:LOCALAPPDATA\\Doubao\\Application\\Doubao.exe" },
  @{ name = 'ChatGPT'; target = "$env:LOCALAPPDATA\\Programs\\ChatGPT\\ChatGPT.exe" },
  @{ name = 'Claude'; target = "$env:LOCALAPPDATA\\AnthropicClaude\\claude.exe" },
  @{ name = 'Yuanbao'; target = "$env:LOCALAPPDATA\\Programs\\Yuanbao\\yuanbao.exe" },
  @{ name = 'Kimi'; target = "$env:LOCALAPPDATA\\Programs\\Kimi\\Kimi.exe" }
)
foreach ($c in $common) {
  if (Test-Path $c.target) {
    $key = $c.target.ToLowerInvariant()
    if (!$seen.ContainsKey($key)) {
      $seen[$key] = $true
      $items.Add([pscustomobject]@{ name = $c.name; target = $c.target })
    }
  }
}
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$items | ConvertTo-Json -Compress -Depth 2
`

function buildWinIconsScript(paths: readonly string[]): string {
  const jsonPaths = JSON.stringify(paths).replace(/'/g, "''")
  return `
$ErrorActionPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Drawing
$paths = ConvertFrom-Json '${jsonPaths}'
$out = @{}
foreach ($p in $paths) {
  try {
    if (!(Test-Path $p)) { continue }
    $icon = [System.Drawing.Icon]::ExtractAssociatedIcon($p)
    if ($null -eq $icon) { continue }
    $bmp = $icon.ToBitmap()
    $resized = New-Object System.Drawing.Bitmap($bmp, ${ICON_SIZE_PX}, ${ICON_SIZE_PX})
    $ms = New-Object System.IO.MemoryStream
    $resized.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $out[$p] = [Convert]::ToBase64String($ms.ToArray())
    $ms.Dispose()
    $resized.Dispose()
    $bmp.Dispose()
    $icon.Dispose()
  } catch {}
}
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$out | ConvertTo-Json -Compress -Depth 2
`
}

async function scanWinDesktopApps(includeAll: boolean): Promise<RemoteDesktopAppsResult> {
  const rawJson = await runPowerShell(WIN_SCAN_SCRIPT, 12_000)
  let raw: RawAppEntry[] = []
  if (rawJson.trim() !== '') {
    try {
      const parsed = JSON.parse(rawJson.trim()) as RawAppEntry | RawAppEntry[]
      raw = Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      raw = []
    }
  }
  const byId = new Map<string, RemoteDesktopApp>()
  const nonAiByTarget = new Map<string, RemoteDesktopApp>()
  for (const entry of raw) {
    if (!entry || typeof entry.name !== 'string' || typeof entry.target !== 'string') continue
    const cls = classifyDesktopApp(entry.name, entry.target)
    if (cls.isAi) {
      if (!byId.has(cls.id)) {
        byId.set(cls.id, {
          id: cls.id,
          name: entry.name,
          target: entry.target,
          isAi: true,
          ...(cls.isDefault ? { isDefault: true } : {}),
        })
      }
    } else if (includeAll) {
      const key = entry.target.toLowerCase()
      if (!nonAiByTarget.has(key)) {
        nonAiByTarget.set(key, {
          id: cls.id,
          name: entry.name,
          target: entry.target,
          isAi: false,
        })
      }
    }
  }
  if (!byId.has('deepseek-harness')) {
    byId.set('deepseek-harness', {
      id: 'deepseek-harness',
      name: 'DeepSeek Harness',
      target: 'DeepSeek Harness',
      isAi: true,
      isDefault: true,
    })
  }
  const aiApps = sortDesktopApps([...byId.values()])
  const nonAiApps = includeAll
    ? sortDesktopApps([...nonAiByTarget.values()]).slice(0, MAX_NON_AI_APPS)
    : []
  const combined = [...aiApps, ...nonAiApps]
  const iconTargets = [
    ...aiApps.map((a) => a.target).filter((t) => extname(t).toLowerCase() === '.exe'),
    ...nonAiApps.slice(0, MAX_NON_AI_ICONS).map((a) => a.target).filter((t) => extname(t).toLowerCase() === '.exe'),
  ]
  const missing: Array<{ path: string; mtimeMs: number }> = []
  const icons = new Map<string, string>()
  for (const p of iconTargets) {
    const mtimeMs = readMtimeMs(p)
    const cached = iconCache.get(p)
    if (cached && cached.mtimeMs === mtimeMs && cached.icon.length > 0) {
      icons.set(p, cached.icon)
    } else {
      missing.push({ path: p, mtimeMs })
    }
  }
  if (missing.length > 0) {
    const out = await runPowerShell(buildWinIconsScript(missing.map((m) => m.path)), 12_000)
    if (out.trim() !== '') {
      try {
        const parsed = JSON.parse(out.trim()) as Record<string, string>
        for (const item of missing) {
          const icon = parsed[item.path]
          if (typeof icon === 'string' && icon.length > 0) {
            iconCache.set(item.path, { mtimeMs: item.mtimeMs, icon })
            icons.set(item.path, icon)
          }
        }
      } catch {
        // Leave icons absent on parse error.
      }
    }
  }
  return {
    platform: 'win32',
    apps: combined.map((app) => {
      const icon = icons.get(app.target)
      return icon ? { ...app, iconPngBase64: icon } : app
    }),
  }
}

export async function scanDesktopApps(
  platform: NodeJS.Platform = process.platform,
  options?: { includeAll?: boolean },
): Promise<RemoteDesktopAppsResult> {
  const includeAll = options?.includeAll === true
  if (platform === 'darwin') return scanMacDesktopApps(includeAll)
  if (platform === 'win32') return scanWinDesktopApps(includeAll)
  return { platform, apps: [] }
}

// ── Launch & Best-Effort Composer Focus ──────────────────────────────────────

function spawnDetached(command: string, args: readonly string[]): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const child = spawn(command, [...args], {
        stdio: 'ignore',
        windowsHide: true,
        env: openEnvironment(),
      })
      child.once('error', () => resolve(false))
      child.once('exit', (code) => resolve(code === 0))
    } catch {
      resolve(false)
    }
  })
}

const MAC_FOCUS_COMPOSER_SCRIPT = `
ObjC.import('Foundation')
const se = Application('System Events')
const procs = se.applicationProcesses.whose({ frontmost: true })
if (procs.length === 0) { 'no_proc' } else {
  const proc = procs[0]
  const wins = proc.windows()
  if (wins.length === 0) { 'no_win' } else {
    const win = wins[0]
    let best = null
    let bestScore = -1
    let visited = 0
    const MAX_NODES = 140
    function walk(el, depth) {
      if (visited >= MAX_NODES || depth > 7) return
      visited++
      let role = ''
      try { role = String(el.role()) } catch (e) { return }
      if (role === 'AXTextArea' || role === 'AXTextField') {
        try {
          const enabled = el.enabled()
          if (enabled === false) return
          let subrole = ''
          try { subrole = String(el.subrole()) } catch (e) {}
          const pos = el.position()
          const sz = el.size()
          const w = sz[0] || 0
          const h = sz[1] || 0
          if (w < 80 || h < 18) return
          const y = pos[1] || 0
          let score = y
          if (role === 'AXTextArea') score += 500
          if (w >= 240) score += 200
          if (subrole === 'AXSearchField') score -= 600
          if (score > bestScore) {
            bestScore = score
            best = el
          }
        } catch (e) {}
        return
      }
      let children = []
      try { children = el.uiElements() } catch (e) { return }
      for (let i = children.length - 1; i >= 0; i--) {
        walk(children[i], depth + 1)
        if (visited >= MAX_NODES) break
      }
    }
    walk(win, 0)
    if (best) {
      try { best.focused = true; 'focused' } catch (e) { 'focus_err' }
    } else {
      'not_found'
    }
  }
}
`

function tryMacAxFocusComposer(): Promise<boolean> {
  return new Promise((resolve) => {
    execFile(
      OSASCRIPT,
      ['-l', 'JavaScript', '-e', MAC_FOCUS_COMPOSER_SCRIPT],
      { timeout: 3_000, env: openEnvironment() },
      (error, stdout) => {
        resolve(!error && stdout.trim() === 'focused')
      },
    )
  })
}

function buildWinActivateScript(target: string): string {
  const escaped = target.replace(/'/g, "''")
  const exeName = target.toLowerCase().endsWith('.exe')
    ? basename(target, extname(target)).replace(/'/g, "''")
    : ''
  return `
$ErrorActionPreference = 'SilentlyContinue'
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class DshWinFocus {
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
}
"@
$target = '${escaped}'
$name = '${exeName}'
$proc = $null
if ($name -ne '') {
  $proc = Get-Process -Name $name | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
}
if ($proc -ne $null) {
  $hwnd = $proc.MainWindowHandle
  if ([DshWinFocus]::IsIconic($hwnd)) { [DshWinFocus]::ShowWindow($hwnd, 9) | Out-Null }
  $fg = [DshWinFocus]::GetForegroundWindow()
  $dummy = 0
  $fgTid = [DshWinFocus]::GetWindowThreadProcessId($fg, [ref]$dummy)
  $curTid = [DshWinFocus]::GetCurrentThreadId()
  if ($fgTid -ne 0 -and $fgTid -ne $curTid) { [DshWinFocus]::AttachThreadInput($curTid, $fgTid, $true) | Out-Null }
  [DshWinFocus]::SetForegroundWindow($hwnd) | Out-Null
  if ($fgTid -ne 0 -and $fgTid -ne $curTid) { [DshWinFocus]::AttachThreadInput($curTid, $fgTid, $false) | Out-Null }
  'activated'
} elseif (Test-Path $target) {
  $dir = Split-Path -Parent $target
  Start-Process -FilePath $target -WorkingDirectory $dir
  'launched'
} else {
  'missing'
}
`
}

const WIN_FOCUS_COMPOSER_SCRIPT = `
$ErrorActionPreference = 'SilentlyContinue'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class DshFg { [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); }
"@
$hwnd = [DshFg]::GetForegroundWindow()
if ($hwnd -eq [IntPtr]::Zero) { 'no_fg'; exit }
$root = [System.Windows.Automation.AutomationElement]::FromHandle($hwnd)
if ($null -eq $root) { 'no_root'; exit }
$condEdit = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Edit)
$condDoc = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Document)
$cond = New-Object System.Windows.Automation.OrCondition($condEdit, $condDoc)
$els = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
$best = $null
$bestScore = -1
for ($i = 0; $i -lt $els.Count -and $i -lt 120; $i++) {
  $el = $els.Item($i)
  try {
    if (!$el.Current.IsEnabled -or $el.Current.IsOffscreen) { continue }
    $r = $el.Current.BoundingRectangle
    if ($r.Width -lt 80 -or $r.Height -lt 18) { continue }
    $score = $r.Top
    if ($r.Width -ge 240) { $score += 200 }
    if ($el.Current.ControlType.Id -eq [System.Windows.Automation.ControlType]::Edit.Id) { $score += 100 }
    if ($score -gt $bestScore) { $bestScore = $score; $best = $el }
  } catch {}
}
if ($null -ne $best) { $best.SetFocus(); 'focused' } else { 'not_found' }
`

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function launchAndFocusDesktopApp(
  platform: NodeJS.Platform,
  request: RemoteAppLaunchRequest,
  deps: RemoteAppLaunchDeps = {},
): Promise<{ readonly ok: boolean; readonly warning?: string }> {
  const isDefaultDsh = request.appId === 'deepseek-harness'
  const strategy = focusStrategyForApp(request.appId, request.name, request.target)

  if (platform === 'darwin') {
    if (isDefaultDsh && typeof deps.openMain === 'function') {
      await deps.openMain()
    } else {
      const target = request.target?.trim() || request.name?.trim() || (isDefaultDsh ? 'DeepSeek Harness' : '')
      if (target === '') return { ok: false, warning: 'app_unavailable' }
      const args = target.endsWith('.app') ? [target] : ['-a', target]
      const launched = await spawnDetached('open', args)
      if (!launched && isDefaultDsh) {
        const fallback = await spawnDetached('open', ['-a', 'DeepSeek Harness'])
        if (!fallback) return { ok: false, warning: 'app_unavailable' }
      } else if (!launched) {
        return { ok: false, warning: 'app_unavailable' }
      }
    }
    await delay(450)
    const axOk = deps.macAccessibilityGranted?.() ?? false
    if (strategy === 'ide-chat') {
      const focused = axOk ? await tryMacAxFocusComposer() : false
      if (!focused && axOk && typeof deps.sendKeyCombo === 'function') {
        try { deps.sendKeyCombo(['cmd', 'l']) } catch { /* leave app in foreground */ }
      }
    } else if (axOk) {
      await tryMacAxFocusComposer()
    }
    return { ok: true }
  }

  if (platform === 'win32') {
    if (isDefaultDsh && typeof deps.openMain === 'function') {
      await deps.openMain()
      await delay(500)
    } else {
      const target = request.target?.trim() || (isDefaultDsh ? 'DeepSeek Harness' : '')
      if (target === '') return { ok: false, warning: 'app_unavailable' }
      const outcome = (await runPowerShell(buildWinActivateScript(target), 8_000)).trim()
      if (outcome === 'missing') return { ok: false, warning: 'app_unavailable' }
      await delay(outcome === 'activated' ? 300 : 650)
    }
    const focused = (await runPowerShell(WIN_FOCUS_COMPOSER_SCRIPT, 3_500)).trim() === 'focused'
    if (!focused && strategy === 'ide-chat' && typeof deps.sendKeyCombo === 'function') {
      try { deps.sendKeyCombo(['ctrl', 'l']) } catch { /* leave app in foreground */ }
    }
    return { ok: true }
  }

  return { ok: false, warning: 'unsupported_platform' }
}
