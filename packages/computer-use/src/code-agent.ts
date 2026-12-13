/**
 * Computer Use-only tools that create, continue, list, and stop first-class
 * standard Sessions for one stretch of file search or file production.
 * @module @deepseek-ai/dsh-experimental-tool-computer-use/src/code-agent
 */

import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { brandString } from '@deepseek-ai/dsh-brand'
import type { SessionId } from '@deepseek-ai/dsh-session'
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { SessionCreateRequest, SessionRequestId } from '@deepseek-ai/dsh-api-session-controller/types'
import { watchCodeAgentCompletion } from './code-agent-completion.ts'
import { sharedCodeAgentRegistry } from './code-agent-registry.ts'
import { attachUnattendedCodeAgent } from './code-agent-unattended.ts'
import { selectModelKeepDefault, type SelectModelKeepDefaultHost } from './select-model.ts'
import type {} from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-api-session-controller'
import type {} from '@deepseek-ai/dsh-tools'

type WorkspaceId = NonNullable<SessionCreateRequest['workspaceId']>

interface OrbCodeAgentModel {
  currentSelection(): {
    readonly provider: string
    readonly model: string
    readonly reasoningEffort?: string
  } | undefined
}

interface Delegation {
  task: string
  cwd: string
  readonly watches: AbortController[]
}

/** Cordis plugin name. */
export const name = 'tool-code-agent'

/** Services required at apply time. Missing Session Remote keeps the plugin pending. */
export const inject = ['tools', 'sessionController', 'agentDefaultModel']

/** Model-visible tool that creates or continues a background Code session. */
export const TOOL_NAME = 'code_agent'

/** Model-visible tool that lists this Computer Use caller's Code sessions. */
export const STATUS_TOOL_NAME = 'code_agent_status'

/** Model-visible tool that stops one of this Computer Use caller's Code sessions. */
export const STOP_TOOL_NAME = 'code_agent_stop'

/**
 * Agent preset every delegated session runs. It still presents itself as a
 * standard coding worker to the Computer Use agent; the desktop ability is not
 * advertised, so the caller keeps doing visible GUI itself.
 */
export const DESKTOP_PRESET = 'desktop'

/** Maximum time stop/interrupt waits for a local background session to become idle. */
export const STOP_WAIT_MS = 8_000

const DESCRIPTION = 'Delegate one stretch of local file search or file production on THIS computer to a standard-mode Code agent that appears in the desktop sidebar like a user-created session. '
  + 'Do the stretch in this chat when it is visible GUI or when one search or one command will answer or feed the next click. A second search that you expect will hit the point stays here. '
  + 'Do not call this tool for visible GUI work such as opening WeChat or clicking a button in Pages — use the GUI tools instead. '
  + 'Do not call this tool for a short lookup such as today\'s weather or current headlines — use web_search or web_fetch in this chat. '
  + 'Do not call code_agent to produce work meant for another paired device and copy it over — dispatch that task directly to device_agent on the target device instead. '
  + 'Call this tool when you are still digging through files, searches, or commands on this computer, or when the user asked for a local file, document, spreadsheet, or site. The last step being a click does not keep the investigation here. '
  + 'Omit session_id to create a new blank standard session: write a Word document, make a gobang game, write an HTML research report, or any task on this computer that is not a follow-up to a previous code_agent result. '
  + 'Pass session_id with the id returned by an earlier code_agent result when continuing or modifying the same artifact, for example making that Word document\'s font green, or updating requirements while it is still running. '
  + 'When session_id is currently running, mode defaults to "interrupt": it immediately cancels the running step, drops stale queued follow-ups, and starts the updated task right away. Pass mode: "queue" only if the user explicitly asks to wait until the current task finishes first. '
  + 'Do not pass a previous id when the new work is unrelated. '
  + 'session_id must be a session this Computer Use agent started. '
  + 'task is the stretch to run. The call returns after the standard session accepts the message; it does not wait for that session to finish. '
  + 'Tell the user the background Code agent is running. Continue with a GUI action in this turn only when it does not need this result; otherwise end the turn. Do not call wait, long_wait, or bash sleep to poll that session. '
  + 'A plugin notice arrives later when that session is idle and this session is idle; then decide again: do remaining GUI, or call code_agent with that session_id for another stretch, and tell the user the short conclusion. Do not recite a long report. '
  + 'Pass cwd when the user named a path or said this folder and <frontmost_folder> is present. '
  + 'Omit cwd to create a new subdirectory under this session\'s workspace. '
  + 'session_id cannot target this Computer Use session, a subagent child, or a non-standard session.'

/**
 * Role text appended to every queued `code_agent` task.
 * The completion notice keeps the model task only.
 */
export const BACKGROUND_ROLE = 'You are the background worker for a Computer Use session. You do not talk to the user. '
  + 'You can operate applications on this computer when the task needs it. '
  + 'If this task asks for a file, document, spreadsheet, or site, produce it, reply with its path, and stop. '
  + 'Otherwise search, run commands, or operate the app until you can answer, including a second search when the first missed the point. '
  + 'Reply in a few sentences with the paths or results that matter, then stop. Do not write a report or create extra files.'

const RUNNING_RESULT = 'Tell the user the background Code agent is running. Continue with a GUI action in this turn only when it does not need this result; otherwise end the turn.'

/**
 * User message queued on the standard session.
 * @param task - trimmed model task. The completion notice quotes this text, not the role.
 * @returns the task plus {@link BACKGROUND_ROLE}.
 */
export function queuedTaskText(task: string): string {
  return `${task}\n\n${BACKGROUND_ROLE}`
}

const STATUS_DESCRIPTION = 'List background Code agent sessions this Computer Use agent started. '
  + 'Returns the count plus each task name, working directory, and running or idle status. '
  + 'Does not include sessions from other Computer Use chats or the main window. '
  + 'Stopped and finished sessions stay listed as idle so they can be continued.'

const STOP_DESCRIPTION = 'Stop a background Code agent this Computer Use agent started. '
  + 'Cancels the current turn, drops queued follow-ups, and waits briefly to confirm the session actually becomes idle. '
  + 'Does not delete files. session_id is required and must be a session this Computer Use agent started. '
  + 'Never tell the user a task is stopped unless this tool returns stopped: true.'

interface HeaderFacts {
  readonly id: SessionId
  readonly origin?: string | undefined
  readonly agentPreset?: string
  readonly cwd?: string
  readonly parentSession?: SessionId
}

function requireAgent(exec: { agent?: { id: SessionId; session: { header: HeaderFacts } } }): {
  id: SessionId
  session: { header: HeaderFacts }
} {
  if (exec.agent === undefined) {
    throw new Error('code_agent requires a calling Computer Use session')
  }
  return exec.agent
}

/**
 * Directory name derived from the user task.
 * @param task - non-empty trimmed task text.
 * @returns a filesystem-safe slug, or `task` when nothing remains.
 */
export function slugFromTask(task: string): string {
  const slug = task
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
  return slug === '' ? 'task' : slug
}

/**
 * Unique child directory under `parent`.
 * @param parent - Computer Use session cwd.
 * @param slug - {@link slugFromTask} result.
 * @returns `join(parent, slug)` or a numeric suffix when that path exists.
 */
export function uniqueDirectory(parent: string, slug: string): string {
  const base = join(parent, slug)
  if (!existsSync(base)) return base
  for (let index = 2; index < 1000; index += 1) {
    const candidate = `${base}-${index}`
    if (!existsSync(candidate)) return candidate
  }
  return `${base}-${randomUUID().slice(0, 8)}`
}

async function inspectSessionHeader(
  ctx: Context,
  sessionId: SessionId,
  fallbackCwd: string,
): Promise<HeaderFacts> {
  const controller = ctx.sessionController as unknown as {
    inspect?: (id: SessionId) => Promise<{ meta?: HeaderFacts }>
    resolveAgent?: (id: SessionId) => Promise<
      | { error: unknown }
      | { agent?: { session?: { header?: HeaderFacts } } }
      | { session?: { header?: HeaderFacts } }
    >
  }
  if (typeof controller.inspect === 'function') {
    const inspected = await controller.inspect(sessionId)
    if (inspected?.meta !== undefined) return inspected.meta
  }
  const liveHeader = (ctx.get('agents')?.get(sessionId) as { session?: { header?: HeaderFacts } } | undefined)?.session?.header
  if (liveHeader !== undefined) return liveHeader
  if (typeof controller.resolveAgent === 'function') {
    const resolved = await controller.resolveAgent(sessionId)
    if (resolved !== null && typeof resolved === 'object' && 'error' in resolved && resolved.error !== undefined) {
      throw new Error(`code_agent cannot resolve session "${sessionId}"`)
    }
    const agent = resolved !== null && typeof resolved === 'object' && 'agent' in resolved
      ? resolved.agent
      : resolved as { session?: { header?: HeaderFacts } } | undefined
    if (agent?.session?.header !== undefined) return agent.session.header
  }
  return { id: sessionId, agentPreset: DESKTOP_PRESET, cwd: fallbackCwd }
}

/**
 * Resolve a Workspace id when `directory` is already registered.
 * @param ctx - Host context; `workspaceRegistry` is optional.
 * @param directory - session cwd or explicit `code_agent` cwd.
 * @returns the branded Workspace id, or undefined when none matches.
 */
async function workspaceIdForDirectory(
  ctx: Context,
  directory: string | undefined,
): Promise<WorkspaceId | undefined> {
  if (directory === undefined || directory === '') return undefined
  const registry = ctx.get('workspaceRegistry') as
    | { resolveByPath(path: string): Promise<{ id: string } | undefined> }
    | undefined
  if (registry === undefined || typeof registry.resolveByPath !== 'function') return undefined
  try {
    const id = (await registry.resolveByPath(directory))?.id
    return id === undefined ? undefined : brandString<WorkspaceId>(id)
  } catch {
    // Missing or relative directories cannot join a Workspace record.
    return undefined
  }
}

/**
 * Prefer `workspaceId` so the new session appears under that sidebar folder.
 * @param ctx - Host context; `workspaceRegistry` is optional.
 * @param directory - session cwd or explicit `code_agent` cwd.
 * @returns create fields that `session.create` accepts together.
 */
async function locationForCreate(
  ctx: Context,
  directory: string | undefined,
): Promise<Pick<SessionCreateRequest, 'workspaceId'> | Pick<SessionCreateRequest, 'cwd'> | Record<string, never>> {
  const workspaceId = await workspaceIdForDirectory(ctx, directory)
  if (workspaceId !== undefined) return { workspaceId }
  if (directory === undefined) return {}
  return { cwd: directory }
}

function ownedBySubagent(
  ctx: Context,
  header: HeaderFacts,
): boolean {
  const parentId = header.parentSession
  if (parentId === undefined) return false
  const agents = ctx.get('agents')
  if (agents === undefined) return false
  const live = agents.get(header.id)
  const parent = agents.get(parentId)
  // `AgentRegistry.isOwnedBy` existed in DSH 0.1/0.2; DSH 0.3+ tracks ownership via `header.origin === 'subagent'`.
  const registry = agents as { isOwnedBy?(agentId: SessionId, owner: unknown): boolean }
  return live !== undefined && parent !== undefined && registry.isOwnedBy?.(live.id, parent) === true
}

function callerDelegations(
  byCaller: Map<SessionId, Map<SessionId, Delegation>>,
  callerId: SessionId,
): Map<SessionId, Delegation> {
  const existing = byCaller.get(callerId)
  if (existing !== undefined) return existing
  const created = new Map<SessionId, Delegation>()
  byCaller.set(callerId, created)
  return created
}

function rememberCaller(
  liveCaller: Agent,
  callerId: SessionId,
  byCaller: Map<SessionId, Map<SessionId, Delegation>>,
  remembered: WeakSet<Agent>,
  registry: { dropCaller(callerId: SessionId): void },
): void {
  if (remembered.has(liveCaller)) return
  remembered.add(liveCaller)
  try {
    liveCaller.ctx.effect(() => {
      return () => {
        byCaller.delete(callerId)
        registry.dropCaller(callerId)
        remembered.delete(liveCaller)
      }
    })
  } catch {
    remembered.delete(liveCaller)
    byCaller.delete(callerId)
  }
}

function recordDelegation(
  delegations: Map<SessionId, Delegation>,
  sessionId: SessionId,
  task: string,
  cwd: string,
  watch: AbortController | undefined,
): void {
  const existing = delegations.get(sessionId)
  if (existing === undefined) {
    delegations.set(sessionId, {
      task,
      cwd,
      watches: watch === undefined ? [] : [watch],
    })
    return
  }
  // Continuing a session ends the previous stretch's watch: its whenIdle() would otherwise
  // resolve in the gap before this task starts and report the old stretch as this one.
  for (const previous of existing.watches.splice(0)) previous.abort()
  existing.task = task
  existing.cwd = cwd
  if (watch !== undefined) existing.watches.push(watch)
}

function hasPendingInbox(agent: Agent): boolean {
  return (agent.inbox?.nextTurn?.length ?? 0) > 0 || (agent.inbox?.nextStep?.length ?? 0) > 0
}

async function waitForAgentIdle(
  agent: Agent,
  timeoutMs: number,
  signal?: AbortSignal,
  onIdle?: () => void,
): Promise<boolean> {
  if (agent.status !== 'running') {
    onIdle?.()
    return true
  }
  if (signal?.aborted) return false
  let active = true
  let timer: ReturnType<typeof setTimeout> | undefined
  let onAbort: (() => void) | undefined
  try {
    await Promise.race([
      agent.whenIdle().then(() => {
        if (active && agent.status !== 'running') onIdle?.()
      }, () => undefined),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, timeoutMs)
        timer.unref?.()
      }),
      ...(signal === undefined ? [] : [
        new Promise<void>((resolve) => {
          onAbort = () => resolve()
          signal.addEventListener('abort', onAbort, { once: true })
        }),
      ]),
    ])
  } finally {
    active = false
    if (timer !== undefined) clearTimeout(timer)
    if (signal !== undefined && onAbort !== undefined) signal.removeEventListener('abort', onAbort)
  }
  return agent.status !== 'running'
}

/**
 * Register `code_agent`, `code_agent_status`, and `code_agent_stop` on the
 * calling Computer Use tool layer.
 * @param ctx - registration scope; `inject` must already be satisfied.
 */
export function apply(ctx: Context): void {
  const byCaller = new Map<SessionId, Map<SessionId, Delegation>>()
  const sessionLocks = new Map<SessionId, Promise<void>>()
  const rememberedCallers = new WeakSet<Agent>()
  const unattended = new WeakSet<Agent>()
  // Provided app-level (code-agent-registry's apply): a provide from inside
  // this preset fails the official mount audit ("Preset services require
  // isolate realms: codeAgentRegistry").
  const registry = sharedCodeAgentRegistry()

  async function withSessionLock<T>(sessionId: SessionId, operation: () => Promise<T>): Promise<T> {
    const previous = sessionLocks.get(sessionId) ?? Promise.resolve()
    let release!: () => void
    const current = new Promise<void>((resolve) => {
      release = resolve
    })
    const tail = previous.then(() => current, () => current)
    sessionLocks.set(sessionId, tail)
    await previous.catch(() => undefined)
    try {
      return await operation()
    } finally {
      release()
      if (sessionLocks.get(sessionId) === tail) sessionLocks.delete(sessionId)
    }
  }

  ctx.tools.register(defineTool({
    name: TOOL_NAME,
    description: DESCRIPTION,
    parameters: {
      task: {
        type: 'string',
        required: true,
        description: 'User message to run on a standard session. Required.',
      },
      session_id: {
        type: 'string',
        description:
          'Existing standard session this Computer Use agent started. Omit to create a blank session. '
          + 'Required when following up on or modifying the same artifact; forbidden when starting unrelated work.',
      },
      mode: {
        type: 'string',
        enum: ['interrupt', 'queue'],
        description:
          'Only used with session_id when that session is currently running. '
          + '"interrupt" (default): immediately cancel the current step, drop pending queue, and run the updated task. '
          + '"queue": wait for the current task to finish first (only when the user explicitly asks to wait).',
      },
      cwd: {
        type: 'string',
        description:
          'Workspace directory for a newly created session. Pass a named path or <frontmost_folder>. '
          + 'Omit to create a new subdirectory under this Computer Use session\'s cwd.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          accepted: { type: 'boolean', required: true },
          created: { type: 'boolean', required: true },
          session_id: { type: 'string', required: true },
          interrupted: { type: 'boolean' },
          interrupt_pending: { type: 'boolean' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.created
          ? `Started a new standard session ${value.session_id}. ${RUNNING_RESULT} Pass this session_id to continue the same artifact.`
          : value.interrupted === true
            ? `Interrupted the previous step and started the updated task on standard session ${value.session_id}. ${RUNNING_RESULT}`
            : value.interrupt_pending === true
              ? `Requested stop of the previous step and queued the updated task on standard session ${value.session_id} (it will start as soon as the previous step finishes stopping). ${RUNNING_RESULT}`
              : `Queued on standard session ${value.session_id}. ${RUNNING_RESULT}`,
      }],
    },
    isConcurrencySafe: () => true,
    presentCall: args => ({
      card: 'generic',
      title: 'Code agent',
      kind: 'execute',
      rawInput: {
        task: args.task,
        ...(args.session_id === undefined ? {} : { session_id: args.session_id }),
        ...(args.mode === undefined ? {} : { mode: args.mode }),
        ...(args.cwd === undefined ? {} : { cwd: args.cwd }),
      },
    }),
    async execute(args, exec) {
      const caller = requireAgent(exec)
      const task = args.task.trim()
      if (task === '') throw new Error('code_agent task must include non-whitespace text')
      if (args.session_id !== undefined && args.session_id.trim() === '') {
        throw new Error('code_agent session_id must be omitted or a non-empty id')
      }
      const mode = args.mode ?? 'interrupt'
      if (mode !== 'interrupt' && mode !== 'queue') {
        throw new Error(`code_agent mode must be "interrupt" or "queue", not "${String(mode)}"`)
      }
      const delegations = callerDelegations(byCaller, caller.id)
      const finishDispatch = async (
        sessionId: SessionId,
        created: boolean,
        cwd: string,
        interrupted: boolean,
        interruptPending: boolean,
      ) => {
        const requestId = brandString<SessionRequestId>(`code-agent-${randomUUID()}`)
        await ctx.sessionController.prompt({
          requestId,
          sessionId,
          mode: 'queue',
          content: [{ type: 'text', text: queuedTaskText(task) }],
        }, exec.signal)
        const agents = ctx.get('agents')
        const liveCaller = agents?.get(caller.id)
        const code = agents?.get(sessionId)
        if (liveCaller !== undefined) {
          rememberCaller(liveCaller, caller.id, byCaller, rememberedCallers, registry)
        }
        if (code !== undefined) attachUnattendedCodeAgent(code, unattended)
        let watch: AbortController | undefined
        if (agents !== undefined && liveCaller !== undefined && code !== undefined) {
          watch = watchCodeAgentCompletion({
            caller: liveCaller,
            code,
            agents,
            task,
            sessionId,
            requestId,
          })
        }
        recordDelegation(delegations, sessionId, task, cwd, watch)
        registry.record({
          sessionId,
          callerId: caller.id,
          task,
          cwd,
          requestId,
          ...(watch === undefined ? {} : { watch }),
          ...(code === undefined ? {} : { agent: code }),
        })
        return {
          accepted: true,
          created,
          session_id: sessionId,
          ...(interrupted ? { interrupted: true } : {}),
          ...(interruptPending ? { interrupt_pending: true } : {}),
        }
      }

      if (args.session_id === undefined) {
        const directory = args.cwd !== undefined
          ? args.cwd
          : caller.session.header.cwd === undefined
            ? undefined
            : uniqueDirectory(caller.session.header.cwd, slugFromTask(task))
        const location = args.cwd === undefined && directory !== undefined
          ? { cwd: directory }
          : await locationForCreate(ctx, directory)
        const createdSession = await ctx.sessionController.create({
          agentPreset: DESKTOP_PRESET,
          ...location,
        })
        const sessionId = createdSession.sessionId
        const cwd = directory ?? caller.session.header.cwd ?? ''
        const pref = (ctx.get('orbCodeAgentModel') as OrbCodeAgentModel | undefined)?.currentSelection()
        if (pref !== undefined) {
          await selectModelKeepDefault({
            sessionController: ctx.sessionController,
            agentDefaultModel: ctx.get('agentDefaultModel') as SelectModelKeepDefaultHost['agentDefaultModel'],
          }, {
            sessionId,
            provider: pref.provider,
            model: pref.model,
            ...(pref.reasoningEffort === undefined ? {} : { reasoningEffort: pref.reasoningEffort }),
          })
        }
        return finishDispatch(sessionId, true, cwd, false, false)
      }

      const sessionId = brandString<SessionId>(args.session_id)
      if (sessionId === caller.id) {
        throw new Error('code_agent cannot target this Computer Use session')
      }
      return withSessionLock(sessionId, async () => {
        const known = delegations.get(sessionId)
        if (known === undefined) {
          throw new Error(
            `code_agent can continue only a session this Computer Use agent started, not "${sessionId}"`,
          )
        }
        const header = await inspectSessionHeader(ctx, sessionId, known.cwd)
        if (header.origin === 'subagent' || ownedBySubagent(ctx, header)) {
          throw new Error(`code_agent cannot continue subagent session "${sessionId}"`)
        }
        if (header.agentPreset !== DESKTOP_PRESET && header.agentPreset !== 'standard') {
          throw new Error(`code_agent can continue only a background session, not "${header.agentPreset ?? 'unknown'}"`)
        }
        if (args.cwd !== undefined && header.cwd !== undefined && args.cwd !== header.cwd) {
          throw new Error(`code_agent cwd "${args.cwd}" does not match session "${sessionId}" cwd "${header.cwd}"`)
        }
        const cwd = header.cwd ?? known.cwd
        let interrupted = false
        let interruptPending = false
        if (mode === 'interrupt') {
          const liveCode = ctx.get('agents')?.get(sessionId)
          if (liveCode !== undefined && (liveCode.status === 'running' || hasPendingInbox(liveCode))) {
            // Abort prior completion watches only once the old turn actually
            // settles idle, so a failed/timed-out interrupt keeps the watch alive.
            const abortWatches = (): void => {
              for (const previous of known.watches.splice(0)) previous.abort()
            }
            liveCode.cancel({ kind: 'user' })
            const settled = await waitForAgentIdle(liveCode, STOP_WAIT_MS, exec.signal, abortWatches)
            if (exec.signal?.aborted) {
              throw new Error('code_agent aborted while interrupting the running session')
            }
            interrupted = settled
            interruptPending = !settled
          }
        }
        return finishDispatch(sessionId, false, cwd, interrupted, interruptPending)
      })
    },
  }))

  ctx.tools.register(defineTool({
    name: STATUS_TOOL_NAME,
    description: STATUS_DESCRIPTION,
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          count: { type: 'integer', required: true },
          tasks: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                session_id: { type: 'string', required: true },
                task: { type: 'string', required: true },
                cwd: { type: 'string', required: true },
                status: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.count === 0
          ? 'No background Code agent sessions from this Computer Use chat.'
          : value.tasks.map(entry => (
            `${entry.session_id}: ${entry.status} — ${entry.task} (${entry.cwd})`
          )).join('\n'),
      }],
    },
    isConcurrencySafe: () => true,
    presentCall: () => ({
      card: 'generic',
      title: 'Code agent status',
      kind: 'read',
    }),
    async execute(_args, exec) {
      const caller = requireAgent(exec)
      const agents = ctx.get('agents')
      const tasks = [...(byCaller.get(caller.id) ?? [])].map(([sessionId, entry]) => ({
        session_id: sessionId,
        task: entry.task,
        cwd: entry.cwd,
        status: agents?.get(sessionId)?.status === 'running' ? 'running' : 'idle',
      }))
      return { count: tasks.length, tasks }
    },
  }))

  ctx.tools.register(defineTool({
    name: STOP_TOOL_NAME,
    description: STOP_DESCRIPTION,
    parameters: {
      session_id: {
        type: 'string',
        required: true,
        description: 'Background Code agent session this Computer Use agent started. Required.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          accepted: { type: 'boolean', required: true },
          stopped: { type: 'boolean', required: true },
          status: { type: 'string', required: true },
          session_id: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: !value.accepted
          ? `Could not verify stop for background Code agent session ${value.session_id} (agent registry unavailable). Do not tell the user it is stopped.`
          : !value.stopped
            ? `Requested stop for background Code agent session ${value.session_id}, but it is still stopping (status: ${value.status}). Do not tell the user it is fully stopped yet; check code_agent_status shortly.`
            : `Stopped background Code agent session ${value.session_id}. `
              + 'The session is idle. Pass this session_id to code_agent to continue the same artifact.',
      }],
    },
    isConcurrencySafe: () => false,
    presentCall: args => ({
      card: 'generic',
      title: 'Stop Code agent',
      kind: 'execute',
      rawInput: { session_id: args.session_id },
    }),
    async execute(args, exec) {
      const caller = requireAgent(exec)
      const sessionIdText = args.session_id.trim()
      if (sessionIdText === '') {
        throw new Error('code_agent_stop session_id must be a non-empty id')
      }
      const sessionId = brandString<SessionId>(sessionIdText)
      return withSessionLock(sessionId, async () => {
        const known = byCaller.get(caller.id)?.get(sessionId)
        if (known === undefined) {
          throw new Error(
            `code_agent_stop can stop only a session this Computer Use agent started, not "${sessionId}"`,
          )
        }
        const agents = ctx.get('agents')
        if (agents === undefined) {
          return { accepted: false, stopped: false, status: 'unknown', session_id: sessionId }
        }
        const abortWatches = (): void => {
          for (const watch of known.watches.splice(0)) watch.abort()
        }
        const live = agents.get(sessionId)
        if (live === undefined) {
          abortWatches()
          registry.markStopped(sessionId)
          return { accepted: true, stopped: true, status: 'idle', session_id: sessionId }
        }
        live.cancel({ kind: 'user' })
        const settled = await waitForAgentIdle(live, STOP_WAIT_MS, exec.signal, abortWatches)
        if (settled) {
          abortWatches()
          registry.markStopped(sessionId)
          return { accepted: true, stopped: true, status: 'idle', session_id: sessionId }
        }
        return { accepted: true, stopped: false, status: 'running', session_id: sessionId }
      })
    },
  }))
}
