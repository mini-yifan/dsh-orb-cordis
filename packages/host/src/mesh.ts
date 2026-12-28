/**
 * Mesh data seam.
 *
 * `orb-host` owns `/.dsh-orb/mesh/*` for the helper's Mesh window. The shape of every
 * response follows the frozen `/.dsh-mesh/v1/*` contract (docs/18 §4.3). Until
 * `@dsh-mesh/plugin` releases R0 this module serves static mock data through the same
 * interface; replacing it with `ctx.get('mesh')` later does not touch the routes or the UI.
 */

import { homedir } from 'node:os'
import { join } from 'node:path'

export type MeshPlatform = 'darwin' | 'win32' | 'android' | 'linux'

/** 17 §7.1 */
export interface MeshNode {
  nodeId: string
  name: string
  platform: MeshPlatform
  hostDeviceId: string
  clientDeviceId?: string
  online: boolean
  lastSeenAt?: number
  harnessVersion?: string
  appVersion?: string
  capabilities?: string[]
  supportsDrop?: boolean
  self?: boolean
}

/** The tree snapshot's workspace row. */
export interface MeshWorkspace {
  nodeId: string
  workspaceId: string
  name: string
  path?: string
}

/** 17 §7.2 */
export type MeshSessionStatus =
  | 'idle'
  | 'running'
  | 'waiting-approval'
  | 'waiting-question'
  | 'failed'
  | 'unknown'

export interface MeshSession {
  nodeId: string
  sessionId: string
  workspaceId: string
  title: string
  status: MeshSessionStatus
  /** Present when this session was created as a remote `device_agent` task. */
  taskId?: string
  /** True for sessions on online remote peers that accept prompt/cancel. */
  controllable: boolean
  updatedAt: number
}

export interface MeshTree {
  nodes: MeshNode[]
  workspaces: MeshWorkspace[]
  sessions: MeshSession[]
  cursor: number
}

/** 17 §7.3 */
export interface MeshInteraction {
  nodeId: string
  sessionId: string
  eventId: string
  clientId: string
  kind: 'approval' | 'question'
  toolName?: string
  reason?: string
  originNodeId?: string
  createdAt: number
}

export interface MeshInteractionAnswer {
  eventId: string
  outcome?: 'allowed-once' | 'rejected'
  answers?: unknown
  answeredBy?: string
}

/** Lightweight interconnect audit record (design doc §3.3). Only metadata is stored. */
export interface MeshAuditEntry {
  id: string
  timestamp: number
  direction: 'outbound' | 'inbound'
  localDeviceName: string
  peerNodeId: string
  peerDeviceName: string
  actor: string
  purpose: string
  kind: string
  action: string
  targetSummary: string
  bytes?: number
  approval: string
  outcome: string
  errorCode?: string
  durationMs?: number
}

export interface MeshAuditQuery {
  direction?: 'all' | 'outbound' | 'inbound'
  peerNodeId?: string
  limit?: number
}

export interface MeshAuditPage {
  items: MeshAuditEntry[]
  total: number
}

/** 17 §7.4 */
export interface DeviceTaskFile {
  name: string
  size: number
  direction: 'out' | 'in'
  localPath?: string
  state: 'transferring' | 'done' | 'failed'
  progress?: number
}

export interface DeviceTask {
  taskId: string
  originNodeId: string
  targetNodeId: string
  sessionId: string
  workspaceId?: string
  status: 'running' | 'waiting-input' | 'done' | 'failed' | 'cancelled' | 'unknown'
  files: DeviceTaskFile[]
  createdAt: number
  updatedAt: number
}

export interface MeshPrefs {
  allowIncoming: boolean
  allowedCallers: string[]
  allowGuardedTools: boolean
  dropEnabled: boolean
  receiveDir: string
  defaultReceiveDir?: string
  effectiveReceiveDir?: string
}

export interface MeshStatus {
  paired: boolean
  server: { url: string; fp: string }
  node: MeshNode | null
  connection: 'unpaired' | 'connecting' | 'connected' | 'offline'
  peersOnline: number
  peersTotal: number
  error?: string
  deviceName?: string
  deviceNameSaved?: boolean
}

/** One frame of a session page/stream: the raw DSH event, addressed by node and session. */
export interface MeshFrame {
  nodeId: string
  sessionId: string
  seq: number
  event: { type: string; data?: unknown }
}

export interface MeshPage {
  items: MeshFrame[]
  cursor: number
  reset?: boolean
}

export interface MeshPairSuccess {
  ok: true
  node: MeshNode
  peers: MeshNode[]
  warning?: 'name_taken'
  name?: string
  message?: string
}

export interface MeshOk {
  ok: true
  [key: string]: unknown
}

/**
 * The process-internal surface the plugin provides as `mesh`. Every method mirrors one
 * `/.dsh-mesh/v1/*` route so the HTTP layer is a thin adapter.
 */
export interface MeshService {
  status(): MeshStatus
  nodes(): MeshNode[]
  tree(): MeshTree | Promise<MeshTree>
  page(nodeId: string, sessionId: string, since?: number): MeshPage | Promise<MeshPage>
  stream(nodeId: string, sessionId: string, since: number): MeshPage | Promise<MeshPage>
  createSession?(nodeId: string, workspaceId: string): MeshSession | Promise<MeshSession>
  prompt(nodeId: string, sessionId: string, text: string): MeshOk | Promise<MeshOk>
  cancel(nodeId: string, sessionId: string): MeshOk | Promise<MeshOk>
  interactions(): MeshInteraction[]
  answer(answer: MeshInteractionAnswer): MeshOk
  tasks(): DeviceTask[]
  auditList(query?: MeshAuditQuery): MeshAuditPage | Promise<MeshAuditPage>
  auditClear(): { ok: true; cleared: number } | Promise<{ ok: true; cleared: number }>
  memoryStatus?(): unknown | Promise<unknown>
  memoryPrefs?(): unknown | Promise<unknown>
  updateMemoryPrefs?(patch: unknown): unknown | Promise<unknown>
  setMemoryIncognito?(enabled: boolean, sessionId?: string): unknown | Promise<unknown>
  memoryItems?(query?: Record<string, unknown>): unknown | Promise<unknown>
  addMemoryItem?(input: unknown): unknown | Promise<unknown>
  updateMemoryItem?(kind: 'episode' | 'fact', id: string, patch: unknown): unknown | Promise<unknown>
  forgetMemoryItem?(kind: 'episode' | 'fact', id: string, deleteBackup?: boolean): unknown | Promise<unknown>
  syncMemory?(): unknown | Promise<unknown>
  backupStatus?(): unknown | Promise<unknown>
  updateBackupPrefs?(patch: unknown): unknown | Promise<unknown>
  backupFiles?(input: unknown): unknown | Promise<unknown>
  dropInspect?(paths: readonly string[]): unknown | Promise<unknown>
  dropSend?(input: { targetNodeId: string; paths: readonly string[]; confirmLarge?: boolean }): unknown | Promise<unknown>
  dropJobs?(): unknown | Promise<unknown>
  dropCancel?(jobId: string): unknown | Promise<unknown>
  dropEvents?(since?: number): unknown | Promise<unknown>
  prefs(): MeshPrefs
  setPrefs(patch: unknown): MeshPrefs
  pair(pairing: string, name?: string): MeshPairSuccess | Promise<MeshPairSuccess>
  /**
   * Hosted mode step 1: create a device-approval link.
   * Optional so older backends keep working.
   */
  link?(serverUrl: string, deviceName?: string): Promise<MeshLinkResult>
  /** Hosted mode step 2: wait for approval and adopt the credentials. */
  finishLink?(): Promise<MeshLinkResult>
  unpair(): MeshOk | Promise<MeshOk>
  rename(name: string): MeshOk | Promise<MeshOk>
}

/** What the hosted-mode link flow hands back to the settings UI. */
export interface MeshLinkResult {
  /** Page the user must open to sign in and approve this device. */
  approvalUrl?: string
  paired?: boolean
  [key: string]: unknown
}

/** A route-visible failure carrying the contract's `error`, `message`, and optional `step`. */
export class MeshRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly step?: number
  readonly details: Record<string, unknown>

  constructor(status: number, code: string, message: string, step?: number, details: Record<string, unknown> = {}) {
    super(message)
    this.name = 'MeshRequestError'
    this.status = status
    this.code = code
    this.step = step
    this.details = details
  }
}

const MESH_API = 1
const LOCAL_NODE_ID = 'node-local'
const TASK_SESSION = { nodeId: 'node-company', sessionId: 'session-quote-edit' }
const MOCK_FP = `Qm9n${'A'.repeat(39)}`
const MOCK_SERVER = { url: 'https://YOUR_SERVER_IP:443', fp: MOCK_FP }
const MINUTE = 60_000

function now(): number {
  return Date.now()
}

function localNode(name = '书房 Mac'): MeshNode {
  return {
    nodeId: LOCAL_NODE_ID,
    name,
    platform: process.platform === 'win32' ? 'win32' : 'darwin',
    hostDeviceId: 'device-host-local',
    clientDeviceId: 'device-client-local',
    online: true,
    lastSeenAt: now(),
    harnessVersion: '0.2.1',
    appVersion: '0.2.1',
  }
}

function peerNodes(at: number): MeshNode[] {
  return [
    {
      nodeId: 'node-company',
      name: '公司 Windows',
      platform: 'win32',
      hostDeviceId: 'device-host-company',
      clientDeviceId: 'device-client-company',
      online: true,
      lastSeenAt: at,
      harnessVersion: '0.2.1',
      appVersion: '0.2.1',
    },
    {
      nodeId: 'node-test',
      name: '测试机',
      platform: 'linux',
      hostDeviceId: 'device-host-test',
      clientDeviceId: 'device-client-test',
      online: false,
      lastSeenAt: at - 2 * MINUTE,
      harnessVersion: '0.1.9',
      appVersion: '0.1.9',
    },
  ]
}

function workspaces(): MeshWorkspace[] {
  return [
    { nodeId: LOCAL_NODE_ID, workspaceId: 'ws-brand', name: '品牌改版', path: '/Users/you/work/brand' },
    { nodeId: LOCAL_NODE_ID, workspaceId: 'ws-weekly', name: '周报', path: '/Users/you/work/weekly' },
    { nodeId: 'node-company', workspaceId: 'ws-quote', name: 'Q4 报价', path: 'C:\\work\\quote' },
    { nodeId: 'node-company', workspaceId: 'ws-clients', name: '客户资料', path: 'C:\\work\\clients' },
    { nodeId: 'node-test', workspaceId: 'ws-compat', name: '兼容测试', path: '/srv/compat' },
    { nodeId: 'node-test', workspaceId: 'ws-regress', name: '回归', path: '/srv/regress' },
  ]
}

function sessions(at: number): MeshSession[] {
  const row = (
    nodeId: string,
    workspaceId: string,
    sessionId: string,
    title: string,
    status: MeshSessionStatus,
    controllable = false,
    taskId?: string,
  ): MeshSession => ({
    nodeId,
    sessionId,
    workspaceId,
    title,
    status,
    ...(taskId === undefined ? {} : { taskId }),
    controllable,
    updatedAt: at - 3 * MINUTE,
  })
  return [
    row(LOCAL_NODE_ID, 'ws-brand', 'session-design-v3', '设计说明 v3', 'idle'),
    row(LOCAL_NODE_ID, 'ws-brand', 'session-copy', '文案校对', 'running'),
    row(LOCAL_NODE_ID, 'ws-weekly', 'session-weekly', '第 45 周周报', 'idle'),
    row(LOCAL_NODE_ID, 'ws-weekly', 'session-weekly-review', '周报评审', 'idle'),
    row('node-company', 'ws-quote', TASK_SESSION.sessionId, '改报价单', 'waiting-approval', true, 'task-quote-1'),
    row('node-company', 'ws-quote', 'session-quote-history', '报价历史', 'idle', true),
    row('node-company', 'ws-clients', 'session-contract', '合同模板', 'waiting-question', true),
    row('node-company', 'ws-clients', 'session-list', '客户名单', 'idle', true),
    row('node-test', 'ws-compat', 'session-compat-1', '启动检查', 'unknown'),
    row('node-test', 'ws-compat', 'session-compat-2', '截图对比', 'unknown'),
    row('node-test', 'ws-regress', 'session-regress-1', '旧版回归', 'unknown'),
    row('node-test', 'ws-regress', 'session-regress-2', '汇总', 'unknown'),
  ]
}

function userEvent(text: string): { type: string; data: unknown } {
  return { type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text }] } }
}

function assistantEvent(text: string, turn = 1, step = 0): { type: string; data: unknown } {
  return {
    type: 'assistant/message',
    data: { turn, step, message: { content: [{ type: 'text', text }] }, stream: [] },
  }
}

function toolCallEvent(callId: string, name: string, args: string): { type: string; data: unknown } {
  return { type: 'tool/call', data: { turn: 1, step: 0, callId, name, arguments: args } }
}

function toolResultEvent(callId: string, text: string, isError = false): { type: string; data: unknown } {
  return {
    type: 'tool/result',
    data: {
      turn: 1,
      step: 0,
      message: { toolCallId: callId, isError, content: [{ type: 'text', text }] },
    },
  }
}

function framesFor(nodeId: string, sessionId: string, offline: boolean): MeshFrame[] {
  const events: { type: string; data?: unknown }[] = []
  if (nodeId === TASK_SESSION.nodeId && sessionId === TASK_SESSION.sessionId) {
    events.push(
      userEvent('把标题改成蓝色，再发我一份最终版。'),
      { type: 'turn/start', data: { turn: 1 } },
      toolCallEvent('call-read-quote', 'read', '{"file_path":"报价单.md"}'),
      toolResultEvent('call-read-quote', '1\t# Q4 报价单\n2\t\n3\t## 基础版\n4\t- 部署 2 台\n5\t- 不含培训'),
      toolCallEvent('call-edit-quote', 'edit', '{"file_path":"报价单.md","old_string":"# Q4 报价单","new_string":"# Q4 报价单（蓝色标题）"}'),
    )
  } else if (sessionId === 'session-contract') {
    events.push(
      userEvent('用新的合同模板重新整理这份合同。'),
      { type: 'turn/start', data: { turn: 1 } },
      toolCallEvent('call-search-contract', 'grep', '{"query":"违约责任","path":"contracts"}'),
      toolResultEvent('call-search-contract', 'contracts/2026-框架合同.md:18: 违约责任按合同总额的 10% 计。'),
      assistantEvent('合同已读取。要继续，请先确认使用哪个模板。'),
    )
  } else if (offline) {
    events.push(userEvent('这份会话还开着吗？'), assistantEvent('设备离线，显示的是最后一次快照。'))
  } else {
    events.push(
      userEvent('看一下这个工作区最近的改动。'),
      { type: 'turn/start', data: { turn: 1 } },
      assistantEvent('这里不是任务会话，只能查看记录；要让它干活，说一句派任务给它。'),
      { type: 'turn/end', data: { turn: 1 } },
    )
  }
  return events.map((event, index) => ({ nodeId, sessionId, seq: index + 1, event }))
}

function mockTask(at: number): DeviceTask {
  return {
    taskId: 'task-quote-1',
    originNodeId: LOCAL_NODE_ID,
    targetNodeId: TASK_SESSION.nodeId,
    sessionId: TASK_SESSION.sessionId,
    workspaceId: 'ws-quote',
    status: 'waiting-input',
    files: [{
      name: '报价单.md',
      size: 48_211,
      direction: 'in',
      localPath: '/Users/you/Downloads/dsh-mesh/公司 Windows/task-quote-1/报价单.md',
      state: 'done',
      progress: 1,
    }],
    createdAt: at - 6 * MINUTE,
    updatedAt: at - 1 * MINUTE,
  }
}

const MOCK_AUDIT: MeshAuditEntry[] = [
  {
    id: 'audit-1', timestamp: Date.now() - 2 * 60_000,
    direction: 'outbound', localDeviceName: '书房 Mac',
    peerNodeId: 'node-phone', peerDeviceName: '随身手机', actor: 'orb-agent',
    purpose: '查找手机昨日截图以识别订单号', kind: 'fs_read', action: 'list',
    targetSummary: '/sdcard/Pictures/Screenshots', approval: 'auto_readonly', outcome: 'ok',
  },
  {
    id: 'audit-2', timestamp: Date.now() - 26 * 60_000,
    direction: 'inbound', localDeviceName: '书房 Mac',
    peerNodeId: 'node-win', peerDeviceName: '公司 Windows', actor: 'orb-agent',
    purpose: '同步报价单到本机桌面', kind: 'fs_transfer', action: 'copy',
    targetSummary: '公司 Windows:/Users/x/Downloads/报价单.pdf → 书房 Mac:/Users/x/Desktop/报价单.pdf',
    bytes: 48_211, approval: 'auto_readonly', outcome: 'ok',
  },
]

/**
 * Static fake data for the first UI skeleton. It starts paired so the Mesh window has a
 * tree to render on first open; "退出互联" in settings returns to the first-run form, and
 * the documented mock pairing codes then drive the whole pair flow.
 */
export class MockMeshService implements MeshService {
  private paired = true
  private server = { ...MOCK_SERVER }
  private name = '书房 Mac'
  private nameSaved = false
  private prefsState: MeshPrefs = {
    allowIncoming: true,
    allowedCallers: [],
    allowGuardedTools: false,
    dropEnabled: true,
    receiveDir: '',
    defaultReceiveDir: '/Users/you/Downloads/dsh-mesh',
    effectiveReceiveDir: '/Users/you/Downloads/dsh-mesh',
  }
  private answered = new Set<string>()
  private pages = new Map<string, MeshFrame[]>()
  private createdSessions: MeshSession[] = []
  private createdSeq = 0

  constructor(private readonly clock: () => number = now) {
    this.rebuildPages()
  }

  status(): MeshStatus {
    const node = this.local()
    if (!this.paired) {
      return {
        paired: false,
        server: { url: '', fp: '' },
        node,
        connection: 'unpaired',
        peersOnline: 0,
        peersTotal: 0,
        deviceName: this.name,
        deviceNameSaved: this.nameSaved,
      }
    }
    const peers = this.peerRows()
    return {
      paired: true,
      server: { ...this.server },
      node,
      connection: 'connected',
      peersOnline: peers.filter((peer) => peer.online).length,
      peersTotal: peers.length,
      deviceName: this.name,
      deviceNameSaved: this.nameSaved,
    }
  }

  nodes(): MeshNode[] {
    if (!this.paired) return [this.local()]
    return [this.local(), ...this.peerRows()]
  }

  tree(): MeshTree {
    if (!this.paired) return { nodes: [this.local()], workspaces: [], sessions: [], cursor: 0 }
    return {
      nodes: this.nodes(),
      workspaces: workspaces(),
      sessions: this.allSessions(),
      cursor: 1,
    }
  }

  createSession(nodeId: string, workspaceId: string): MeshSession {
    if (!this.paired) throw new MeshRequestError(409, 'unpaired', '尚未加入互联')
    const trimmed = workspaceId.trim()
    if (trimmed === '') throw new MeshRequestError(400, 'invalid_workspace', '工作区不能为空')
    if (nodeId === LOCAL_NODE_ID) {
      throw new MeshRequestError(400, 'local_not_remote', '不能把本机当作远端设备')
    }
    const peer = this.peerRows().find((node) => node.nodeId === nodeId)
    if (peer === undefined || !peer.online) {
      throw new MeshRequestError(503, 'offline', '目标设备不在线')
    }
    const exists = workspaces().some((ws) => ws.nodeId === nodeId && ws.workspaceId === trimmed)
    if (!exists) throw new MeshRequestError(404, 'workspace_not_found', '工作区不存在')
    this.createdSeq += 1
    const created: MeshSession = {
      nodeId,
      workspaceId: trimmed,
      sessionId: `session-new-${this.createdSeq}`,
      title: '新对话',
      status: 'idle',
      controllable: true,
      updatedAt: this.clock(),
    }
    this.createdSessions.unshift(created)
    this.pages.set(this.key(nodeId, created.sessionId), [])
    return created
  }

  page(nodeId: string, sessionId: string, since = 0): MeshPage {
    const frames = this.frames(nodeId, sessionId)
    const items = frames.filter((frame) => frame.seq > since)
    const cursor = frames.reduce((max, frame) => Math.max(max, frame.seq), 0)
    return { items, cursor }
  }

  stream(nodeId: string, sessionId: string, since: number): MeshPage {
    return this.page(nodeId, sessionId, since)
  }

  prompt(nodeId: string, sessionId: string, text: string): MeshOk {
    this.requireControllable(nodeId, sessionId)
    const trimmed = text.trim()
    if (trimmed === '') throw new MeshRequestError(400, 'invalid-prompt', '指令不能为空')
    const frames = this.frames(nodeId, sessionId)
    const seq = frames.reduce((max, frame) => Math.max(max, frame.seq), 0)
    const appended: MeshFrame[] = [
      { nodeId, sessionId, seq: seq + 1, event: userEvent(trimmed) },
      {
        nodeId,
        sessionId,
        seq: seq + 2,
        event: assistantEvent('已收到。当前是静态假数据，真实任务会在目标设备上执行。'),
      },
    ]
    this.pages.set(this.key(nodeId, sessionId), [...frames, ...appended])
    return { ok: true }
  }

  cancel(nodeId: string, sessionId: string): MeshOk {
    this.requireControllable(nodeId, sessionId)
    return { ok: true }
  }

  interactions(): MeshInteraction[] {
    if (!this.paired) return []
    const at = this.clock()
    const all: MeshInteraction[] = [
      {
        nodeId: TASK_SESSION.nodeId,
        sessionId: TASK_SESSION.sessionId,
        eventId: 'evt-approval-quote-1',
        clientId: 'client-mock-company',
        kind: 'approval',
        toolName: 'edit',
        reason: '允许修改《报价单.md》吗？',
        originNodeId: LOCAL_NODE_ID,
        createdAt: at - 30_000,
      },
      {
        nodeId: 'node-company',
        sessionId: 'session-contract',
        eventId: 'evt-question-contract-1',
        clientId: 'client-mock-company',
        kind: 'question',
        reason: '这份合同用哪个模板？',
        originNodeId: LOCAL_NODE_ID,
        createdAt: at - 2 * MINUTE,
      },
    ]
    return all.filter((interaction) => !this.answered.has(interaction.eventId))
  }

  answer(answer: MeshInteractionAnswer): MeshOk {
    const interaction = this.interactions().find((item) => item.eventId === answer.eventId)
    if (interaction === undefined) {
      throw new MeshRequestError(404, 'interaction_not_found', '这条审批已经处理过了')
    }
    if (interaction.kind === 'approval' && answer.outcome !== 'allowed-once' && answer.outcome !== 'rejected') {
      throw new MeshRequestError(400, 'invalid_answer', '审批结果无效')
    }
    this.answered.add(interaction.eventId)
    const frames = this.frames(interaction.nodeId, interaction.sessionId)
    const seq = frames.reduce((max, frame) => Math.max(max, frame.seq), 0)
    const appended: MeshFrame[] = interaction.kind === 'approval' && interaction.toolName !== undefined
      ? [{
          nodeId: interaction.nodeId,
          sessionId: interaction.sessionId,
          seq: seq + 1,
          event: toolResultEvent(
            'call-edit-quote',
            answer.outcome === 'allowed-once' ? '已允许本次修改' : '用户拒绝了这次修改',
            answer.outcome !== 'allowed-once',
          ) as { type: string; data: unknown },
        }]
      : [{
          nodeId: interaction.nodeId,
          sessionId: interaction.sessionId,
          seq: seq + 1,
          event: assistantEvent(`已收到选择：${String(answer.answers ?? '')}`),
        }]
    this.pages.set(this.key(interaction.nodeId, interaction.sessionId), [...frames, ...appended])
    return { ok: true, answeredBy: LOCAL_NODE_ID }
  }

  tasks(): DeviceTask[] {
    if (!this.paired) return []
    return [mockTask(this.clock())]
  }

  auditList(query: MeshAuditQuery = {}): MeshAuditPage {
    const direction = query.direction ?? 'all'
    const items = MOCK_AUDIT.filter(entry => direction === 'all' || entry.direction === direction)
      .filter(entry => query.peerNodeId === undefined || entry.peerNodeId === query.peerNodeId)
      .slice(0, query.limit ?? 100)
    return { items, total: items.length }
  }

  auditClear(): { ok: true; cleared: number } {
    return { ok: true, cleared: 0 }
  }

  memoryStatus() {
    return {
      prefs: { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false },
      episodeCount: 0,
      factCount: 0,
      pendingMailboxCount: 0,
      syncing: false,
      serverStorageMode: 'zero-storage',
    }
  }

  memoryPrefs() {
    return { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false }
  }

  updateMemoryPrefs(patch: unknown) {
    return { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false, ...(typeof patch === 'object' && patch !== null ? patch : {}) }
  }

  setMemoryIncognito(enabled: boolean) {
    return { ...this.memoryStatus(), prefs: { ...this.memoryPrefs(), incognito: enabled } }
  }

  memoryItems() {
    return []
  }

  addMemoryItem(input: unknown) {
    const rec = typeof input === 'object' && input !== null ? input as Record<string, unknown> : {}
    return { id: 'mock-1', kind: 'fact', originNodeId: 'local', originDeviceName: 'local', category: rec.category ?? 'note', content: rec.content ?? '', tags: [], createdAt: this.clock(), updatedAt: this.clock(), revision: 1 }
  }

  updateMemoryItem(kind: 'episode' | 'fact', id: string, patch: unknown) {
    return { id, kind, ...(typeof patch === 'object' && patch !== null ? patch : {}) }
  }

  forgetMemoryItem() {
    return { deleted: true, deletedBackups: 0 }
  }

  syncMemory() {
    return { peersSynced: 0, pulled: 0, pushed: 0, mailboxPulled: 0 }
  }

  backupStatus() {
    return {
      prefs: { enabled: false, maxFileBytes: 100 * 1024 * 1024, quotaBytes: 10 * 1024 * 1024 * 1024 },
      targetOnline: false,
      localUsedBytes: 0,
      localFileCount: 0,
      jobs: [],
    }
  }

  updateBackupPrefs(patch: unknown) {
    return { enabled: false, maxFileBytes: 100 * 1024 * 1024, quotaBytes: 10 * 1024 * 1024 * 1024, ...(typeof patch === 'object' && patch !== null ? patch : {}) }
  }

  backupFiles() {
    return { receipts: [], skipped: [], failed: [], summary: '模拟模式：未执行真实备份。' }
  }

  dropInspect() {
    return { items: [], blocked: [], duplicates: [], totalFiles: 0, totalBytes: 0, emptyDirCount: 0, needsConfirmDrop: false, needsConfirmBackup: false }
  }

  dropSend() {
    throw new MeshRequestError(501, 'not_supported', '模拟模式不支持隔空快传')
  }

  dropJobs() {
    return { items: [] }
  }

  dropCancel() {
    return { ok: false }
  }

  dropEvents(since = 0) {
    return { items: [], cursor: since }
  }

  prefs(): MeshPrefs {
    return {
      ...this.prefsState,
      allowedCallers: [...this.prefsState.allowedCallers],
      effectiveReceiveDir: this.prefsState.receiveDir.trim() !== ''
        ? this.prefsState.receiveDir.trim()
        : (this.prefsState.defaultReceiveDir ?? '/Users/you/Downloads/dsh-mesh'),
    }
  }

  setPrefs(patch: unknown): MeshPrefs {
    const record = typeof patch === 'object' && patch !== null ? patch as Record<string, unknown> : {}
    if (typeof record.allowIncoming === 'boolean') this.prefsState.allowIncoming = record.allowIncoming
    if (typeof record.allowGuardedTools === 'boolean') this.prefsState.allowGuardedTools = record.allowGuardedTools
    if (typeof record.dropEnabled === 'boolean') this.prefsState.dropEnabled = record.dropEnabled
    if (typeof record.receiveDir === 'string') this.prefsState.receiveDir = record.receiveDir.trim()
    if (Array.isArray(record.allowedCallers)) {
      this.prefsState.allowedCallers = record.allowedCallers.filter((item): item is string => typeof item === 'string')
    }
    return this.prefs()
  }

  pair(pairing: string, name?: string): MeshPairSuccess {
    if (this.paired) {
      throw new MeshRequestError(409, 'already_paired', `本机已加入另一台服务器（${this.server.url}）的互联，请先退出`, 0, {
        address: this.server.url,
      })
    }
    const parsed = parsePairing(pairing)
    if (parsed === undefined) {
      throw new MeshRequestError(400, 'bad_pairing', '配对串格式不对，请从管理页重新复制', 1)
    }
    if (parsed.host === 'unreachable.test') {
      throw new MeshRequestError(502, 'unreachable', `连不上服务器 ${parsed.address}，请检查网络或服务器是否在运行`, 2, {
        address: parsed.address,
      })
    }
    if (parsed.fp === 'A'.repeat(43)) {
      throw new MeshRequestError(502, 'fingerprint_mismatch', '服务器证书和配对串里的指纹不一致，可能连错了服务器，已停止连接', 2)
    }
    if (parsed.code === 'VERSION1') {
      throw new MeshRequestError(409, 'server_incompatible', '服务器版本（meshApi 2）和本机互联插件（meshApi 1）不兼容，请先升级', 3, {
        serverApi: 2,
        pluginApi: MESH_API,
      })
    }
    const failures: Record<string, [number, string, string]> = {
      BADCODE1: [400, 'code_invalid', '配对码无效，请在管理页重新生成'],
      USEDCODE: [409, 'code_used', '配对码已被使用，请在管理页重新生成'],
      OLDCODE1: [410, 'code_expired', '配对码已过期，请在管理页重新生成'],
      SLOWDOWN: [429, 'rate_limited', '尝试次数过多，请 1 分钟后再试'],
      REGFAIL1: [502, 'register_failed', '服务器拒绝了本机的注册（mock），请重新生成配对码再试'],
      CONNFAIL: [502, 'connect_failed', '已配对，但暂时连不上中继，会自动重试'],
    }
    const failure = failures[parsed.code]
    if (failure !== undefined) {
      throw new MeshRequestError(failure[0], failure[1], failure[2], 4)
    }
    let warning: 'name_taken' | undefined
    let appliedName = name?.trim() || 'Mac1'
    if (parsed.code === 'NAMETAKE' || appliedName === '公司 Windows') {
      warning = 'name_taken'
      appliedName = 'Mac1'
    }
    this.paired = true
    this.server = { url: parsed.address, fp: parsed.fp }
    this.name = appliedName
    this.nameSaved = true
    this.rebuildPages()
    return {
      ok: true,
      node: this.local(),
      peers: this.peerRows(),
      ...(warning === undefined ? {} : { warning, name: appliedName }),
    }
  }

  unpair(): MeshOk {
    this.paired = false
    this.createdSessions = []
    return { ok: true }
  }

  rename(name: string): MeshOk {
    const trimmed = name.trim()
    if (trimmed === '') throw new MeshRequestError(400, 'invalid-name', '本机名称不能为空')
    if (trimmed.length > 40) throw new MeshRequestError(400, 'invalid-name', '本机名称不能超过 40 个字符')
    if (trimmed === '公司 Windows') {
      throw new MeshRequestError(409, 'name_taken', '名称「公司 Windows」已被占用，暂用 Mac1，可在设置里再改', undefined, {
        name: 'Mac1',
      })
    }
    this.name = trimmed
    this.nameSaved = true
    return { ok: true, name: trimmed }
  }

  private local(): MeshNode {
    return localNode(this.name)
  }

  private peerRows(): MeshNode[] {
    return peerNodes(this.clock())
  }

  private key(nodeId: string, sessionId: string): string {
    return `${nodeId}\u0000${sessionId}`
  }

  private allSessions(): MeshSession[] {
    return [...this.createdSessions, ...sessions(this.clock())]
  }

  private rebuildPages(): void {
    this.pages.clear()
    this.createdSessions = []
  }

  private frames(nodeId: string, sessionId: string): MeshFrame[] {
    const key = this.key(nodeId, sessionId)
    const existing = this.pages.get(key)
    if (existing !== undefined) return existing
    const session = this.allSessions().find((row) => row.nodeId === nodeId && row.sessionId === sessionId)
    if (session === undefined) {
      throw new MeshRequestError(404, 'session_not_found', '会话不存在')
    }
    const offline = this.peerRows().some((node) => node.nodeId === nodeId && !node.online)
    const built = framesFor(nodeId, sessionId, offline)
    this.pages.set(key, built)
    return built
  }

  private requireControllable(nodeId: string, sessionId: string): void {
    const session = this.allSessions().find((row) => row.nodeId === nodeId && row.sessionId === sessionId)
    if (session === undefined) {
      throw new MeshRequestError(404, 'session_not_found', '会话不存在')
    }
    if (!session.controllable) {
      throw new MeshRequestError(403, 'session_not_remote_controllable', '只能在设备上操作；要让它干活，说一句派任务给它')
    }
  }
}

/**
 * Parse the frozen `dshmesh://host:port/pair?v=1&code=…&fp=…` pairing string (18 §4.1).
 *
 * An empty `fp` is valid: the deployment serves a publicly trusted certificate
 * and the client verifies with the platform CA store. A non-empty `fp` must be a
 * full 43-character SPKI digest, which is what self-hosted setups pin.
 *
 * Loopback hosts resolve to plain HTTP so a local development server can be
 * paired without a certificate.
 */
export function parsePairing(pairing: string): { address: string; host: string; code: string; fp: string } | undefined {
  if (typeof pairing !== 'string' || pairing.length > 2048) return undefined
  let url: URL
  try {
    url = new URL(pairing.trim())
  } catch {
    return undefined
  }
  if (url.protocol !== 'dshmesh:') return undefined
  if (url.pathname !== '/pair' && url.pathname !== '') return undefined
  if (url.searchParams.get('v') !== '1') return undefined
  const code = url.searchParams.get('code') ?? ''
  const fp = url.searchParams.get('fp') ?? ''
  if (!/^[A-Z0-9]{8}$/.test(code)) return undefined
  if (fp !== '' && !/^[A-Za-z0-9_-]{43}$/.test(fp)) return undefined
  const host = url.hostname
  if (host === '') return undefined
  const loopback = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]'
  const port = url.port === '' ? (loopback ? '80' : '443') : url.port
  const scheme = loopback ? 'http' : 'https'
  return { address: `${scheme}://${host}:${port}`, host, code, fp }
}

interface PluginMeshLike {
  status(): unknown
  nodes(): unknown
  tree(): unknown
  page(nodeId: string, sessionId: string, maxMessages?: number): unknown
  stream(nodeId: string, sessionId: string, since: number): unknown
  createSession?(nodeId: string, workspaceId: string): unknown
  prompt(nodeId: string, sessionId: string, text: string): unknown
  cancel(nodeId: string, sessionId: string): unknown
  interactions(): unknown
  tasks(): unknown
  auditList?(query: MeshAuditQuery): unknown
  auditClear?(): unknown
  memoryStatus?(): unknown
  memoryPrefs?(): unknown
  updateMemoryPrefs?(patch: unknown): unknown
  memoryItems?(query?: Record<string, unknown>): unknown
  backupStatus?(): unknown
  updateBackupPrefs?(patch: unknown): unknown
  dropInspect?(paths: readonly string[]): unknown
  dropSend?(input: { targetNodeId: string; paths: readonly string[]; confirmLarge?: boolean }): unknown
  dropJobs?(): unknown
  dropCancel?(jobId: string): unknown
  listDropEvents?(since?: number): unknown
  superMemory?: {
    setSessionIncognito(enabled: boolean, sessionId?: string): void
    addManualFact(content: string, category?: string): unknown
    updateItem(kind: 'episode' | 'fact', id: string, patch: unknown): unknown
    forget(kind: 'episode' | 'fact', id: string, deleteBackup?: boolean): unknown
    syncAll(): unknown
    backupExplicitFiles(paths: readonly string[], options?: Record<string, unknown>): unknown
  }
  prefs(): unknown
  updatePrefs(patch: unknown): unknown
  pair(input: unknown): unknown
  /** Hosted-mode step 1: create the link, return the approval URL. */
  startLink?(serverUrl: string, deviceName?: string): unknown
  /** Hosted-mode step 2: wait for approval and adopt the credentials. */
  finishLink?(): unknown
  unpair(): unknown
  rename(name: string): unknown
  createTaskSession(...args: unknown[]): unknown
  waitTask(...args: unknown[]): unknown
}

/**
 * Adapt the real `@dsh-mesh/plugin` service (nested device tree, raw Session
 * snapshots) onto the flat shape this window has always consumed. Without this
 * seam the Mesh page receives the plugin object and renders an empty tree.
 */
class PluginMeshService implements MeshService {
  constructor(private readonly plugin: PluginMeshLike) {}

  status(): MeshStatus {
    const value = record(this.plugin.status())
    const node = record(value?.node)
    const server = record(value?.server)
    return {
      paired: value?.paired === true,
      server: {
        url: typeof server?.url === 'string' ? server.url : '',
        fp: typeof server?.fingerprint === 'string' ? server.fingerprint : '',
      },
      node: node === undefined ? null : normalizeNode(node),
      connection: value?.connection === 'connected' || value?.connection === 'connecting' || value?.connection === 'offline'
        ? value.connection : 'unpaired',
      peersOnline: typeof value?.peersOnline === 'number' ? value.peersOnline : 0,
      peersTotal: typeof value?.peersTotal === 'number' ? value.peersTotal : 0,
      ...(typeof value?.error === 'string' ? { error: value.error } : {}),
      ...(typeof value?.deviceName === 'string' ? { deviceName: value.deviceName } : {}),
      ...(typeof value?.deviceNameSaved === 'boolean' ? { deviceNameSaved: value.deviceNameSaved } : {}),
    }
  }

  nodes(): MeshNode[] {
    const value = this.plugin.nodes()
    return Array.isArray(value) ? value.flatMap(item => {
      const node = record(item)
      return node === undefined ? [] : [normalizeNode(node)]
    }) : []
  }

  async tree(): Promise<MeshTree> {
    const value = record(await this.plugin.tree())
    const nodes: MeshNode[] = []
    const workspaces: MeshWorkspace[] = []
    const sessions: MeshSession[] = []
    for (const item of Array.isArray(value?.nodes) ? value.nodes : []) {
      const row = record(item)
      if (row === undefined) continue
      const node = normalizeNode(row)
      nodes.push(node)
      for (const workspaceItem of Array.isArray(row.workspaces) ? row.workspaces : []) {
        const workspace = record(workspaceItem)
        if (workspace === undefined || typeof workspace.workspaceId !== 'string') continue
        const workspaceId = workspace.workspaceId
        workspaces.push({
          nodeId: node.nodeId,
          workspaceId,
          name: typeof workspace.title === 'string' ? workspace.title
            : typeof workspace.name === 'string' ? workspace.name : workspaceId,
          ...(typeof workspace.path === 'string' ? { path: workspace.path } : {}),
        })
        for (const sessionItem of Array.isArray(workspace.sessions) ? workspace.sessions : []) {
          const session = record(sessionItem)
          if (session === undefined || typeof session.sessionId !== 'string') continue
          sessions.push({
            nodeId: node.nodeId,
            workspaceId,
            sessionId: session.sessionId,
            title: typeof session.title === 'string' ? session.title : session.sessionId,
            status: normalizeSessionStatus(session.status),
            ...(typeof session.taskId === 'string' && session.taskId !== '' ? { taskId: session.taskId } : {}),
            controllable: session.controllable === true,
            updatedAt: typeof session.updatedAt === 'number' ? session.updatedAt : 0,
          })
        }
      }
    }
    return {
      nodes,
      workspaces,
      sessions,
      cursor: typeof value?.cursor === 'number' ? value.cursor : 0,
    }
  }

  async page(nodeId: string, sessionId: string, since = 0): Promise<MeshPage> {
    return pageFromSnapshot(nodeId, sessionId, await this.plugin.page(nodeId, sessionId, 200), since)
  }

  async stream(nodeId: string, sessionId: string, since: number): Promise<MeshPage> {
    const value = record(await this.plugin.stream(nodeId, sessionId, since))
    const items = Array.isArray(value?.items) ? value.items as MeshFrame[] : []
    return {
      items,
      cursor: typeof value?.cursor === 'number' ? value.cursor : (items.at(-1)?.seq ?? since),
    }
  }

  async createSession(nodeId: string, workspaceId: string): Promise<MeshSession> {
    if (typeof this.plugin.createSession !== 'function') {
      throw new MeshRequestError(501, 'not_supported', '当前互联后端不支持远端新建会话')
    }
    const value = record(await this.plugin.createSession(nodeId, workspaceId))
    const sessionId = typeof value?.sessionId === 'string' ? value.sessionId : ''
    if (sessionId === '') {
      throw new MeshRequestError(502, 'invalid_session', '目标设备未返回会话编号')
    }
    return {
      nodeId,
      workspaceId,
      sessionId,
      title: typeof value?.title === 'string' && value.title.trim() !== '' ? value.title.trim() : sessionId,
      status: normalizeSessionStatus(value?.status),
      controllable: value?.controllable !== false,
      updatedAt: typeof value?.updatedAt === 'number' && Number.isFinite(value.updatedAt) ? value.updatedAt : Date.now(),
    }
  }

  async prompt(nodeId: string, sessionId: string, text: string): Promise<MeshOk> {
    await this.plugin.prompt(nodeId, sessionId, text)
    return { ok: true }
  }

  async cancel(nodeId: string, sessionId: string): Promise<MeshOk> {
    await this.plugin.cancel(nodeId, sessionId)
    return { ok: true }
  }

  interactions(): MeshInteraction[] {
    const value = this.plugin.interactions()
    return Array.isArray(value) ? value as MeshInteraction[] : []
  }

  answer(_answer: MeshInteractionAnswer): MeshOk {
    throw new MeshRequestError(501, 'not_supported', 'Remote approvals are not exposed in this build.')
  }

  tasks(): DeviceTask[] {
    const value = this.plugin.tasks()
    return Array.isArray(value) ? value as DeviceTask[] : []
  }

  async auditList(query: MeshAuditQuery = {}): Promise<MeshAuditPage> {
    if (typeof this.plugin.auditList !== 'function') return { items: [], total: 0 }
    const value = await this.plugin.auditList(query)
    const record = value as { items?: unknown; total?: unknown } | undefined
    return {
      items: Array.isArray(record?.items) ? record.items as MeshAuditEntry[] : [],
      total: typeof record?.total === 'number' ? record.total : 0,
    }
  }

  async auditClear(): Promise<{ ok: true; cleared: number }> {
    if (typeof this.plugin.auditClear !== 'function') return { ok: true, cleared: 0 }
    const value = await this.plugin.auditClear()
    const record = value as { cleared?: unknown } | undefined
    return { ok: true, cleared: typeof record?.cleared === 'number' ? record.cleared : 0 }
  }

  memoryStatus(): unknown {
    return typeof this.plugin.memoryStatus === 'function' ? this.plugin.memoryStatus() : { prefs: { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false }, episodeCount: 0, factCount: 0, pendingMailboxCount: 0, syncing: false, serverStorageMode: 'zero-storage' }
  }

  memoryPrefs(): unknown {
    return typeof this.plugin.memoryPrefs === 'function' ? this.plugin.memoryPrefs() : { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false }
  }

  updateMemoryPrefs(patch: unknown): unknown {
    return typeof this.plugin.updateMemoryPrefs === 'function' ? this.plugin.updateMemoryPrefs(patch) : this.memoryPrefs()
  }

  setMemoryIncognito(enabled: boolean, sessionId?: string): unknown {
    if (sessionId && this.plugin.superMemory) {
      this.plugin.superMemory.setSessionIncognito(enabled, sessionId)
      return this.memoryStatus()
    }
    this.updateMemoryPrefs({ incognito: enabled })
    return this.memoryStatus()
  }

  memoryItems(query: Record<string, unknown> = {}): unknown {
    return typeof this.plugin.memoryItems === 'function' ? this.plugin.memoryItems(query) : []
  }

  addMemoryItem(input: unknown): unknown {
    const rec = input && typeof input === 'object' ? input as Record<string, unknown> : {}
    if (!this.plugin.superMemory) throw new MeshRequestError(501, 'not_supported', '当前互联插件版本不支持超级记忆')
    return this.plugin.superMemory.addManualFact(String(rec.content ?? ''), typeof rec.category === 'string' ? rec.category : 'note')
  }

  updateMemoryItem(kind: 'episode' | 'fact', id: string, patch: unknown): unknown {
    if (!this.plugin.superMemory) throw new MeshRequestError(501, 'not_supported', '当前互联插件版本不支持超级记忆')
    return this.plugin.superMemory.updateItem(kind, id, patch)
  }

  async forgetMemoryItem(kind: 'episode' | 'fact', id: string, deleteBackup = false): Promise<unknown> {
    if (!this.plugin.superMemory) throw new MeshRequestError(501, 'not_supported', '当前互联插件版本不支持超级记忆')
    return await this.plugin.superMemory.forget(kind, id, deleteBackup)
  }

  async syncMemory(): Promise<unknown> {
    if (!this.plugin.superMemory) return { peersSynced: 0, pulled: 0, pushed: 0, mailboxPulled: 0 }
    return await this.plugin.superMemory.syncAll()
  }

  async backupStatus(): Promise<unknown> {
    if (typeof this.plugin.backupStatus !== 'function') {
      return { prefs: { enabled: false, maxFileBytes: 100 * 1024 * 1024, quotaBytes: 10 * 1024 * 1024 * 1024 }, targetOnline: false, localUsedBytes: 0, localFileCount: 0, jobs: [] }
    }
    return await this.plugin.backupStatus()
  }

  updateBackupPrefs(patch: unknown): unknown {
    return typeof this.plugin.updateBackupPrefs === 'function' ? this.plugin.updateBackupPrefs(patch) : {}
  }

  async backupFiles(input: unknown): Promise<unknown> {
    if (!this.plugin.superMemory) throw new MeshRequestError(501, 'not_supported', '当前互联插件版本不支持文件备份')
    const rec = input && typeof input === 'object' ? input as Record<string, unknown> : {}
    const paths = Array.isArray(rec.paths) ? rec.paths.filter((p): p is string => typeof p === 'string') : []
    return await this.plugin.superMemory.backupExplicitFiles(paths, {
      note: typeof rec.note === 'string' ? rec.note : undefined,
      sessionId: typeof rec.sessionId === 'string' ? rec.sessionId : undefined,
      confirmLarge: rec.confirmLarge === true,
    })
  }

  async dropInspect(paths: readonly string[]): Promise<unknown> {
    if (typeof this.plugin.dropInspect !== 'function') {
      throw new MeshRequestError(501, 'not_supported', '当前互联插件版本不支持隔空快传')
    }
    return await this.plugin.dropInspect(paths)
  }

  async dropSend(input: { targetNodeId: string; paths: readonly string[]; confirmLarge?: boolean }): Promise<unknown> {
    if (typeof this.plugin.dropSend !== 'function') {
      throw new MeshRequestError(501, 'not_supported', '当前互联插件版本不支持隔空快传')
    }
    return await this.plugin.dropSend(input)
  }

  async dropJobs(): Promise<unknown> {
    if (typeof this.plugin.dropJobs !== 'function') return { items: [] }
    const result = await this.plugin.dropJobs()
    return Array.isArray(result) ? { items: result } : (result ?? { items: [] })
  }

  async dropCancel(jobId: string): Promise<unknown> {
    if (typeof this.plugin.dropCancel !== 'function') return { ok: false }
    return await this.plugin.dropCancel(jobId)
  }

  async dropEvents(since = 0): Promise<unknown> {
    if (typeof this.plugin.listDropEvents !== 'function') return { items: [], cursor: since }
    return await this.plugin.listDropEvents(since)
  }

  prefs(): MeshPrefs {
    const value = record(this.plugin.prefs())
    const fallbackDefault = join(homedir(), 'Downloads', 'dsh-mesh')
    const receiveDir = typeof value?.receiveDir === 'string' ? value.receiveDir : ''
    const defaultReceiveDir = typeof value?.defaultReceiveDir === 'string' && value.defaultReceiveDir.trim() !== ''
      ? value.defaultReceiveDir.trim()
      : fallbackDefault
    const effectiveReceiveDir = typeof value?.effectiveReceiveDir === 'string' && value.effectiveReceiveDir.trim() !== ''
      ? value.effectiveReceiveDir.trim()
      : (receiveDir.trim() !== '' ? receiveDir.trim() : defaultReceiveDir)
    return {
      allowIncoming: value?.allowIncoming !== false,
      allowedCallers: Array.isArray(value?.allowedCallers)
        ? value.allowedCallers.filter((item): item is string => typeof item === 'string')
        : [],
      allowGuardedTools: value?.allowGuardedTools === true,
      dropEnabled: value?.dropEnabled !== false,
      receiveDir,
      defaultReceiveDir,
      effectiveReceiveDir,
    }
  }

  setPrefs(patch: unknown): MeshPrefs {
    try {
      this.plugin.updatePrefs(patch)
    } catch (error) {
      if (error instanceof MeshRequestError) throw error
      const err = error as { code?: unknown; status?: unknown; message?: unknown } | undefined
      const code = typeof err?.code === 'string' && err.code !== '' ? err.code : 'invalid_prefs'
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 400
      const message = typeof err?.message === 'string' && err.message !== '' ? err.message : '设置保存失败'
      throw new MeshRequestError(status, code, message)
    }
    return this.prefs()
  }

  async pair(pairing: string, name?: string): Promise<MeshPairSuccess> {
    const parsed = parsePairing(pairing)
    if (parsed === undefined) {
      throw new MeshRequestError(400, 'bad_pairing', '配对串格式不对，请从管理页重新复制', 1)
    }
    const trimmedName = name?.trim()
    await this.plugin.pair({
      serverUrl: parsed.address,
      code: parsed.code,
      fingerprint: parsed.fp,
      ...(trimmedName === undefined || trimmedName === '' ? {} : { name: trimmedName }),
    })
    const status = this.status()
    const node = status.node ?? {
      nodeId: 'local',
      name: name?.trim() || 'local',
      platform: 'linux' as const,
      hostDeviceId: 'local',
      online: true,
    }
    return {
      ok: true,
      node,
      peers: this.nodes().filter(item => item.nodeId !== node.nodeId),
    }
  }

  /**
   * Hosted mode: the plugin creates the link, we surface the approval URL, then
   * it blocks until the browser approves and its credentials are adopted.
   */
  /** Step 1: create the link. Returns the URL the caller must open. */
  async link(serverUrl: string, deviceName?: string): Promise<MeshLinkResult> {
    if (typeof this.plugin.startLink !== 'function') {
      throw new MeshRequestError(501, 'not_supported', '当前互联后端不支持网页授权')
    }
    const value = record(await this.plugin.startLink(serverUrl, deviceName))
    return {
      ...(value ?? {}),
      ...(typeof value?.approvalUrl === 'string' ? { approvalUrl: value.approvalUrl } : {}),
    }
  }

  /** Step 2: wait for the browser approval and adopt the credentials. */
  async finishLink(): Promise<MeshLinkResult> {
    if (typeof this.plugin.finishLink !== 'function') {
      throw new MeshRequestError(501, 'not_supported', '当前互联后端不支持网页授权')
    }
    return (record(await this.plugin.finishLink()) ?? {}) as MeshLinkResult
  }

  async unpair(): Promise<MeshOk> {
    await this.plugin.unpair()
    return { ok: true }
  }

  async rename(name: string): Promise<MeshOk> {
    const node = record(await this.plugin.rename(name))
    return { ok: true, ...(typeof node?.name === 'string' ? { name: node.name } : {}) }
  }
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined
}

function normalizeNode(value: Record<string, unknown>): MeshNode {
  const platform = value.platform === 'win32' || value.platform === 'android' || value.platform === 'linux' || value.platform === 'darwin'
    ? value.platform : 'linux'
  return {
    nodeId: typeof value.nodeId === 'string' ? value.nodeId : 'local',
    name: typeof value.name === 'string' ? value.name : 'local',
    platform,
    hostDeviceId: typeof value.hostDeviceId === 'string' ? value.hostDeviceId : '',
    ...(typeof value.clientDeviceId === 'string' ? { clientDeviceId: value.clientDeviceId } : {}),
    online: value.online !== false,
    ...(typeof value.lastSeenAt === 'number' ? { lastSeenAt: value.lastSeenAt } : {}),
    ...(typeof value.harnessVersion === 'string' ? { harnessVersion: value.harnessVersion } : {}),
    ...(typeof value.appVersion === 'string' ? { appVersion: value.appVersion } : {}),
    ...(Array.isArray(value.capabilities) ? { capabilities: value.capabilities.filter((c): c is string => typeof c === 'string') } : {}),
    ...(typeof value.supportsDrop === 'boolean' ? { supportsDrop: value.supportsDrop } : {}),
    ...(value.self === true ? { self: true } : {}),
  }
}

function normalizeSessionStatus(value: unknown): MeshSessionStatus {
  return value === 'running' || value === 'waiting-approval' || value === 'waiting-question'
    || value === 'failed' || value === 'unknown' ? value : 'idle'
}

function pageFromSnapshot(nodeId: string, sessionId: string, value: unknown, since: number): MeshPage {
  const snapshot = record(value)
  const records = Array.isArray(snapshot?.records) ? snapshot.records : []
  const items: MeshFrame[] = []
  for (const entry of records) {
    const row = record(entry)
    const event = record(row?.event)
    if (event === undefined || typeof event.type !== 'string' || typeof event.seq !== 'number') continue
    if (event.seq <= since) continue
    items.push({
      nodeId,
      sessionId,
      seq: event.seq,
      event: {
        type: event.type,
        ...(event.data === undefined ? {} : { data: event.data }),
      },
    })
  }
  return {
    items,
    cursor: typeof snapshot?.cursor === 'number' ? snapshot.cursor : (items.at(-1)?.seq ?? since),
  }
}

/**
 * Resolve the plugin service lazily. Route registration happens before the
 * app-level mesh plugin necessarily publishes its service; capturing the mock
 * there made the first window permanently show fake devices (书房 Mac /
 * 公司 Windows) while the Mesh window, opened later, saw the real one.
 */
export function resolveMeshService(ctx: { get?(name: string): unknown }): MeshService {
  const fallback = new MockMeshService()
  let cachedSource: unknown
  let cached: MeshService | undefined
  const current = (): MeshService => {
    let candidate: unknown
    try {
      candidate = ctx.get?.('mesh')
    } catch {
      candidate = undefined
    }
    if (candidate === cachedSource && cached !== undefined) return cached
    if (isPluginMeshService(candidate)) {
      cachedSource = candidate
      cached = new PluginMeshService(candidate)
      return cached
    }
    if (isMeshService(candidate)) {
      cachedSource = candidate
      cached = candidate
      return cached
    }
    return fallback
  }
  return new Proxy({} as MeshService, {
    get(_target, property) {
      const service = current()
      const value = Reflect.get(service, property, service) as unknown
      return typeof value === 'function' ? value.bind(service) : value
    },
  })
}

function isPluginMeshService(value: unknown): value is PluginMeshLike {
  const record = value as Record<string, unknown> | undefined
  return record !== undefined
    && typeof record.status === 'function'
    && typeof record.tree === 'function'
    && typeof record.page === 'function'
    && typeof record.createTaskSession === 'function'
    && typeof record.waitTask === 'function'
}

function isMeshService(value: unknown): value is MeshService {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.status === 'function'
    && typeof record.tree === 'function'
    && typeof record.page === 'function'
    && typeof record.pair === 'function'
}

/** The JSON the route layer should send for a thrown error. */
export function meshErrorBody(error: unknown): { status: number; body: Record<string, unknown> } {
  if (error instanceof MeshRequestError) {
    return {
      status: error.status,
      body: {
        error: error.code,
        message: error.message,
        ...(error.step === undefined ? {} : { step: error.step }),
        ...error.details,
      },
    }
  }
  const status = (error as { status?: unknown } | undefined)?.status
  if (typeof status === 'number' && status >= 400 && status < 600) {
    return {
      status,
      body: {
        error: status === 413 ? 'too-large' : 'invalid-request',
        message: error instanceof Error && error.message !== '' ? error.message : 'request-failed',
      },
    }
  }
  return {
    status: 500,
    body: {
      error: 'internal-error',
      message: error instanceof Error ? error.message : 'request-failed',
    },
  }
}