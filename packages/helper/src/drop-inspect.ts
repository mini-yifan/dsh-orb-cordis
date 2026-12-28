/**
 * Local path inspection for Orb drag-and-drop.
 * Runs in the helper main process so single-machine AI attachment drag-drop
 * works 100% independently even when Orb Mesh is unpaired or unavailable.
 */
import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, normalize, resolve, sep } from 'node:path'

const IGNORED_NAMES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini'])
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif'])
const DROP_CONFIRM_FILES = 200
const DROP_CONFIRM_BYTES = 500 * 1024 * 1024
const BACKUP_CONFIRM_FILES = 50
const BACKUP_CONFIRM_BYTES = 200 * 1024 * 1024

export interface LocalDropItem {
  path: string
  name: string
  kind: 'file' | 'dir'
  bytes: number
  fileCount: number
  isImage: boolean
  emptyDir: boolean
}

export interface LocalDropInspectResult {
  items: LocalDropItem[]
  blocked: Array<{ path: string; reason: string }>
  duplicates: string[]
  totalFiles: number
  totalBytes: number
  emptyDirCount: number
  needsConfirmDrop: boolean
  needsConfirmBackup: boolean
}

function shouldIgnore(name: string): boolean {
  return IGNORED_NAMES.has(name) || name.startsWith('~$') || name.endsWith('.tmp') || name.endsWith('.part')
}

function isImageFile(name: string): boolean {
  const lower = name.toLowerCase()
  const dot = lower.lastIndexOf('.')
  return dot >= 0 && IMAGE_EXTS.has(lower.slice(dot))
}

function nearestReal(absolute: string): string {
  let cursor = absolute
  const tail: string[] = []
  for (let i = 0; i < 64; i += 1) {
    try {
      return join(realpathSync(cursor), ...tail.reverse())
    } catch {
      const parent = normalize(join(cursor, '..'))
      if (parent === cursor) break
      tail.push(cursor.slice(parent.length).replace(/^[\\/]/, ''))
      cursor = parent
    }
  }
  return normalize(absolute)
}

function sensitiveRoots(): string[] {
  const h = homedir()
  const roots = [
    join(h, '.ssh'),
    join(h, '.gnupg'),
    join(h, '.aws'),
    join(h, '.kube'),
    join(h, '.docker', 'config.json'),
    join(h, '.npmrc'),
    join(h, '.netrc'),
    join(h, '.dsh', 'auth'),
    join(h, '.dsh-mesh'),
  ]
  if (process.platform === 'darwin') roots.push(join(h, 'Library', 'Keychains'))
  if (process.platform === 'linux') roots.push('/etc/shadow')
  if (process.platform === 'win32' && process.env.APPDATA) {
    roots.push(join(process.env.APPDATA, 'Microsoft', 'Credentials'))
  }
  return roots.map(r => nearestReal(resolve(r)).toLowerCase())
}

export function isSensitiveLocalPath(target: string, extraDenied: readonly string[] = []): boolean {
  const canonical = nearestReal(resolve(target)).toLowerCase()
  const dshDir = `${nearestReal(resolve(join(homedir(), '.dsh'))).toLowerCase()}${sep.toLowerCase()}`
  if (canonical.startsWith(dshDir) && /^auth/i.test(canonical.slice(dshDir.length))) return true
  if (/^\/proc\/(?:self|[0-9]+)\/environ$/i.test(canonical.replace(/\\/g, '/'))) return true
  const denied = [
    ...sensitiveRoots(),
    ...extraDenied.map(r => nearestReal(resolve(r)).toLowerCase()),
  ]
  for (const root of denied) {
    if (canonical === root || canonical.startsWith(`${root}${sep.toLowerCase()}`)) return true
  }
  return false
}

export function inspectLocalPaths(rawPaths: readonly string[], extraDenied: readonly string[] = []): LocalDropInspectResult {
  const seen = new Set<string>()
  const items: LocalDropItem[] = []
  const blocked: Array<{ path: string; reason: string }> = []
  const duplicates: string[] = []
  let totalFiles = 0
  let totalBytes = 0
  let emptyDirCount = 0

  for (const raw of rawPaths) {
    if (typeof raw !== 'string' || raw.trim() === '') continue
    const abs = resolve(raw)
    if (isSensitiveLocalPath(abs, extraDenied)) {
      blocked.push({ path: abs, reason: 'SENSITIVE_PATH_DENIED' })
      continue
    }
    if (!existsSync(abs)) {
      blocked.push({ path: abs, reason: 'FILE_NOT_FOUND' })
      continue
    }
    const key = nearestReal(abs)
    if (seen.has(key)) {
      duplicates.push(abs)
      continue
    }
    seen.add(key)

    let st
    try {
      st = statSync(abs)
    } catch {
      blocked.push({ path: abs, reason: 'UNREADABLE' })
      continue
    }
    const name = basename(abs)
    if (st.isFile()) {
      items.push({
        path: abs,
        name,
        kind: 'file',
        bytes: st.size,
        fileCount: 1,
        isImage: isImageFile(name),
        emptyDir: false,
      })
      totalFiles += 1
      totalBytes += st.size
      continue
    }
    if (st.isDirectory()) {
      const visited = new Set<string>()
      let dirFiles = 0
      let dirBytes = 0
      const walk = (realDir: string) => {
        if (visited.has(realDir)) return
        visited.add(realDir)
        let entries: string[]
        try {
          entries = readdirSync(realDir)
        } catch {
          return
        }
        for (const entryName of entries) {
          if (shouldIgnore(entryName)) continue
          const child = join(realDir, entryName)
          if (isSensitiveLocalPath(child, extraDenied)) continue
          let childReal: string
          try {
            childReal = realpathSync(child)
          } catch {
            continue
          }
          let childStat
          try {
            childStat = statSync(childReal)
          } catch {
            continue
          }
          if (childStat.isDirectory()) {
            walk(childReal)
          } else if (childStat.isFile()) {
            dirFiles += 1
            dirBytes += childStat.size
          }
        }
      }
      walk(key)
      const emptyDir = dirFiles === 0
      if (emptyDir) emptyDirCount += 1
      items.push({
        path: abs,
        name,
        kind: 'dir',
        bytes: dirBytes,
        fileCount: dirFiles,
        isImage: false,
        emptyDir,
      })
      totalFiles += dirFiles
      totalBytes += dirBytes
    }
  }

  return {
    items,
    blocked,
    duplicates,
    totalFiles,
    totalBytes,
    emptyDirCount,
    needsConfirmDrop: totalFiles > DROP_CONFIRM_FILES || totalBytes > DROP_CONFIRM_BYTES,
    needsConfirmBackup: totalFiles > BACKUP_CONFIRM_FILES || totalBytes > BACKUP_CONFIRM_BYTES,
  }
}
