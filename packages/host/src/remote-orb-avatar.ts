/**
 * Static thumbnail snapshot of the desktop floating orb's current avatar
 * (default, built-in animated GIF preset, or user-uploaded image) for sync to
 * the phone remote touchpad's mini floating ball.
 *
 * Returns a compact 128×128 PNG (first frame for animated GIFs), cached in
 * memory by profile directory and avatar version so repeated status/sync polls
 * stay zero-cost.
 */

import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { avatarPresetPath } from './avatar-presets.ts'
import { defaultAvatarPath, defaultStaticAvatarPath } from './helper-path.ts'
import type { ProfileStore } from './preferences.ts'

export interface RemoteOrbAvatarResult {
  readonly version: string
  readonly mime: string
  readonly dataBase64: string
}

const MAX_THUMB_PX = 128
const MAX_FALLBACK_BYTES = 256 * 1024
const CONVERT_TIMEOUT_MS = 8000

const cache = new Map<string, { version: string; result: RemoteOrbAvatarResult }>()

export type OrbAvatarStore = Pick<
  ProfileStore,
  'dir' | 'avatarSelection' | 'avatarVersion' | 'readAvatar'
>

/** Cheap version token advertised in `mesh.input.status` so phones only fetch on change. */
export function computeOrbAvatarVersion(
  store: Pick<ProfileStore, 'avatarSelection' | 'avatarVersion'>,
): string {
  const selection = store.avatarSelection()
  if (selection.kind === 'preset') {
    return `preset:${selection.id}:${Math.trunc(store.avatarVersion())}`
  }
  if (selection.kind === 'custom') {
    return `custom:${selection.mime}:${Math.trunc(store.avatarVersion())}`
  }
  return 'default'
}

/** Clear the in-memory avatar snapshot cache (used by tests). */
export function clearRemoteOrbAvatarCache(): void {
  cache.clear()
}

function extensionForMime(mime: string): string {
  switch (mime) {
    case 'image/gif':
      return '.gif'
    case 'image/jpeg':
      return '.jpg'
    case 'image/webp':
      return '.webp'
    default:
      return '.png'
  }
}

function runCommand(command: string, args: readonly string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile(command, args, { timeout: CONVERT_TIMEOUT_MS, windowsHide: true }, (error) => {
      if (error) reject(error)
      else resolve()
    })
  })
}

async function convertFileToPngThumb(
  srcPath: string,
  outPath: string,
  platform: NodeJS.Platform,
): Promise<Buffer> {
  if (platform === 'darwin') {
    await runCommand('/usr/bin/sips', [
      '-s', 'format', 'png',
      '-Z', String(MAX_THUMB_PX),
      srcPath,
      '--out', outPath,
    ])
    return await readFile(outPath)
  }
  if (platform === 'win32') {
    const escapedSrc = srcPath.replace(/'/g, "''")
    const escapedOut = outPath.replace(/'/g, "''")
    const script = [
      'Add-Type -AssemblyName System.Drawing',
      `$img = [System.Drawing.Image]::FromFile('${escapedSrc}')`,
      'try {',
      `  $max = ${MAX_THUMB_PX}`,
      '  $w = $img.Width; $h = $img.Height',
      '  if ($w -gt $max -or $h -gt $max) {',
      '    $scale = [Math]::Min($max / $w, $max / $h)',
      '    $nw = [Math]::Max(1, [int][Math]::Round($w * $scale))',
      '    $nh = [Math]::Max(1, [int][Math]::Round($h * $scale))',
      '  } else {',
      '    $nw = [Math]::Max(1, $w); $nh = [Math]::Max(1, $h)',
      '  }',
      '  $bmp = New-Object System.Drawing.Bitmap($nw, $nh)',
      '  try {',
      '    $g = [System.Drawing.Graphics]::FromImage($bmp)',
      '    try {',
      '      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic',
      '      $g.DrawImage($img, 0, 0, $nw, $nh)',
      '    } finally { $g.Dispose() }',
      `    $bmp.Save('${escapedOut}', [System.Drawing.Imaging.ImageFormat]::Png)`,
      '  } finally { $bmp.Dispose() }',
      '} finally { $img.Dispose() }',
    ].join('; ')
    await runCommand('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy', 'Bypass',
      '-Command', script,
    ])
    return await readFile(outPath)
  }
  throw new Error(`Unsupported platform for orb avatar conversion: ${platform}`)
}

async function resolveAvatarSource(store: OrbAvatarStore): Promise<
  | { kind: 'file'; path: string; mime: string }
  | { kind: 'bytes'; bytes: Buffer; mime: string }
  | undefined
> {
  const selection = store.avatarSelection()
  if (selection.kind === 'preset') {
    const file = avatarPresetPath(selection.id)
    if (file !== undefined && existsSync(file)) {
      return { kind: 'file', path: file, mime: 'image/gif' }
    }
  } else if (selection.kind === 'custom') {
    const custom = store.readAvatar()
    if (custom !== undefined) {
      return { kind: 'bytes', bytes: custom.bytes, mime: custom.mime }
    }
  }
  const staticDefault = defaultStaticAvatarPath()
  if (existsSync(staticDefault)) {
    return { kind: 'file', path: staticDefault, mime: 'image/png' }
  }
  const gifDefault = defaultAvatarPath()
  if (existsSync(gifDefault)) {
    return { kind: 'file', path: gifDefault, mime: 'image/gif' }
  }
  return undefined
}

function isStaticFallbackMime(mime: string): boolean {
  return mime === 'image/png' || mime === 'image/jpeg' || mime === 'image/webp'
}

/**
 * Return a compact static snapshot of the desktop's active floating orb avatar.
 * Results are cached per `store.dir` and version string.
 */
export async function readRemoteOrbAvatar(
  store: OrbAvatarStore,
  platform: NodeJS.Platform = process.platform,
): Promise<RemoteOrbAvatarResult | null> {
  const version = computeOrbAvatarVersion(store)
  const cached = cache.get(store.dir)
  if (cached !== undefined && cached.version === version) {
    return cached.result
  }

  const source = await resolveAvatarSource(store)
  if (source === undefined) return null

  let tempDir: string | undefined
  try {
    tempDir = await mkdtemp(join(tmpdir(), 'dsh-orb-avatar-'))
    const srcPath = source.kind === 'file'
      ? source.path
      : join(tempDir, `source${extensionForMime(source.mime)}`)
    if (source.kind === 'bytes') {
      await writeFile(srcPath, source.bytes)
    }
    const outPath = join(tempDir, 'thumb.png')
    const pngBytes = await convertFileToPngThumb(srcPath, outPath, platform)
    if (pngBytes.byteLength === 0 || pngBytes.byteLength > MAX_FALLBACK_BYTES) {
      throw new Error(`Converted orb avatar out of bounds: ${pngBytes.byteLength} bytes`)
    }
    const result: RemoteOrbAvatarResult = {
      version,
      mime: 'image/png',
      dataBase64: pngBytes.toString('base64'),
    }
    cache.set(store.dir, { version, result })
    return result
  } catch {
    if (!isStaticFallbackMime(source.mime)) return null
    try {
      const raw = source.kind === 'bytes' ? source.bytes : await readFile(source.path)
      if (raw.byteLength === 0 || raw.byteLength > MAX_FALLBACK_BYTES) return null
      const result: RemoteOrbAvatarResult = {
        version,
        mime: source.mime,
        dataBase64: raw.toString('base64'),
      }
      cache.set(store.dir, { version, result })
      return result
    } catch {
      return null
    }
  } finally {
    if (tempDir !== undefined) {
      await rm(tempDir, { recursive: true, force: true }).catch(() => undefined)
    }
  }
}
