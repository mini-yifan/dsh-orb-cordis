import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, it } from 'node:test'
import { inspectLocalPaths } from '../src/drop-inspect.ts'
import {
  backupButtonPresentation,
  computeStagedTotals,
  dragEventHasFiles,
  dropItemIconKind,
  mergeStagedDropItems,
  platformIconKind,
  selectDropPeers,
  shouldShowBackupButton,
} from '../assets/drop-model.js'

describe('drop-inspect', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'orb-drop-inspect-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  it('deduplicates paths, filters lock/junk files, handles empty dirs and 0-byte files, and blocks credentials', () => {
    const dir = join(root, 'bundle')
    const emptyDir = join(root, 'empty')
    mkdirSync(dir, { recursive: true })
    mkdirSync(emptyDir, { recursive: true })
    writeFileSync(join(dir, 'zero.txt'), '')
    writeFileSync(join(dir, 'pic.png'), Buffer.from([1, 2, 3]))
    writeFileSync(join(dir, '.DS_Store'), 'junk')
    writeFileSync(join(dir, '~$draft.docx'), 'lock')
    try {
      symlinkSync(dir, join(dir, 'loop'))
    } catch { /* ignore */ }

    const secret = join(homedir(), '.ssh', 'id_ed25519_probe')
    const res = inspectLocalPaths([dir, dir, emptyDir, secret])
    assert.equal(res.items.length, 2)
    assert.equal(res.duplicates.length, 1)
    assert.equal(res.items[0]?.fileCount, 2)
    assert.equal(res.items[1]?.emptyDir, true)
    assert.equal(res.emptyDirCount, 1)
    assert.equal(res.blocked.some(b => b.reason === 'SENSITIVE_PATH_DENIED'), true)
  })
})

describe('drop-model (Plan B bar & pure-hidden backup button)', () => {
  it('filters drop peers to online, non-self, drop-capable nodes only', () => {
    const peers = selectDropPeers([
      { nodeId: 'self', online: true, self: true, supportsDrop: true },
      { nodeId: 'old-win', online: true, self: false, supportsDrop: false },
      { nodeId: 'offline-mac', online: false, self: false, supportsDrop: true },
      { nodeId: 'win-cloud', online: true, self: false, supportsDrop: true },
      { nodeId: 'phone', online: true, self: false, supportsDrop: true },
    ])
    assert.deepEqual(peers.map(p => p.nodeId), ['win-cloud', 'phone'])
  })

  it('enforces pure-hidden rule for the Computer Backup button with running/failed retention', () => {
    assert.equal(shouldShowBackupButton(null, 'idle'), false)
    assert.equal(shouldShowBackupButton({ prefs: { enabled: false, targetNodeId: 'win-1' }, targetOnline: true }, 'idle'), false)
    assert.equal(shouldShowBackupButton({ prefs: { enabled: true, targetNodeId: '' }, targetOnline: true }, 'idle'), false)
    assert.equal(shouldShowBackupButton({ prefs: { enabled: true, targetNodeId: 'win-1' }, targetOnline: false }, 'idle'), false)
    assert.equal(shouldShowBackupButton({ prefs: { enabled: true, targetNodeId: 'win-1' }, targetOnline: true }, 'idle'), true)
    // Exception: target dropped offline mid-backup -> keep failed state visible.
    assert.equal(shouldShowBackupButton({ prefs: { enabled: true, targetNodeId: 'win-1' }, targetOnline: false }, 'failed'), true)
    assert.equal(shouldShowBackupButton({ prefs: { enabled: true, targetNodeId: 'win-1' }, targetOnline: false }, 'running'), true)
  })

  it('keeps independent thresholds for drop (>200 files / 500MB) and backup (>50 files / 200MB)', () => {
    const t60 = computeStagedTotals([{ fileCount: 60, bytes: 10 * 1024 * 1024 }])
    assert.equal(t60.needsConfirmBackup, true)
    assert.equal(t60.needsConfirmDrop, false)

    const t250 = computeStagedTotals([{ fileCount: 250, bytes: 10 * 1024 * 1024 }])
    assert.equal(t250.needsConfirmBackup, true)
    assert.equal(t250.needsConfirmDrop, true)
  })

  it('deduplicates staged items and formats backup button presentation', () => {
    const merged = mergeStagedDropItems([{ path: '/a', name: 'a' }], [{ path: '/a', name: 'a' }, { path: '/b', name: 'b' }])
    assert.equal(merged.added, 1)
    assert.equal(merged.duplicates, 1)
    assert.equal(merged.items.length, 2)

    const idle = backupButtonPresentation({ targetNodeName: 'Win11云电脑', prefs: { targetNodeId: 'win-1' } }, 'idle', 0, '')
    assert.equal(idle.text, '电脑备份')
    assert.match(idle.title, /Win11云电脑/)
    assert.match(idle.title, /超级记忆/)

    assert.equal(backupButtonPresentation({ targetNodeName: 'Win11云电脑' }, 'running', 45, '').text, '备份中 45%')
    assert.equal(backupButtonPresentation({ targetNodeName: 'Win11云电脑' }, 'done', 100, '').text, '✓ 已备份')
    assert.equal(backupButtonPresentation({ targetNodeName: 'Win11云电脑' }, 'partial', 0, '1 个失败').text, '⚠ 部分未备份')
  })

  it('detects file drags from Files, public.file-url, and DataTransferItem kind', () => {
    assert.equal(dragEventHasFiles({ dataTransfer: { types: ['Files'] } }), true)
    assert.equal(dragEventHasFiles({ dataTransfer: { types: ['public.file-url'] } }), true)
    assert.equal(dragEventHasFiles({ dataTransfer: { types: ['text/plain'], items: [{ kind: 'file' }] } }), true)
    assert.equal(dragEventHasFiles({ dataTransfer: { types: ['text/plain'], items: [{ kind: 'string' }], files: [] } }), false)
  })

  it('classifies drop item and platform icon kinds for monochrome SVG rendering', () => {
    assert.equal(dropItemIconKind(null), 'file')
    assert.equal(dropItemIconKind({ kind: 'dir', name: 'docs' }), 'dir')
    assert.equal(dropItemIconKind({ kind: 'file', name: 'shot.png', isImage: true }), 'image')
    assert.equal(dropItemIconKind({ kind: 'file', name: 'backup.zip' }), 'archive')
    assert.equal(dropItemIconKind({ kind: 'file', name: 'deck.pptx' }), 'doc')
    assert.equal(dropItemIconKind({ kind: 'file', name: 'binary.bin' }), 'file')

    assert.equal(platformIconKind('android'), 'android')
    assert.equal(platformIconKind('win32'), 'win32')
    assert.equal(platformIconKind('darwin'), 'darwin')
    assert.equal(platformIconKind('linux'), 'linux')
    assert.equal(platformIconKind('unknown'), 'default')
  })

  it('keeps #drop-dock free of --strip-w double offsets and wraps devices cleanly', () => {
    const helperRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
    const css = readFileSync(join(helperRoot, 'assets/floating.css'), 'utf8').replaceAll('\r\n', '\n')
    assert.equal(css.includes('has-strip.strip-left #drop-dock'), false)
    assert.equal(css.includes('has-strip.strip-right #drop-dock'), false)
    assert.match(css, /#drop-action-bar \{[\s\S]*?flex-wrap:\s*wrap;/)
    assert.match(css, /#file-drop-clear \{[\s\S]*?white-space:\s*nowrap;/)
  })

  it('persists the drop tray across orb collapse/re-expand and conversation resets', () => {
    const helperRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
    const shell = readFileSync(join(helperRoot, 'assets/shell.js'), 'utf8').replaceAll('\r\n', '\n')

    const setExpandedMatch = shell.match(/async function setExpanded\(next, force = false\) \{([\s\S]*?)\n  \}\n\n  function scheduleCollapse/)
    assert.ok(setExpandedMatch && setExpandedMatch[1], 'expected setExpanded function in shell.js')
    const setExpandedBody = setExpandedMatch[1]
    assert.equal(setExpandedBody.includes('stagedFiles = []'), false)
    assert.match(setExpandedBody, /if \(stagedFiles\.length > 0\) \{\n\s+renderDropUI\(\)\n\s+void refreshDropTargets\(\)\n\s+ensureDropPolling\(\)\n\s+\}/)

    const onResetMatch = shell.match(/api\.onReset\(\(\) => \{([\s\S]*?)\}\)/)
    assert.ok(onResetMatch && onResetMatch[1], 'expected api.onReset handler in shell.js')
    assert.equal(onResetMatch[1].includes('clearStagedFiles'), false)

    assert.match(shell, /dropDock\.offsetHeight \|\| dropDock\.getBoundingClientRect\(\)\.height/)
    assert.match(shell, /if \(merged\.added > 0\) \{\n\s+resetCompletedDropStates\(\)\n\s+\}/)
    assert.match(shell, /async function submitComposer\(\) \{[\s\S]*?if \(filePaths\.length > 0\) clearStagedFiles\(\)/)
    assert.match(shell, /async function acceptVoicePrompt\(text\) \{[\s\S]*?if \(filePaths\.length > 0\) clearStagedFiles\(\)/)
  })

  it('allowlists /drop/* routes in helper MESH_PATH and keeps darwin ball below NSDraggingWindowLevel', () => {
    const helperRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
    const mainSource = readFileSync(join(helperRoot, 'src/main.ts'), 'utf8')
    const match = mainSource.match(/const MESH_PATH = \/(.+)\/\n/)
    assert.ok(match && match[1], 'expected MESH_PATH regex in main.ts')
    const meshPath = new RegExp(match[1])
    for (const valid of ['/drop/inspect', '/drop/send', '/drop/jobs', '/drop/events', '/drop/jobs/job_123/cancel']) {
      assert.equal(meshPath.test(valid), true, `MESH_PATH should allow ${valid}`)
    }
    for (const invalid of ['/drop/jobs/a/b/cancel', '/drop/unknown', '/drop/jobs/cancel']) {
      assert.equal(meshPath.test(invalid), false, `MESH_PATH should reject ${invalid}`)
    }
    assert.match(mainSource, /process\.platform === 'darwin' \? 'pop-up-menu' : 'screen-saver'/)
    assert.match(mainSource, /request\.path === '\/prefs'/)
  })
})
