import { createRequire, Module } from 'node:module'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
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
} from '../assets/mesh-model.js'

const here = dirname(fileURLToPath(import.meta.url))

/** A source asset with CRLF folded: the pins anchor on `\n`. */
function source(relative: string): string {
  return readFileSync(join(here, relative), 'utf8').replaceAll('\r\n', '\n')
}

function liveCode(text: string): string {
  return text.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, '')
}

const html = source('../assets/mesh.html')
const css = source('../assets/mesh.css')
const mesh = liveCode(source('../assets/mesh.js'))
const main = liveCode(source('../src/main.ts'))
const routes = liveCode(source('../../host/src/routes.ts'))

function frame(nodeId: string, sessionId: string, seq: number, type: string, data?: unknown) {
  return { nodeId, sessionId, seq, event: { type, data } }
}

describe('mesh window markup and wiring', () => {
  it('ships the tree, transcript, cards, composer, and stop-all control', () => {
    assert.match(html, /id="mesh-tree" role="tree"/)
    assert.match(html, /id="mesh-transcript" role="log"/)
    assert.match(html, /id="mesh-attachments"/)
    assert.match(html, /id="mesh-hint" role="status" hidden/)
    assert.match(html, /id="mesh-composer"/)
    assert.match(html, /id="mesh-stop-all"/)
    assert.match(html, /id="mesh-empty"/)
    assert.match(html, /<script type="module" src="mesh\.js"><\/script>/)
    // The window reuses the ball's transcript styles beside the Mesh-only layout.
    assert.match(html, /href="chat\.css"/)
    assert.match(html, /href="theme\.css"/)
    assert.match(css, /#mesh-transcript \{[^}]*flex: 1;/)
    assert.match(css, /\.mesh-card \{/)
    assert.match(css, /\.mesh-attachment \{/)
  })

  it('disables the composer when a session is offline or not controllable and explains why', () => {
    assert.match(mesh, /function canControlSession\(session\)/)
    assert.match(mesh, /const controllable = canControlSession\(session\)/)
    assert.match(mesh, /els\.input\.disabled = !controllable \|\| state\.busy/)
    assert.match(mesh, /els\.send\.disabled = !controllable \|\| state\.busy/)
    assert.match(mesh, /els\.stop\.disabled = !controllable \|\| state\.busy/)
    assert.match(mesh, /els\.hint\.textContent = sessionHint\(zh\(\)\)/)
    assert.match(mesh, /els\.input\.placeholder = controllable/)
    assert.match(mesh, /!canControlSession\(session\)/)
    assert.equal(mesh.includes('innerHTML'), false)
  })

  it('renders assistant text through the shared markdown renderer', () => {
    assert.match(source('../assets/mesh.js'), /import \{ renderMarkdownFragment \} from '\.\/markdown\.js'/)
    assert.match(mesh, /body\.append\(renderMarkdownFragment\(block\.text, \{ copyLabel: t\('复制', 'Copy'\) \}\)\)/)
    assert.match(mesh, /els\.transcript\.addEventListener\('click'/)
    assert.match(mesh, /api\?\.openExternal\?\.\(link\.getAttribute\('href'\)/)
    assert.equal(mesh.includes('innerHTML'), false)
  })

  it('long-polls the selected task and appends new durable events live', () => {
    assert.match(mesh, /function startLive\(\)/)
    assert.match(mesh, /async function liveLoop\(token, key, session\)/)
    assert.match(mesh, /sessionPath\(session, 'stream'\)\}\?since=/)
    assert.match(mesh, /mergePage\(incoming\)/)
    assert.match(mesh, /renderDetail\(\)/)
    assert.match(mesh, /applyLiveSessionState\(incoming\)/)
    assert.match(mesh, /if \(stateChanged\) renderTree\(\)/)
    assert.match(mesh, /const follow = els\.transcript\.scrollHeight/)
  })

  it('stops only remote task sessions after an explicit confirmation', () => {
    assert.match(mesh, /async function stopAllRemoteTasks\(\)/)
    assert.match(mesh, /function isTaskSession\(session\)/)
    assert.match(mesh, /filter\(\(session\) => isTaskSession\(session\) && canControlSession\(session\)\)/)
    assert.match(mesh, /window\.confirm\(question\)/)
    assert.match(mesh, /request\('POST', sessionPath\(session, 'cancel'\)\)/)
    assert.match(mesh, /没有正在运行的远程任务/)
  })

  it('renders approval and question cards with the answer boundary', () => {
    assert.match(mesh, /interaction\.kind === 'approval'/)
    assert.match(mesh, /allowed-once/)
    assert.match(mesh, /interactionCanBeAnswered\(interaction, localNodeId\)/)
    assert.match(mesh, /\/interactions\/\$\{encodeURIComponent\(interaction\.eventId\)\}\/answer/)
    assert.match(mesh, /请在 \$\{origin\} 或目标设备上处理/)
    assert.match(mesh, /attachmentsForSession\(state\.tasks/)
  })

  it('opens settings on the interconnect section from the window', () => {
    assert.match(mesh, /api\?\.openSettings\?\.\(\)/)
    assert.match(main, /ipcMain\.on\('orb:mesh-open-settings'/)
    assert.match(main, /write\(\{ type: 'open-settings', section: 'orb-mesh' \}\)/)
  })

  it('collapses peer devices by default, toggles one at a time, and focuses the bookmark device', () => {
    assert.match(mesh, /expandedNodeId: null/)
    assert.match(mesh, /collapsedWorkspaces: new Set\(\)/)
    assert.match(mesh, /const expandedNode = state\.expandedNodeId === node\.nodeId/)
    assert.match(mesh, /state\.expandedNodeId = state\.expandedNodeId === node\.nodeId \? null : node\.nodeId/)
    assert.match(mesh, /resetWorkspaceStates\(\)/)
    assert.match(mesh, /if \(expandedNode\) \{/)
    assert.match(mesh, /function revealSessionInTree\(target, tree = peerTreeNow\(\)\)/)
    assert.match(mesh, /state\.expandedNodeId = target\.nodeId/)
    assert.match(mesh, /state\.collapsedWorkspaces\.delete\(key\)/)
    assert.match(mesh, /if \(index >= SESSION_PREVIEW\) state\.expanded\.add\(key\)/)
    assert.match(mesh, /revealSessionInTree\(target, peers\)/)
    assert.match(mesh, /revealSessionInTree\(targetSession, peers\)/)
  })

  it('supports collapsing workspaces back to initial preview and creating remote sessions with plus', () => {
    assert.match(mesh, /element\('button', 'mesh-workspace-toggle'\)/)
    assert.match(mesh, /state\.collapsedWorkspaces\.has\(key\)/)
    assert.match(mesh, /state\.expanded\.delete\(key\)/)
    assert.match(mesh, /element\('button', 'mesh-workspace-add'\)/)
    assert.match(mesh, /async function createWorkspaceSession\(node, workspace\)/)
    assert.match(mesh, /request\('POST', `\/sessions\/\$\{encodeURIComponent\(node\.nodeId\)\}\/create`/)
    assert.match(mesh, /if \(!els\.input\.disabled\) els\.input\.focus\(\)/)
    assert.match(mesh, /element\('button', 'mesh-more'\)/)
    assert.match(mesh, /t\('收起', 'Show less'\)/)
    assert.match(css, /\.mesh-workspace-toggle \{/)
    assert.match(css, /\.mesh-workspace-add \{/)
  })

  it('selects the remote task after a bookmark opens the window', () => {
    assert.match(main, /function readMeshOpenTarget/)
    assert.match(main, /mesh:open-session/)
    assert.match(main, /sendMeshOpenTarget/)
    assert.match(mesh, /pendingOpen: null/)
    assert.match(mesh, /api\.onOpenSession\(/)
    assert.match(mesh, /async function applyOpenTarget/)
    assert.match(mesh, /findSession\(peers, pending\.nodeId, pending\.sessionId\)/)
    assert.match(source('../mesh-preload.cjs'), /onOpenSession\(callback\)/)
  })

  it('creates an ordinary framed, resizable taskbar window and loads mesh.html', () => {
    const start = main.indexOf('function openMeshWindow(')
    assert.notEqual(start, -1)
    const block = main.slice(start, start + 2600)
    assert.match(block, /width: 960/)
    assert.match(block, /height: 640/)
    assert.match(block, /minWidth: 760/)
    assert.match(block, /frame: true/)
    assert.match(block, /resizable: true/)
    assert.match(block, /skipTaskbar: false/)
    assert.match(block, /mesh-preload\.cjs/)
    assert.match(block, /assets\/mesh\.html/)
    assert.match(block, /created\.on\('closed'/)
  })

  it('reaches the host only through an allowlisted Mesh bridge with the helper token', () => {
    assert.match(main, /orb:mesh-request/)
    assert.match(main, /const MESH_PATH = \/\^\\\/\(\?:status\|nodes\|tree/)
    assert.match(main, /\\\/sessions\\\/\[\^\/\]\{1,200\}\\\/create\$/)
    assert.match(main, /'x-dsh-orb-helper': token/)
    assert.match(main, /path: `\/\.dsh-orb\/mesh\$\{request\.path\}`/)
    // The host widens its helper exemption only for the Mesh prefix.
    assert.match(routes, /const helperMesh = path\.startsWith\(`\$\{MESH_PREFIX\}\/`\) && helperTokenOk/)
    assert.match(routes, /if \(!helperAsset && !helperMesh\)/)
  })

  it('routes the menu row to the host and opens the window from its broadcast', () => {
    assert.match(main, /openMesh: \(\) => \{ write\(\{ type: 'mesh-open' \}\) \}/)
    assert.match(main, /record\.type === 'open-mesh'\) \{\n\s+openMeshWindow\(readMeshOpenTarget\(/)
    assert.match(source('../../host/src/orb.ts'), /record\.type === 'mesh-open'\) \{[\s\S]{0,220}this\.broadcast\(\{ type: 'open-mesh' \}\)/)
  })

  it('surfaces initial load errors and a retry action instead of masking them as connecting', () => {
    assert.match(mesh, /const failed = loading && !state\.busy && state\.error !== ''/)
    assert.match(mesh, /无法连接本机互联服务/)
    assert.match(mesh, /retry\.addEventListener\('click', \(\) => \{ void load\(\) \}\)/)
  })
})

describe('mesh transcript model', () => {
  it('groups devices into workspaces and sessions without losing offline rows', () => {
    const tree = {
      nodes: [
        { nodeId: 'a', name: 'A', online: true },
        { nodeId: 'b', name: 'B', online: false },
      ],
      workspaces: [
        { nodeId: 'a', workspaceId: 'wa', name: 'WA' },
        { nodeId: 'b', workspaceId: 'wb', name: 'WB' },
      ],
      sessions: [
        { nodeId: 'a', workspaceId: 'wa', sessionId: 's1', title: 'S1', status: 'idle', controllable: true },
        { nodeId: 'b', workspaceId: 'wb', sessionId: 's2', title: 'S2', status: 'unknown', controllable: false },
      ],
    }
    const groups = groupTree(tree)
    assert.equal(groups.length, 2)
    assert.equal(groups[0].workspaces[0].sessions.length, 1)
    assert.equal(groups[1].node.online, false)
    assert.equal(findSession(tree, 'b', 's2').title, 'S2')
    assert.equal(findSession(tree, 'b', 'missing'), undefined)
    assert.equal(groupTree(undefined).length, 0)
  })

  it('shows peers only, keeping the local device out of the sidebar', () => {
    const tree = {
      nodes: [
        { nodeId: 'a', name: 'A', online: true, self: true },
        { nodeId: 'b', name: 'B', online: true },
        { nodeId: 'c', name: 'C', online: false },
      ],
      workspaces: [
        { nodeId: 'a', workspaceId: 'wa', name: 'WA' },
        { nodeId: 'b', workspaceId: 'wb', name: 'WB' },
        { nodeId: 'c', workspaceId: 'wc', name: 'WC' },
      ],
      sessions: [
        { nodeId: 'a', workspaceId: 'wa', sessionId: 's1', title: 'S1', status: 'idle', controllable: false },
        { nodeId: 'b', workspaceId: 'wb', sessionId: 's2', title: 'S2', status: 'idle', controllable: true },
        { nodeId: 'c', workspaceId: 'wc', sessionId: 's3', title: 'S3', status: 'idle', controllable: false },
      ],
      cursor: 9,
    }
    const peers = peerTree(tree, 'a')
    assert.deepEqual(peers.nodes.map((node) => node.nodeId), ['b', 'c'])
    assert.deepEqual(peers.workspaces.map((workspace) => workspace.workspaceId), ['wb', 'wc'])
    assert.deepEqual(peers.sessions.map((session) => session.sessionId), ['s2', 's3'])
    assert.equal(peers.cursor, 9)
    assert.deepEqual(peerTree(tree, '').nodes.map((node) => node.nodeId), ['b', 'c'])
    assert.equal(peerTree({ nodes: [{ nodeId: 'x', self: true }] }, 'x').nodes.length, 0)
  })

  it('previews five sessions per workspace with a show-more row', () => {
    assert.match(mesh, /const SESSION_PREVIEW = 5/)
    assert.match(mesh, /const shown = expanded \? sessions : sessions\.slice\(0, SESSION_PREVIEW\)/)
    assert.match(mesh, /展开其余 \$\{hidden\} 个会话/)
    assert.match(mesh, /const groups = groupTree\(peerTreeNow\(\)\)/)
    assert.match(css, /\.mesh-workspace-icon/)
    assert.match(css, /\.mesh-more \{/)
  })

  it('reduces user, tool, approval, and result events into transcript rows', () => {
    const frames = [
      frame('n', 's', 1, 'user/message', { source: { kind: 'user' }, content: [{ type: 'text', text: '把标题改成蓝色' }] }),
      frame('n', 's', 2, 'turn/start', { turn: 1 }),
      frame('n', 's', 3, 'tool/call', { turn: 1, step: 0, callId: 'edit-1', name: 'edit', arguments: '{"file_path":"报价单.md"}' }),
    ]
    const interaction = {
      nodeId: 'n',
      sessionId: 's',
      eventId: 'e1',
      clientId: 'c',
      kind: 'approval',
      toolName: 'edit',
      reason: '允许修改《报价单.md》吗？',
      originNodeId: 'local',
      createdAt: 1,
    }
    const before = buildTranscript(frames, [interaction])
    assert.equal(before.blocks.length, 2)
    assert.equal(before.blocks[0].kind, 'user')
    assert.equal(before.blocks[1].kind, 'tool')
    assert.equal(before.blocks[1].tool.waitingApproval, true)
    assert.equal(before.blocks[1].tool.result, '')
    const card = toolCard(before.blocks[1], true)
    assert.equal(card.title, '编辑')
    assert.equal(card.summary, '报价单.md')
    assert.equal(card.waitingApproval, true)

    const settled = buildTranscript([
      ...frames,
      frame('n', 's', 4, 'tool/result', {
        turn: 1,
        step: 0,
        message: { toolCallId: 'edit-1', isError: false, content: [{ type: 'text', text: '已允许本次修改' }] },
      }),
      frame('n', 's', 5, 'assistant/message', { turn: 1, step: 0, message: { content: [{ type: 'text', text: '改好了。' }] } }),
      frame('n', 's', 6, 'turn/end', { turn: 1 }),
    ], [])
    assert.equal(settled.blocks.find((block) => block.kind === 'tool').tool.result, '已允许本次修改')
    assert.equal(settled.blocks.find((block) => block.kind === 'assistant').text, '改好了。')
    assert.equal(settled.blocks.every((block) => block.running === false), true)
  })

  it('appends streamed text into one assistant row and drops unknown events', () => {
    const { blocks } = buildTranscript([
      frame('n', 's', 1, 'assistant/chunk', { turn: 1, step: 0, chunk: { index: 0, type: 'text-delta', text: '你' } }),
      frame('n', 's', 2, 'assistant/chunk', { turn: 1, step: 0, chunk: { index: 0, type: 'text-delta', text: '好' } }),
      frame('n', 's', 3, 'projection/change', { anything: true }),
      frame('n', 's', 4, 'turn/end', { turn: 1 }),
    ], [])
    assert.equal(blocks.length, 1)
    assert.equal(blocks[0].text, '你好')
    assert.equal(blocks[0].running, false)
  })

  it('keeps task attachments with their source and local path', () => {
    const tasks = [{
      taskId: 'task-1',
      targetNodeId: 'node-company',
      sessionId: 'session-quote-edit',
      status: 'waiting-input',
      files: [{ name: '报价单.md', size: 48_211, direction: 'in', localPath: '/Users/you/Downloads/dsh-mesh/报价单.md', state: 'done' }],
    }, {
      taskId: 'task-2',
      targetNodeId: 'node-company',
      sessionId: 'other',
      files: [{ name: 'ignore.md', size: 1, direction: 'in', state: 'done' }],
    }]
    const files = attachmentsForSession(tasks, 'node-company', 'session-quote-edit')
    assert.equal(files.length, 1)
    assert.equal(files[0].taskId, 'task-1')
    assert.equal(files[0].localPath, '/Users/you/Downloads/dsh-mesh/报价单.md')
    assert.equal(formatBytes(48_211), '47.1 KB')
  })

  it('labels status, presence, and who may answer', () => {
    assert.equal(sessionStatusLabel('waiting-approval', true), '等待确认')
    assert.equal(sessionStatusLabel('waiting-question', false), 'Waiting for answer')
    assert.match(sessionHint(true), /离线或暂不支持远端输入/)
    assert.match(sessionHint(false), /offline or remote input is unavailable/)
    assert.equal(formatLastSeen(1_000_000, 1_030_000, true), '刚刚')
    assert.equal(formatLastSeen(1_000_000, 1_120_000, true), '2 分钟前')
    assert.equal(formatLastSeen(1_000_000, 1_000_000 + 2 * 3_600_000, false), '2h ago')
    assert.equal(interactionCanBeAnswered({ originNodeId: 'local', nodeId: 'remote' }, 'local'), true)
    assert.equal(interactionCanBeAnswered({ originNodeId: 'other', nodeId: 'remote' }, 'local'), false)
    assert.equal(interactionCanBeAnswered({ originNodeId: 'other', nodeId: 'remote' }, ''), false)
  })
})

interface MeshPreloadApi {
  request?: (method: string, path: string, body?: unknown) => Promise<unknown>
  openSettings?: () => void
  openExternal?: (url: string) => void
  copy?: (text: string) => void
  onAppearance?: (callback: (value: unknown) => void) => void
}

function loadMeshPreload(): {
  api: MeshPreloadApi
  sent: [string, unknown][]
  invoked: [string, unknown][]
  listeners: [string, unknown][]
} {
  const sent: [string, unknown][] = []
  const invoked: [string, unknown][] = []
  const listeners: [string, unknown][] = []
  const exposed: Record<string, MeshPreloadApi> = {}
  const electron = {
    contextBridge: {
      exposeInMainWorld(name: string, value: MeshPreloadApi) { exposed[name] = value },
    },
    ipcRenderer: {
      send(channel: string, payload?: unknown) { sent.push([channel, payload]) },
      invoke(channel: string, payload?: unknown) {
        invoked.push([channel, payload])
        return Promise.resolve({ ok: true, status: 200, body: { ok: true } })
      },
      on(channel: string, listener: unknown) { listeners.push([channel, listener]) },
    },
  }
  const loader = Module as unknown as {
    _resolveFilename: (request: string, parent: unknown, isMain: boolean, options: unknown) => string
    _cache: Record<string, { id: string; filename: string; loaded: boolean; exports: unknown }>
  }
  const original = loader._resolveFilename
  loader._resolveFilename = function (request, parent, isMain, options) {
    if (request === 'electron') return 'electron-mock-dsh-mesh'
    return original.call(this, request, parent, isMain, options)
  }
  loader._cache['electron-mock-dsh-mesh'] = {
    id: 'electron-mock-dsh-mesh',
    filename: 'electron-mock-dsh-mesh',
    loaded: true,
    exports: electron,
  }
  const filename = join(here, '../mesh-preload.cjs')
  delete loader._cache[filename]
  try {
    createRequire(import.meta.url)(filename)
  } finally {
    loader._resolveFilename = original
    delete loader._cache['electron-mock-dsh-mesh']
    delete loader._cache[filename]
  }
  return { api: exposed.dshMesh ?? {}, sent, invoked, listeners }
}

describe('interconnect access-log view (FR-5)', () => {
  it('ships the audit section, direction filters and clear control', () => {
    assert.match(html, /id="mesh-audit-toggle"/)
    assert.match(html, /id="mesh-audit" hidden/)
    assert.match(html, /data-direction="outbound"/)
    assert.match(html, /data-direction="inbound"/)
    assert.match(html, /id="mesh-audit-clear"/)
    assert.match(css, /body\.audit-view main/)
  })

  it('fetches /audit by direction and clears via DELETE', () => {
    assert.match(mesh, /\/audit\?direction=/)
    assert.match(mesh, /request\('DELETE', '\/audit'\)/)
    assert.match(mesh, /auditOutcomeLabel\(entry\)/)
  })

  it('widens the helper path/method allowlist for /audit, /memory/*, and /backup/*', () => {
    assert.match(main, /\|audit\|/) // MESH_PATH includes audit
    assert.match(main, /memory\\\/items/)
    assert.match(main, /backup\\\/status/)
    assert.match(main, /record\.method !== 'DELETE'/) // DELETE is admitted
  })

  it('exits auditView on bookmark open, refreshes active audit view, and surfaces errors via toast', () => {
    assert.match(mesh, /async function applyOpenTarget[\s\S]*?state\.auditView = false[\s\S]*?state\.memoryView = false/)
    assert.match(mesh, /els\.refresh\.addEventListener\('click'[\s\S]*?state\.auditView[\s\S]*?loadAudit\(\)/)
    assert.match(mesh, /async function loadAudit\(\)[\s\S]*?const seq = \+\+auditSeq[\s\S]*?if \(seq !== auditSeq\) return[\s\S]*?toast\(errorText\(error\)\)/)
    assert.match(mesh, /async function clearAudit\(\)[\s\S]*?auditSeq \+= 1[\s\S]*?toast\(errorText\(error\)\)/)
  })

  it('ships explicit segmented navigation tabs, back links, and clean CSS tokens', () => {
    assert.match(html, /id="mesh-devices-tab"/)
    assert.match(html, /id="mesh-memory-toggle"/)
    assert.match(html, /id="mesh-audit-toggle"/)
    assert.match(html, /id="mesh-memory-back"/)
    assert.match(html, /id="mesh-audit-back"/)
    assert.match(css, /\.mesh-nav\s*\{/)
    assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/)
    assert.equal(/var\(--(?:border|muted|accent|bg)\b/.test(css), false)
    assert.match(mesh, /function setView\(nextView\)/)
    assert.match(mesh, /if \(payload\.view === 'devices' \|\| payload\.view === 'audit' \|\| payload\.view === 'memory'\)/)
    assert.match(main, /meshOpenTarget = target \?\? \{ view: 'devices' \}/)
    assert.equal(mesh.includes('innerHTML'), false)
  })

  it('pins core profile and preference facts at the top of Super Memory without innerHTML', () => {
    assert.match(html, /id="mesh-memory-core"/)
    assert.match(html, /id="mesh-memory-core-list"/)
    assert.match(html, /id="mesh-memory-core-add"/)
    assert.match(html, /id="mesh-memory-work-head"/)
    assert.match(html, /常驻个人画像与习惯/)
    assert.match(html, /画像与偏好/)
    assert.match(css, /\.mesh-mem-core-section\s*\{/)
    assert.match(css, /\.mesh-mem-card\.is-core\s*\{/)
    assert.match(css, /\.mesh-mem-badge\.is-core\s*\{/)
    assert.match(mesh, /function isCoreProfileItem\(item\)/)
    assert.match(mesh, /function openAddMemoryForm\(defaultCategory = 'note'\)/)
    assert.match(mesh, /els\.memoryCoreAdd\?\.addEventListener\('click', \(\) => \{ openAddMemoryForm\('profile'\) \}\)/)
    assert.equal(/var\(--(?:border|muted|accent|bg)\b/.test(css), false)
    assert.equal(mesh.includes('innerHTML'), false)
  })
})

describe('mesh preload', () => {
  it('forwards allowlisted requests and the settings/section request only', async () => {
    const bridge = loadMeshPreload()
    assert.ok(bridge.api.request)
    const answer = await bridge.api.request('GET', '/status')
    assert.deepEqual(answer, { ok: true, status: 200, body: { ok: true } })
    bridge.api.openSettings?.()
    bridge.api.openExternal?.('https://example.com')
    bridge.api.copy?.('code')
    bridge.api.onAppearance?.(() => {})
    assert.deepEqual(bridge.invoked, [
      ['orb:mesh-request', { method: 'GET', path: '/status', body: undefined }],
    ])
    assert.deepEqual(bridge.sent, [
      ['orb:mesh-open-settings', undefined],
      ['orb:open-external', 'https://example.com'],
      ['orb:copy', 'code'],
    ])
    assert.deepEqual(bridge.listeners.map(([channel]) => channel), ['mesh:appearance'])
  })
})