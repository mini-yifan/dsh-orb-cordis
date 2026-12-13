import { Context } from '@deepseek-ai/cordis'
import AgentRegistry, { type Agent, type Inbox } from '@deepseek-ai/dsh-agent'
import { LlmRuntime, type ToolCallId } from '@deepseek-ai/dsh-llm'
import {
  buildSessionHeader,
  checkSessionLog,
  SessionLogOffset,
  SessionSeq,
  type Session,
  type SessionEvent,
  type SessionEventInput,
  type SessionId,
} from '@deepseek-ai/dsh-session'
import { ArraySessionData, type SessionDataService } from '@deepseek-ai/dsh-session-data'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import { Session as StoredSession, SessionStore } from '@deepseek-ai/dsh-session-store'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import ToolRuntime, { type ToolExecutionResult } from '@deepseek-ai/dsh-tools'
import { ToolExecutionPipeline } from '@deepseek-ai/dsh-tools/pipeline'

let sharedDataService: SessionDataService | undefined

function fallbackSessionDataService(): SessionDataService {
  sharedDataService ??= new PersistedSessionDataService(new Context())
  return sharedDataService
}

/**
 * Mount the DSH 0.3 core runtime chain needed for `SystemPrompt` and `ToolRuntime` tests:
 * `sessionData -> sessionProjections -> systemPrompt -> tools -> native root registry`.
 */
export async function mountCoreToolsRuntime(ctx: Context): Promise<void> {
  await ctx.plugin(PersistedSessionDataService)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin(NativeToolRegistry)
}

/**
 * Mount the full DSH 0.3 dependency graph required by `AgentLoop`.
 * Replaces the removed `@deepseek-ai/dsh-agent-loop-testkit` helper in unit tests.
 */
export async function mountAgentLoopTestDependencies(ctx: Context): Promise<void> {
  await ctx.plugin(PersistedSessionDataService)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SessionStore)
  await ctx.plugin(AgentRegistry)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin(NativeToolRegistry)
  await ctx.plugin(LlmRuntime)
}

/**
 * Construct an in-memory DSH 0.3 `Session` (replacing the removed `Session.create(...)`).
 * Passing `seed` (even `[]`) creates a restored/seeded log carrying `session/end-seed`.
 */
export function createTestSession(
  id: SessionId,
  seed?: readonly SessionEventInput[],
  ctx?: Context,
): Session {
  const header = buildSessionHeader(id, { isSeeded: false })
  const initialEvents: SessionEvent[] | undefined = seed === undefined
    ? undefined
    : seed.map(([type, data], index) => ({
        type,
        seq: SessionSeq(index),
        time: Date.now(),
        data,
      } as SessionEvent))
  const log = checkSessionLog(
    id,
    header,
    initialEvents,
    seed === undefined ? undefined : SessionLogOffset(initialEvents?.length ?? 0),
    'snapshot',
  )
  const dataService = (ctx?.get('sessionData') as SessionDataService | undefined) ?? fallbackSessionDataService()
  const data = new ArraySessionData(log, dataService)
  return StoredSession.fromData(data, { mode: seed === undefined ? 'create' : 'restore' })
}

/** Minimal `Inbox` mock that throws on unexpected queue mutations, matching testkit semantics. */
export function unsupportedInbox(): Inbox {
  const fail = (method: string): never => {
    throw new Error(`test agent inbox does not support ${method}()`)
  }
  return {
    nextTurn: [],
    nextStep: [],
    clear: () => fail('clear'),
    append: () => fail('append'),
    prepend: () => fail('prepend'),
    replace: () => fail('replace'),
    remove: () => fail('remove'),
    splice: () => fail('splice'),
  }
}

/** Run a single tool call through DSH 0.3's batch `ctx.tools.execute` API. */
export async function executeTestTool(
  ctx: Context,
  input: {
    readonly signal: AbortSignal
    readonly callId: ToolCallId
    readonly name: string
    readonly arguments: unknown
    readonly agent?: Agent
  },
): Promise<ToolExecutionResult> {
  const serialized = typeof input.arguments === 'string'
    ? input.arguments
    : JSON.stringify(input.arguments ?? {})
  const batch = await ctx.tools.execute({
    signal: input.signal,
    calls: [{ type: 'tool-call', id: input.callId, name: input.name, arguments: serialized }],
    ...(input.agent === undefined ? {} : { agent: input.agent }),
  })
  const first = batch.results[0]
  if (first === undefined) {
    throw new Error(`expected a tool result for "${input.name}"`)
  }
  return first.result
}

/** Resolve a tool's execution mode via DSH 0.3's `ToolExecutionPipeline`. */
export function testExecutionMode(
  ctx: Context,
  input: {
    readonly signal: AbortSignal
    readonly callId: ToolCallId
    readonly name: string
    readonly arguments: unknown
    readonly agent?: Agent
  },
) {
  const pipeline = new ToolExecutionPipeline(ctx, {
    get: (name, scope) => ctx.tools.get(name, scope),
  })
  return pipeline.executionMode({
    signal: input.signal,
    callId: input.callId,
    name: input.name,
    arguments: input.arguments,
    ...(input.agent === undefined ? {} : { agent: input.agent }),
  })
}
