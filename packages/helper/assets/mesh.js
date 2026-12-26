// Interconnect window. The page only draws: every read and write goes through the
// preload bridge, which forwards to orb-host's `/.dsh-orb/mesh/*` adapter.

import { CHEVRON_DOWN, CHEVRON_UP, FOLDER, PLUS, icon } from './icons.js'
import { renderMarkdownFragment } from './markdown.js'
import {
  attachmentsForSession,
  buildTranscript,
  findSession,
  formatBytes,
  formatLastSeen,
  groupTree,
  interactionCanBeAnswered,
  peerTree,
  sessionHint,
  sessionStatusLabel,
  toolCard,
} from './mesh-model.js'

const api = window.dshMesh

const state = {
  status: null,
  tree: { nodes: [], workspaces: [], sessions: [] },
  interactions: [],
  tasks: [],
  selected: null,
  page: null,
  locale: (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en',
  busy: false,
  error: '',
  /** Currently expanded peer device id; null means all devices start collapsed. */
  expandedNodeId: null,
  /** Workspaces manually collapsed via their folder row. */
  collapsedWorkspaces: new Set(),
  /** Workspaces the reader expanded past the session preview. */
  expanded: new Set(),
  /** Workspace key currently creating a new remote session. */
  creatingWorkspaceKey: null,
  /** Bookmark click target waiting until the tree contains that Session. */
  pendingOpen: null,
  /** Access-log view state (FR-5). */
  auditView: false,
  auditDirection: 'all',
  audit: [],
  auditTotal: 0,
}

const els = {
  title: document.getElementById('mesh-title'),
  summary: document.getElementById('mesh-summary'),
  dot: document.getElementById('mesh-dot'),
  refresh: document.getElementById('mesh-refresh'),
  settings: document.getElementById('mesh-settings'),
  stopAll: document.getElementById('mesh-stop-all'),
  tree: document.getElementById('mesh-tree'),
  detail: document.getElementById('mesh-detail'),
  sessionHead: document.getElementById('mesh-session-head'),
  sessionTitle: document.getElementById('mesh-session-title'),
  sessionMeta: document.getElementById('mesh-session-meta'),
  sessionStatus: document.getElementById('mesh-session-status'),
  transcript: document.getElementById('mesh-transcript'),
  attachments: document.getElementById('mesh-attachments'),
  hint: document.getElementById('mesh-hint'),
  error: document.getElementById('mesh-error'),
  composer: document.getElementById('mesh-composer'),
  inputLabel: document.getElementById('mesh-input-label'),
  input: document.getElementById('mesh-input'),
  stop: document.getElementById('mesh-stop'),
  send: document.getElementById('mesh-send'),
  empty: document.getElementById('mesh-empty'),
  toast: document.getElementById('mesh-toast'),
  auditToggle: document.getElementById('mesh-audit-toggle'),
  auditSection: document.getElementById('mesh-audit'),
  auditTitle: document.getElementById('mesh-audit-title'),
  auditSubtitle: document.getElementById('mesh-audit-subtitle'),
  auditClear: document.getElementById('mesh-audit-clear'),
  auditFilters: document.getElementById('mesh-audit-filters'),
  auditList: document.getElementById('mesh-audit-list'),
  auditEmpty: document.getElementById('mesh-audit-empty'),
  memoryToggle: document.getElementById('mesh-memory-toggle'),
  memorySection: document.getElementById('mesh-memory'),
  memorySync: document.getElementById('mesh-memory-sync'),
  memoryAdd: document.getElementById('mesh-memory-add'),
  memorySearch: document.getElementById('mesh-memory-search'),
  memoryFilters: document.getElementById('mesh-memory-filters'),
  memoryForm: document.getElementById('mesh-memory-form'),
  memoryCategory: document.getElementById('mesh-memory-category'),
  memoryContent: document.getElementById('mesh-memory-content'),
  memoryCancel: document.getElementById('mesh-memory-cancel'),
  memoryList: document.getElementById('mesh-memory-list'),
  memoryEmpty: document.getElementById('mesh-memory-empty'),
}

let toastTimer
/** A generation token retires the previous session's long poll on every switch. */
let liveToken = 0
let liveKey = ''
/** Sequence number for access-log fetches so rapid filter switches drop stale responses. */
let auditSeq = 0
/** Sessions shown per workspace before the “show more” row. */
const SESSION_PREVIEW = 5

function zh() {
  return state.locale === 'zh'
}

function t(zhText, enText) {
  return zh() ? zhText : enText
}

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className !== undefined) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function svgDot(online) {
  const dot = element('span', `mesh-dot ${online ? 'is-online' : 'is-offline'}`)
  dot.setAttribute('aria-hidden', 'true')
  return dot
}

function errorText(error) {
  return error instanceof Error && error.message !== '' ? error.message : String(error)
}

async function request(method, path, body) {
  if (api === undefined || typeof api.request !== 'function') {
    throw new Error(t('互联桥不可用', 'The interconnect bridge is unavailable'))
  }
  const response = await api.request(method, path, body)
  const payload = response && typeof response === 'object' ? response : { ok: false, status: 0, body: null }
  if (payload.ok !== true) {
    const detail = payload.body && typeof payload.body === 'object' ? payload.body : {}
    const error = new Error(typeof detail.message === 'string' && detail.message !== ''
      ? detail.message
      : typeof detail.error === 'string' ? detail.error : t('请求失败', 'Request failed'))
    error.code = typeof detail.error === 'string' ? detail.error : undefined
    error.status = payload.status
    throw error
  }
  return payload.body
}

function sessionPath(session, action) {
  return `/sessions/${encodeURIComponent(session.nodeId)}/${encodeURIComponent(session.sessionId)}${action === undefined ? '' : `/${action}`}`
}

function selectedSession() {
  if (state.selected === null || state.selected.nodeId === selfNodeId()) return undefined
  return findSession(state.tree, state.selected.nodeId, state.selected.sessionId)
}

function nodeById(nodeId) {
  return (state.tree.nodes ?? []).find((node) => node.nodeId === nodeId)
}

function selfNodeId() {
  const nodeId = state.status?.node?.nodeId
  return typeof nodeId === 'string' ? nodeId : ''
}

/** Trees shown to the reader omit the device they are already looking at. */
function peerTreeNow() {
  return peerTree(state.tree, selfNodeId())
}

function workspaceKey(nodeId, workspaceId) {
  return `${nodeId}\u0000${workspaceId}`
}

function resetWorkspaceStates() {
  state.collapsedWorkspaces.clear()
  state.expanded.clear()
}

function revealSessionInTree(target, tree = peerTreeNow()) {
  if (state.expandedNodeId !== target.nodeId) {
    resetWorkspaceStates()
    state.expandedNodeId = target.nodeId
  }
  const key = workspaceKey(target.nodeId, target.workspaceId)
  state.collapsedWorkspaces.delete(key)
  const siblings = (Array.isArray(tree.sessions) ? tree.sessions : [])
    .filter((session) => session.nodeId === target.nodeId && session.workspaceId === target.workspaceId)
    .sort((left, right) => (right.updatedAt ?? 0) - (left.updatedAt ?? 0))
  const index = siblings.findIndex((session) => session.sessionId === target.sessionId)
  if (index >= SESSION_PREVIEW) state.expanded.add(key)
}

function isTaskSession(session) {
  if (session === undefined) return false
  if (typeof session.taskId === 'string' && session.taskId !== '') return true
  return state.tasks.some((row) => (
    row?.targetNodeId === session.nodeId && row?.sessionId === session.sessionId
  ))
}

function canControlSession(session) {
  if (session === undefined || session.controllable !== true) return false
  return nodeById(session.nodeId)?.online !== false
}

const RAW_SESSION_TITLE = /^session-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** A task prompt or a short context line beats a raw UUID in the sidebar. */
function sessionTitle(session) {
  const title = typeof session.title === 'string' ? session.title.trim() : ''
  if (title !== '' && title !== session.sessionId && !RAW_SESSION_TITLE.test(title)) return title
  const task = state.tasks.find((row) => (
    row?.targetNodeId === session.nodeId && row?.sessionId === session.sessionId
  ))
  const prompt = typeof task?.prompt === 'string' ? task.prompt.split('\n')[0].trim() : ''
  if (prompt !== '') return prompt.length > 80 ? `${prompt.slice(0, 80)}…` : prompt
  const suffix = String(session.sessionId).replace(/^session-/, '').slice(0, 8)
  return t(`会话 ${suffix}`, `Session ${suffix}`)
}

function sessionMeta(session) {
  if (session.status !== 'idle') {
    return { text: sessionStatusLabel(session.status, zh()), state: session.status }
  }
  const parts = []
  if (session.controllable !== true) parts.push(t('只读', 'Read-only'))
  const time = formatLastSeen(session.updatedAt, Date.now(), zh())
  if (time !== '') parts.push(time)
  return { text: parts.join(' · '), state: '' }
}

function toast(message) {
  if (toastTimer !== undefined) clearTimeout(toastTimer)
  els.toast.textContent = message
  els.toast.hidden = false
  toastTimer = setTimeout(() => {
    toastTimer = undefined
    els.toast.hidden = true
  }, 4000)
}

function showError(error) {
  state.error = errorText(error)
}

function applyAppearance(payload) {
  if (typeof payload !== 'object' || payload === null) return
  document.body.toggleAttribute('data-ds-dark-theme', payload.dark === true)
  if (payload.locale === 'zh' || payload.locale === 'en') {
    state.locale = payload.locale
    render()
  }
}

/* ----- Loading ----- */

async function loadPage() {
  const session = selectedSession()
  if (session === undefined) {
    state.page = null
    return
  }
  state.page = await request('GET', `${sessionPath(session, 'page')}`)
}

async function load() {
  stopLive()
  state.busy = true
  render()
  try {
    const [status, tree, interactions, tasks] = await Promise.all([
      request('GET', '/status'),
      request('GET', '/tree'),
      request('GET', '/interactions'),
      request('GET', '/tasks'),
    ])
    state.status = status
    state.tree = tree && typeof tree === 'object' ? tree : { nodes: [], workspaces: [], sessions: [] }
    state.interactions = Array.isArray(interactions) ? interactions : []
    state.tasks = Array.isArray(tasks) ? tasks : []
    const peers = peerTreeNow()
    const sessions = Array.isArray(peers.sessions) ? peers.sessions : []
    const pending = state.pendingOpen
    if (pending !== null) {
      const target = findSession(peers, pending.nodeId, pending.sessionId)
      if (target !== undefined) {
        state.selected = { nodeId: pending.nodeId, sessionId: pending.sessionId }
        revealSessionInTree(target, peers)
        state.pendingOpen = null
      }
    }
    if (selectedSession() === undefined) {
      const ordered = [...sessions].sort((left, right) => (right.updatedAt ?? 0) - (left.updatedAt ?? 0))
      const first = ordered.find((session) => session.controllable === true) ?? ordered[0]
      state.selected = first === undefined ? null : { nodeId: first.nodeId, sessionId: first.sessionId }
    }
    if (state.selected !== null) {
      await loadPage()
      startLive()
    } else {
      stopLive()
    }
    state.error = ''
  } catch (error) {
    showError(error)
  } finally {
    state.busy = false
    render()
  }
}

async function selectSession(nodeId, sessionId) {
  stopLive()
  state.selected = { nodeId, sessionId }
  state.error = ''
  render()
  try {
    await loadPage()
    startLive()
  } catch (error) {
    state.page = null
    showError(error)
  }
  render()
}

function stopLive() {
  liveToken += 1
  liveKey = ''
}

function startLive() {
  const session = selectedSession()
  if (session === undefined) {
    stopLive()
    return
  }
  const key = `${session.nodeId}\u0000${session.sessionId}`
  if (key === liveKey) return
  liveKey = key
  const token = ++liveToken
  void liveLoop(token, key, session)
}

function pageCursor() {
  const cursor = state.page?.cursor
  if (typeof cursor === 'number' && Number.isFinite(cursor)) return Math.max(0, cursor)
  const items = Array.isArray(state.page?.items) ? state.page.items : []
  return items.reduce((max, item) => typeof item?.seq === 'number' ? Math.max(max, item.seq) : max, 0)
}

function mergePage(items) {
  const page = state.page ?? { items: [], cursor: 0 }
  const bySeq = new Map()
  for (const item of Array.isArray(page.items) ? page.items : []) {
    if (typeof item?.seq === 'number') bySeq.set(item.seq, item)
  }
  for (const item of items) {
    if (typeof item?.seq === 'number') bySeq.set(item.seq, item)
  }
  const merged = [...bySeq.values()].sort((left, right) => left.seq - right.seq)
  state.page = { ...page, items: merged.slice(-500) }
}

/** A live turn boundary also moves the header and the left-hand badge, not just the transcript. */
function applyLiveSessionState(items) {
  let changed = false
  for (const item of items) {
    const type = item?.event?.type
    if (type !== 'turn/start' && type !== 'turn/end') continue
    const session = findSession(state.tree, item.nodeId, item.sessionId)
    if (session === undefined) continue
    session.status = type === 'turn/start' ? 'running' : 'idle'
    changed = true
  }
  return changed
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Long-poll the selected session and append each durable event as it lands. */
async function liveLoop(token, key, session) {
  let cursor = pageCursor()
  while (token === liveToken && liveKey === key) {
    const current = selectedSession()
    if (current === undefined || `${current.nodeId}\u0000${current.sessionId}` !== key) break
    try {
      const result = await request('GET', `${sessionPath(session, 'stream')}?since=${Math.max(0, cursor)}`)
      if (token !== liveToken || liveKey !== key) break
      const incoming = Array.isArray(result?.items) ? result.items : []
      if (incoming.length > 0) {
        mergePage(incoming)
        if (typeof result.cursor === 'number') state.page.cursor = Math.max(cursor, result.cursor)
        cursor = pageCursor()
        const stateChanged = applyLiveSessionState(incoming)
        renderDetail()
        if (stateChanged) renderTree()
      } else if (typeof result?.cursor === 'number' && result.cursor > cursor) {
        cursor = result.cursor
      }
    } catch {
      if (token !== liveToken || liveKey !== key) break
      await delay(1_000)
    }
  }
}

/**
 * The window can be opened at a specific view. `{ view: 'audit' }` comes from
 * the settings page's "view all records" row and jumps straight to the access
 * log instead of dropping the user into the workspace tree.
 */
function readOpenView(payload) {
  if (payload === null || typeof payload !== 'object') return null
  if (payload.view === 'audit') return 'audit'
  if (payload.view === 'memory') return 'memory'
  return null
}

function applyOpenView(view) {
  if (view === 'audit') {
    state.memoryView = false
    state.auditView = true
    render()
    void loadAudit()
  } else if (view === 'memory') {
    state.auditView = false
    state.memoryView = true
    render()
    void loadMemories()
  }
}

function readOpenTarget(payload) {
  if (payload === null || typeof payload !== 'object') return null
  const nodeId = payload.nodeId
  const sessionId = payload.sessionId
  if (typeof nodeId !== 'string' || typeof sessionId !== 'string' || nodeId === '' || sessionId === '') return null
  return { nodeId, sessionId }
}

/** A bookmark click landed: select that remote task once the tree can resolve it. */
async function applyOpenTarget(payload) {
  const target = readOpenTarget(payload)
  if (target === null) return
  if (state.auditView) {
    state.auditView = false
    render()
  }
  if (state.busy) {
    state.pendingOpen = target
    return
  }
  const peers = peerTreeNow()
  const targetSession = findSession(peers, target.nodeId, target.sessionId)
  if (targetSession !== undefined) {
    state.pendingOpen = null
    revealSessionInTree(targetSession, peers)
    await selectSession(target.nodeId, target.sessionId)
    return
  }
  state.pendingOpen = target
  if (state.status !== null) await load()
}

/* ----- Actions ----- */

async function createWorkspaceSession(node, workspace) {
  if (node.online === false || state.busy || state.creatingWorkspaceKey !== null) return
  const key = workspaceKey(node.nodeId, workspace.workspaceId)
  state.creatingWorkspaceKey = key
  state.error = ''
  renderTree()
  try {
    const body = await request('POST', `/sessions/${encodeURIComponent(node.nodeId)}/create`, {
      workspaceId: workspace.workspaceId,
    })
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId : ''
    if (sessionId === '') {
      throw new Error(t('目标设备未返回新会话编号', 'The target device did not return a session id'))
    }
    const createdSession = {
      nodeId: node.nodeId,
      workspaceId: workspace.workspaceId,
      sessionId,
      title: typeof body?.title === 'string' && body.title.trim() !== '' ? body.title.trim() : t('新对话', 'New session'),
      status: typeof body?.status === 'string' && body.status !== '' ? body.status : 'idle',
      controllable: body?.controllable !== false,
      updatedAt: typeof body?.updatedAt === 'number' && Number.isFinite(body.updatedAt) ? body.updatedAt : Date.now(),
    }
    const existing = Array.isArray(state.tree.sessions) ? state.tree.sessions : []
    if (!existing.some((row) => row.nodeId === createdSession.nodeId && row.sessionId === createdSession.sessionId)) {
      state.tree = { ...state.tree, sessions: [createdSession, ...existing] }
    }
    state.expandedNodeId = node.nodeId
    state.collapsedWorkspaces.delete(key)
    state.creatingWorkspaceKey = null
    await selectSession(createdSession.nodeId, createdSession.sessionId)
    if (!els.input.disabled) els.input.focus()
  } catch (error) {
    state.creatingWorkspaceKey = null
    showError(error)
    render()
  }
}

async function sendPrompt() {
  const session = selectedSession()
  if (!canControlSession(session) || state.busy) return
  const text = els.input.value.trim()
  if (text === '') return
  state.busy = true
  state.error = ''
  render()
  try {
    await request('POST', sessionPath(session, 'prompt'), { text })
    els.input.value = ''
    state.busy = false
    await load()
  } catch (error) {
    state.busy = false
    showError(error)
    render()
  }
}

async function stopCurrent() {
  const session = selectedSession()
  if (!canControlSession(session) || state.busy) return
  state.busy = true
  state.error = ''
  render()
  try {
    await request('POST', sessionPath(session, 'cancel'))
    toast(t('已停止这一轮', 'Stopped this turn'))
  } catch (error) {
    showError(error)
  } finally {
    state.busy = false
    render()
  }
}

/** Clear the local audit log after a confirmation (FR-5.3). */
async function clearAudit() {
  const question = t('确定清空全部互联访问记录吗？', 'Clear all interconnect access records?')
  if (typeof window.confirm === 'function' && !window.confirm(question)) return
  try {
    await request('DELETE', '/audit')
    auditSeq += 1
    state.audit = []
    state.auditTotal = 0
    toast(t('访问记录已清空', 'Access log cleared'))
    render()
  } catch (error) {
    toast(errorText(error))
  }
}

async function stopAllRemoteTasks() {
  const sessions = peerTreeNow().sessions.filter((session) => isTaskSession(session) && canControlSession(session))
  if (sessions.length === 0) {
    toast(t('没有正在运行的远程任务', 'No remote task is running'))
    return
  }
  const question = t(
    `确定停止 ${sessions.length} 个远程任务吗？`,
    `Stop ${sessions.length} remote task${sessions.length === 1 ? '' : 's'}?`,
  )
  if (typeof window.confirm === 'function' && !window.confirm(question)) return
  state.busy = true
  state.error = ''
  render()
  let failed = 0
  for (const session of sessions) {
    try {
      await request('POST', sessionPath(session, 'cancel'))
    } catch {
      failed += 1
    }
  }
  state.busy = false
  toast(failed === 0
    ? t('已停止所有远程任务', 'All remote tasks stopped')
    : t(`有 ${failed} 个任务没能停止`, `${failed} task(s) could not be stopped`))
  await load()
}

async function answerInteraction(interaction, outcome, answers) {
  if (state.busy) return
  state.busy = true
  state.error = ''
  render()
  try {
    await request('POST', `/interactions/${encodeURIComponent(interaction.eventId)}/answer`, {
      ...(outcome === undefined ? {} : { outcome }),
      ...(answers === undefined ? {} : { answers }),
    })
    state.busy = false
    await load()
  } catch (error) {
    state.busy = false
    showError(error)
    render()
  }
}

/* ----- Rendering ----- */

function render() {
  renderChrome()
  renderTop()
  renderTree()
  renderDetail()
  renderError()
  renderAudit()
}

/** Fetch and render the lightweight interconnect audit log (FR-5). */
async function loadAudit() {
  const seq = ++auditSeq
  try {
    const query = `/audit?direction=${encodeURIComponent(state.auditDirection)}&limit=200`
    const page = await request('GET', query)
    if (seq !== auditSeq) return
    state.audit = Array.isArray(page?.items) ? page.items : []
    state.auditTotal = typeof page?.total === 'number' ? page.total : state.audit.length
    renderAudit()
  } catch (error) {
    if (seq !== auditSeq) return
    toast(errorText(error))
  }
}

const AUDIT_KIND_LABELS = {
  fs_read: () => t('读取', 'Read'),
  fs_write: () => t('写入', 'Write'),
  fs_transfer: () => t('传输', 'Transfer'),
  fs_manage: () => t('变更', 'Manage'),
  exec: () => t('命令', 'Command'),
}

function auditOutcomeLabel(entry) {
  if (entry.outcome === 'rejected') return t('用户拒绝', 'Rejected by user')
  if (entry.outcome === 'permission_denied') return t('权限不足', 'Permission denied')
  if (entry.outcome === 'error') return t('失败', 'Failed')
  return t('成功', 'OK')
}

function renderAudit() {
  document.body.classList.toggle('audit-view', state.auditView)
  els.auditSection.hidden = !state.auditView
  els.auditToggle.classList.toggle('is-active', state.auditView)
  if (typeof renderMemory === 'function') renderMemory()
  if (!state.auditView) return
  const kindLabel = (entry) => (AUDIT_KIND_LABELS[entry.kind] ?? (() => entry.kind))()
  for (const button of els.auditFilters.querySelectorAll('button')) {
    button.classList.toggle('is-active', button.dataset.direction === state.auditDirection)
  }
  els.auditList.replaceChildren()
  els.auditEmpty.hidden = state.audit.length > 0
  for (const entry of state.audit) {
    const card = element('div', 'mesh-audit-item')
    card.setAttribute('role', 'listitem')
    const row = element('div', 'mesh-audit-row')
    const time = element('span', 'mesh-audit-time', new Date(entry.timestamp).toLocaleString(zh() ? 'zh-CN' : 'en'))
    const direction = element('span', 'mesh-audit-direction', entry.direction === 'outbound'
      ? t('本机访问其他设备', 'Outbound')
      : t('其他设备访问本机', 'Inbound'))
    const purpose = element('span', 'mesh-audit-purpose', String(entry.purpose ?? ''))
    row.append(time, direction, purpose)
    const meta = element('div', 'mesh-audit-row')
    const device = element('span', '', entry.direction === 'outbound'
      ? `→ ${entry.peerDeviceName ?? ''}` : `← ${entry.peerDeviceName ?? ''}`)
    const action = element('span', '', `${kindLabel(entry)} · ${entry.action ?? ''}`)
    const result = element('span', 'mesh-audit-result',
      `${auditOutcomeLabel(entry)}${entry.errorCode ? ` (${entry.errorCode})` : ''}`)
    meta.append(device, action, result)
    const target = element('div', 'mesh-audit-target', String(entry.targetSummary ?? ''))
    card.append(row, meta, target)
    els.auditList.append(card)
  }
}

function renderChrome() {
  document.documentElement.lang = zh() ? 'zh' : 'en'
  document.title = t('互联', 'Interconnect')
  els.title.textContent = t('互联', 'Interconnect')
  els.refresh.textContent = t('刷新', 'Refresh')
  els.auditToggle.textContent = t('访问记录', 'Access log')
  els.settings.textContent = t('设置', 'Settings')
  els.stopAll.textContent = t('停止所有远程任务', 'Stop all remote tasks')
  els.auditTitle.textContent = t('互联访问记录', 'Interconnect access log')
  els.auditSubtitle.textContent = t('只记录时间、设备、任务目的、操作与结果，不保存文件内容。',
    'Only time, devices, task purpose, operation and result are stored — never file contents.')
  els.auditClear.textContent = t('清空', 'Clear')
  els.auditEmpty.textContent = t('暂无互联访问记录。', 'No interconnect access records yet.')
  const labels = { all: t('全部', 'All'), outbound: t('本机访问其他设备', 'Outbound'), inbound: t('其他设备访问本机', 'Inbound') }
  for (const button of els.auditFilters.querySelectorAll('button')) {
    button.textContent = labels[button.dataset.direction] ?? button.dataset.direction
  }
  els.inputLabel.textContent = t('输入指令', 'Command')
  els.stop.textContent = t('停止', 'Stop')
  els.send.textContent = t('发送', 'Send')
  els.tree.setAttribute('aria-label', t('设备、工作区与会话', 'Devices, workspaces, and sessions'))
}

function renderTop() {
  const status = state.status
  if (status === null) {
    const failed = !state.busy && state.error !== ''
    els.summary.textContent = failed
      ? t('无法连接本机互联服务', 'Could not connect to the local interconnect service')
      : t('正在连接本机互联服务…', 'Connecting to the local interconnect service…')
    els.dot.className = failed ? 'mesh-dot is-offline' : 'mesh-dot'
  } else if (status.paired !== true) {
    els.summary.textContent = t('未加入互联', 'Not paired')
    els.dot.className = 'mesh-dot is-unpaired'
  } else {
    const node = status.node ?? {}
    const server = status.server ?? {}
    els.summary.textContent = `${t('本机', 'This device')}：${node.name ?? '—'} · ${server.url ?? '—'} · ${t('已连接', 'Connected')} ${status.peersOnline ?? 0}/${status.peersTotal ?? 0}`
    els.dot.className = `mesh-dot ${status.connection === 'connected' ? 'is-online' : 'is-offline'}`
  }
  const sessions = peerTreeNow().sessions.filter((session) => isTaskSession(session) && canControlSession(session))
  els.stopAll.disabled = state.busy || sessions.length === 0
  els.refresh.disabled = state.busy
}

function renderTree() {
  els.tree.replaceChildren()
  const groups = groupTree(peerTreeNow())
    .sort((left, right) => {
      const offline = (left.node.online === false ? 1 : 0) - (right.node.online === false ? 1 : 0)
      if (offline !== 0) return offline
      return String(left.node.name ?? left.node.nodeId).localeCompare(String(right.node.name ?? right.node.nodeId))
    })
  if (groups.length === 0) {
    els.tree.append(element('p', 'mesh-tree-empty', t('还没有其他设备', 'No other devices yet')))
    return
  }
  for (const group of groups) {
    const node = group.node
    const wrapper = element('div', `mesh-node${node.online === false ? ' is-offline' : ''}`)
    const expandedNode = state.expandedNodeId === node.nodeId
    const head = element('button', 'mesh-node-head')
    head.type = 'button'
    head.setAttribute('aria-expanded', expandedNode ? 'true' : 'false')
    head.append(svgDot(node.online !== false), element('span', 'mesh-node-name', node.name ?? node.nodeId))
    const stateLabel = node.online === false
      ? `${t('离线', 'Offline')}${typeof node.lastSeenAt === 'number' ? ` · ${formatLastSeen(node.lastSeenAt, Date.now(), zh())}` : ''}`
      : t('在线', 'Online')
    const chevron = icon(expandedNode ? CHEVRON_UP : CHEVRON_DOWN, 14)
    chevron.classList.add('mesh-node-chevron')
    head.append(element('span', 'mesh-node-state', stateLabel), chevron)
    head.addEventListener('click', () => {
      state.expandedNodeId = state.expandedNodeId === node.nodeId ? null : node.nodeId
      resetWorkspaceStates()
      renderTree()
    })
    wrapper.append(head)
    if (expandedNode) {
      const body = element('div', 'mesh-node-body')
      const workspaces = group.workspaces.map((workspace) => {
        const sessions = [...workspace.sessions].sort((left, right) => (right.updatedAt ?? 0) - (left.updatedAt ?? 0))
        return {
          workspace,
          sessions,
          latest: sessions.length === 0 ? 0 : (sessions[0].updatedAt ?? 0),
        }
      }).sort((left, right) => (
        right.latest - left.latest
        || String(left.workspace.name ?? left.workspace.workspaceId)
          .localeCompare(String(right.workspace.name ?? right.workspace.workspaceId))
      ))
      for (const { workspace, sessions } of workspaces) {
        const key = workspaceKey(node.nodeId, workspace.workspaceId)
        const workspaceCollapsed = state.collapsedWorkspaces.has(key)
        const row = element('div', 'mesh-workspace')
        const toggle = element('button', 'mesh-workspace-toggle')
        toggle.type = 'button'
        toggle.setAttribute('aria-expanded', workspaceCollapsed ? 'false' : 'true')
        const folder = icon(FOLDER, 14)
        folder.classList.add('mesh-workspace-icon')
        const wsChevron = icon(workspaceCollapsed ? CHEVRON_DOWN : CHEVRON_UP, 12)
        wsChevron.classList.add('mesh-workspace-chevron')
        toggle.append(folder, element('span', 'mesh-workspace-name', workspace.name ?? workspace.workspaceId), wsChevron)
        toggle.addEventListener('click', () => {
          if (state.collapsedWorkspaces.has(key)) {
            state.collapsedWorkspaces.delete(key)
            state.expanded.delete(key)
          } else {
            state.collapsedWorkspaces.add(key)
            state.expanded.delete(key)
          }
          renderTree()
        })
        row.append(toggle)
        if (node.online !== false) {
          const add = element('button', 'mesh-workspace-add')
          add.type = 'button'
          add.title = t('新建对话', 'New session')
          add.setAttribute('aria-label', t(
            `在 ${workspace.name ?? workspace.workspaceId} 新建对话`,
            `New session in ${workspace.name ?? workspace.workspaceId}`,
          ))
          add.disabled = state.busy || state.creatingWorkspaceKey !== null
          add.append(icon(PLUS, 13))
          add.addEventListener('click', () => { void createWorkspaceSession(node, workspace) })
          row.append(add)
        }
        body.append(row)
        if (workspaceCollapsed) continue
        if (sessions.length === 0) {
          body.append(element('p', 'mesh-workspace-empty', t('暂无会话', 'No sessions yet')))
          continue
        }
        const expanded = state.expanded.has(key)
        const shown = expanded ? sessions : sessions.slice(0, SESSION_PREVIEW)
        for (const session of shown) {
          const active = state.selected !== null
            && state.selected.nodeId === session.nodeId
            && state.selected.sessionId === session.sessionId
          const title = sessionTitle(session)
          const meta = sessionMeta(session)
          const button = element('button', `mesh-session${active ? ' is-active' : ''}`)
          button.type = 'button'
          button.dataset.nodeId = session.nodeId
          button.dataset.sessionId = session.sessionId
          button.title = canControlSession(session) ? title : sessionHint(zh())
          if (active) button.setAttribute('aria-current', 'true')
          button.append(element('span', 'mesh-session-title', title))
          if (meta.text !== '') {
            const marker = element('span', 'mesh-session-meta', meta.text)
            if (meta.state !== '') marker.dataset.state = meta.state
            button.append(marker)
          }
          button.addEventListener('click', () => { void selectSession(session.nodeId, session.sessionId) })
          body.append(button)
        }
        const hidden = sessions.length - shown.length
        if (hidden > 0) {
          const more = element('button', 'mesh-more')
          more.type = 'button'
          more.append(icon(CHEVRON_DOWN, 12), element('span', undefined, t(`展开其余 ${hidden} 个会话`, `Show ${hidden} more`)))
          more.addEventListener('click', () => {
            state.expanded.add(key)
            renderTree()
          })
          body.append(more)
        } else if (expanded && sessions.length > SESSION_PREVIEW) {
          const less = element('button', 'mesh-more')
          less.type = 'button'
          less.append(icon(CHEVRON_UP, 12), element('span', undefined, t('收起', 'Show less')))
          less.addEventListener('click', () => {
            state.expanded.delete(key)
            renderTree()
          })
          body.append(less)
        }
      }
      wrapper.append(body)
    }
    els.tree.append(wrapper)
  }
}

function renderDetail() {
  const session = selectedSession()
  const loading = state.status === null
  const unpaired = !loading && state.status.paired !== true
  const empty = loading || unpaired || session === undefined
  els.sessionHead.hidden = empty
  els.transcript.hidden = empty
  els.attachments.hidden = empty
  els.hint.hidden = empty || canControlSession(session)
  els.composer.hidden = empty
  els.empty.hidden = !empty
  if (empty) {
    renderEmpty(session)
    return
  }
  els.sessionTitle.textContent = session.title
  const node = nodeById(session.nodeId)
  const workspace = (state.tree.workspaces ?? []).find((row) => (
    row.nodeId === session.nodeId && row.workspaceId === session.workspaceId
  ))
  els.sessionMeta.textContent = `${node?.name ?? session.nodeId} · ${workspace?.name ?? session.workspaceId}`
  els.sessionStatus.textContent = sessionStatusLabel(session.status, zh())
  els.sessionStatus.className = `is-${session.status}`
  renderTranscript(session)
  renderAttachments(session)
  renderComposer(session)
}

function renderEmpty(session) {
  els.empty.replaceChildren()
  const loading = state.status === null
  const failed = loading && !state.busy && state.error !== ''
  const unpaired = !loading && state.status.paired !== true
  const title = failed
    ? t('无法连接本机互联服务', 'Could not connect to the local interconnect service')
    : loading
      ? t('正在连接…', 'Connecting…')
      : unpaired
        ? t('尚未加入互联', 'Not connected yet')
        : session === undefined ? t('选择一个会话', 'Pick a session') : ''
  const detail = failed
    ? state.error
    : loading
      ? t('正在读取本机互联状态。', 'Reading the local interconnect status.')
      : unpaired
        ? t('在 设置 → 互联 里粘贴配对串，连接后这里会出现其他设备与工作区。', 'Paste a pairing string under Settings → Interconnect; devices and workspaces appear here once connected.')
        : t('左侧是设备、工作区和会话；点击任意设备展开后，可直接查看并继续其中的会话。', 'The left side lists devices, workspaces, and sessions. Click a device to expand it and continue any session.')
  els.empty.append(element('h2', undefined, title), element('p', undefined, detail))
  if (failed) {
    const retry = element('button', undefined, t('重试', 'Retry'))
    retry.type = 'button'
    retry.addEventListener('click', () => { void load() })
    els.empty.append(retry)
  } else if (unpaired) {
    const button = element('button', undefined, t('打开互联设置', 'Open interconnect settings'))
    button.type = 'button'
    button.addEventListener('click', () => { api?.openSettings?.() })
    els.empty.append(button)
  }
}

function renderTranscript(session) {
  const interactions = state.interactions.filter((interaction) => (
    interaction.nodeId === session.nodeId && interaction.sessionId === session.sessionId
  ))
  const previousTop = els.transcript.scrollTop
  const follow = els.transcript.scrollHeight - previousTop - els.transcript.clientHeight < 40
  const { blocks, interactions: shown } = buildTranscript(state.page?.items ?? [], interactions)
  els.transcript.replaceChildren()
  if (blocks.length === 0 && shown.length === 0) {
    els.transcript.append(element('p', 'mesh-node-state', t('这个会话还没有记录。', 'This session has no record yet.')))
    return
  }
  for (const block of blocks) els.transcript.append(renderBlock(block))
  for (const interaction of shown) els.transcript.append(renderInteraction(interaction))
  // A live append follows the tail only while the reader is already there; a
  // reader inspecting earlier output keeps their place.
  els.transcript.scrollTop = follow ? els.transcript.scrollHeight : previousTop
}

function renderBlock(block) {
  if (block.kind === 'user') {
    const row = element('div', 'user-row')
    row.dataset.kind = 'user'
    row.append(element('div', 'user-bubble', block.text))
    return row
  }
  if (block.kind === 'tool') return renderTool(block)
  if (block.kind === 'reasoning') {
    const details = element('details', 'mesh-reasoning')
    details.append(element('summary', undefined, t('思考', 'Reasoning')), element('pre', undefined, block.text))
    return details
  }
  if (block.kind === 'notice') {
    const article = element('article', 'block', block.text)
    article.dataset.kind = 'notice'
    return article
  }
  const article = element('article', 'block')
  article.dataset.kind = 'assistant'
  const root = element('div', 'am')
  const body = element('div', 'am-body')
  body.append(renderMarkdownFragment(block.text, { copyLabel: t('复制', 'Copy') }))
  root.append(body)
  article.append(root)
  return article
}

function renderTool(block) {
  const card = toolCard(block, zh())
  const article = element('article', 'block mesh-tool')
  article.dataset.kind = 'tool'
  const root = element('div', 'tool')
  const row = element('div', 'tool-row')
  row.setAttribute('role', 'button')
  row.tabIndex = 0
  row.setAttribute('aria-expanded', 'false')
  row.append(element('span', 'tool-title', card.title))
  if (card.summary !== '') {
    row.append(element('span', 'tool-sep', '·'), element('span', 'tool-summary', card.summary))
  }
  if (card.waitingApproval) row.append(element('span', 'mesh-waiting', t('等待审批', 'Waiting for approval')))
  const body = element('div', 'tool-body mesh-tool-body')
  body.hidden = true
  if (typeof card.body === 'string' && card.body !== '') {
    body.append(element('pre', 'mesh-tool-block', card.body))
  }
  if (card.result !== '') {
    const result = element('pre', 'mesh-tool-block', card.result)
    result.dataset.error = card.isError ? 'true' : 'false'
    body.append(result)
  }
  const toggle = () => {
    if (body.childElementCount === 0) return
    body.hidden = !body.hidden
    row.setAttribute('aria-expanded', String(!body.hidden))
    article.toggleAttribute('data-open', !body.hidden)
  }
  row.addEventListener('click', toggle)
  row.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    toggle()
  })
  root.append(row, body)
  article.append(root)
  return article
}

function renderInteraction(interaction) {
  const localNodeId = state.status?.node?.nodeId ?? ''
  const canAnswer = interactionCanBeAnswered(interaction, localNodeId) && !state.busy
  const card = element('div', 'mesh-card')
  card.dataset.eventId = interaction.eventId
  card.append(element('h3', undefined, interaction.kind === 'approval'
    ? t('等待审批', 'Approval needed')
    : t('等待回答', 'Answer needed')))
  if (typeof interaction.reason === 'string' && interaction.reason !== '') {
    card.append(element('p', undefined, interaction.reason))
  }
  if (interaction.kind === 'approval') {
    if (typeof interaction.toolName === 'string' && interaction.toolName !== '') {
      card.append(element('p', undefined, `${t('工具', 'Tool')}：${interaction.toolName}`))
    }
    const actions = element('div', 'mesh-card-actions')
    const allow = element('button', 'is-primary', t('允许本次', 'Allow once'))
    allow.type = 'button'
    allow.disabled = !canAnswer
    allow.addEventListener('click', () => { void answerInteraction(interaction, 'allowed-once') })
    const reject = element('button', undefined, t('拒绝', 'Reject'))
    reject.type = 'button'
    reject.disabled = !canAnswer
    reject.addEventListener('click', () => { void answerInteraction(interaction, 'rejected') })
    actions.append(allow, reject)
    card.append(actions)
  } else {
    const input = element('input')
    input.type = 'text'
    input.placeholder = t('输入回答…', 'Type an answer…')
    input.disabled = !canAnswer
    const actions = element('div', 'mesh-card-actions')
    const answer = element('button', 'is-primary', t('回答', 'Answer'))
    answer.type = 'button'
    answer.disabled = !canAnswer
    answer.addEventListener('click', () => {
      if (input.value.trim() !== '') void answerInteraction(interaction, undefined, { text: input.value.trim() })
    })
    actions.append(answer)
    card.append(input, actions)
  }
  if (!canAnswer) {
    const origin = nodeById(interaction.originNodeId)?.name ?? interaction.originNodeId ?? t('发起设备', 'the origin device')
    card.append(element('p', undefined, t(`请在 ${origin} 或目标设备上处理。`, `Handle this on ${origin} or the target device.`)))
  }
  return card
}

function renderAttachments(session) {
  const files = attachmentsForSession(state.tasks, session.nodeId, session.sessionId)
  els.attachments.replaceChildren()
  els.attachments.hidden = files.length === 0
  if (files.length === 0) return
  const target = nodeById(session.nodeId)?.name ?? session.nodeId
  const local = state.status?.node?.name ?? t('本机', 'this device')
  for (const file of files) {
    const row = element('div', 'mesh-attachment')
    row.title = file.localPath ?? ''
    row.append(
      element('span', 'mesh-attachment-name', file.name),
      element('span', 'mesh-attachment-source', file.direction === 'in' ? `← ${target}` : `→ ${target}`),
      element('span', 'mesh-attachment-source', formatBytes(file.size)),
    )
    if (typeof file.localPath === 'string' && file.localPath !== '') {
      row.append(element('span', 'mesh-attachment-path', file.localPath))
    } else if (file.direction === 'in') {
      row.append(element('span', 'mesh-attachment-path', t(`${local} 上的任务文件`, `Task file on ${local}`)))
    }
    els.attachments.append(row)
  }
}

function renderComposer(session) {
  const controllable = canControlSession(session)
  els.input.disabled = !controllable || state.busy
  els.input.placeholder = controllable
    ? t('输入消息，继续这段远端会话…', 'Send a message to continue this remote session…')
    : sessionHint(zh())
  els.send.disabled = !controllable || state.busy
  els.stop.disabled = !controllable || state.busy
  if (!controllable) {
    els.hint.textContent = sessionHint(zh())
    els.hint.hidden = false
  } else {
    els.hint.hidden = true
  }
}

function renderError() {
  els.error.textContent = state.error
  els.error.hidden = state.error === ''
}

/* ----- Wiring ----- */

if (typeof api?.onAppearance === 'function') api.onAppearance(applyAppearance)
if (typeof api?.onOpenSession === 'function') api.onOpenSession((target) => {
  // The settings page asks for the access-log view; a bookmark asks for a
  // session. Both arrive on the same channel.
  applyOpenView(readOpenView(target))
  void applyOpenTarget(target)
})
let memoryKind = 'all'
let memoryItems = []
let editingMemory = null

async function loadMemories() {
  try {
    const q = encodeURIComponent((els.memorySearch?.value ?? '').trim())
    const res = await request('GET', `/memory/items?kind=${memoryKind}&q=${q}&limit=80`)
    memoryItems = Array.isArray(res?.items) ? res.items : []
    renderMemory()
  } catch (error) {
    toast(errorText(error))
  }
}

function renderMemory() {
  const open = state.memoryView === true
  document.body.classList.toggle('memory-view', open)
  if (els.memorySection) els.memorySection.hidden = !open
  if (els.memoryToggle) els.memoryToggle.classList.toggle('is-active', open)
  if (!open || !els.memoryList) return
  for (const btn of els.memoryFilters.querySelectorAll('button')) {
    btn.classList.toggle('is-active', btn.dataset.kind === memoryKind)
  }
  els.memoryList.replaceChildren()
  els.memoryEmpty.hidden = memoryItems.length > 0
  for (const item of memoryItems) {
    const card = element('div', 'mesh-mem-card')
    card.setAttribute('role', 'listitem')
    const head = element('div', 'mesh-audit-row')
    head.append(
      element('span', 'mesh-mem-badge', item.originDeviceName || item.originNodeId || ''),
      element('span', 'mesh-mem-badge', item.kind === 'episode' ? t('做过的事', 'Episode') : t('长期偏好', 'Fact')),
      element('span', 'mesh-audit-time', new Date(item.updatedAt || Date.now()).toLocaleString(zh() ? 'zh-CN' : 'en')),
    )
    const bodyText = item.kind === 'episode' ? `${item.title || ''} — ${item.summary || ''}` : String(item.content || '')
    const body = element('div', 'mesh-audit-purpose', bodyText)
    card.append(head, body)
    if (item.kind === 'episode' && Array.isArray(item.artifacts) && item.artifacts.length > 0) {
      const filesRow = element('div', 'mesh-audit-row')
      for (const art of item.artifacts) {
        const backed = art.backup && art.backup.deviceName
        const badge = element('span', backed ? 'mesh-mem-badge is-backed' : 'mesh-mem-badge',
          backed ? `✓ ${art.fileName} (${t('已备份至', 'Backed up to')} ${art.backup.deviceName})` : `${art.fileName} (${t('未备份', 'Not backed up')})`)
        filesRow.append(badge)
      }
      card.append(filesRow)
    }
    const actions = element('div', 'mesh-mem-actions')
    const editBtn = element('button', '', t('编辑', 'Edit'))
    editBtn.title = t('修改这条记忆内容并同步到其他设备', 'Edit and sync to all devices')
    editBtn.addEventListener('click', () => {
      editingMemory = item
      els.memoryForm.hidden = false
      els.memoryCategory.hidden = item.kind !== 'fact'
      if (item.kind === 'fact') els.memoryCategory.value = item.category || 'note'
      els.memoryContent.value = item.kind === 'episode' ? (item.summary || '') : (item.content || '')
      els.memoryContent.focus()
    })
    const delBtn = element('button', 'mesh-danger', t('忘掉', 'Forget'))
    delBtn.title = t('从所有已互联设备永久删除这条记忆（不会复活）', 'Permanently delete across all devices')
    delBtn.addEventListener('click', async () => {
      const hasBackup = item.kind === 'episode' && Array.isArray(item.artifacts) && item.artifacts.some(a => a.backup)
      const deleteBackup = hasBackup ? window.confirm(t('是否同时删除备份设备上的对应文件副本？（点「取消」则仅忘掉记忆，保留文件）', 'Also delete linked backup copies on the backup device?')) : false
      await request('DELETE', `/memory/items/${item.kind}/${encodeURIComponent(item.id)}?deleteBackup=${deleteBackup}`)
      toast(t('已忘掉并同步删除', 'Forgotten across devices'))
      void loadMemories()
    })
    actions.append(editBtn, delBtn)
    card.append(actions)
    els.memoryList.append(card)
  }
}

els.refresh.addEventListener('click', () => {
  if (state.memoryView) void loadMemories()
  else if (state.auditView) void loadAudit()
  else void load()
})
els.auditToggle.addEventListener('click', () => {
  state.auditView = !state.auditView
  if (state.auditView) state.memoryView = false
  render()
  if (state.auditView) void loadAudit()
})
els.memoryToggle?.addEventListener('click', () => {
  state.memoryView = !state.memoryView
  if (state.memoryView) state.auditView = false
  render()
  if (state.memoryView) void loadMemories()
})
els.memorySync?.addEventListener('click', async () => {
  try {
    const res = await request('POST', '/memory/sync')
    toast(t(`同步完成：对账 ${res?.peersSynced ?? 0} 台在线设备`, `Synced with ${res?.peersSynced ?? 0} online devices`))
    void loadMemories()
  } catch (error) {
    toast(errorText(error))
  }
})
els.memoryAdd?.addEventListener('click', () => {
  editingMemory = null
  els.memoryForm.hidden = false
  els.memoryCategory.hidden = false
  els.memoryContent.value = ''
  els.memoryContent.focus()
})
els.memoryCancel?.addEventListener('click', () => {
  editingMemory = null
  els.memoryForm.hidden = true
})
els.memoryForm?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const val = els.memoryContent.value.trim()
  if (!val) return
  try {
    if (editingMemory) {
      await request('PUT', `/memory/items/${editingMemory.kind}/${encodeURIComponent(editingMemory.id)}`,
        editingMemory.kind === 'episode' ? { summary: val } : { content: val, category: els.memoryCategory.value })
    } else {
      await request('POST', '/memory/items', { content: val, category: els.memoryCategory.value })
    }
    editingMemory = null
    els.memoryForm.hidden = true
    toast(t('已保存并同步', 'Saved and synced'))
    void loadMemories()
  } catch (error) {
    toast(errorText(error))
  }
})
els.memorySearch?.addEventListener('input', () => { void loadMemories() })
els.memoryFilters?.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('button[data-kind]') : null
  if (!button) return
  memoryKind = button.dataset.kind ?? 'all'
  void loadMemories()
})
els.auditFilters.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('button[data-direction]') : null
  if (button === null) return
  state.auditDirection = button.dataset.direction ?? 'all'
  render()
  void loadAudit()
})
els.auditClear.addEventListener('click', () => { void clearAudit() })
els.settings.addEventListener('click', () => { api?.openSettings?.() })
els.stopAll.addEventListener('click', () => { void stopAllRemoteTasks() })
els.stop.addEventListener('click', () => { void stopCurrent() })
// Markdown links and code-block copy buttons are inside the transcript; the
// page owns neither navigation nor the clipboard in this sandboxed renderer.
els.transcript.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null
  if (target === null) return
  const link = target.closest('a[href]')
  if (link !== null) {
    event.preventDefault()
    api?.openExternal?.(link.getAttribute('href') ?? '')
    return
  }
  const copy = target.closest('.cb-copy')
  if (copy === null) return
  const code = copy.closest('.cb')?.querySelector('code')
  if (code === null || code === undefined) return
  api?.copy?.(code.textContent ?? '')
  toast(t('已复制', 'Copied'))
})
els.composer.addEventListener('submit', (event) => {
  event.preventDefault()
  void sendPrompt()
})
els.input.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    els.input.blur()
    return
  }
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    void sendPrompt()
  }
})
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  if (document.activeElement === els.input) return
  const active = els.tree.querySelector('.mesh-session.is-active')
  if (active instanceof HTMLElement) active.focus()
})

render()
void load()