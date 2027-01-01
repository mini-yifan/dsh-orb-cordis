import { renderMarkdown } from './markdown.js'
import {
  processLabel, reasoningSummary, processTitle, toolTitle, toolLabels, classifyTool, deriveSummary,
  formatToolBody, terminalCardModel, terminalFailed, terminalCopyText, readCardModel, readCopyText,
  searchCardModel, searchCopyText, webCardModel, diffCardModel, diffTotals, diffLines,
  usageLabels, tokenUsageTotal, formatTokenCount,
} from './transcript-model.js'
import { upgradeCodeBlocks } from './highlight.js'
import { typesetMath } from './math.js'
import {
  icon, THINK, CHEVRON_DOWN, CHEVRON_UP, SEARCH, GLOBE, BROWSE, FOLDER, EDIT, CODE, API, SPARKLE, COPY, CHECK, CLOSE,
  DEVICES_ICON, FILE_ICON, IMAGE_ICON, ARCHIVE_ICON, LAPTOP_ICON, PHONE_ICON, LINUX_ICON, stateSpinner,
} from './icons.js'
import {
  backupButtonPresentation,
  computeStagedTotals,
  dragEventHasFiles,
  dropItemIconKind,
  dropItemMeta,
  formatDropBytes,
  mergeStagedDropItems,
  platformIconKind,
  selectDropPeers,
  shouldShowBackupButton,
} from './drop-model.js'

const api = window.dshOrb
const COLLAPSE_MS = 180
const ANIMATION_MS = 300
const HINT_MS = 2600
const DOCK_HOVER_DELAY_MS = 800
const DOCK_DRAG_OFF_PX = 24
const COMPOSER_MIN_PX = 72
const COMPOSER_LINE_PX = 20
const COMPOSER_MAX_PX = COMPOSER_MIN_PX + COMPOSER_LINE_PX * 3
const RECOMMENDED_SUFFIX = /\s*(?:\((?:recommended|推荐)\)|（(?:recommended|推荐)）)\s*$/i
const PERMISSION_PRESETS = ['read-only', 'workspace-write', 'danger-full-access']
const AGENT_STOP_ICON = '<rect x="4.5" y="4.5" width="7" height="7" rx="1.5" fill="currentColor" stroke="none"></rect>'
const AGENT_ALERT_ICON = '<path d="M8 2.2L14.6 13.4H1.4L8 2.2Z" stroke="currentColor" stroke-linejoin="round"></path><path d="M8 6.6V9.4" stroke="currentColor"></path><path d="M8 11.4V11.5" stroke="currentColor" stroke-linecap="round"></path>'

const zh = {
  title: '桌面 agent',
  stop: '停止',
  fresh: '新建',
  history: '历史',
  historyEmpty: '还没有 Computer Use 对话。',
  untitled: '未命名对话',
  placeholder: '向桌面 agent 发送消息…',
  accessReadOnly: '仅可查看',
  accessWrite: '工作区内修改',
  accessFull: '完全权限',
  cancel: '放弃',
  skip: '跳过',
  next: '下一题',
  submit: '提交',
  prev: '上一题',
  recommended: '推荐',
  custom: '输入你的答案',
  incomplete: '请先完成这道问题。',
  unanswered: '请选择一个选项或填写自定义答案。',
  think: '思考',
  running: '运行中',
  stopped: '已停止',
  failed: '失败',
  tooLong: '最多 8000 个字符，已保留输入。',
  truncated: '已截断',
  chipDismiss: '移除',
  lassoTitle: '圈选截图',
  lassoMeta: '{w} × {h}',
  lassoReject: '没有闭合，再画一圈',
  lassoDismissed: '已取消圈选截图',
  workLocked: '悬浮球 Agent 执行期间不能切换对话',
  historyLocked: 'Agent 执行期间不能查看历史对话',
  newLocked: 'Agent 执行期间不能新建对话',
  tccTitle: '使用桌面 agent 需要两项 Mac 权限',
  tccAppHint: '在列表里打开 {name}。',
  tccScreenName: '屏幕录制',
  tccScreenReason: '让 agent 看见当前窗口。',
  tccScreenPath: '系统设置 → 隐私与安全性 → 屏幕录制',
  approvalEyebrow: '超级互联',
  approveAllow: '允许本次',
  approveReject: '拒绝',
  approvalPurpose: '任务',
  approvalDevice: '目标设备',
  approvalOperation: '操作',
  approvalTarget: '对象',
  // The extra row carries context that is not a single directory: a working
  // directory, or an overwrite warning naming the original size and mtime.
  approvalExtra: '详情',
  tccScreenOpen: '打开「屏幕录制」设置',
  tccAccessibilityName: '辅助功能',
  tccAccessibilityReason: '让 agent 点击和输入。',
  tccAccessibilityPath: '系统设置 → 隐私与安全性 → 辅助功能',
  tccAccessibilityOpen: '打开「辅助功能」设置',
  tccStatusMissing: '未开启',
  tccStatusGranted: '已开启',
  tccStatusNeedsRelaunch: '已开启，请退出后重开',
  tccFooter: '打开开关后，请完全退出 {name} 再打开。只关主窗口无效。插件不能替你重启官方应用。',
  tccLater: '稍后',
  tccDismiss: '关闭',
  agentRunning: '运行中',
  agentDone: '已完成',
  agentStopped: '已停止',
  agentEnded: '已结束',
  agentFrom: '来自对话',
  agentDir: '工作目录',
  agentDevice: '目标设备',
  agentOpen: '点击在主窗口打开',
  agentOpenRemote: '点击在互联窗口打开',
  agentDismiss: '移除这张书签（不打开主窗口）',
  agentDismissRemote: '移除这张书签（不打开互联窗口）',
  noticeTitle: '后台任务报告',
  localBadge: '未计入对话',
  localBadgeTitle: '这段内容只在屏幕上，不进入对话历史，模型也看不到',
  jumpToLatest: '回到底部',
}
const en = {
  title: 'Desktop agent',
  stop: 'Stop',
  fresh: 'New',
  history: 'History',
  historyEmpty: 'No Computer Use chats yet.',
  untitled: 'Untitled',
  placeholder: 'Ask the desktop agent…',
  accessReadOnly: 'Read Only',
  accessWrite: 'Workspace Write',
  accessFull: 'Full access',
  cancel: 'Dismiss',
  skip: 'Skip',
  next: 'Next',
  submit: 'Submit',
  prev: 'Previous question',
  recommended: 'Recommended',
  custom: 'Type your answer',
  incomplete: 'Please complete this question first.',
  unanswered: 'Please select an option or enter a custom answer.',
  think: 'Think',
  running: 'Running',
  stopped: 'Stopped',
  failed: 'Failed',
  tooLong: 'Limit is 8000 characters. The text was kept.',
  truncated: 'truncated',
  chipDismiss: 'Remove',
  lassoTitle: 'Screen selection',
  lassoMeta: '{w} × {h}',
  lassoReject: 'Stroke did not close — circle again',
  lassoDismissed: 'Screen selection removed',
  workLocked: 'Cannot switch conversations while the floating-ball agent is working',
  historyLocked: 'History is unavailable while the agent is working',
  newLocked: 'A new conversation cannot start while the agent is working',
  tccTitle: 'Desktop agent needs two Mac permissions',
  tccAppHint: 'In the list, turn on {name}.',
  tccScreenName: 'Screen Recording',
  tccScreenReason: 'Lets the agent see the current window.',
  tccScreenPath: 'System Settings → Privacy & Security → Screen Recording',
  approvalEyebrow: 'Interconnect',
  approveAllow: 'Allow once',
  approveReject: 'Reject',
  approvalPurpose: 'Task',
  approvalDevice: 'Target device',
  approvalOperation: 'Operation',
  approvalTarget: 'Target',
  approvalExtra: 'Details',
  tccScreenOpen: 'Open Screen Recording settings',
  tccAccessibilityName: 'Accessibility',
  tccAccessibilityReason: 'Lets the agent click and type.',
  tccAccessibilityPath: 'System Settings → Privacy & Security → Accessibility',
  tccAccessibilityOpen: 'Open Accessibility settings',
  tccStatusMissing: 'Off',
  tccStatusGranted: 'On',
  tccStatusNeedsRelaunch: 'On — quit and reopen',
  tccFooter: 'After the switches are on, quit {name} completely and open it again. Closing the main window does not quit. This plugin cannot restart the official app.',
  tccLater: 'Later',
  tccDismiss: 'Dismiss',
  agentRunning: 'Running',
  agentDone: 'Done',
  agentStopped: 'Stopped',
  agentEnded: 'Ended',
  agentFrom: 'From chat',
  agentDir: 'Folder',
  agentDevice: 'Device',
  agentOpen: 'Click to open in the main window',
  agentOpenRemote: 'Click to open in the interconnect window',
  agentDismiss: 'Remove this bookmark without opening the main window',
  agentDismissRemote: 'Remove this bookmark without opening the interconnect window',
  noticeTitle: 'Background task report',
  localBadge: 'Not in the conversation',
  localBadgeTitle: 'This stays on screen only. It never enters the chat history, and the model cannot see it.',
  jumpToLatest: 'Jump to latest',
}

const PROMPT_LIMIT = 8000
// The UI language mirrors the main window's, delivered on the appearance
// message; until it arrives the page follows the system like the web client.
let messages = (navigator.language || '').toLowerCase().startsWith('zh') ? zh : en
let chatLabels = toolLabels(messages === zh)
let usageText = usageLabels(messages === zh)

/** Switch the page dictionary; refreshers re-render from the new one. */
function applyLocale(locale) {
  if (locale !== 'zh' && locale !== 'en') return
  const next = locale === 'zh' ? zh : en
  if (next === messages) return
  messages = next
  chatLabels = toolLabels(messages === zh)
  usageText = usageLabels(messages === zh)
  document.documentElement.lang = locale
}

function applyColorScheme(dark) {
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  // Theme sheets key dark overrides on body[data-ds-dark-theme], as in Harness.
  document.body.toggleAttribute('data-ds-dark-theme', dark)
}

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
applyColorScheme(colorScheme.matches)
colorScheme.addEventListener('change', () => applyColorScheme(colorScheme.matches))

function promptText(prompt) {
  return (prompt.innerText ?? prompt.textContent ?? '').replaceAll('\u00a0', ' ')
}

function composeSend(instruction, selection) {
  if (selection === '') return instruction
  const joiner = '\n\n'
  const room = PROMPT_LIMIT - instruction.length - joiner.length
  if (room <= 0) return instruction
  const mark = `\n${messages.truncated}`
  let body = selection
  if (body.length > room) {
    const kept = Math.max(0, room - mark.length)
    body = kept === 0 ? mark.slice(0, room) : `${selection.slice(0, kept)}${mark}`
  }
  return `${instruction}${joiner}${body}`
}

function insertPlainText(prompt, text) {
  if (text === '') return
  if (typeof document.execCommand === 'function' && document.execCommand('insertText', false, text)) return
  prompt.append(text)
}

function editableTarget(node) {
  const element = node?.nodeType === 1 ? node : node?.parentElement
  if (element == null || typeof element.closest !== 'function') return false
  return element.closest('input, textarea, [contenteditable="true"]') !== null
}

function isComposing(event) {
  return event.isComposing === true || event.keyCode === 229
}

function parseRecommendedLabel(label) {
  return RECOMMENDED_SUFFIX.test(label)
    ? { label: label.replace(RECOMMENDED_SUFFIX, ''), recommended: true }
    : { label, recommended: false }
}

function emptyDrafts(questions) {
  return questions.map(() => ({ selected: [], custom: '', skipped: false }))
}

function draftAnswered(draft) {
  return draft.selected.length > 0 || draft.custom.trim() !== ''
}

function draftCompleted(draft) {
  return draftAnswered(draft) || draft.skipped
}

function buildAnswer(questions, drafts) {
  return {
    answers: questions.map((item, index) => {
      const value = drafts[index]
      if (value.skipped) return { id: item.id, selected: [] }
      const custom = value.custom.trim()
      return {
        id: item.id,
        selected: custom === '' || item.multiSelect === true ? value.selected : [],
        ...(custom === '' ? {} : { custom }),
      }
    }),
  }
}

function permissionText(preset) {
  if (preset === 'read-only') return messages.accessReadOnly
  if (preset === 'workspace-write') return messages.accessWrite
  return messages.accessFull
}

function main() {
  document.documentElement.lang = messages === zh ? 'zh' : 'en'
  const stop = document.querySelector('#stop')
  const newConversation = document.querySelector('#new-conversation')
  const historyButton = document.querySelector('#history')
  const permissionRoot = document.querySelector('#permission')
  const permissionButton = document.querySelector('#permission-button')
  const permissionLabel = document.querySelector('#permission-label')
  const permissionMenu = document.querySelector('#permission-menu')
  const ball = document.querySelector('#ball')
  const dockTab = document.querySelector('#dock-tab')
  const panel = document.querySelector('#panel')
  const transcript = document.querySelector('#transcript')
  const jumpToLatest = document.querySelector('#transcript-jump')
  /** Whether new content should pull the transcript to the bottom. */
  let followBottom = true
  /** Scroll events caused by our own writes must not be read as the reader scrolling up. */
  let programmaticScrollUntil = 0
  let bottomFrame
  const BOTTOM_EPSILON_PX = 24
  const questionRoot = document.querySelector('#question')
  const questionEyebrow = document.querySelector('#question-eyebrow')
  const questionTitle = document.querySelector('#question-title')
  const questionDetail = document.querySelector('#question-detail')
  const questionOptions = document.querySelector('#question-options')
  const questionCustom = document.querySelector('#question-custom')
  const questionError = document.querySelector('#question-error')
  const questionPager = document.querySelector('#question-pager')
  const questionProgress = document.querySelector('#question-progress')
  const questionPrev = document.querySelector('#question-prev')
  const questionNextNav = document.querySelector('#question-next-nav')
  const questionSkip = document.querySelector('#question-skip')
  const questionContinue = document.querySelector('#question-continue')
  const questionCancel = document.querySelector('#question-cancel')
  const approvalRoot = document.querySelector('#approval')
  const approvalEyebrow = document.querySelector('#approval-eyebrow')
  const approvalTitle = document.querySelector('#approval-title')
  const approvalPurpose = document.querySelector('#approval-purpose')
  const approvalDevice = document.querySelector('#approval-device')
  const approvalOperation = document.querySelector('#approval-operation')
  const approvalTarget = document.querySelector('#approval-target')
  const approvalExtra = document.querySelector('#approval-extra')
  const approvalExtraRow = document.querySelector('#approval-extra-row')
  const approvalError = document.querySelector('#approval-error')
  const approvalReject = document.querySelector('#approval-reject')
  const approvalAllow = document.querySelector('#approval-allow')
  const historyList = document.querySelector('#history-list')
  const agentStrip = document.querySelector('#agent-strip')
  const status = document.querySelector('#status')
  const hint = document.querySelector('#hint')
  const prompt = document.querySelector('#prompt')
  const composer = document.querySelector('#composer')
  const voiceMeter = document.querySelector('#voice-meter')
  const dropDock = document.querySelector('#drop-dock')
  const dropCount = document.querySelector('#file-drop-count')
  const dropClear = document.querySelector('#file-drop-clear')
  const dropChips = document.querySelector('#file-drop-chips')
  const dropConfirmCard = document.querySelector('#drop-confirm-card')
  const dropConfirmText = document.querySelector('#drop-confirm-text')
  const dropConfirmCancel = document.querySelector('#drop-confirm-cancel')
  const dropConfirmOk = document.querySelector('#drop-confirm-ok')
  const dropPeersList = document.querySelector('#drop-peers-list')
  const dropEmptyHint = document.querySelector('#drop-empty-hint')
  const dropBackupSep = document.querySelector('#drop-backup-sep')
  const dropBackupBtn = document.querySelector('#drop-backup-btn')
  const dropBackupLabel = document.querySelector('#drop-backup-label')
  const dropOverlayHint = document.querySelector('#drop-overlay-hint')
  applyStaticText()

  // ----- Orb Drop & Computer Backup state -----
  let stagedFiles = []
  let dropPeers = []
  let localDropEnabled = true
  let backupStatusSnapshot = null
  let dropPeerStates = new Map() // nodeId -> { jobId?, status, percent, error? }
  let dropBackupState = 'idle' // 'idle' | 'running' | 'done' | 'partial' | 'failed'
  let dropBackupPercent = 0
  let dropBackupError = ''
  let dropBackupStartedAt = 0
  let backupRunSeq = 0
  let pendingDropConfirm = null // { kind: 'drop' | 'backup', nodeId?, paths }
  let dropPollTimer
  let activeBgDropJobs = new Map() // jobId -> { targetDeviceName, label }
  let dragDepth = 0
  const basePromptPlaceholder = () => (messages.inputPlaceholder || '')

  function dropFileSvg(item, size = 13) {
    switch (dropItemIconKind(item)) {
      case 'dir': return icon(FOLDER, size)
      case 'image': return icon(IMAGE_ICON, size)
      case 'archive': return icon(ARCHIVE_ICON, size)
      default: return icon(FILE_ICON, size)
    }
  }

  function dropPlatformSvg(platform, size = 13) {
    switch (platformIconKind(platform)) {
      case 'android': return icon(PHONE_ICON, size)
      case 'win32': return icon(DEVICES_ICON, size)
      case 'linux': return icon(LINUX_ICON, size)
      default: return icon(LAPTOP_ICON, size)
    }
  }

  function syncDropDockHeight() {
    if (!dropDock || dropDock.hidden) {
      document.documentElement.style.setProperty('--drop-dock', '0px')
      return
    }
    const h = Math.ceil(dropDock.offsetHeight || dropDock.getBoundingClientRect().height)
    document.documentElement.style.setProperty('--drop-dock', `${Math.max(0, h)}px`)
  }

  if (dropDock && typeof ResizeObserver === 'function') {
    const dropDockResize = new ResizeObserver(() => {
      syncDropDockHeight()
    })
    dropDockResize.observe(dropDock)
  }

  function syncPromptDropHint() {
    if (!prompt) return
    if (stagedFiles.length > 0) {
      prompt.dataset.placeholder = '点击上方设备发送，或直接输入问 AI...'
    } else {
      prompt.dataset.placeholder = basePromptPlaceholder()
    }
  }

  function renderDropUI() {
    if (!dropDock) return
    const hasFiles = stagedFiles.length > 0
    dropDock.hidden = !hasFiles
    document.body.classList.toggle('has-drop-files', hasFiles)
    syncPromptDropHint()
    if (!hasFiles) {
      pendingDropConfirm = null
      if (dropConfirmCard) dropConfirmCard.hidden = true
      syncDropDockHeight()
      return
    }
    const totals = computeStagedTotals(stagedFiles)
    if (dropCount) {
      dropCount.textContent = stagedFiles.length === 1 && totals.totalFiles === 1
        ? `已暂存 1 个文件 · ${formatDropBytes(totals.totalBytes)}`
        : `已暂存 ${stagedFiles.length} 项（${totals.totalFiles} 个文件 · ${formatDropBytes(totals.totalBytes)}）`
    }
    if (dropChips) {
      dropChips.replaceChildren()
      for (const item of stagedFiles) {
        const chip = document.createElement('div')
        chip.className = 'drop-chip'
        chip.setAttribute('role', 'listitem')
        chip.title = item.path
        const ico = document.createElement('span')
        ico.className = 'drop-chip-icon'
        ico.dataset.kind = dropItemIconKind(item)
        ico.replaceChildren(dropFileSvg(item, 13))
        const name = document.createElement('span')
        name.className = 'drop-chip-name'
        name.textContent = item.name
        const meta = document.createElement('span')
        meta.className = 'drop-chip-meta'
        meta.textContent = dropItemMeta(item)
        const rm = document.createElement('button')
        rm.type = 'button'
        rm.className = 'drop-chip-remove'
        rm.setAttribute('aria-label', `移除 ${item.name}`)
        rm.replaceChildren(icon(CLOSE, 11))
        rm.addEventListener('click', (e) => {
          e.stopPropagation()
          stagedFiles = stagedFiles.filter(f => f.path !== item.path)
          if (stagedFiles.length === 0) {
            clearStagedFiles()
            return
          }
          resetCompletedDropStates()
          renderDropUI()
        })
        chip.append(ico, name, meta, rm)
        dropChips.append(chip)
      }
    }

    const showBackup = shouldShowBackupButton(backupStatusSnapshot, dropBackupState)
    const visiblePeers = localDropEnabled ? dropPeers : []
    if (dropPeersList) {
      dropPeersList.replaceChildren()
      for (const peer of visiblePeers) {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'drop-peer-btn'
        const st = dropPeerStates.get(peer.nodeId)
        const ico = document.createElement('span')
        ico.className = 'drop-peer-icon'
        ico.replaceChildren(dropPlatformSvg(peer.platform, 13))
        const name = document.createElement('span')
        name.className = 'drop-peer-name'
        name.textContent = peer.name
        btn.append(ico, name)
        if (st?.status === 'preparing' || st?.status === 'sending') {
          const pct = Math.max(0, Math.min(99, Math.round(st.percent || 0)))
          btn.dataset.state = 'sending'
          btn.style.setProperty('--drop-progress', `${pct}%`)
          const meta = document.createElement('span')
          meta.className = 'drop-peer-meta'
          meta.textContent = `${pct}%`
          const cancelX = document.createElement('span')
          cancelX.className = 'drop-peer-cancel'
          cancelX.replaceChildren(icon(CLOSE, 10))
          cancelX.title = '取消快传'
          cancelX.addEventListener('click', (e) => {
            e.stopPropagation()
            if (st.jobId) void cancelDropJob(peer.nodeId, st.jobId)
          })
          btn.append(meta, cancelX)
        } else if (st?.status === 'done') {
          btn.dataset.state = 'done'
          const status = document.createElement('span')
          status.className = 'drop-peer-status'
          status.replaceChildren(icon(CHECK, 12))
          btn.title = '已发送（可再次点击重发）'
          btn.append(status)
        } else if (st?.status === 'failed') {
          btn.dataset.state = 'failed'
          const status = document.createElement('span')
          status.className = 'drop-peer-status'
          status.textContent = '!'
          btn.title = st.error || '发送失败，点击重试'
          btn.append(status)
        } else {
          btn.title = `快传至「${peer.name}」（0 Token，不写入超级记忆）`
        }
        btn.addEventListener('click', () => {
          if (st?.status === 'preparing' || st?.status === 'sending') return
          void triggerDropToPeer(peer)
        })
        dropPeersList.append(btn)
      }
      dropPeersList.hidden = visiblePeers.length === 0
    }
    if (dropEmptyHint) {
      dropEmptyHint.textContent = localDropEnabled
        ? '暂无其他在线设备，可直接输入让 AI 处理'
        : '文件互传已关闭，可直接输入让 AI 处理'
      dropEmptyHint.hidden = visiblePeers.length > 0 || showBackup
    }
    if (dropBackupSep) {
      dropBackupSep.hidden = !(showBackup && visiblePeers.length > 0)
    }
    if (dropBackupBtn) {
      dropBackupBtn.hidden = !showBackup
      if (showBackup) {
        const view = backupButtonPresentation(backupStatusSnapshot, dropBackupState, dropBackupPercent, dropBackupError)
        dropBackupBtn.dataset.state = view.state
        dropBackupBtn.title = view.title
        if (view.state === 'running') {
          dropBackupBtn.style.setProperty('--drop-progress', `${Math.max(0, Math.min(99, Math.round(dropBackupPercent || 0)))}%`)
        } else {
          dropBackupBtn.style.removeProperty('--drop-progress')
        }
        if (dropBackupLabel) dropBackupLabel.textContent = view.text
      }
    }
    requestAnimationFrame(syncDropDockHeight)
  }

  function resetCompletedDropStates() {
    for (const [nodeId, st] of dropPeerStates) {
      if (st?.status !== 'preparing' && st?.status !== 'sending') {
        dropPeerStates.delete(nodeId)
      }
    }
    if (dropBackupState !== 'running') {
      dropBackupState = 'idle'
      dropBackupPercent = 0
      dropBackupError = ''
    }
    pendingDropConfirm = null
    if (dropConfirmCard) dropConfirmCard.hidden = true
  }

  function clearStagedFiles() {
    stagedFiles = []
    dropPeerStates.clear()
    dropBackupState = 'idle'
    dropBackupPercent = 0
    dropBackupError = ''
    pendingDropConfirm = null
    if (dropConfirmCard) dropConfirmCard.hidden = true
    renderDropUI()
  }

  async function refreshDropTargets() {
    if (typeof api.meshMemoryRequest !== 'function') return
    try {
      const [nodesRes, bkRes, jobsRes, prefsRes] = await Promise.all([
        api.meshMemoryRequest('GET', '/nodes'),
        api.meshMemoryRequest('GET', '/backup/status'),
        api.meshMemoryRequest('GET', '/drop/jobs'),
        api.meshMemoryRequest('GET', '/prefs'),
      ])
      if (prefsRes?.ok && prefsRes.body && typeof prefsRes.body === 'object') {
        localDropEnabled = prefsRes.body.dropEnabled !== false
      }
      if (nodesRes?.ok && Array.isArray(nodesRes.body)) {
        dropPeers = selectDropPeers(nodesRes.body)
      }
      if (bkRes?.ok && bkRes.body) {
        backupStatusSnapshot = bkRes.body
        const jobs = Array.isArray(bkRes.body.jobs) ? bkRes.body.jobs : []
        if (dropBackupState === 'running') {
          const active = jobs.find(j => (
            (j.status === 'probing' || j.status === 'uploading' || j.status === 'verifying')
            && (Number(j.updatedAt) || 0) >= dropBackupStartedAt - 1000
          ))
          if (active) {
            dropBackupPercent = active.percent || dropBackupPercent
          }
        }
      }
      if (jobsRes?.ok && Array.isArray(jobsRes.body?.items)) {
        for (const job of jobsRes.body.items) {
          const cur = dropPeerStates.get(job.targetNodeId)
          if (cur && cur.jobId === job.jobId) {
            const prevStatus = cur.status
            dropPeerStates.set(job.targetNodeId, {
              jobId: job.jobId,
              status: job.status,
              percent: job.percent || 0,
              error: job.error,
            })
            if ((prevStatus === 'preparing' || prevStatus === 'sending') && job.status === 'failed') {
              showHint(job.error || `快传至「${job.targetDeviceName}」失败`)
            }
          }
          const bg = activeBgDropJobs.get(job.jobId)
          if (bg && (job.status === 'done' || job.status === 'failed' || job.status === 'cancelled')) {
            activeBgDropJobs.delete(job.jobId)
            if (job.status === 'done') {
              void api.notify?.({ title: `快传已完成`, body: `${bg.label} 已发送至「${bg.targetDeviceName}」` })
            } else if (job.status === 'failed') {
              void api.notify?.({ title: `快传失败`, body: job.error || `${bg.label} 发送至「${bg.targetDeviceName}」失败` })
            }
          }
        }
      }
      renderDropUI()
    } catch { /* mesh idle or unpaired */ }
  }

  function ensureDropPolling() {
    if (dropPollTimer !== undefined) return
    dropPollTimer = setInterval(() => {
      if (stagedFiles.length > 0 || activeBgDropJobs.size > 0 || dropBackupState === 'running') {
        void refreshDropTargets()
      } else {
        clearInterval(dropPollTimer)
        dropPollTimer = undefined
      }
    }, 2000)
  }

  function showDropConfirm(text, payload) {
    pendingDropConfirm = payload
    if (dropConfirmText) dropConfirmText.textContent = text
    if (dropConfirmCard) dropConfirmCard.hidden = false
    requestAnimationFrame(syncDropDockHeight)
  }

  async function executeDropToPeer(nodeId, paths, confirmLarge) {
    if (typeof api.meshMemoryRequest !== 'function') return
    try {
      const res = await api.meshMemoryRequest('POST', '/drop/send', {
        targetNodeId: nodeId,
        paths,
        confirmLarge: confirmLarge === true,
      })
      if (!res?.ok) {
        const msg = res?.body?.message || '快传发起失败'
        dropPeerStates.set(nodeId, { status: 'failed', percent: 0, error: msg })
        showHint(msg)
        renderDropUI()
        return
      }
      if (res.body?.needsConfirmation) {
        showDropConfirm(
          `文件夹共 ${res.body.fileCount} 个文件（${formatDropBytes(res.body.totalBytes)}），确认继续快传？`,
          { kind: 'drop', nodeId, paths },
        )
        return
      }
      if (res.body?.job) {
        const job = res.body.job
        dropPeerStates.set(nodeId, { jobId: job.jobId, status: job.status, percent: job.percent || 0 })
        activeBgDropJobs.set(job.jobId, { targetDeviceName: job.targetDeviceName, label: job.label })
        ensureDropPolling()
        renderDropUI()
      } else if (Array.isArray(res.body?.blocked) && res.body.blocked.length > 0) {
        showHint('受保护的凭据路径不允许外传')
      }
    } catch {
      dropPeerStates.set(nodeId, { status: 'failed', percent: 0, error: '连接中断' })
      renderDropUI()
    }
  }

  async function triggerDropToPeer(peer) {
    const paths = stagedFiles.map(item => item.path)
    if (paths.length === 0) return
    const totals = computeStagedTotals(stagedFiles)
    if (totals.needsConfirmDrop) {
      showDropConfirm(
        `共 ${totals.totalFiles} 个文件（${formatDropBytes(totals.totalBytes)}），超过 200 个文件或 500 MB，确认快传给「${peer.name}」？`,
        { kind: 'drop', nodeId: peer.nodeId, paths },
      )
      return
    }
    await executeDropToPeer(peer.nodeId, paths, false)
  }

  async function cancelDropJob(nodeId, jobId) {
    if (typeof api.meshMemoryRequest !== 'function') return
    await api.meshMemoryRequest('POST', `/drop/jobs/${encodeURIComponent(jobId)}/cancel`)
    activeBgDropJobs.delete(jobId)
    dropPeerStates.delete(nodeId)
    renderDropUI()
  }

  async function executeComputerBackup(paths, confirmLarge) {
    if (typeof api.meshMemoryRequest !== 'function') return
    // Strictly never read or clear #prompt (FR-3A: no composer note).
    const runToken = ++backupRunSeq
    dropBackupState = 'running'
    dropBackupPercent = 5
    dropBackupError = ''
    dropBackupStartedAt = Date.now()
    renderDropUI()
    ensureDropPolling()
    try {
      const res = await api.meshMemoryRequest('POST', '/backup/files', {
        paths,
        confirmLarge: confirmLarge === true,
      })
      const isCurrent = runToken === backupRunSeq && stagedFiles.length > 0
      if (!res?.ok) {
        const msg = res?.body?.message || '电脑备份失败'
        if (isCurrent) {
          dropBackupState = 'failed'
          dropBackupError = msg
          showHint(msg)
          renderDropUI()
        } else {
          void api.notify?.({ title: '电脑备份失败', body: msg })
        }
        return
      }
      if (res.body?.needsConfirmation) {
        if (isCurrent) {
          dropBackupState = 'idle'
          showDropConfirm(
            `备份文件夹包含 ${res.body.fileCount} 个文件（${formatDropBytes(res.body.totalBytes)}），确认继续备份？`,
            { kind: 'backup', paths },
          )
          renderDropUI()
        }
        return
      }
      const failed = Array.isArray(res.body?.failed) ? res.body.failed : []
      const skipped = Array.isArray(res.body?.skipped) ? res.body.skipped : []
      const receipts = Array.isArray(res.body?.receipts) ? res.body.receipts : []
      if (failed.length === 0 && skipped.length === 0 && receipts.length > 0) {
        const msg = res.body?.summary || '已校验备份至备份电脑，超级记忆已同步'
        if (isCurrent) {
          dropBackupState = 'done'
          dropBackupPercent = 100
          showHint(msg)
          renderDropUI()
        }
        if (!isCurrent || !expanded) void api.notify?.({ title: '电脑备份已完成', body: msg })
      } else if (receipts.length > 0) {
        const msg = res.body?.summary || `成功 ${receipts.length}，失败 ${failed.length}，跳过 ${skipped.length}`
        if (isCurrent) {
          dropBackupState = 'partial'
          dropBackupError = `成功 ${receipts.length}，失败 ${failed.length}，跳过 ${skipped.length}`
          showHint(msg)
          renderDropUI()
        } else {
          void api.notify?.({ title: '电脑备份部分完成', body: msg })
        }
      } else {
        const msg = failed[0]?.error || skipped[0]?.reason || res.body?.summary || '备份失败'
        if (isCurrent) {
          dropBackupState = 'failed'
          dropBackupError = msg
          showHint(msg)
          renderDropUI()
        } else {
          void api.notify?.({ title: '电脑备份失败', body: msg })
        }
      }
    } catch {
      const isCurrent = runToken === backupRunSeq && stagedFiles.length > 0
      if (isCurrent) {
        dropBackupState = 'failed'
        dropBackupError = '备份连接中断'
        renderDropUI()
      } else {
        void api.notify?.({ title: '电脑备份失败', body: '备份连接中断' })
      }
    }
  }

  async function triggerComputerBackup() {
    const paths = stagedFiles.map(item => item.path)
    if (paths.length === 0 || dropBackupState === 'running') return
    const totals = computeStagedTotals(stagedFiles)
    if (totals.needsConfirmBackup) {
      showDropConfirm(
        `备份共 ${totals.totalFiles} 个文件（${formatDropBytes(totals.totalBytes)}），超过 50 个文件或 200 MB，确认继续备份？`,
        { kind: 'backup', paths },
      )
      return
    }
    await executeComputerBackup(paths, false)
  }

  dropClear?.addEventListener('click', () => { clearStagedFiles() })
  dropConfirmCancel?.addEventListener('click', () => {
    pendingDropConfirm = null
    if (dropConfirmCard) dropConfirmCard.hidden = true
    requestAnimationFrame(syncDropDockHeight)
  })
  dropConfirmOk?.addEventListener('click', () => {
    const pending = pendingDropConfirm
    pendingDropConfirm = null
    if (dropConfirmCard) dropConfirmCard.hidden = true
    requestAnimationFrame(syncDropDockHeight)
    if (!pending) return
    if (pending.kind === 'drop' && pending.nodeId) {
      void executeDropToPeer(pending.nodeId, pending.paths, true)
    } else if (pending.kind === 'backup') {
      void executeComputerBackup(pending.paths, true)
    }
  })
  dropBackupBtn?.addEventListener('click', () => { void triggerComputerBackup() })

  function setDragHighlight(active) {
    document.body.classList.toggle('drag-over', active)
    if (dropOverlayHint) dropOverlayHint.hidden = !active
  }

  window.addEventListener('dragenter', (event) => {
    if (dragging || lassoActive) return
    if (!dragEventHasFiles(event)) return
    event.preventDefault()
    dragDepth += 1
    setDragHighlight(true)
    if (docked !== undefined) void unsnapDocked()
  }, { capture: true })
  window.addEventListener('dragover', (event) => {
    if (dragging || lassoActive) return
    if (!dragEventHasFiles(event)) return
    event.preventDefault()
    event.stopPropagation()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  }, { capture: true })
  window.addEventListener('dragleave', (event) => {
    if (dragging || lassoActive) return
    if (dragDepth > 0) dragDepth -= 1
    if (dragDepth === 0) setDragHighlight(false)
  }, { capture: true })
  window.addEventListener('drop', async (event) => {
    if (dragging || lassoActive) return
    dragDepth = 0
    setDragHighlight(false)
    if (!dragEventHasFiles(event)) {
      const text = event.dataTransfer?.getData('text/plain')?.trim() || ''
      if (text) showHint('仅支持拖入本地文件或文件夹')
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const fileList = event.dataTransfer?.files
    const rawPaths = []
    if (fileList) {
      for (const file of fileList) {
        const p = typeof api.getDroppedFilePath === 'function' ? api.getDroppedFilePath(file) : (file.path || '')
        if (typeof p === 'string' && p.trim() !== '') rawPaths.push(p)
      }
    }
    if (rawPaths.length === 0) {
      showHint('未能读取本地文件路径')
      return
    }
    const inspected = typeof api.inspectLocalPaths === 'function'
      ? await api.inspectLocalPaths(rawPaths)
      : { items: [], blocked: [], duplicates: [] }
    if (Array.isArray(inspected.blocked) && inspected.blocked.some(b => b.reason === 'SENSITIVE_PATH_DENIED')) {
      showHint('已拦截受保护凭据路径，不允许拖入快传')
    }
    const merged = mergeStagedDropItems(stagedFiles, Array.isArray(inspected.items) ? inspected.items : [])
    stagedFiles = merged.items
    if (merged.added > 0) {
      resetCompletedDropStates()
    }
    if (merged.duplicates > 0 || (Array.isArray(inspected.duplicates) && inspected.duplicates.length > 0)) {
      showHint('已在列表中')
    }
    if (stagedFiles.length === 0) return
    await setExpanded(true)
    pinBall()
  }, { capture: true })

  let expanded = false
  let pinned = false
  let voiceHold = false
  /** Which column the host is listening on; the meter is only for `command`. */
  let voiceMode = 'off'
  /** Smoothed 0..1 microphone level, already throttled by the child. */
  let voiceLevel = 0
  /** The VAD has an open speech segment: this audio is going to ASR, not just the meter. */
  let voiceSpeech = false
  let pointerInside = false
  let running = false
  let workLocked = false
  let hintTimer
  let attachedSelection = ''
  /** The lasso screenshot waiting to be sent with the next instruction. */
  let attachedLasso
  let lassoPressing = false
  let lassoActive = false
  let lassoPointerId
  let lassoEnabled = true
  const LASSO_SKINS = ['classic', 'glass', 'theme', 'avatar']
  const LASSO_POSITIONS = [
    'top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right',
  ]
  const LASSO_MIN_LENGTH = 26
  const LASSO_MAX_LENGTH = 56
  /** A balance needs more room than the length slider's cap; this still fits the ball window. */
  const LASSO_BALANCE_MAX_WIDTH = 72
  const LASSO_DIRECTIONS = {
    'top-left': [-Math.SQRT1_2, -Math.SQRT1_2],
    top: [0, -1],
    'top-right': [Math.SQRT1_2, -Math.SQRT1_2],
    left: [-1, 0],
    right: [1, 0],
    'bottom-left': [-Math.SQRT1_2, Math.SQRT1_2],
    bottom: [0, 1],
    'bottom-right': [Math.SQRT1_2, Math.SQRT1_2],
  }
  let lassoSatellite = {
    skin: 'classic',
    position: 'bottom',
    length: LASSO_MIN_LENGTH,
    balance: true,
    balanceText: null,
  }
  let tccGateVisible = false
  let processGroup
  let processClock
  let dragging = false
  let skipClick = false
  let skipDockCommit = false
  let suppressExpand = false
  let docked
  let dockHoverArmed = true
  let dockPointerInside = false
  let dockHoverTimer
  let collapseTimer
  let collapseFrame
  /**
   * Pointer bookkeeping. `pointerHeld` spans the whole time a button is down, so
   * enter/leave cannot flip the panel while a gesture is in flight. The renderer
   * never computes a window position: the main process reads the OS cursor on every
   * drag signal, so `pressAt` (client coordinates) only serves the drag threshold
   * and the dock tab's pull-out distance, both measured while the window is static.
   */
  let pointerHeld = false
  let pointerPointerId
  let pressAt = { x: 0, y: 0 }
  let permission = 'danger-full-access'
  let permissionOpen = false
  let historyOpen = false
  let agentItems = []
  let agentClock
  let pending
  /** One cross-device approval card at a time; host correlates by id. */
  let pendingApproval
  let sessionId = ''
  let avatarSrc = 'deepseek-avatar-square.gif'
  let historyItems = []
  const blocks = new Map()
  // Last message per block key: the locale refresh re-renders from it.
  const blockData = new Map()
  /** Image refs riding user bubbles, and their already-fetched thumbnails. */
  const userImages = new Map()
  const userImageSrc = new Map()
  let lastTccStatus

  /**
   * Re-apply every static label. Called at startup and on locale changes;
   * dynamic regions (permission, history, question, TCC gate, transcript) are
   * refreshed separately from their stored state.
   */
  function applyStaticText() {
    document.querySelector('#page-title').textContent = messages.title
    const stopButton = document.querySelector('#stop')
    stopButton.setAttribute('aria-label', messages.stop)
    stopButton.title = messages.stop
    const newConversationButton = document.querySelector('#new-conversation')
    newConversationButton.setAttribute('aria-label', messages.fresh)
    newConversationButton.title = messages.fresh
    const historyToggle = document.querySelector('#history')
    historyToggle.setAttribute('aria-label', messages.history)
    historyToggle.title = messages.history
    document.querySelector('#input-label').textContent = messages.placeholder
    prompt.dataset.placeholder = messages.placeholder
    if (jumpToLatest !== null) {
      jumpToLatest.textContent = messages.jumpToLatest
      jumpToLatest.setAttribute('aria-label', messages.jumpToLatest)
      jumpToLatest.title = messages.jumpToLatest
    }
    questionCancel.textContent = messages.cancel
    questionSkip.textContent = messages.skip
    approvalEyebrow.textContent = messages.approvalEyebrow
    approvalReject.textContent = messages.approveReject
    approvalAllow.textContent = messages.approveAllow
    document.querySelector('#approval-purpose-label').textContent = messages.approvalPurpose
    document.querySelector('#approval-device-label').textContent = messages.approvalDevice
    document.querySelector('#approval-operation-label').textContent = messages.approvalOperation
    document.querySelector('#approval-target-label').textContent = messages.approvalTarget
    document.querySelector('#approval-extra-label').textContent = messages.approvalExtra
    questionPrev.setAttribute('aria-label', messages.prev)
    questionNextNav.setAttribute('aria-label', messages.next)
    questionPrev.textContent = '‹'
    questionNextNav.textContent = '›'
    const chipDismiss = document.querySelector('#selection-chip-dismiss')
    chipDismiss.setAttribute('aria-label', messages.chipDismiss)
    chipDismiss.title = messages.chipDismiss
    document.querySelector('#tcc-screen-name').textContent = messages.tccScreenName
    document.querySelector('#tcc-screen-reason').textContent = messages.tccScreenReason
    document.querySelector('#tcc-screen-path').textContent = messages.tccScreenPath
    document.querySelector('#tcc-screen-open').textContent = messages.tccScreenOpen
    document.querySelector('#tcc-accessibility-name').textContent = messages.tccAccessibilityName
    document.querySelector('#tcc-accessibility-reason').textContent = messages.tccAccessibilityReason
    document.querySelector('#tcc-accessibility-path').textContent = messages.tccAccessibilityPath
    document.querySelector('#tcc-accessibility-open').textContent = messages.tccAccessibilityOpen
    document.querySelector('#tcc-title').textContent = messages.tccTitle
    document.querySelector('#tcc-later').textContent = messages.tccLater
    const tccClose = document.querySelector('#tcc-dismiss')
    tccClose.setAttribute('aria-label', messages.tccDismiss)
    tccClose.title = messages.tccDismiss
    for (const option of permissionMenu.querySelectorAll('button')) {
      option.textContent = permissionText(option.dataset.preset)
    }
  }

  /** Re-render every text surface after the dictionary switched. */
  function refreshAllText() {
    applyStaticText()
    applyLockedLabels()
    renderPermission()
    renderHistory()
    renderAgentStrip()
    if (pending !== undefined) renderQuestion()
    if (pendingApproval !== undefined) renderApproval()
    if (tccGateVisible && lastTccStatus) showTccGate(lastTccStatus)
    refreshProcessLabel(processGroup)
    refreshTranscriptLocale()
  }

  /** Locale-dependent labels inside the transcript, from the stored messages. */
  function refreshTranscriptLocale() {
    for (const [key, node] of blocks) {
      const block = blockData.get(key)
      if (block === undefined) continue
      // The badge is the one label a user block carries, so it refreshes before the early
      // return that skips user rows.
      syncLocalBadge(node, block)
      if (block.kind === 'user') continue
      if (block.kind === 'notice') {
        const title = node.querySelector('.think-title')
        if (title !== null) title.textContent = messages.noticeTitle
        continue
      }
      if (block.kind === 'reasoning') {
        node.querySelector('.think-title').textContent = messages.think
        node.querySelector('.visually-hidden').textContent = block.running ? messages.running : ''
      } else if (block.kind === 'tool') {
        updateToolNode(node, block)
      } else {
        updateAssistantNode(node, block)
      }
    }
    refreshProcessLabel(processGroup)
  }

  function pageClosed() {
    return globalThis.document?.body == null
  }

  function freezeGif(gif) {
    const still = () => {
      if (gif.dataset.mode !== 'still' || gif.naturalWidth === 0) return
      const canvas = document.createElement('canvas')
      canvas.width = gif.naturalWidth
      canvas.height = gif.naturalHeight
      const context = canvas.getContext('2d')
      if (context === null) return
      context.drawImage(gif, 0, 0)
      try {
        gif.src = canvas.toDataURL()
      } catch {
        // The GIF already reset to its first frame.
      }
    }
    if (gif.complete && gif.naturalWidth > 0) still()
    else gif.addEventListener('load', still, { once: true })
  }

  function asking() {
    return pending !== undefined || pendingApproval !== undefined
  }

  function syncGif() {
    if (pageClosed()) return
    syncLassoBall()
    const gif = document.querySelector('#ball-gif')
    const play = expanded || running || asking() || tccGateVisible || attachedSelection !== '' || attachedLasso !== undefined
    if (play) {
      if (gif.dataset.mode !== 'play') {
        gif.dataset.mode = 'play'
        gif.src = avatarSrc
      }
      return
    }
    if (gif.dataset.mode === 'still') return
    gif.dataset.mode = 'still'
    gif.src = avatarSrc
    freezeGif(gif)
    syncLassoBall()
  }

  function setRunning(next, interrupted = false) {
    running = next
    if (pageClosed()) return
    // A turn starting while the lasso confirm frame is still open must not let the
    // agent's first screenshot include this chrome. Cancel the frame first.
    if (next && document.body.classList.contains('lassoing')) api.lassoCancel?.()
    document.body.classList.toggle('running', running)
    stop.hidden = !stopShown()
    setWorkLocked(running)
    syncGif()
    renderVoiceMeter()
    if (next) {
      // The conversation on screen is the one that may operate the desktop and the shell, so its
      // work must be visible: a wake turn from a background Code agent used to run behind a
      // collapsed ball, where nothing on screen said the agent was busy.
      void showWorkPanel()
      const group = ensureProcess()
      if (!group.live) {
        group.live = true
        group.startedAt = Date.now()
        group.elapsedMs = undefined
        setProcessOpen(group, true)
        refreshProcessLabel(group)
        startProcessClock()
      }
      return
    }
    if (interrupted) {
      for (const node of blocks.values()) {
        if (node.dataset.kind === 'tool' && node.dataset.state === 'running') {
          node.dataset.state = 'stopped'
          const summary = node.querySelector('.tool-summary')
          summary?.classList.add('tool-stopped-summary')
        }
      }
    }
    if (processGroup) {
      stopProcessClock()
      freezeProcess(processGroup)
      setProcessOpen(processGroup, false)
      refreshProcessLabel(processGroup)
    }
    if (!pinned && !pointerInside) scheduleCollapse()
  }

  function applyDirection(state) {
    document.body.classList.toggle('expand-left', state.horizontal === 'left')
    document.body.classList.toggle('expand-right', state.horizontal === 'right')
    document.body.classList.toggle('expand-up', state.vertical === 'up')
    document.body.classList.toggle('expand-down', state.vertical === 'down')
    // The strip rides the expansion side: the window reserves its width on the
    // far edge, the panel shifts in by the same amount.
    const strip = typeof state.strip === 'number' && Number.isFinite(state.strip) ? Math.max(0, Math.round(state.strip)) : 0
    document.body.classList.toggle('has-strip', strip > 0)
    document.body.classList.toggle('strip-left', strip > 0 && state.horizontal === 'left')
    document.body.classList.toggle('strip-right', strip > 0 && state.horizontal === 'right')
    // On the root, not the body: `--panel-left` is declared there and computes with this
    // value, so the panel and the strip are placed from one number.
    document.documentElement.style.setProperty('--strip-w', `${strip}px`)
    requestAnimationFrame(() => { syncLassoSatellitePosition() })
  }

  function clearDockHoverTimer() {
    if (dockHoverTimer === undefined) return
    clearTimeout(dockHoverTimer)
    dockHoverTimer = undefined
  }

  function applyDocked(side) {
    const next = side === 'left' || side === 'right' ? side : undefined
    const becameDocked = docked === undefined && next !== undefined
    docked = next
    document.body.classList.toggle('docked', next !== undefined)
    document.body.classList.toggle('docked-left', next === 'left')
    document.body.classList.toggle('docked-right', next === 'right')
    clearDockHoverTimer()
    if (next === undefined) {
      dockTab.hidden = true
      dockHoverArmed = true
      return
    }
    if (becameDocked) {
      dockHoverArmed = false
      dockHoverTimer = setTimeout(() => {
        dockHoverTimer = undefined
        dockHoverArmed = true
        if (dockPointerInside) void unsnapDocked()
      }, DOCK_HOVER_DELAY_MS)
    }
    dockTab.hidden = false
  }

  function applyDockedFrom(result) {
    if (result == null) return
    // A release can re-anchor an open panel to the other side; the page follows the result.
    if (result.expanded === true) applyDirection(result)
    applyDocked(result.docked)
  }

  /**
   * Press on `element`: keep the client point the drag threshold and the dock tab's
   * pull are measured from (both while the window is still static), and capture the
   * pointer so the gesture survives the window moving out from under the cursor.
   */
  function beginPointer(element, event) {
    pressAt = { x: event.clientX, y: event.clientY }
    pointerPointerId = event.pointerId
    pointerHeld = true
    element.setPointerCapture(event.pointerId)
  }

  function ownsPointer(event) {
    if (pointerPointerId === undefined) return false
    return event.pointerId === undefined || event.pointerId === pointerPointerId
  }

  // A gesture that ends outside the window (or while the compositor holds the
  // capture) must never leave the panel locked shut.
  window.addEventListener('blur', () => {
    if (pointerHeld) void finishGesture()
    if (lassoPressing || lassoActive) finishLassoGesture(true)
  })

  /**
   * The gesture is over. A drag is committed by the main process, which places the
   * ball under the OS cursor and decides the dock. A press without a drag is left to
   * the click handler, so this returns false.
   */
  async function finishGesture() {
    const moved = dragging
    pointerHeld = false
    pointerPointerId = undefined
    dragging = false
    if (!moved) return false
    skipClick = true
    const skipDock = skipDockCommit
    skipDockCommit = false
    if (!skipDock) {
      // Releasing the pointer fires body pointerenter while the dragEnd roundtrip is
      // still in flight; an expand in that window clears the dock the main process is
      // committing and the tab never appears (#62). Hold expansion until the answer
      // says whether this release docked.
      suppressExpand = true
      applyDockedFrom(await api.dragEnd(!(running || asking())))
      if (docked === undefined) {
        suppressExpand = false
        if (dockPointerInside) syncExpand()
      }
    }
    return true
  }

  /**
   * The ball gesture passed the motion threshold. A free panel collapses first: its
   * DOM now, its window in the main process, before any move signal goes out. A
   * running or asking agent keeps the panel open and the ball simply follows.
   */
  function startBallDrag() {
    dragging = true
    if (!(running || asking())) {
      assignPinned(false)
      void setExpanded(false, true)
    }
    api.dragBegin()
  }

  function syncExpand() {
    if (pointerHeld || dragging) return
    if (docked !== undefined) {
      if (dockHoverArmed) void unsnapDocked()
      return
    }
    if (suppressExpand) return
    void setExpanded(true)
  }

  async function unsnapDocked() {
    if (docked === undefined) return
    suppressExpand = true
    if (dragging) skipDockCommit = true
    applyDocked(undefined)
    applyDockedFrom(await api.unsnap())
  }

  async function setExpanded(next, force = false) {
    if (pageClosed()) return
    if (collapseTimer !== undefined) {
      clearTimeout(collapseTimer)
      collapseTimer = undefined
    }
    if (collapseFrame !== undefined) {
      clearTimeout(collapseFrame)
      collapseFrame = undefined
    }
    if (next) {
      const state = await api.setExpanded(true)
      applyDocked(undefined)
      applyDirection(state)
      panel.hidden = false
      expanded = true
      document.body.classList.add('expanded')
      stop.hidden = !stopShown()
      renderAgentStrip()
      syncGif()
      renderVoiceMeter()
      if (stagedFiles.length > 0) {
        renderDropUI()
        void refreshDropTargets()
        ensureDropPolling()
      }
      positionJumpToLatest()
      if (followBottom) scheduleScrollToLatest()
      return
    }
    if (!force && (pinned || running || asking() || voiceHold)) return
    expanded = false
    document.body.classList.remove('expanded')
    renderAgentStrip()
    if (docked !== undefined) dockTab.hidden = false
    stop.hidden = true
    syncGif()
    renderVoiceMeter()
    if (force) {
      panel.hidden = true
      await api.setExpanded(false)
      requestAnimationFrame(() => { syncLassoSatellitePosition() })
      return
    }
    collapseFrame = setTimeout(() => {
      collapseFrame = undefined
      panel.hidden = true
      void api.setExpanded(false).then(() => {
        requestAnimationFrame(() => { syncLassoSatellitePosition() })
      })
    }, ANIMATION_MS)
  }

  function scheduleCollapse() {
    if (pinned || running || asking() || dragging || voiceHold) return
    if (collapseTimer !== undefined) clearTimeout(collapseTimer)
    collapseTimer = setTimeout(() => {
      collapseTimer = undefined
      void setExpanded(false)
    }, COLLAPSE_MS)
  }

  /**
   * Lock the two conversation-switch controls while this conversation's agent works.
   *
   * A turn belongs to the conversation the panel shows, and that conversation is the only one
   * allowed to operate the desktop: switching away mid-turn would hand the screen to another
   * conversation and strip this one's tools halfway through its work. Everything else on the panel
   * — the composer, the permission chip, history rows already on screen — stays usable.
   * @param locked - whether the agent currently holds a turn.
   */
  function setWorkLocked(locked) {
    if (pageClosed()) return
    workLocked = locked
    document.body.classList.toggle('work-locked', locked)
    applyLockedLabels()
  }

  /** Tooltips are the only explanation available to a pointer that never clicks. */
  function applyLockedLabels() {
    historyButton.title = workLocked ? messages.historyLocked : messages.history
    newConversation.title = workLocked ? messages.newLocked : messages.fresh
  }

  /**
   * One inline notice, never a dialog: `#hint` sits over the panel's top edge and clears itself.
   * A second click restarts the timer instead of stacking notices.
   */
  function showHint(text) {
    if (pageClosed() || text === '') return
    hint.textContent = text
    hint.hidden = false
    if (hintTimer !== undefined) clearTimeout(hintTimer)
    hintTimer = setTimeout(() => {
      hintTimer = undefined
      hint.hidden = true
    }, HINT_MS)
  }

  /**
   * A turn started in the conversation on screen: bring the ball back from the screen edge and show
   * the panel, pinned. Pinning is what makes it survive the pointer, matching a hover-expanded panel
   * the user clicked; unpinning stays a click on the ball.
   *
   * A turn for any other conversation never reaches this page — the host streams the displayed
   * conversation only — so this cannot fire for a background conversation's agent.
   */
  async function showWorkPanel() {
    if (pageClosed()) return
    // The unsnap slide is an animation this page does not own: growing the window mid-slide would
    // fight the frames the main process is still writing.
    if (docked !== undefined) await unsnapDocked()
    await setExpanded(true)
    pinBall()
  }

  function stopShown() {
    return expanded && (running || voiceHold)
  }

  /**
   * The voice-input meter sits on the composer's top edge. It stays up whenever
   * transcription is open, including while the agent is still working. Its dot is
   * the ASR lamp: dim while the input is armed, lit while a speech segment is going
   * to the recognizer.
   */
  function renderVoiceMeter() {
    if (voiceMeter === null) return
    const listening = voiceMode === 'command' || voiceMode === 'interject'
    const active = listening && expanded && !asking()
    voiceMeter.classList.toggle('active', active)
    voiceMeter.classList.toggle('speech', active && voiceSpeech)
    const level = active ? Math.max(0, Math.min(1, voiceLevel)) : 0
    voiceMeter.style.setProperty('--voice-level', level.toFixed(3))
  }

  function reportPinned() {
    if (typeof api.reportPinned === 'function') api.reportPinned(pinned)
  }

  function assignPinned(next) {
    if (pinned === next) return
    pinned = next
    document.body.classList.toggle('pinned', pinned)
    reportPinned()
  }

  /** Input clicks only pin; unpinning stays a ball click (or drag). */
  function pinBall() {
    assignPinned(true)
  }

  async function pinFromHost() {
    assignPinned(true)
    await setExpanded(true)
  }

  function unpinFromHost() {
    assignPinned(false)
    if (!pointerInside) scheduleCollapse()
  }

  function applyVoiceHold(hold) {
    voiceHold = hold === true
    document.body.classList.toggle('voice-hold', voiceHold)
    stop.hidden = !stopShown()
    if (voiceHold) {
      void setExpanded(true)
      return
    }
    if (!pinned && !running && !asking() && !pointerInside) scheduleCollapse()
  }

  async function acceptVoicePrompt(text) {
    if (typeof text !== 'string' || text.trim() === '') return
    const ready = await refreshTccGate({ forceShow: true })
    if (!ready) {
      await setExpanded(true)
      return
    }
    const payload = composeSend(text.trim(), attachedSelection)
    const lassoId = attachedLasso?.selectionId
    const filePaths = stagedFiles.map(item => item.path)
    setAttachedSelection('')
    clearLassoChip()
    if (filePaths.length > 0) clearStagedFiles()
    pinToLatest()
    api.send(payload, lassoId, filePaths.length > 0 ? filePaths : undefined)
  }

  function draftOverflows() {
    return prompt.scrollHeight > prompt.clientHeight + 1
  }

  function syncComposerHeight() {
    const empty = promptText(prompt).trim() === ''
    prompt.classList.toggle('prompt-empty', empty)
    if (empty) {
      document.body.classList.remove('composer-capped')
      document.body.style.setProperty('--composer-height', 'var(--ball)')
      return
    }
    document.body.classList.remove('composer-capped')
    let height = COMPOSER_MIN_PX
    for (;;) {
      document.body.style.setProperty('--composer-height', `${height}px`)
      if (!draftOverflows() || height >= COMPOSER_MAX_PX) break
      height = Math.min(COMPOSER_MAX_PX, height + COMPOSER_LINE_PX)
    }
    document.body.classList.toggle('composer-capped', draftOverflows())
  }

  function clearPrompt() {
    prompt.textContent = ''
    prompt.classList.add('prompt-empty')
    document.body.classList.remove('composer-capped')
    document.body.style.setProperty('--composer-height', 'var(--ball)')
  }

  function refreshProcessLabel(group) {
    if (!group) return
    const elapsedMs = group.live
      ? group.startedAt === undefined ? undefined : Date.now() - group.startedAt
      : group.elapsedMs
    const title = !group.live && group.tools.size > 0
      ? processTitle([...group.tools], messages === zh)
      : undefined
    group.label.textContent = processLabel({
      zh: messages === zh,
      running: group.live,
      elapsedMs,
      title,
    })
  }

  function setProcessOpen(group, open) {
    if (!group) return
    group.preferredOpen = open
    const foldable = group.bodies.some((body) => body.childElementCount > 0)
    const shown = open && foldable
    group.section.toggleAttribute('data-open', shown)
    group.header.toggleAttribute('data-open', shown)
    group.header.disabled = !foldable
    group.chevron.hidden = !foldable
    if (foldable) group.header.setAttribute('aria-expanded', String(shown))
    else group.header.removeAttribute('aria-expanded')
  }

  function freezeProcess(group) {
    if (!group?.live) return
    group.elapsedMs = group.startedAt === undefined ? undefined : Date.now() - group.startedAt
    group.live = false
  }

  function stopProcessClock() {
    if (processClock === undefined) return
    clearInterval(processClock)
    processClock = undefined
  }

  function startProcessClock() {
    stopProcessClock()
    processClock = setInterval(() => {
      if (processGroup?.live) refreshProcessLabel(processGroup)
    }, 1000)
  }

  function closeProcess() {
    const group = processGroup
    if (!group) return
    stopProcessClock()
    freezeProcess(group)
    refreshProcessLabel(group)
    setProcessOpen(group, false)
    processGroup = undefined
  }

  function ensureProcess() {
    if (processGroup) return processGroup
    const section = document.createElement('section')
    section.className = 'turn'
    const header = document.createElement('button')
    header.type = 'button'
    header.className = 'process'
    const label = document.createElement('span')
    label.className = 'process-label'
    const chevron = icon(CHEVRON_DOWN)
    chevron.classList.add('process-chevron')
    header.append(label, chevron)
    section.append(header)
    const loose = []
    let anchor = null
    for (const child of transcript.children) {
      if (child.dataset?.kind === 'user') {
        loose.length = 0
        anchor = null
        continue
      }
      if (child.dataset?.kind === 'assistant') {
        if (anchor === null) anchor = child
        loose.push(child)
      }
    }
    if (anchor) transcript.insertBefore(section, anchor)
    else transcript.append(section)
    for (const node of loose) section.append(node)
    const live = running
    const group = {
      section, header, label, chevron, bodies: [], current: undefined, live,
      startedAt: live ? Date.now() : undefined,
      elapsedMs: undefined,
      preferredOpen: live,
      tools: new Set(),
    }
    processGroup = group
    header.addEventListener('click', () => {
      if (header.disabled) return
      setProcessOpen(group, !section.hasAttribute('data-open'))
    })
    setProcessOpen(group, live)
    refreshProcessLabel(group)
    if (live) startProcessClock()
    return group
  }

  function syncThinkPreview(node) {
    const summary = node.querySelector('.think-summary-text')?.textContent ?? ''
    node.toggleAttribute('data-preview', !node.hasAttribute('data-expanded') && summary !== '')
  }

  function createThink(node, options = {}) {
    const iconMarkup = options.iconMarkup ?? THINK
    node.dataset.variant = 'think'
    const status = document.createElement('span')
    status.className = 'visually-hidden'
    const disclosure = document.createElement('div')
    disclosure.className = 'think-disclosure'
    const row = document.createElement('div')
    row.className = 'think-row'
    row.setAttribute('role', 'button')
    row.tabIndex = 0
    row.setAttribute('aria-expanded', 'false')
    const leading = document.createElement('span')
    leading.className = 'think-leading'
    const idle = document.createElement('span')
    idle.className = 'think-icon-idle'
    idle.append(icon(iconMarkup))
    const hover = document.createElement('span')
    hover.className = 'think-chevron-hover'
    hover.append(icon(CHEVRON_DOWN))
    const openChevron = document.createElement('span')
    openChevron.className = 'think-chevron-open'
    openChevron.append(icon(CHEVRON_UP))
    leading.append(idle, hover, openChevron)
    const title = document.createElement('span')
    title.className = 'think-title'
    title.textContent = options.title ?? messages.think
    const separator = document.createElement('span')
    separator.className = 'think-separator'
    separator.setAttribute('aria-hidden', 'true')
    const summary = document.createElement('span')
    summary.className = 'think-summary'
    const summaryText = document.createElement('span')
    summaryText.className = 'think-summary-text'
    summary.append(summaryText)
    row.append(leading, title, separator, summary)
    const body = document.createElement('div')
    body.className = 'think-body'
    disclosure.append(row, body)
    node.append(status, disclosure)
    // A notice card ships settled: its one-line summary and body are filled here.
    if (options.summary !== undefined) {
      summaryText.textContent = options.summary
      node.dataset.preview = 'true'
    }
    if (options.body !== undefined) renderMarkdownBody(body, options.body, { compact: true })
    const toggle = () => {
      const open = !node.hasAttribute('data-expanded')
      node.toggleAttribute('data-expanded', open)
      disclosure.toggleAttribute('data-open', open)
      row.setAttribute('aria-expanded', String(open))
      syncThinkPreview(node)
    }
    row.addEventListener('click', toggle)
    row.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      toggle()
    })
  }

  /**
   * Chronological placement, as in Harness: replies sit between the process
   * runs that produced them. Thinking and tool blocks join the trailing
   * process body; a reply closes that run, so later tools open a new one.
   */
  function placeBlock(node, kind) {
    if (kind === 'user' || kind === 'notice') {
      closeProcess()
      transcript.append(node)
      return
    }
    // With no turn section at all a reply stays loose; the next thinking/tool block scoops it in.
    if (kind === 'assistant' && processGroup === undefined) {
      transcript.append(node)
      return
    }
    const group = ensureProcess()
    if (kind === 'assistant') {
      group.current = undefined
      group.section.append(node)
      return
    }
    let body = group.current
    if (body === undefined) {
      body = document.createElement('div')
      body.className = 'process-body'
      group.section.append(body)
      group.bodies.push(body)
      group.current = body
    }
    body.append(node)
    setProcessOpen(group, group.preferredOpen === true)
  }

  const CHAT_READ_MAX_LINES = 8
  const CHAT_SEARCH_MAX_LINES = 8
  const CHAT_DIFF_MAX_LINES = 9

  function toolIcon(name) {
    if (name === 'web_search') return icon(GLOBE)
    if (name === 'web_fetch' || name === 'read' || name === 'read_image') return icon(BROWSE)
    switch (classifyTool(name)) {
      case 'bash': return icon(API)
      case 'search': return icon(SEARCH)
      case 'write':
      case 'edit': return icon(EDIT)
      case 'code': return icon(CODE)
      default: return icon(SPARKLE)
    }
  }

  async function writeClipboard(text) {
    // Main-process write: renderer clipboard APIs reject while the ball window
    // rests unfocused ("Document is not focused").
    if (typeof api?.copy === 'function') {
      api.copy(text)
      return true
    }
    if (navigator.clipboard?.writeText !== undefined) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        return false
      }
    }
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {
      copied = false
    }
    area.remove()
    return copied
  }

  function copyToClipboard(text, button) {
    const restore = () => {
      button.textContent = chatLabels.copy
      delete button.dataset.copied
    }
    const done = () => {
      button.textContent = chatLabels.copied
      button.dataset.copied = 'true'
      setTimeout(restore, 1600)
    }
    void writeClipboard(text).then((ok) => {
      if (ok) done()
      else restore()
    })
  }

  /**
   * Icon copy button for message chrome (MessageIconActions): copy glyph,
   * brief check mark once the clipboard write resolves.
   */
  function messageCopyButton(getText) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'msg-copy'
    button.title = chatLabels.copy
    button.append(icon(COPY))
    let revertTimer
    const reset = () => {
      delete button.dataset.copied
      button.title = chatLabels.copy
      button.replaceChildren(icon(COPY))
    }
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      if (button.dataset.copied === 'true') return
      void writeClipboard(getText()).then((ok) => {
        if (!ok) return
        clearTimeout(revertTimer)
        button.dataset.copied = 'true'
        button.title = chatLabels.copied
        button.replaceChildren(icon(CHECK))
        revertTimer = setTimeout(reset, 1200)
      })
    })
    return button
  }

  /** Usage pill text: "12.3K tok", hidden entirely when no usage arrived. */
  function usagePill(node, block) {
    const pill = node.querySelector('.am-usage')
    const total = block.running ? null : tokenUsageTotal(block.usage)
    pill.hidden = total === null
    if (total !== null) {
      pill.textContent = usageText.count(formatTokenCount(total))
      pill.title = usageText.title
    }
  }

  /**
   * Wire a card's own copy button (terminal, read, search) to the text it owns.
   * Cards are rebuilt on every update, so the binding happens at construction;
   * the wired flag keeps the markdown pass from re-binding the button. The
   * reader runs at click time, so the clipboard follows the rows on screen.
   */
  function copyText(button, read) {
    button.dataset.wired = 'true'
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      copyToClipboard(read(), button)
    })
  }

  function wireCopyButtons(root) {
    for (const button of root.querySelectorAll('.cb-copy, .term-copy, .search-copy')) {
      if (button.dataset.wired === 'true') continue
      button.dataset.wired = 'true'
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        const block = button.closest('.cb, .term, .search')
        const code = block?.querySelector('pre')?.textContent ?? ''
        copyToClipboard(code, button)
      })
    }
  }

  function renderMarkdownBody(element, text, { compact = false, live = false } = {}) {
    element.innerHTML = renderMarkdown(text, { compact, copyLabel: chatLabels.copy, live })
    wireCopyButtons(element)
    // Shiki and KaTeX run on settled content only; re-highlighting and
    // re-typesetting every delta is too costly while streaming, and a
    // half-arrived `$` or `\frac{` would flash a typeset error mid-stream.
    if (!live) {
      void upgradeCodeBlocks(element)
      void typesetMath(element)
    }
  }

  function shimmer(element, active) {
    if (active) element.setAttribute('data-text-shimmer', '')
    else element.removeAttribute('data-text-shimmer')
  }

  /** Bounded row list with the primitives' ghost "… N more" expander. */
  function cappedRows(target, rows, cap) {
    target.replaceChildren()
    const show = rows.slice(0, cap)
    for (const row of show) target.append(row)
    if (rows.length <= cap) return
    const hidden = rows.slice(cap)
    const expand = document.createElement('button')
    expand.type = 'button'
    expand.className = 'card-expand'
    expand.textContent = `… ${hidden.length}`
    let open = false
    expand.addEventListener('click', (event) => {
      event.stopPropagation()
      open = !open
      for (const row of hidden) {
        if (open) target.insertBefore(row, expand)
        else row.remove()
      }
      expand.textContent = open ? chatLabels.collapse : `… ${hidden.length}`
    })
    target.append(expand)
  }

  function buildTerminalCard(model) {
    const card = document.createElement('div')
    card.className = 'term'
    card.setAttribute('data-body', 'true')
    const header = document.createElement('div')
    header.className = 'term-header'
    const prompt = document.createElement('div')
    prompt.className = 'term-prompt'
    const line = document.createElement('div')
    line.className = 'term-prompt-line'
    const command = document.createElement('span')
    command.className = 'term-command'
    command.textContent = model.command
    line.append(command)
    const failed = terminalFailed(model)
    const status = document.createElement('span')
    status.className = 'term-status'
    if (model.signal !== undefined) status.textContent = chatLabels.signal(model.signal)
    else if (model.exitCode === undefined || model.exitCode === null) status.textContent = chatLabels.noExitCode
    else {
      status.textContent = chatLabels.exitCode(model.exitCode)
      if (model.exitCode === 0 && !failed) status.setAttribute('data-ok', 'true')
    }
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'term-copy'
    copy.textContent = chatLabels.copy
    prompt.append(line)
    header.append(prompt, status, copy)
    card.append(header)
    const output = document.createElement('div')
    output.className = 'term-output'
    const text = model.output ?? ''
    if (text === '') {
      const empty = document.createElement('div')
      empty.className = 'term-empty'
      empty.textContent = chatLabels.noOutput
      card.append(empty)
    } else {
      for (const row of text.split('\n')) {
        const lineEl = document.createElement('div')
        lineEl.className = 'term-line'
        lineEl.textContent = row
        output.append(lineEl)
      }
      card.append(output)
    }
    copyText(copy, () => terminalCopyText(
      card.querySelector('.term-command')?.textContent ?? '',
      [...card.querySelectorAll('.term-line')].map((line) => line.textContent ?? ''),
    ))
    return card
  }

  function buildDiffCard(model) {
    const card = document.createElement('div')
    card.className = 'diff'
    const body = document.createElement('div')
    body.className = 'diff-body'
    const rows = []
    for (const hunk of model.diffs) {
      const path = document.createElement('div')
      path.className = 'diff-line diff-path'
      path.textContent = hunk.path
      rows.push(path)
      for (const line of diffLines(hunk)) {
        const row = document.createElement('div')
        row.className = `diff-line diff-${line.kind}`
        row.textContent = line.text
        rows.push(row)
      }
    }
    cappedRows(body, rows, CHAT_DIFF_MAX_LINES)
    card.append(body)
    return card
  }

  function buildReadCard(model) {
    const card = document.createElement('div')
    card.className = 'cb'
    card.setAttribute('data-code-lang', model.lang ?? '')
    const bannerWrap = document.createElement('div')
    bannerWrap.className = 'cb-banner-wrap'
    const banner = document.createElement('div')
    banner.className = 'cb-banner'
    banner.setAttribute('data-code-block-banner', '')
    const info = document.createElement('div')
    info.className = 'cb-infostring'
    info.textContent = `${model.label} · ${chatLabels.readWindow(Math.min(model.lines.length, CHAT_READ_MAX_LINES), model.totalLines)}`
    const action = document.createElement('div')
    action.className = 'cb-action'
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'cb-copy'
    copy.textContent = chatLabels.copy
    action.append(copy)
    banner.append(info, action)
    bannerWrap.append(banner)
    card.append(bannerWrap)
    const pre = document.createElement('pre')
    const code = document.createElement('code')
    const rows = model.lines.map((line) => {
      const row = document.createElement('div')
      row.className = 'read-line'
      const gutter = document.createElement('span')
      gutter.className = 'read-gutter'
      gutter.textContent = String(line.number)
      const content = document.createElement('span')
      content.className = 'read-content'
      content.textContent = line.text
      row.append(gutter, content)
      return row
    })
    const gutterWidth = `${String(model.totalLines).length + 1}ch`
    card.style.setProperty('--dsl-read-gutter', gutterWidth)
    cappedRows(code, rows, CHAT_READ_MAX_LINES)
    pre.append(code)
    card.append(pre)
    copyText(copy, () => readCopyText(
      [...card.querySelectorAll('.read-content')].map((content) => content.textContent ?? ''),
    ))
    return card
  }

  function buildSearchCard(cardModel) {
    const card = document.createElement('div')
    card.className = 'search'
    const header = document.createElement('div')
    header.className = 'search-header'
    const summary = document.createElement('div')
    summary.className = 'search-summary'
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'search-copy'
    copy.textContent = chatLabels.copy
    header.append(summary, copy)
    card.append(header)
    const body = document.createElement('div')
    body.className = 'search-body'
    const rows = []
    if (cardModel.kind === 'matches') {
      const shown = cardModel.files.reduce((total, file) => total + file.matches.length, 0)
      summary.textContent = chatLabels.matchesSummary(shown, cardModel.total, cardModel.files.length, cardModel.truncated)
      for (const file of cardModel.files) {
        const group = document.createElement('div')
        group.className = 'search-file-header'
        const path = document.createElement('span')
        path.className = 'search-file-path'
        path.textContent = file.path
        const count = document.createElement('span')
        count.className = 'search-file-count'
        count.textContent = String(file.matches.length)
        group.append(path, count)
        rows.push(group)
        for (const match of file.matches) {
          const line = document.createElement('div')
          line.className = 'search-line'
          const number = document.createElement('span')
          number.className = 'search-line-number'
          number.textContent = `${match.lineNumber}  `
          line.append(number)
          line.append(document.createTextNode(match.line))
          rows.push(line)
        }
      }
    } else {
      summary.textContent = chatLabels.pathsSummary(cardModel.paths.length, cardModel.total, cardModel.truncated)
      for (const path of cardModel.paths) {
        const line = document.createElement('div')
        line.className = 'search-line'
        line.textContent = path
        rows.push(line)
      }
    }
    if (rows.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'search-empty'
      empty.textContent = chatLabels.noResults
      card.append(empty)
    } else {
      cappedRows(body, rows, CHAT_SEARCH_MAX_LINES)
      card.append(body)
    }
    copyText(copy, () => searchCopyText(
      summary.textContent,
      [...card.querySelectorAll('.search-file-path, .search-line')].map((row) => row.textContent ?? ''),
    ))
    return card
  }

  function linkOrText(className, url, label) {
    if (!/^https?:\/\//i.test(url)) return document.createTextNode(label)
    const link = document.createElement('a')
    link.className = className
    link.href = url
    link.textContent = label
    return link
  }

  function buildWebCard(model) {
    const card = document.createElement('div')
    card.className = 'web'
    if (model.kind === 'fetch') {
      const fetch = document.createElement('div')
      fetch.className = 'web-fetch'
      fetch.append(linkOrText('web-fetch-url', model.url, model.url))
      const meta = document.createElement('div')
      meta.className = 'web-fetch-meta'
      const status = document.createElement('span')
      status.className = 'web-status'
      status.textContent = `HTTP ${model.statusCode}`
      meta.append(status)
      if (model.truncated) {
        const truncated = document.createElement('span')
        truncated.className = 'web-truncated'
        truncated.textContent = chatLabels.contentTruncated
        meta.append(truncated)
      }
      fetch.append(meta)
      card.append(fetch)
      return card
    }
    if (model.answer) {
      const answer = document.createElement('div')
      answer.className = 'web-answer'
      renderMarkdownBody(answer, model.answer)
      card.append(answer)
    }
    if (model.sources.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'web-empty'
      empty.textContent = chatLabels.webNoResults
      card.append(empty)
      return card
    }
    const sources = document.createElement('ol')
    sources.className = 'web-sources'
    for (const source of model.sources) {
      const item = document.createElement('li')
      item.className = 'web-source'
      item.append(linkOrText('web-source-link', source.url, source.title !== undefined && source.title !== '' ? source.title : source.url))
      if (source.snippet !== undefined && source.snippet !== '') {
        const snippet = document.createElement('div')
        snippet.className = 'web-snippet'
        snippet.textContent = source.snippet
        item.append(snippet)
      }
      if (source.publishedAt !== undefined && source.publishedAt !== '') {
        const published = document.createElement('div')
        published.className = 'web-published'
        published.textContent = source.publishedAt
        item.append(published)
      }
      sources.append(item)
    }
    card.append(sources)
    if (model.truncated) {
      const truncated = document.createElement('div')
      truncated.className = 'web-truncated'
      truncated.textContent = chatLabels.sourcesTruncated
      card.append(truncated)
    }
    return card
  }

  function buildIoCard(inputText, outputText, isError) {
    const card = document.createElement('div')
    card.className = 'tool-io-card'
    if (inputText !== null) {
      const section = document.createElement('div')
      section.className = 'tool-io-section'
      const label = document.createElement('span')
      label.className = 'tool-io-label'
      label.textContent = chatLabels.input
      const text = document.createElement('span')
      text.className = 'tool-io-text'
      text.textContent = inputText
      section.append(label, text)
      card.append(section)
    }
    if (inputText !== null && outputText !== null) {
      const divider = document.createElement('span')
      divider.className = 'tool-io-divider'
      card.append(divider)
    }
    if (outputText !== null) {
      const section = document.createElement('div')
      section.className = 'tool-io-section'
      const label = document.createElement('span')
      label.className = 'tool-io-label'
      label.textContent = chatLabels.output
      const text = document.createElement('span')
      text.className = 'tool-io-text'
      text.textContent = outputText
      if (isError) text.setAttribute('data-error', 'true')
      section.append(label, text)
      card.append(section)
    }
    return card
  }

  function updateToolNode(node, block) {
    const detail = block.detail
    const name = block.text
    const root = node.querySelector('.tool')
    const variant = classifyTool(name)
    const state = block.running === true
      ? detail?.args ? 'running' : 'preparing'
      : detail?.isError === true ? 'error' : node.dataset.state === 'stopped' ? 'stopped' : 'ok'
    root.dataset.tool = name
    root.dataset.variant = variant
    root.dataset.state = state
    node.dataset.state = state

    node.querySelector('.visually-hidden').textContent = state === 'error' ? messages.failed
      : state === 'stopped' ? messages.stopped
        : state === 'running' || state === 'preparing' ? messages.running
          : ''

    const title = node.querySelector('.tool-title')
    title.textContent = toolTitle(name, messages === zh)
    shimmer(title, state === 'running' || state === 'preparing')

    const meta = parseMeta(detail?.meta)
    const terminal = terminalCardModel(name, detail?.args ?? '', detail?.result ? [{ type: 'text', text: detail.result }] : [])
    const read = terminal === null ? readCardModel(meta, detail?.result ? [{ type: 'text', text: detail.result }] : []) : null
    const search = read === null && terminal === null ? searchCardModel(meta) : null
    const web = search === null && read === null && terminal === null ? webCardModel(meta) : null
    const diff = terminal === null && read === null && search === null && web === null
      ? diffCardModel(name, detail?.args ?? '', detail?.isError === true, meta)
      : null

    const expandable = state !== 'preparing'
      && (Boolean(detail?.args) || Boolean(detail?.result) || terminal !== null || read !== null || search !== null || web !== null || diff !== null)
    const row = node.querySelector('.tool-row')
    root.toggleAttribute('data-expandable', expandable)
    row.toggleAttribute('data-expandable', expandable)
    if (!expandable) {
      root.removeAttribute('data-open')
      row.setAttribute('aria-expanded', 'false')
    }

    let summaryText
    if (state === 'error') {
      const first = firstLineOf(detail?.result ?? '')
      summaryText = first !== '' ? first : summaryFor(name, detail?.args ?? '')
    } else if (state === 'stopped') {
      summaryText = summaryFor(name, detail?.args ?? '')
    } else {
      summaryText = summaryFor(name, detail?.args ?? '')
    }
    const sep = node.querySelector('.tool-sep')
    const summary = node.querySelector('.tool-summary')
    const fileLink = node.querySelector('.tool-file-link')
    const suffix = node.querySelector('.tool-summary-suffix')
    const showCollapsed = summaryText !== '' && state !== 'preparing'
    sep.hidden = !showCollapsed
    summary.hidden = !showCollapsed
    summary.textContent = summaryText
    fileLink.hidden = true
    shimmer(summary, state === 'running')

    if (diff !== null && state !== 'error' && state !== 'stopped') {
      const totals = diffTotals(diff.diffs)
      suffix.hidden = false
      suffix.textContent = `+${totals.added} -${totals.removed}`
      suffix.className = 'tool-summary-suffix tool-diff-stat'
    } else {
      suffix.hidden = true
      suffix.textContent = ''
      suffix.className = 'tool-summary-suffix'
    }

    const bodyWrap = node.querySelector('.tool-body')
    bodyWrap.replaceChildren()
    if (terminal !== null) {
      bodyWrap.className = 'tool-body tool-terminal-body'
      bodyWrap.append(buildTerminalCard(terminal))
    } else if (diff !== null) {
      bodyWrap.className = 'tool-body tool-diff-body'
      bodyWrap.append(buildDiffCard(diff))
    } else if (read !== null) {
      bodyWrap.className = 'tool-body tool-read-body'
      bodyWrap.append(buildReadCard(read))
    } else if (search !== null) {
      bodyWrap.className = 'tool-body tool-search-body'
      bodyWrap.append(buildSearchCard(search.card))
      if (search.recovery !== undefined) {
        const recovery = document.createElement('div')
        recovery.className = 'tool-search-recovery'
        recovery.textContent = search.recovery
        bodyWrap.append(recovery)
      }
    } else if (web !== null) {
      bodyWrap.className = 'tool-body tool-web-body'
      bodyWrap.append(buildWebCard(web))
    } else {
      bodyWrap.className = 'tool-body'
      const input = formatToolBody(variant, detail?.args ?? '')
      const output = detail?.result ? detail.result : null
      if (input !== null || output !== null) {
        bodyWrap.append(buildIoCard(input, output, detail?.isError === true))
      }
    }
    if (processGroup !== undefined) processGroup.tools.add(name)
    refreshProcessLabel(processGroup)
  }

  function parseMeta(text) {
    if (typeof text !== 'string' || text === '') return null
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  }

  function firstLineOf(text) {
    const newline = text.indexOf('\n')
    return newline === -1 ? text : text.slice(0, newline)
  }

  function summaryFor(name, argsRaw) {
    const variant = classifyTool(name)
    const base = deriveSummary(variant, argsRaw)
    if (variant !== 'others') return base
    return base === '' ? name : `${name} · ${base}`
  }

  function createToolNode(block) {
    const node = document.createElement('article')
    node.className = 'block'
    node.dataset.kind = 'tool'
    const root = document.createElement('div')
    root.className = 'tool'
    const status = document.createElement('span')
    status.className = 'visually-hidden'
    const row = document.createElement('div')
    row.className = 'tool-row'
    row.setAttribute('role', 'button')
    row.tabIndex = 0
    row.setAttribute('aria-expanded', 'false')
    const leading = document.createElement('span')
    leading.className = 'tool-leading'
    const idle = document.createElement('span')
    idle.className = 'tool-icon-idle'
    idle.append(toolIcon(block.text))
    const hover = document.createElement('span')
    hover.className = 'tool-chevron-hover'
    hover.append(icon(CHEVRON_DOWN))
    const open = document.createElement('span')
    open.className = 'tool-chevron-open'
    open.append(icon(CHEVRON_UP))
    leading.append(idle, hover, open)
    const title = document.createElement('span')
    title.className = 'tool-title'
    const sep = document.createElement('span')
    sep.className = 'tool-sep'
    sep.setAttribute('aria-hidden', 'true')
    const summary = document.createElement('span')
    summary.className = 'tool-summary'
    const suffix = document.createElement('span')
    suffix.className = 'tool-summary-suffix'
    suffix.hidden = true
    const fileLink = document.createElement('span')
    fileLink.className = 'tool-file-link'
    fileLink.hidden = true
    row.append(leading, title, sep, summary, suffix, fileLink)
    const body = document.createElement('div')
    body.className = 'tool-body'
    root.append(status, row, body)
    node.append(root)
    const toggle = () => {
      if (root.hasAttribute('data-expandable') === false) return
      const isOpen = !root.hasAttribute('data-open')
      root.toggleAttribute('data-open', isOpen)
      row.setAttribute('aria-expanded', String(isOpen))
    }
    row.addEventListener('click', toggle)
    row.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      toggle()
    })
    return node
  }

  /** Per-node raw text the message copy button writes (raw markdown, as Harness). */
  const messageCopyText = new WeakMap()

  function updateAssistantNode(node, block) {
    const body = node.querySelector('.am-body')
    renderMarkdownBody(body, block.text, { live: block.running === true })
    const record = messageCopyText.get(node)
    if (record) record.text = block.text
    const actions = node.querySelector('.am-actions')
    if (actions) actions.hidden = block.running === true
    usagePill(node, block)
    const existing = node.querySelector('.am-stopped')
    if (block.interrupted === true) {
      const chip = existing ?? document.createElement('span')
      chip.className = 'am-stopped'
      chip.textContent = messages.stopped
      if (existing === null) body.append(chip)
    } else {
      existing?.remove()
    }
  }

  /** The notice card's one-line summary: its first non-empty line. */
  function noticeSummary(text) {
    return String(text).split('\n').find((line) => line.trim() !== '') ?? ''
  }

  /**
   * Mark a block as display-only.
   *
   * A translation is shown like any other exchange but is not in the conversation, so the
   * reader needs one visible cue that the model cannot see it. The badge lives inside the
   * block, which keeps it moving with the block through folding and re-renders.
   */
  function syncLocalBadge(node, block) {
    const wanted = block.local === true
    let badge = node.querySelector('.local-badge')
    if (!wanted) {
      badge?.remove()
      return
    }
    if (badge === null) {
      badge = document.createElement('span')
      badge.className = 'local-badge'
      node.append(badge)
    }
    badge.textContent = messages.localBadge
    badge.title = messages.localBadgeTitle
  }

  function userImageKey(image) {
    return `${image.attachmentId}:${image.bytes}`
  }

  function syncUserAttachments(node, images, files) {
    let shots = node.querySelector('.user-shots')
    const validImages = Array.isArray(images) ? images.filter(img => img && typeof img.attachmentId === 'string') : []
    if (validImages.length === 0) {
      if (shots) shots.hidden = true
    } else {
      if (!shots) {
        shots = document.createElement('div')
        shots.className = 'user-shots'
        node.insertBefore(shots, node.querySelector('.user-bubble'))
      }
      shots.hidden = false
      const sig = validImages.map(i => `${i.attachmentId}:${i.bytes}`).join(',')
      if (shots.dataset.sig !== sig) {
        shots.dataset.sig = sig
        shots.replaceChildren()
        for (const img of validImages) {
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className = 'user-shot-mini'
          btn.title = img.name || '预览图片'
          const pic = document.createElement('img')
          pic.alt = img.name || ''
          btn.append(pic)
          btn.addEventListener('click', () => { void api.previewImage?.(img) })
          shots.append(btn)
          if (typeof api.loadImage === 'function') {
            void api.loadImage(img, true).then(src => {
              if (typeof src === 'string' && src !== '') pic.src = src
            })
          }
        }
      }
    }

    let fileRow = node.querySelector('.user-files')
    const validFiles = Array.isArray(files) ? files.filter(f => f && typeof f.path === 'string') : []
    if (validFiles.length === 0) {
      if (fileRow) fileRow.hidden = true
    } else {
      if (!fileRow) {
        fileRow = document.createElement('div')
        fileRow.className = 'user-files'
        node.insertBefore(fileRow, node.querySelector('.user-bubble'))
      }
      fileRow.hidden = false
      const sig = validFiles.map(f => f.path).join('|')
      if (fileRow.dataset.sig !== sig) {
        fileRow.dataset.sig = sig
        fileRow.replaceChildren()
        for (const f of validFiles) {
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className = 'user-file-chip'
          btn.title = `在文件夹中显示：${f.path}`
          const ico = document.createElement('span')
          ico.className = 'user-file-icon'
          ico.replaceChildren(dropFileSvg(f, 12))
          const label = document.createElement('span')
          label.textContent = f.name || f.path
          btn.append(ico, label)
          btn.addEventListener('click', () => { void api.revealPath?.(f.path) })
          fileRow.append(btn)
        }
      }
    }
  }

  function syncUserImage(node, image) {
    const shot = node.querySelector('.user-shot')
    if (shot === null) return
    if (image === null || typeof image !== 'object' || typeof image.attachmentId !== 'string') {
      shot.hidden = true
      userImages.delete(node)
      return
    }
    userImages.set(node, image)
    shot.hidden = false
    const picture = shot.querySelector('img')
    const key = userImageKey(image)
    if (picture.dataset.imageKey === key) return
    picture.dataset.imageKey = key
    picture.removeAttribute('src')
    const cached = userImageSrc.get(key)
    if (cached !== undefined) {
      picture.src = cached
      return
    }
    void api.loadImage?.(image, true).then((src) => {
      if (typeof src !== 'string' || src === '') return
      userImageSrc.set(key, src)
      if (picture.dataset.imageKey === key) picture.src = src
    })
  }

  function upsertBlock(block) {
    if (typeof block?.key !== 'string' || typeof block.text !== 'string') return
    blockData.set(block.key, block)
    let node = blocks.get(block.key)
    if (node === undefined) {
      if (block.kind === 'user') {
        node = document.createElement('div')
        node.className = 'user-row'
        node.dataset.kind = 'user'
        const shot = document.createElement('button')
        shot.type = 'button'
        shot.className = 'user-shot'
        shot.hidden = true
        const picture = document.createElement('img')
        picture.alt = ''
        shot.append(picture)
        shot.addEventListener('click', () => {
          const image = userImages.get(node)
          if (image !== undefined) void api.previewImage?.(image)
        })
        const bubble = document.createElement('div')
        bubble.className = 'user-bubble'
        const actions = document.createElement('div')
        actions.className = 'user-actions'
        actions.append(messageCopyButton(() => bubble.textContent ?? ''))
        node.append(shot, bubble, actions)
      } else if (block.kind === 'notice') {
        node = document.createElement('article')
        node.className = 'block'
        node.dataset.kind = 'notice'
        // Folded like the main window's process cards: one summary line until clicked.
        createThink(node, {
          iconMarkup: SPARKLE,
          title: messages.noticeTitle,
          summary: noticeSummary(block.text),
          body: block.text,
        })
      } else if (block.kind === 'assistant') {
        node = document.createElement('article')
        node.className = 'block'
        node.dataset.kind = 'assistant'
        const root = document.createElement('div')
        root.className = 'am'
        const body = document.createElement('div')
        body.className = 'am-body'
        const actions = document.createElement('div')
        actions.className = 'am-actions'
        actions.hidden = true
        const copyRecord = { text: '' }
        messageCopyText.set(node, copyRecord)
        actions.append(messageCopyButton(() => copyRecord.text))
        const usage = document.createElement('span')
        usage.className = 'am-usage'
        usage.hidden = true
        actions.append(usage)
        root.append(body, actions)
        node.append(root)
      } else if (block.kind === 'tool') {
        node = createToolNode(block)
      } else {
        node = document.createElement('article')
        node.className = 'block'
        node.dataset.kind = 'reasoning'
        createThink(node)
      }
      blocks.set(block.key, node)
      placeBlock(node, block.kind)
      // Late layout inside a block (highlighting, math, an image) must re-anchor the
      // transcript bottom; observing each block catches that without polling.
      transcriptResize.observe(node)
    }
    if (block.kind !== 'tool') node.dataset.state = block.running ? 'running' : 'ok'
    // A local block is display-only: a translation the ball rendered without putting it
    // in the conversation. The badge is what tells the reader the model never saw it.
    node.toggleAttribute('data-local', block.local === true)
    syncLocalBadge(node, block)
    // A folded turn keeps only the final answer visible (Harness turn-process fold).
    node.toggleAttribute('data-response', block.response === true)
    if (block.kind === 'user') {
      node.querySelector('.user-bubble').textContent = block.text
      syncUserImage(node, block.image)
      syncUserAttachments(node, block.images, block.files)
    } else if (block.kind === 'notice') {
      // Settled at creation; nothing per-update.
    } else if (block.kind === 'reasoning') {
      const summary = reasoningSummary(block.text, block.running === true)
      node.querySelector('.think-summary-text').textContent = summary
      const preview = node.querySelector('.think-summary')
      if (block.running) preview.setAttribute('data-streaming', 'true')
      else preview.removeAttribute('data-streaming')
      node.querySelector('.visually-hidden').textContent = block.running ? messages.running : ''
      renderMarkdownBody(node.querySelector('.think-body'), block.text, { compact: true, live: block.running === true })
      syncThinkPreview(node)
    } else if (block.kind === 'tool') {
      updateToolNode(node, block)
    } else {
      updateAssistantNode(node, block)
    }
  }

  /**
   * Transcript events apply in arrival order on one animation frame, so a turn
   * marker never lands before the blocks queued ahead of it. The view follows the
   * newest content while the reader is at the bottom; scrolling up pauses it and
   * brings back the "jump to latest" pill.
   */
  const staged = []
  let stagedFrame

  function positionJumpToLatest() {
    if (jumpToLatest === null || jumpToLatest.hidden) return
    // Offsets are layout values, so the pill keeps its place while the panel scales in
    // or out; getBoundingClientRect would apply that transform twice.
    jumpToLatest.style.right = `${Math.max(12, panel.clientWidth - transcript.offsetLeft - transcript.offsetWidth + 12)}px`
    jumpToLatest.style.bottom = `${Math.max(12, panel.clientHeight - transcript.offsetTop - transcript.offsetHeight + 12)}px`
  }

  function updateJumpToLatest() {
    if (jumpToLatest === null) return
    const overflowing = transcript.scrollHeight > transcript.clientHeight + 1
    jumpToLatest.hidden = !overflowing || followBottom
    if (!jumpToLatest.hidden) positionJumpToLatest()
  }

  function scrollToLatest({ smooth = false } = {}) {
    if (!followBottom) return
    programmaticScrollUntil = performance.now() + (smooth ? 600 : 120)
    transcript.scrollTo({
      top: transcript.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    })
    updateJumpToLatest()
  }

  function scheduleScrollToLatest() {
    if (bottomFrame !== undefined) return
    bottomFrame = requestAnimationFrame(() => {
      bottomFrame = undefined
      if (followBottom) scrollToLatest()
    })
  }

  /** Force the next frames to follow the bottom, even if the reader was scrolled up. */
  function pinToLatest({ smooth = false } = {}) {
    followBottom = true
    updateJumpToLatest()
    if (smooth) scrollToLatest({ smooth: true })
    else scheduleScrollToLatest()
  }

  updateJumpToLatest()

  transcript.addEventListener('scroll', () => {
    if (performance.now() < programmaticScrollUntil) return
    const next = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight <= BOTTOM_EPSILON_PX
    if (next === followBottom) return
    followBottom = next
    updateJumpToLatest()
  }, { passive: true })

  // A block can grow after its frame (Shiki, KaTeX, images, a tool card), and the
  // transcript itself changes size when the composer or the panel grows. Re-anchor on
  // either so a late layout pass cannot leave the newest line below the fold.
  const transcriptResize = new ResizeObserver(() => {
    positionJumpToLatest()
    if (followBottom) scheduleScrollToLatest()
    else updateJumpToLatest()
  })
  transcriptResize.observe(transcript)

  if (jumpToLatest !== null) {
    jumpToLatest.addEventListener('click', () => { pinToLatest() })
  }

  function stage(message) {
    staged.push(message)
    stagedFrame ??= requestAnimationFrame(() => {
      stagedFrame = undefined
      const list = staged.splice(0)
      let forceFollow = false
      for (const item of list) {
        // A card that fails to render must not swallow the rest of the frame.
        try {
          // A user block is something the reader just did: their message, a translation,
          // or the echo of a send. It must be brought into view even if they were reading
          // older content when it arrived.
          if (item.type === 'block' && item.kind === 'user') forceFollow = true
          if (item.type === 'block') upsertBlock(item)
          else if (item.type === 'block-drop') removeBlock(item.key)
          else if (item.type === 'turn') setRunning(item.running === true, item.interrupted === true)
          else if (item.type === 'reset') clearTranscript()
        } catch (error) {
          console.error('dsh-orb: transcript frame item failed', item, error)
        }
      }
      if (forceFollow) followBottom = true
      if (followBottom) scrollToLatest()
      else updateJumpToLatest()
    })
  }

  function removeBlock(key) {
    const node = blocks.get(key)
    if (node === undefined) return
    blocks.delete(key)
    blockData.delete(key)
    transcriptResize.unobserve(node)
    node.remove()
  }

  function renderHistory() {
    historyList.replaceChildren()
    if (historyItems.length === 0) {
      const empty = document.createElement('p')
      empty.className = 'history-empty'
      empty.textContent = messages.historyEmpty
      historyList.append(empty)
      return
    }
    for (const item of historyItems) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = item.sessionId === sessionId ? 'history-row current' : 'history-row'
      button.setAttribute('role', 'option')
      button.setAttribute('aria-selected', String(item.sessionId === sessionId))
      button.textContent = typeof item.title === 'string' && item.title !== '' ? item.title : messages.untitled
      button.addEventListener('click', () => {
        setHistoryOpen(false)
        if (item.sessionId !== sessionId) api.openSession(item.sessionId)
      })
      historyList.append(button)
    }
  }

  function agentStateText(state) {
    if (state === 'completed') return messages.agentDone
    if (state === 'stopped') return messages.agentStopped
    if (state === 'ended') return messages.agentEnded
    return messages.agentRunning
  }

  function agentDurationText(totalMs) {
    const minutes = Math.floor(Math.max(0, totalMs) / 60_000)
    if (minutes < 1) return '<1m'
    if (minutes < 100) return `${minutes}m`
    return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`
  }

  function agentElapsedText(item) {
    const start = typeof item.startedAt === 'number' ? item.startedAt : 0
    const end = item.state === 'running'
      ? Date.now()
      : (typeof item.endedAt === 'number' ? item.endedAt : Date.now())
    return agentDurationText(end - start)
  }

  function agentTip(item) {
    const parts = [`${agentStateText(item.state)} · ${agentElapsedText(item)}`]
    if (typeof item.task === 'string' && item.task !== '') parts.push(item.task)
    if (typeof item.deviceName === 'string' && item.deviceName !== '') parts.push(`${messages.agentDevice}: ${item.deviceName}`)
    if (typeof item.callerTitle === 'string' && item.callerTitle !== '') parts.push(`${messages.agentFrom}: ${item.callerTitle}`)
    if (typeof item.cwd === 'string' && item.cwd !== '') parts.push(`${messages.agentDir}: ${item.cwd}`)
    if (typeof item.outcome === 'string' && item.outcome !== '') parts.push(item.outcome)
    parts.push(item.remote === true ? messages.agentOpenRemote : messages.agentOpen)
    if (item.unread === true) parts.push(item.remote === true ? messages.agentDismissRemote : messages.agentDismiss)
    return parts.join('\n')
  }

  function agentChip(item) {
    // The chip is a row, not a button: a finished stretch carries a second control (the dismiss
    // ×), and a button inside a button is invalid markup and swallows the inner click. So each
    // control is its own button and the row is only the hover target that expands them.
    const chip = document.createElement('div')
    chip.className = 'agent-chip'
    chip.dataset.state = typeof item.state === 'string' ? item.state : 'running'
    chip.dataset.remote = item.remote === true ? 'true' : 'false'
    const color = Number(item.colorIndex)
    chip.style.setProperty('--agent-color', item.remote === true
      ? 'var(--agent-remote)'
      : `var(--agent-c${Number.isFinite(color) ? Math.abs(color) % 4 : 0})`)
    chip.setAttribute('role', 'listitem')
    const status = document.createElement('span')
    status.className = 'agent-chip-status'
    if (item.state === 'completed') {
      status.replaceChildren(icon(CHECK))
    } else if (item.state === 'stopped') {
      status.replaceChildren(icon(AGENT_STOP_ICON))
    } else if (item.state === 'ended') {
      status.replaceChildren(icon(AGENT_ALERT_ICON))
    } else {
      const spinner = document.createElement('span')
      spinner.className = 'agent-spinner'
      status.append(spinner)
    }
    const time = document.createElement('span')
    time.className = 'agent-chip-time'
    time.dataset.state = chip.dataset.state
    time.dataset.startedAt = String(item.startedAt ?? '')
    time.dataset.endedAt = String(item.endedAt ?? '')
    time.textContent = agentElapsedText(item)
    const name = document.createElement('span')
    name.className = 'agent-chip-name'
    name.textContent = typeof item.task === 'string' ? item.task : ''
    const open = document.createElement('button')
    open.type = 'button'
    open.className = 'agent-chip-open'
    open.title = agentTip(item)
    open.setAttribute('aria-label', `${agentStateText(item.state)}: ${name.textContent}`)
    open.append(status, time, name)
    open.addEventListener('click', () => {
      if (typeof item.sessionId === 'string') api.openAgent?.(item.sessionId)
    })
    chip.append(open)
    // Only a finished stretch can be dismissed: while it runs, the chip is the only trace of the
    // task. The × sits where the unread marker used to be, which is why it replaces it.
    if (item.unread === true) {
      chip.dataset.dismiss = 'true'
      const dismiss = document.createElement('button')
      dismiss.type = 'button'
      dismiss.className = 'agent-chip-dismiss'
      const dismissLabel = item.remote === true ? messages.agentDismissRemote : messages.agentDismiss
      dismiss.title = dismissLabel
      dismiss.setAttribute('aria-label', dismissLabel)
      dismiss.append(icon(CLOSE, 12))
      dismiss.addEventListener('click', () => {
        if (typeof item.sessionId === 'string') api.dismissAgent?.(item.sessionId)
      })
      chip.append(dismiss)
    }
    return chip
  }

  function renderAgentStrip() {
    if (agentStrip === null) return
    agentStrip.replaceChildren()
    const visible = expanded && agentItems.length > 0
    agentStrip.hidden = !visible
    // The reserved strip width lives in the host while the chips live here, and the two
    // travel on different messages: if they disagree (a state message can be missed across
    // a page load), the panel would sit over the chips or leave a gap beside them. Ask the
    // host for the geometry it actually applied. Checked even while the strip is hidden,
    // because the reservation follows the chip list, not the panel.
    if (document.body.classList.contains('has-strip') !== (agentItems.length > 0)) void syncStrip()
    if (!visible) {
      stopAgentClock()
      return
    }
    for (const item of agentItems) agentStrip.append(agentChip(item))
    startAgentClock()
  }

  /** Re-apply the host's current geometry, so a missed state message heals on the spot. */
  async function syncStrip() {
    try {
      const state = await api.syncStrip?.()
      if (state !== null && typeof state === 'object') applyDirection(state)
    } catch {
      // The host is gone; the strip stays as it is until the next expand.
    }
  }

  function startAgentClock() {
    stopAgentClock()
    agentClock = setInterval(refreshAgentTimes, 1000)
  }

  function stopAgentClock() {
    if (agentClock === undefined) return
    clearInterval(agentClock)
    agentClock = undefined
  }

  function refreshAgentTimes() {
    if (agentStrip === null) return
    for (const time of agentStrip.querySelectorAll('.agent-chip-time')) {
      const start = Number(time.dataset.startedAt)
      const endedAt = Number(time.dataset.endedAt)
      const end = time.dataset.state === 'running' || !Number.isFinite(endedAt) || endedAt <= 0
        ? Date.now()
        : endedAt
      time.textContent = agentDurationText(end - (Number.isFinite(start) ? start : 0))
    }
  }

  function sortAgentItems(items) {
    items.sort((left, right) => {
      const leftRunning = left.state === 'running'
      const rightRunning = right.state === 'running'
      if (leftRunning !== rightRunning) return leftRunning ? -1 : 1
      if (leftRunning) return (left.startedAt ?? 0) - (right.startedAt ?? 0)
      return (right.endedAt ?? 0) - (left.endedAt ?? 0)
    })
    return items
  }

  function clearTranscript() {
    stopProcessClock()
    processGroup = undefined
    for (const node of blocks.values()) transcriptResize.unobserve(node)
    blocks.clear()
    blockData.clear()
    transcript.replaceChildren()
    // A fresh conversation opens on its latest message, not on whatever scroll offset
    // the previous transcript happened to have.
    followBottom = true
    programmaticScrollUntil = 0
    updateJumpToLatest()
    pending = undefined
    pendingApproval = undefined
    clearLassoChip(true)
    setLassoing(false)
    syncQuestion()
    syncApproval()
    // A switch can land while the previous conversation's turn was still running: the host sends
    // `turn: false` right behind this, but the lock must not outlive the transcript it described.
    setRunning(false)
  }

  function setHistoryOpen(next) {
    historyOpen = next
    historyList.hidden = !historyOpen
    historyButton.setAttribute('aria-pressed', String(historyOpen))
    if (historyOpen) {
      renderHistory()
      api.requestHistory()
      setPermissionOpen(false)
    }
    syncQuestion()
    syncApproval()
  }

  function setPermissionOpen(next) {
    permissionOpen = next
    permissionMenu.hidden = !permissionOpen
    permissionButton.setAttribute('aria-expanded', String(permissionOpen))
  }

  function renderPermission() {
    permissionLabel.textContent = permissionText(permission)
    for (const option of permissionMenu.querySelectorAll('button')) {
      option.setAttribute('aria-selected', String(option.dataset.preset === permission))
    }
  }

  function syncContinue() {
    const draft = pending.drafts[pending.index]
    questionContinue.textContent = pending.index === pending.questions.length - 1
      ? messages.submit
      : messages.next
    questionContinue.disabled = pending.busy || !draftAnswered(draft)
    questionSkip.disabled = pending.busy
    questionCancel.disabled = pending.busy
    questionPrev.disabled = pending.busy || pending.index === 0
    questionNextNav.disabled = pending.busy || pending.index === pending.questions.length - 1
    questionCustom.disabled = pending.busy
    questionCustom.hidden = false
    questionCustom.placeholder = messages.custom
    if (document.activeElement !== questionCustom) questionCustom.value = draft.custom
  }

  function renderQuestion() {
    const item = pending.questions[pending.index]
    const draft = pending.drafts[pending.index]
    const hasHeader = typeof item.header === 'string' && item.header !== ''
    questionEyebrow.hidden = !hasHeader
    questionEyebrow.textContent = hasHeader ? item.header : ''
    questionTitle.textContent = item.question
    const hasDetail = typeof item.detail === 'string' && item.detail !== ''
    questionDetail.hidden = !hasDetail
    questionDetail.textContent = hasDetail ? item.detail : ''
    questionOptions.replaceChildren()
    const options = item.options ?? []
    questionOptions.setAttribute('role', item.multiSelect === true ? 'group' : 'radiogroup')
    for (const [optionIndex, option] of options.entries()) {
      const selected = draft.selected.includes(option.label)
      const display = parseRecommendedLabel(option.label)
      const button = document.createElement('button')
      button.type = 'button'
      button.className = selected ? 'question-option selected' : 'question-option'
      button.setAttribute('role', item.multiSelect === true ? 'checkbox' : 'radio')
      button.setAttribute('aria-checked', String(selected))
      button.disabled = pending.busy
      const mark = document.createElement('span')
      mark.className = 'question-option-mark'
      mark.textContent = item.multiSelect === true ? (selected ? '\u2713' : '') : String(optionIndex + 1)
      const copy = document.createElement('span')
      copy.className = 'question-option-copy'
      const label = document.createElement('span')
      label.className = 'question-option-label'
      label.textContent = display.label
      copy.append(label)
      if (display.recommended) {
        const badge = document.createElement('span')
        badge.className = 'question-recommended'
        badge.textContent = messages.recommended
        copy.append(badge)
      }
      if (typeof option.description === 'string' && option.description !== '') {
        const description = document.createElement('span')
        description.className = 'question-option-description'
        description.textContent = option.description
        copy.append(description)
      }
      button.append(mark, copy)
      button.addEventListener('click', () => { chooseOption(option.label) })
      questionOptions.append(button)
    }
    questionPager.hidden = pending.questions.length <= 1
    questionProgress.textContent = `${String(pending.index + 1)} / ${String(pending.questions.length)}`
    const hasError = typeof pending.error === 'string' && pending.error !== ''
    questionError.hidden = !hasError
    questionError.textContent = hasError ? pending.error : ''
    syncContinue()
  }

  function syncQuestion() {
    const showCard = pending !== undefined && !historyOpen
    document.body.classList.toggle('asking', pending !== undefined)
    questionRoot.hidden = !showCard
    transcript.hidden = historyOpen
    if (showCard) renderQuestion()
    syncGif()
  }

  function chooseOption(label) {
    if (pending === undefined || pending.busy) return
    const item = pending.questions[pending.index]
    const draft = pending.drafts[pending.index]
    if (item.multiSelect === true) {
      draft.selected = draft.selected.includes(label)
        ? draft.selected.filter((entry) => entry !== label)
        : [...draft.selected, label]
    } else {
      draft.selected = [label]
      draft.custom = ''
      if (pending.index < pending.questions.length - 1) pending.index += 1
    }
    draft.skipped = false
    pending.error = undefined
    renderQuestion()
  }

  function submitPending() {
    const missing = pending.drafts.findIndex((draft) => !draftCompleted(draft))
    if (missing >= 0) {
      pending.index = missing
      pending.error = messages.incomplete
      renderQuestion()
      return
    }
    pending.busy = true
    pending.error = undefined
    renderQuestion()
    api.answerQuestion(pending.id, buildAnswer(pending.questions, pending.drafts).answers)
  }

  function continueFlow() {
    if (pending === undefined || pending.busy) return
    const draft = pending.drafts[pending.index]
    if (!draftAnswered(draft)) {
      pending.error = messages.unanswered
      renderQuestion()
      return
    }
    if (pending.index < pending.questions.length - 1) {
      pending.index += 1
      pending.error = undefined
      renderQuestion()
      return
    }
    submitPending()
  }

  function skipQuestion() {
    if (pending === undefined || pending.busy) return
    pending.drafts[pending.index] = { selected: [], custom: '', skipped: true }
    pending.error = undefined
    if (pending.index < pending.questions.length - 1) {
      pending.index += 1
      renderQuestion()
      return
    }
    submitPending()
  }

  function cancelQuestion() {
    if (pending === undefined || pending.busy) return
    pending.busy = true
    pending.error = undefined
    renderQuestion()
    api.cancelQuestion(pending.id)
  }

  function showQuestion(payload) {
    if (!payload || typeof payload.id !== 'string' || !Array.isArray(payload.questions) || payload.questions.length === 0) return
    if (pending?.id === payload.id) {
      syncQuestion()
      return
    }
    pending = { id: payload.id, questions: payload.questions, drafts: emptyDrafts(payload.questions), index: 0, busy: false }
    setHistoryOpen(false)
    syncQuestion()
    renderVoiceMeter()
    void setExpanded(true)
  }

  function clearQuestion(id) {
    if (pending === undefined || pending.id !== id) return
    pending = undefined
    syncQuestion()
    renderVoiceMeter()
  }

  function syncApproval() {
    const showCard = pendingApproval !== undefined && !historyOpen
    document.body.classList.toggle('approving', pendingApproval !== undefined)
    approvalRoot.hidden = !showCard
    transcript.hidden = historyOpen
    if (showCard) renderApproval()
    syncGif()
  }

  function renderApproval() {
    const card = pendingApproval
    if (card === undefined) return
    approvalTitle.textContent = typeof card.title === 'string' ? card.title : messages.approvalEyebrow
    approvalPurpose.textContent = typeof card.purpose === 'string' ? card.purpose : ''
    approvalDevice.textContent = typeof card.device === 'string' && card.device !== '' ? card.device : '—'
    approvalOperation.textContent = typeof card.operation === 'string' && card.operation !== '' ? card.operation : '—'
    approvalTarget.textContent = typeof card.target === 'string' ? card.target : ''
    const extra = typeof card.extra === 'string' ? card.extra : ''
    approvalExtraRow.hidden = extra === ''
    approvalExtra.textContent = extra
    const hasError = typeof card.error === 'string' && card.error !== ''
    approvalError.hidden = !hasError
    approvalError.textContent = hasError ? card.error : ''
    approvalAllow.disabled = card.busy === true
    approvalReject.disabled = card.busy === true
  }

  function showApproval(payload) {
    if (!payload || typeof payload.id !== 'string') return
    if (pendingApproval?.id === payload.id) {
      syncApproval()
      return
    }
    pendingApproval = {
      id: payload.id,
      title: payload.title,
      purpose: payload.purpose,
      device: payload.device,
      operation: payload.operation,
      target: payload.target,
      extra: payload.extra,
      busy: false,
    }
    setHistoryOpen(false)
    syncApproval()
    renderVoiceMeter()
    void setExpanded(true)
  }

  function answerApproval(outcome) {
    if (pendingApproval === undefined || pendingApproval.busy) return
    pendingApproval.busy = true
    renderApproval()
    api.answerApproval(pendingApproval.id, outcome)
  }

  function clearApproval(id) {
    if (pendingApproval === undefined || pendingApproval.id !== id) return
    pendingApproval = undefined
    syncApproval()
    renderVoiceMeter()
  }

  function isPrimaryButton(event) {
    return event.button === 0
  }

  function primaryButtonHeld(event) {
    return (event.buttons & 1) === 1
  }

  document.body.addEventListener('pointerenter', (event) => {
    pointerInside = true
    dockPointerInside = true
    // A dropped pointerup (capture stolen, window hidden mid-gesture) would leave the
    // press flags stuck and the panel permanently unable to expand. Only a reported
    // "no buttons" counts: an absent field must not end a live drag.
    if (pointerHeld && typeof event.buttons === 'number' && event.buttons === 0) void finishGesture()
    syncExpand()
  })
  document.body.addEventListener('pointerleave', () => {
    pointerInside = false
    dockPointerInside = false
    suppressExpand = false
    if (pointerHeld || dragging) return
    scheduleCollapse()
  })

  ball.addEventListener('pointerdown', (event) => {
    if (!isPrimaryButton(event)) return
    dragging = false
    skipClick = false
    beginPointer(ball, event)
    api.dragPress()
  })
  ball.addEventListener('pointermove', (event) => {
    if (!ownsPointer(event)) return
    if (!primaryButtonHeld(event)) {
      void finishGesture()
      return
    }
    if (!dragging) {
      if (Math.hypot(event.clientX - pressAt.x, event.clientY - pressAt.y) <= 4) return
      startBallDrag()
    }
    api.dragMove(!(running || asking()))
  })
  ball.addEventListener('pointerup', async (event) => {
    if (!isPrimaryButton(event)) {
      void finishGesture()
      return
    }
    const dragged = await finishGesture()
    if (dragged || skipClick) {
      skipClick = false
      return
    }
    assignPinned(!pinned)
    if (pinned) await setExpanded(true)
  })
  ball.addEventListener('pointercancel', () => { void finishGesture() })
  ball.addEventListener('lostpointercapture', () => { void finishGesture() })

  dockTab.addEventListener('pointerdown', (event) => {
    if (!isPrimaryButton(event)) return
    dragging = false
    skipClick = true
    beginPointer(dockTab, event)
  })
  dockTab.addEventListener('pointermove', (event) => {
    if (!ownsPointer(event) || docked === undefined) return
    if (!primaryButtonHeld(event)) {
      void finishGesture()
      return
    }
    const pulled = docked === 'right' ? pressAt.x - event.clientX : event.clientX - pressAt.x
    if (pulled <= DOCK_DRAG_OFF_PX) return
    dragging = true
    void unsnapDocked()
  })
  dockTab.addEventListener('pointerup', () => { void finishGesture() })
  dockTab.addEventListener('pointercancel', () => { void finishGesture() })
  dockTab.addEventListener('lostpointercapture', () => { void finishGesture() })

  const selectionChip = document.querySelector('#selection-chip')
  const selectionChipText = document.querySelector('#selection-chip-text')
  const selectionChipDismiss = document.querySelector('#selection-chip-dismiss')
  selectionChipDismiss.textContent = '\u00d7'
  const lassoBall = document.querySelector('#lasso-ball')
  const lassoBalance = document.querySelector('#lasso-balance')
  const lassoChip = document.querySelector('#lasso-chip')
  const lassoChipImage = document.querySelector('#lasso-chip-image')
  const lassoChipTitle = document.querySelector('#lasso-chip-title')
  const lassoChipMeta = document.querySelector('#lasso-chip-meta')
  const lassoChipDismiss = document.querySelector('#lasso-chip-dismiss')
  lassoChipDismiss.textContent = '\u00d7'
  const tccGate = document.querySelector('#tcc-gate')
  const tccDismiss = document.querySelector('#tcc-dismiss')
  const tccTitle = document.querySelector('#tcc-title')
  const tccApp = document.querySelector('#tcc-app')
  const tccScreenStatus = document.querySelector('#tcc-screen-status')
  const tccScreenOpen = document.querySelector('#tcc-screen-open')
  const tccAccessibilityStatus = document.querySelector('#tcc-accessibility-status')
  const tccAccessibilityOpen = document.querySelector('#tcc-accessibility-open')
  const tccFooter = document.querySelector('#tcc-footer')
  const tccLater = document.querySelector('#tcc-later')
  tccDismiss.textContent = '\u00d7'
  document.querySelector('#tcc-relaunch').hidden = true

  function setAttachedSelection(text) {
    attachedSelection = text
    const show = text !== ''
    selectionChip.hidden = !show
    document.body.classList.toggle('has-selection-chip', show)
    selectionChipText.textContent = text
    syncGif()
  }

  function syncLassoBall() {
    const button = document.querySelector('#lasso-ball')
    if (button === null) return
    const hidden = !lassoEnabled
    const disabled = hidden || running || asking() || tccGateVisible || lassoActive
    const wasHidden = button.classList.contains('is-hidden')
    button.classList.toggle('is-hidden', hidden)
    button.setAttribute('aria-hidden', String(hidden))
    button.classList.toggle('disabled', disabled)
    button.setAttribute('aria-disabled', String(disabled))
    // A re-enabled handle may have missed a window resize while it was display:none.
    if (wasHidden && !hidden) requestAnimationFrame(() => { syncLassoSatellitePosition() })
  }

  function readLassoSatellite(payload) {
    if (payload === null || typeof payload !== 'object') return undefined
    const length = payload.length
    return {
      skin: LASSO_SKINS.includes(payload.skin) ? payload.skin : 'classic',
      position: LASSO_POSITIONS.includes(payload.position) ? payload.position : 'bottom-right',
      length: typeof length === 'number' && Number.isFinite(length)
        ? Math.min(LASSO_MAX_LENGTH, Math.max(LASSO_MIN_LENGTH, Math.round(length)))
        : LASSO_MIN_LENGTH,
      balance: typeof payload.balance === 'boolean' ? payload.balance : true,
      balanceText: typeof payload.balanceText === 'string' && payload.balanceText !== '' ? payload.balanceText : null,
    }
  }

  /** Apply the chosen skin, length, balance, and rim position to the lasso handle. */
  function syncLassoSatellite() {
    if (lassoBall === null) return
    const showBalance = lassoSatellite.balance && lassoSatellite.balanceText !== null
    lassoBall.dataset.skin = lassoSatellite.skin
    lassoBall.classList.toggle('has-balance', showBalance)
    lassoBalance.textContent = showBalance ? lassoSatellite.balanceText : ''
    if (showBalance) {
      lassoBall.style.width = ''
      lassoBall.style.minWidth = `${lassoSatellite.length}px`
      lassoBall.style.maxWidth = `${LASSO_BALANCE_MAX_WIDTH}px`
      lassoBall.style.padding = ''
    } else {
      lassoBall.style.width = `${lassoSatellite.length}px`
      lassoBall.style.minWidth = ''
      lassoBall.style.maxWidth = ''
      lassoBall.style.padding = '0'
    }
    lassoBall.style.backgroundImage = lassoSatellite.skin === 'avatar'
      ? `url("${avatarSrc.replaceAll('"', '%22')}")`
      : ''
    lassoBall.setAttribute('aria-label', showBalance
      ? `${messages.lassoTitle} · ${lassoSatellite.balanceText}`
      : messages.lassoTitle)
    syncLassoSatellitePosition()
  }

  /**
   * Put the handle on the main ball's rim. The ball moves inside the window as the
   * panel expands to one side, so this reads the live ball rect instead of relying
   * on the static right/bottom corner rules.
   */
  function syncLassoSatellitePosition() {
    if (lassoBall === null || ball === null) return
    const width = lassoBall.offsetWidth || lassoSatellite.length
    const height = lassoBall.offsetHeight || LASSO_MIN_LENGTH
    const direction = LASSO_DIRECTIONS[lassoSatellite.position] ?? LASSO_DIRECTIONS['bottom-right']
    const rect = ball.getBoundingClientRect()
    const radius = rect.width / 2
    const targetX = rect.left + rect.width / 2 + direction[0] * radius
    const targetY = rect.top + rect.height / 2 + direction[1] * radius
    const maxLeft = Math.max(2, window.innerWidth - width - 2)
    const maxTop = Math.max(2, window.innerHeight - height - 2)
    lassoBall.style.left = `${Math.min(maxLeft, Math.max(2, targetX - width / 2))}px`
    lassoBall.style.top = `${Math.min(maxTop, Math.max(2, targetY - height / 2))}px`
    lassoBall.style.right = 'auto'
    lassoBall.style.bottom = 'auto'
  }

  function setLassoing(next) {
    document.body.classList.toggle('lassoing', next)
  }

  function clearLassoChip(notifyHost = false) {
    if (attachedLasso !== undefined && notifyHost && typeof api.lassoDismiss === 'function') {
      api.lassoDismiss(attachedLasso.selectionId)
    }
    attachedLasso = undefined
    lassoChip.hidden = true
    lassoChipImage.removeAttribute('src')
    document.body.classList.remove('has-lasso-chip')
    syncGif()
    syncLassoBall()
  }

  function setLassoChip(payload) {
    if (payload === null || typeof payload !== 'object') return
    if (typeof payload.selectionId !== 'string' || typeof payload.image !== 'object' || payload.image === null) return
    attachedLasso = payload
    lassoChip.hidden = false
    document.body.classList.add('has-lasso-chip')
    lassoChipTitle.textContent = messages.lassoTitle
    const width = typeof payload.size?.width === 'number' ? Math.round(payload.size.width) : Math.round(payload.image.width ?? 0)
    const height = typeof payload.size?.height === 'number' ? Math.round(payload.size.height) : Math.round(payload.image.height ?? 0)
    lassoChipMeta.textContent = messages.lassoMeta.replace('{w}', String(width)).replace('{h}', String(height))
    lassoChipImage.removeAttribute('src')
    const selectionId = payload.selectionId
    void api.loadImage?.(payload.image, true).then((src) => {
      if (attachedLasso?.selectionId === selectionId && typeof src === 'string' && src !== '') {
        lassoChipImage.src = src
      }
    })
    syncGif()
    syncLassoBall()
  }

  function tccReady(tccStatus) {
    return tccStatus == null || tccStatus.applicable === false
      || (tccStatus.screen === 'granted' && tccStatus.accessibility === 'granted')
  }

  function tccStatusLabel(state) {
    if (state === 'granted') return messages.tccStatusGranted
    if (state === 'needsRelaunch') return messages.tccStatusNeedsRelaunch
    return messages.tccStatusMissing
  }

  function hideTccGate() {
    tccGateVisible = false
    tccGate.hidden = true
    document.body.classList.remove('tcc-gating')
    syncGif()
  }

  function showTccGate(tccStatus) {
    tccGateVisible = true
    lastTccStatus = tccStatus
    const name = typeof tccStatus.appName === 'string' ? tccStatus.appName : ''
    tccApp.textContent = messages.tccAppHint.replaceAll('{name}', name)
    tccFooter.textContent = messages.tccFooter.replaceAll('{name}', name)
    tccScreenStatus.textContent = tccStatusLabel(tccStatus.screen)
    tccAccessibilityStatus.textContent = tccStatusLabel(tccStatus.accessibility)
    tccScreenOpen.hidden = tccStatus.screen === 'granted'
    tccAccessibilityOpen.hidden = tccStatus.accessibility === 'granted'
    tccGate.hidden = false
    document.body.classList.add('tcc-gating')
    syncGif()
  }

  async function refreshTccGate(options = {}) {
    if (typeof api.tccStatus !== 'function') return true
    let tccStatus
    try {
      tccStatus = await api.tccStatus()
    } catch {
      return true
    }
    if (tccReady(tccStatus)) {
      hideTccGate()
      return true
    }
    if (options.forceShow || tccGateVisible) showTccGate(tccStatus)
    return false
  }

  async function openTccRight(right) {
    if (typeof api.openTcc !== 'function') return
    let tccStatus
    try {
      tccStatus = await api.openTcc(right)
    } catch {
      return
    }
    if (tccReady(tccStatus)) hideTccGate()
    else showTccGate(tccStatus)
  }

  composer.addEventListener('submit', (event) => {
    event.preventDefault()
    void submitComposer()
  })
  async function submitComposer() {
    const text = promptText(prompt).trim()
    const filePaths = stagedFiles.map(item => item.path)
    if (text === '') {
      if (filePaths.length > 0) showHint('请输入想对附件做什么')
      return
    }
    if (text.length > PROMPT_LIMIT) {
      status.textContent = messages.tooLong
      return
    }
    const ready = await refreshTccGate({ forceShow: true })
    if (!ready) {
      await setExpanded(true)
      return
    }
    const payload = composeSend(text, attachedSelection)
    const lassoId = attachedLasso?.selectionId
    clearPrompt()
    setAttachedSelection('')
    clearLassoChip()
    if (filePaths.length > 0) clearStagedFiles()
    setHistoryOpen(false)
    setPermissionOpen(false)
    pinToLatest()
    api.send(payload, lassoId, filePaths.length > 0 ? filePaths : undefined)
  }
  prompt.addEventListener('input', () => {
    syncComposerHeight()
    if (typeof api.reportActivity === 'function') api.reportActivity()
  })
  prompt.addEventListener('keydown', (event) => {
    if (typeof api.reportActivity === 'function') api.reportActivity()
    if (event.key !== 'Enter' || event.shiftKey || isComposing(event)) return
    event.preventDefault()
    if (typeof composer.requestSubmit === 'function') composer.requestSubmit()
    else composer.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  prompt.addEventListener('paste', (event) => {
    event.preventDefault()
    insertPlainText(prompt, event.clipboardData?.getData('text/plain') ?? '')
    syncComposerHeight()
    if (typeof api.reportActivity === 'function') api.reportActivity()
  })
  // Clicking into the input pins the panel, so a draft survives the pointer leaving.
  prompt.addEventListener('click', () => { pinBall() })
  composer.addEventListener('click', (event) => {
    if (event.target === composer) {
      prompt.focus()
      pinBall()
    }
  })

  for (const preset of PERMISSION_PRESETS) {
    const item = document.createElement('li')
    const option = document.createElement('button')
    option.type = 'button'
    option.dataset.preset = preset
    option.setAttribute('role', 'option')
    option.textContent = permissionText(preset)
    option.addEventListener('click', () => {
      permission = preset
      setPermissionOpen(false)
      renderPermission()
      api.setPermission(preset)
    })
    item.append(option)
    permissionMenu.append(item)
  }
  renderPermission()
  permissionButton.addEventListener('click', (event) => {
    event.stopPropagation()
    setHistoryOpen(false)
    setPermissionOpen(!permissionOpen)
  })
  document.addEventListener('pointerdown', (event) => {
    if (permissionRoot.contains(event.target)) return
    setPermissionOpen(false)
  })
  historyButton.addEventListener('click', () => {
    if (workLocked) {
      showHint(messages.workLocked)
      return
    }
    setHistoryOpen(!historyOpen)
  })
  newConversation.addEventListener('click', () => {
    if (workLocked) {
      showHint(messages.workLocked)
      return
    }
    setHistoryOpen(false)
    setPermissionOpen(false)
    api.newSession()
    prompt.focus()
  })
  stop.addEventListener('click', () => { api.stop() })
  questionCancel.addEventListener('click', cancelQuestion)
  questionSkip.addEventListener('click', skipQuestion)
  questionContinue.addEventListener('click', continueFlow)
  approvalAllow.addEventListener('click', () => { answerApproval('allowed-once') })
  approvalReject.addEventListener('click', () => { answerApproval('rejected') })
  questionPrev.addEventListener('click', () => {
    if (pending === undefined || pending.busy || pending.index === 0) return
    pending.index -= 1
    pending.error = undefined
    renderQuestion()
  })
  questionNextNav.addEventListener('click', () => {
    if (pending === undefined || pending.busy || pending.index === pending.questions.length - 1) return
    pending.index += 1
    pending.error = undefined
    renderQuestion()
  })
  questionCustom.addEventListener('input', () => {
    if (pending === undefined || pending.busy) return
    const item = pending.questions[pending.index]
    const draft = pending.drafts[pending.index]
    draft.custom = questionCustom.value
    draft.skipped = false
    if (item.multiSelect !== true) draft.selected = []
    pending.error = undefined
    questionError.hidden = true
    syncContinue()
  })
  questionCustom.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || isComposing(event)) return
    event.preventDefault()
    continueFlow()
  })

  api.onBlock((block) => { stage(block) })
  api.onBlockDrop((key) => { stage({ type: 'block-drop', key }) })
  api.onTurn((turn) => { stage({ type: 'turn', ...(turn ?? {}) }) })
  api.onSession((id) => { sessionId = typeof id === 'string' ? id : '' })
  api.onHistory((items) => {
    historyItems = Array.isArray(items) ? items : []
    if (historyOpen) renderHistory()
  })
  api.onAgents?.((items) => {
    agentItems = sortAgentItems(Array.isArray(items)
      ? items.filter((item) => item !== null && typeof item === 'object' && typeof item.sessionId === 'string')
      : [])
    renderAgentStrip()
  })
  api.onExpandState?.((state) => {
    if (state !== null && typeof state === 'object') applyDirection(state)
  })
  api.onPermission((preset) => {
    if (typeof preset !== 'string') return
    permission = preset
    renderPermission()
  })
  api.onReset(() => {
    stage({ type: 'reset' })
  })
  api.onPin?.(() => { void pinFromHost() })
  api.onRemoteOrb?.((payload) => {
    if (payload?.action === 'pin') {
      if (expanded && docked === undefined) {
        prompt.blur()
        assignPinned(false)
        void setExpanded(false, true)
        return
      }
      void showWorkPanel().then(() => { prompt.focus() })
      return
    }
    if (payload?.action === 'send' && typeof payload.text === 'string' && payload.text.trim() !== '') {
      void showWorkPanel().then(() => acceptVoicePrompt(payload.text))
      return
    }
    void showWorkPanel().then(() => {
      prompt.focus()
      if (payload?.action === 'draft' && typeof payload.text === 'string' && payload.text !== '') {
        // Move caret to end of existing draft so remote voice appends cleanly
        // without auto-submitting (user taps Enter on the remote when ready).
        const sel = window.getSelection()
        if (sel) {
          const range = document.createRange()
          range.selectNodeContents(prompt)
          range.collapse(false)
          sel.removeAllRanges()
          sel.addRange(range)
        }
        insertPlainText(prompt, payload.text)
        syncComposerHeight()
        if (typeof api.reportActivity === 'function') api.reportActivity()
      }
    })
  })
  api.onUnpin?.(() => { unpinFromHost() })
  api.onVoiceHold?.((hold) => { applyVoiceHold(hold) })
  api.onVoiceMode?.((mode) => {
    const next = mode === 'command' || mode === 'interject' ? mode : 'off'
    if (voiceMode === 'off' && next !== 'off') voiceLevel = 0
    if (next === 'off') voiceSpeech = false
    voiceMode = next
    renderVoiceMeter()
  })
  api.onVoiceLevel?.((level) => {
    if (typeof level !== 'number' || !Number.isFinite(level)) return
    voiceLevel = Math.max(0, Math.min(1, level))
    const listening = voiceMode === 'command' || voiceMode === 'interject'
    if (listening) renderVoiceMeter()
  })
  api.onVoiceSpeech?.((open) => {
    voiceSpeech = open === true
    renderVoiceMeter()
  })
  api.onVoicePrompt?.((text) => { void acceptVoicePrompt(text) })
  api.onAttach((text) => {
    if (typeof text !== 'string' || text === '') return
    // "Send to Agent" is the user asking to talk to it, so this must land where a turn does:
    // expanded *and* pinned. Pinning is what opens voice input, so the user can speak straight
    // away without touching the ball again; it also keeps the panel from collapsing as soon as
    // the pointer leaves. showWorkPanel also lifts a docked ball off the screen edge, which a
    // bare setExpanded would skip and leave the panel misplaced.
    void showWorkPanel().then(() => {
      setAttachedSelection(text)
      prompt.focus()
    })
  })
  selectionChipDismiss.addEventListener('click', () => { setAttachedSelection('') })
  api.onLassoAttach?.((payload) => {
    setLassoing(false)
    void showWorkPanel().then(() => {
      setLassoChip(payload)
      prompt.focus()
    })
  })
  api.onLassoDone?.(() => {
    setLassoing(false)
    syncGif()
    syncLassoBall()
    if (!pinned && !pointerInside) scheduleCollapse()
  })
  api.onLassoReject?.(() => {
    setLassoing(false)
    showHint(messages.lassoReject)
    syncGif()
    syncLassoBall()
    if (!pinned && !pointerInside) scheduleCollapse()
  })
  api.onLassoEnabled?.((enabled) => {
    lassoEnabled = enabled === true
    syncLassoBall()
  })
  api.onLassoSatellite?.((payload) => {
    const next = readLassoSatellite(payload)
    if (next === undefined) return
    lassoSatellite = next
    syncLassoSatellite()
  })
  lassoChipDismiss.addEventListener('click', () => { clearLassoChip(true) })
  lassoChipImage.addEventListener('click', () => {
    if (attachedLasso !== undefined && typeof api.previewImage === 'function') {
      void api.previewImage(attachedLasso.image)
    }
  })

  /**
   * Lasso drag. The satellite owns the pointer capture; the main process draws the
   * trail in its own overlay and runs the closure geometry. We keep the panel hidden
   * from the moment the stroke passes the threshold until the confirm frame reports.
   */
  function finishLassoGesture(cancel = false) {
    if (!lassoPressing && !lassoActive) return
    const wasActive = lassoActive
    lassoPressing = false
    lassoActive = false
    pointerHeld = false
    pointerPointerId = undefined
    lassoPointerId = undefined
    if (wasActive) {
      if (cancel) api.lassoCancel?.()
      else api.lassoEnd?.()
    }
    syncGif()
    syncLassoBall()
  }

  lassoBall.addEventListener('pointerdown', (event) => {
    if (!isPrimaryButton(event)) return
    if (!lassoEnabled || running || asking() || tccGateVisible || lassoActive) return
    event.preventDefault()
    event.stopPropagation()
    lassoPressing = true
    lassoActive = false
    lassoPointerId = event.pointerId
    beginPointer(lassoBall, event)
  })
  lassoBall.addEventListener('pointermove', (event) => {
    if (!lassoPressing || event.pointerId !== lassoPointerId) return
    if (!primaryButtonHeld(event)) {
      finishLassoGesture()
      return
    }
    if (!lassoActive) {
      if (Math.hypot(event.clientX - pressAt.x, event.clientY - pressAt.y) <= 4) return
      lassoActive = true
      setLassoing(true)
      syncGif()
      syncLassoBall()
      api.lassoStart?.()
      return
    }
    // The main process reads the OS cursor for every point; the renderer only
    // reports that the pointer moved, exactly like the ball drag.
    api.lassoPoint?.()
  })
  lassoBall.addEventListener('pointerup', (event) => {
    if (!lassoPressing) return
    if (!isPrimaryButton(event)) {
      finishLassoGesture()
      return
    }
    finishLassoGesture()
  })
  lassoBall.addEventListener('pointercancel', () => finishLassoGesture(true))
  lassoBall.addEventListener('lostpointercapture', () => {
    if (lassoPressing) finishLassoGesture(true)
  })
  syncLassoBall()
  syncLassoSatellite()
  window.addEventListener('resize', () => { syncLassoSatellitePosition() })
  requestAnimationFrame(() => { syncLassoSatellitePosition() })
  tccDismiss.addEventListener('click', () => { hideTccGate() })
  tccLater.addEventListener('click', () => { hideTccGate() })
  tccScreenOpen.addEventListener('click', () => { void openTccRight('screen') })
  tccAccessibilityOpen.addEventListener('click', () => { void openTccRight('accessibility') })
  api.onAvatar((src) => {
    avatarSrc = typeof src === 'string' && src !== '' ? src : 'deepseek-avatar-square.gif'
    const gif = document.querySelector('#ball-gif')
    if (!gif) return
    delete gif.dataset.mode
    syncGif()
    syncLassoSatellite()
  })
  api.onStatus((text) => { status.textContent = typeof text === 'string' ? text : '' })
  // The theme arrives as the helper's nativeTheme (the prefers-color-scheme
  // query above follows it); the locale switches the whole page dictionary.
  if (typeof api.onAppearance === 'function') {
    api.onAppearance((appearance) => {
      if (appearance !== null && typeof appearance === 'object') {
        applyLocale(appearance.locale)
        refreshAllText()
      }
    })
  }
  transcript.addEventListener('click', (event) => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (anchor === null) return
    const href = anchor.getAttribute('href') ?? ''
    if (!/^https?:\/\//i.test(href)) return
    event.preventDefault()
    api.openExternal(href)
  })
  api.onQuestion((payload) => { showQuestion(payload) })
  api.onQuestionClear((id) => { clearQuestion(id) })
  api.onQuestionError((payload) => {
    if (pending === undefined || pending.id !== payload?.id) return
    pending.busy = false
    pending.error = typeof payload.text === 'string' ? payload.text : messages.incomplete
    renderQuestion()
  })
  api.onApproval((payload) => { showApproval(payload) })
  api.onApprovalClear((id) => { clearApproval(id) })
  api.onApprovalError((payload) => {
    if (pendingApproval === undefined || pendingApproval.id !== payload?.id) return
    pendingApproval.busy = false
    pendingApproval.error = typeof payload.text === 'string' ? payload.text : messages.incomplete
    renderApproval()
  })
  // Super Memory quick controls & single-line backup progress bar inside the floating ball.
  initOrbSuperMemory(bridge)
  syncGif()
  // A fresh page starts unpinned. Say so even when nothing changed here: the host may still
  // hold the previous page's pin, and a pinned host would listen for commands with no page.
  reportPinned()
  // A fresh page starts with no expansion or strip classes while the window keeps whatever
  // the host applied: ask for the geometry once, before the first hover, so the panel is
  // placed correctly even if the load raced the state message.
  void syncStrip()
}

function initOrbSuperMemory(bridge) {
  const backupBar = document.querySelector('#orb-backup-bar')

  async function refreshOrbBackupStatus() {
    if (typeof bridge.meshMemoryRequest !== 'function' || !backupBar) return
    try {
      const bk = await bridge.meshMemoryRequest('GET', '/backup/status')
      if (bk?.ok) {
        const jobs = Array.isArray(bk.body?.jobs) ? bk.body.jobs : []
        const active = jobs.find(j => j.status === 'probing' || j.status === 'uploading' || j.status === 'verifying')
        if (active) {
          backupBar.hidden = false
          backupBar.textContent = `正在备份 ${active.fileName} · ${active.percent}% (${active.transportMode || 'LAN'})`
        } else if (bk.body?.lastReceipt) {
          backupBar.hidden = false
          backupBar.textContent = `✓ 已校验备份至 ${bk.body.lastReceipt.deviceName} · 记忆已同步`
        } else {
          backupBar.hidden = true
        }
      }
    } catch { /* ignore when mesh plugin idle */ }
  }

  void refreshOrbBackupStatus()
  setInterval(() => { void refreshOrbBackupStatus() }, 4000)
}

main()
