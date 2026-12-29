/**
 * Pure state & layout helpers for the floating orb's drag-drop tray and Plan B
 * single-row action bar (online drop peers │ fixed computer backup button).
 */

export const DROP_CONFIRM_FILES = 200
export const DROP_CONFIRM_BYTES = 500 * 1024 * 1024
export const BACKUP_CONFIRM_FILES = 50
export const BACKUP_CONFIRM_BYTES = 200 * 1024 * 1024

export function formatDropBytes(bytes) {
  const n = Number(bytes) || 0
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export function dropItemIconKind(item) {
  if (!item) return 'file'
  if (item.kind === 'dir') return 'dir'
  if (item.isImage) return 'image'
  const name = String(item.name || '').toLowerCase()
  if (/\.(zip|tar|gz|7z|rar|bz2)$/.test(name)) return 'archive'
  if (/\.(docx?|pptx?|xlsx?|pdf|md|txt|csv|rtf|key|pages|numbers)$/.test(name)) return 'doc'
  return 'file'
}

export function platformIconKind(platform) {
  switch (platform) {
    case 'android': return 'android'
    case 'win32': return 'win32'
    case 'darwin': return 'darwin'
    case 'linux': return 'linux'
    default: return 'default'
  }
}

export function dropItemIcon(item) {
  switch (dropItemIconKind(item)) {
    case 'dir': return '📁'
    case 'image': return '🖼'
    case 'archive': return '🗜'
    case 'doc': return '📄'
    default: return '📎'
  }
}

export function platformIcon(platform) {
  switch (platformIconKind(platform)) {
    case 'android': return '📱'
    case 'win32': return '🖥'
    case 'darwin': return '💻'
    case 'linux': return '🐧'
    default: return '💻'
  }
}

export function dropItemMeta(item) {
  if (!item) return ''
  if (item.kind === 'dir') {
    if (item.emptyDir) return '空文件夹'
    return `${item.fileCount}项 · ${formatDropBytes(item.bytes)}`
  }
  return formatDropBytes(item.bytes)
}

/** Merge newly inspected items into staged list, deduplicating by path. */
export function mergeStagedDropItems(existing, incoming) {
  const seen = new Set(existing.map(item => item.path))
  const next = [...existing]
  let added = 0
  let duplicates = 0
  for (const item of incoming) {
    if (!item || typeof item.path !== 'string' || item.path === '') continue
    if (seen.has(item.path)) {
      duplicates += 1
      continue
    }
    seen.add(item.path)
    next.push(item)
    added += 1
  }
  return { items: next, added, duplicates }
}

/** Only peers that are online, not self, and explicitly advertise drop receive support. */
export function selectDropPeers(nodes) {
  if (!Array.isArray(nodes)) return []
  return nodes.filter(node => node && node.online === true && node.self !== true && node.supportsDrop === true)
}

/**
 * Pure-hidden visibility rule for the right-side Computer Backup button (FR-3A):
 * visible ONLY when backup is enabled, targetNodeId is configured, and target is online
 * (exception: retain the failed button state if the target went offline mid-transfer).
 */
export function shouldShowBackupButton(backupStatus, localBackupState) {
  if (localBackupState === 'running' || localBackupState === 'failed' || localBackupState === 'partial') {
    return true
  }
  const prefs = backupStatus?.prefs
  return prefs?.enabled === true
    && typeof prefs.targetNodeId === 'string'
    && prefs.targetNodeId.trim() !== ''
    && backupStatus?.targetOnline === true
}

export function computeStagedTotals(items) {
  let totalFiles = 0
  let totalBytes = 0
  for (const item of items) {
    totalFiles += Number(item.fileCount) || 0
    totalBytes += Number(item.bytes) || 0
  }
  return {
    totalFiles,
    totalBytes,
    needsConfirmDrop: totalFiles > DROP_CONFIRM_FILES || totalBytes > DROP_CONFIRM_BYTES,
    needsConfirmBackup: totalFiles > BACKUP_CONFIRM_FILES || totalBytes > BACKUP_CONFIRM_BYTES,
  }
}

export function backupButtonPresentation(backupStatus, localState, percent, errorText) {
  const targetName = backupStatus?.targetNodeName || backupStatus?.prefs?.targetNodeId || '备份电脑'
  if (localState === 'running') {
    return {
      text: `备份中 ${Math.max(0, Math.min(99, Math.round(percent || 0)))}%`,
      title: `正在校验备份至「${targetName}」`,
      state: 'running',
    }
  }
  if (localState === 'done') {
    return {
      text: '✓ 已备份',
      title: `已校验备份至「${targetName}」（可再次点击重试）`,
      state: 'done',
    }
  }
  if (localState === 'partial') {
    return {
      text: '⚠ 部分未备份',
      title: errorText || `部分文件未能备份至「${targetName}」，点击重试`,
      state: 'partial',
    }
  }
  if (localState === 'failed') {
    return {
      text: '✕ 备份失败',
      title: errorText || `备份至「${targetName}」失败，点击重试`,
      state: 'failed',
    }
  }
  return {
    text: '电脑备份',
    title: `备份到 ${targetName}（写入超级记忆）`,
    state: 'idle',
  }
}

/**
 * Determine whether a DragEvent carries local OS files (not browser text or bare URLs).
 */
export function dragEventHasFiles(event) {
  const dt = event?.dataTransfer
  if (!dt) return false
  if (dt.types && typeof dt.types[Symbol.iterator] === 'function') {
    for (const t of dt.types) {
      if (t === 'Files' || t === 'public.file-url') return true
    }
  }
  if (dt.items && typeof dt.items[Symbol.iterator] === 'function') {
    for (const item of dt.items) {
      if (item && item.kind === 'file') return true
    }
  }
  if (dt.files && dt.files.length > 0) return true
  return false
}
