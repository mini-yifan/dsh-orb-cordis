/**
 * Host-side attachment preparation for files/folders dropped onto the floating orb.
 *
 * - Image files (png/jpg/jpeg/webp/gif, <= 15 MB each, up to 6 images):
 *   sent as multimodal `{ type: 'image', mediaType, data, name }` content parts
 *   AND optionally saved to `attachments` for user-bubble thumbnails/preview.
 * - Non-image files, folders, and oversized/overflow images:
 *   attached as structured local absolute paths + metadata in the prompt text
 *   (no cloud upload required), and rendered as revealable chips on the bubble.
 * - Sensitive credential paths are skipped via `isSensitiveLocalPath`.
 */
import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, extname, join, normalize, resolve, sep } from 'node:path'
import type { AttachmentStoreLike, ImageRef } from './lasso.ts'

export const MAX_INLINE_IMAGE_BYTES = 15 * 1024 * 1024
export const MAX_INLINE_IMAGES = 6
export const MAX_DROPPED_FILES = 50

const IMAGE_MEDIA_TYPES: Readonly<Record<string, string>> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
}

const IGNORED_NAMES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini'])

export interface DroppedFileMeta {
  readonly path: string
  readonly name: string
  readonly kind: 'file' | 'dir'
  readonly bytes: number
  readonly fileCount: number
}

export type PromptContentPart =
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'image'; readonly mediaType: string; readonly data: string; readonly name?: string }

export interface PreparedPromptAttachments {
  readonly imageParts: readonly Extract<PromptContentPart, { readonly type: 'image' }>[]
  readonly bubbleImages: readonly ImageRef[]
  readonly bubbleFiles: readonly DroppedFileMeta[]
  readonly metadataText: string
  readonly blocked: readonly string[]
}

function shouldIgnore(name: string): boolean {
  return IGNORED_NAMES.has(name) || name.startsWith('~$') || name.endsWith('.tmp') || name.endsWith('.part')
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

function isSensitivePath(target: string): boolean {
  const canonical = nearestReal(resolve(target)).toLowerCase()
  const h = homedir()
  const dshDir = `${nearestReal(resolve(join(h, '.dsh'))).toLowerCase()}${sep.toLowerCase()}`
  if (canonical.startsWith(dshDir) && /^auth/i.test(canonical.slice(dshDir.length))) return true
  if (/^\/proc\/(?:self|[0-9]+)\/environ$/i.test(canonical.replace(/\\/g, '/'))) return true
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
  for (const r of roots) {
    const lower = nearestReal(resolve(r)).toLowerCase()
    if (canonical === lower || canonical.startsWith(`${lower}${sep.toLowerCase()}`)) return true
  }
  return false
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

function scanDirStats(rootReal: string): { fileCount: number; bytes: number } {
  const visited = new Set<string>()
  let fileCount = 0
  let bytes = 0
  const walk = (dir: string) => {
    if (visited.has(dir)) return
    visited.add(dir)
    let entries: string[]
    try {
      entries = readdirSync(dir)
    } catch {
      return
    }
    for (const name of entries) {
      if (shouldIgnore(name)) continue
      const abs = join(dir, name)
      if (isSensitivePath(abs)) continue
      let real: string
      let st
      try {
        real = realpathSync(abs)
        st = statSync(real)
      } catch {
        continue
      }
      if (st.isDirectory()) walk(real)
      else if (st.isFile()) {
        fileCount += 1
        bytes += st.size
      }
    }
  }
  walk(rootReal)
  return { fileCount, bytes }
}

export async function preparePromptAttachments(
  filePaths: readonly string[] | undefined,
  attachmentsStore?: AttachmentStoreLike,
): Promise<PreparedPromptAttachments> {
  if (!filePaths || filePaths.length === 0) {
    return { imageParts: [], bubbleImages: [], bubbleFiles: [], metadataText: '', blocked: [] }
  }

  const imageParts: Extract<PromptContentPart, { readonly type: 'image' }>[] = []
  const bubbleImages: ImageRef[] = []
  const bubbleFiles: DroppedFileMeta[] = []
  const lines: string[] = []
  const blocked: string[] = []
  const seen = new Set<string>()

  for (const raw of filePaths.slice(0, MAX_DROPPED_FILES)) {
    if (typeof raw !== 'string' || raw.trim() === '') continue
    const abs = resolve(raw)
    if (isSensitivePath(abs)) {
      blocked.push(abs)
      continue
    }
    if (!existsSync(abs)) continue
    const key = nearestReal(abs)
    if (seen.has(key)) continue
    seen.add(key)

    let st
    try {
      st = statSync(abs)
    } catch {
      continue
    }
    const name = basename(abs)

    if (st.isFile()) {
      const ext = extname(name).toLowerCase()
      const mediaType = IMAGE_MEDIA_TYPES[ext]
      if (
        mediaType !== undefined
        && st.size > 0
        && st.size <= MAX_INLINE_IMAGE_BYTES
        && imageParts.length < MAX_INLINE_IMAGES
      ) {
        try {
          const bytes = new Uint8Array(await readFile(abs))
          imageParts.push({
            type: 'image',
            mediaType,
            data: Buffer.from(bytes).toString('base64'),
            name,
          })
          if (attachmentsStore !== undefined) {
            try {
              const saved = await attachmentsStore.saveImage({ data: bytes, mediaType, name })
              bubbleImages.push(saved)
            } catch {
              // Still pass the inline image part even if thumbnail storage fails.
            }
          }
          continue
        } catch {
          // Fall through to path metadata attachment if read fails.
        }
      }
      bubbleFiles.push({
        path: abs,
        name,
        kind: 'file',
        bytes: st.size,
        fileCount: 1,
      })
      lines.push(`- 文件：${abs}（${formatBytes(st.size)}）`)
      continue
    }

    if (st.isDirectory()) {
      const stats = scanDirStats(key)
      bubbleFiles.push({
        path: abs,
        name,
        kind: 'dir',
        bytes: stats.bytes,
        fileCount: stats.fileCount,
      })
      lines.push(
        stats.fileCount === 0
          ? `- 文件夹：${abs}（空文件夹）`
          : `- 文件夹：${abs}（${stats.fileCount} 个文件，${formatBytes(stats.bytes)}）`,
      )
    }
  }

  return {
    imageParts,
    bubbleImages,
    bubbleFiles,
    metadataText: lines.length > 0 ? `\n\n[本地附件]\n${lines.join('\n')}` : '',
    blocked,
  }
}

export function buildPromptContent(
  text: string,
  prepared: PreparedPromptAttachments,
): readonly PromptContentPart[] {
  const fullText = `${text}${prepared.metadataText}`
  return [
    ...prepared.imageParts,
    { type: 'text', text: fullText },
  ]
}
