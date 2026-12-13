import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { AttachmentId } from '@deepseek-ai/dsh-attachment'
import { createToolResultMessage, createUserMessage, ToolCallId } from '@deepseek-ai/dsh-llm'
import type { ToolSchema } from '@deepseek-ai/dsh-llm'
import { KNOWN_SESSION_EVENT_TYPES, SessionId, type Session } from '@deepseek-ai/dsh-session'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import { appendPluginRecord } from '@deepseek-ai/dsh-session-store'
import LocalAttachmentStore from '@deepseek-ai/dsh-attachment-local'
import { resolveComputerUseConfig } from '../src/config.ts'
import {
  coordinateModeOf,
  coordinateOutcome,
  coordinatesRemain,
  firstFrameNotice,
  installCoordinateMode,
  lastAttachedRaster,
  lastObservedWindow,
  loggedCoordinateMode,
  rememberObservation,
  stampCoordinateMode,
  toolsForCoordinateMode,
} from '../src/coordinate-mode.ts'
import { createFakeDesktopBackend } from '../src/fake.ts'
import { applyComputerUse } from '../src/plugin.ts'
import { createTestSession, mountCoreToolsRuntime } from './fixtures/dsh-runtime.ts'

import type {} from '../src/coordinate-mode.ts'

const homes: string[] = []
const contexts: Context[] = []

afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  for (const home of homes.splice(0)) await rm(home, { recursive: true, force: true })
})

function agentFor(session: Session): Agent {
  return {
    id: session.id,
    session,
    options: { provider: 'visual', model: 'vision' },
  } as Agent
}

describe('computer-use coordinate-mode stamp', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    ;(KNOWN_SESSION_EVENT_TYPES as Set<string>).delete('computer-use/coordinate-mode')
  })

  function desktopContext(): Context {
    const ctx = new Context()
    ctx.provide('orbCoordinateMode', { currentMode: () => 'pixel' as const })
    return ctx
  }

  it('writes a plain event when the host catalog registers the type (fork harness)', () => {
    ;(KNOWN_SESSION_EVENT_TYPES as Set<string>).add('computer-use/coordinate-mode')
    const ctx = desktopContext()
    const fresh = createTestSession(SessionId('cu-coord-fresh'))
    stampCoordinateMode(ctx, fresh)
    expect(loggedCoordinateMode(fresh)).toBe('pixel')
    expect(coordinateModeOf(fresh)).toBe('pixel')
    expect(fresh.snapshotEvents().filter(event => event.type === 'computer-use/coordinate-mode')).toHaveLength(1)

    stampCoordinateMode(ctx, fresh)
    expect(fresh.snapshotEvents().filter(event => event.type === 'computer-use/coordinate-mode')).toHaveLength(1)

    const resumed = createTestSession(SessionId('cu-coord-resume'), [])
    expect(resumed.snapshotEvents().some(event => event.type === 'session/end-seed')).toBe(true)
    stampCoordinateMode(ctx, resumed)
    expect(loggedCoordinateMode(resumed)).toBeUndefined()
    expect(coordinateModeOf(resumed)).toBe('millifraction')
  })

  it('writes ignorable plugin:computer-use/coordinate-mode on DSH 0.3+ and keeps stub sessions in memory', () => {
    const ctx = desktopContext()
    const fresh = createTestSession(SessionId('cu-coord-plugin-record'))
    stampCoordinateMode(ctx, fresh)
    expect(loggedCoordinateMode(fresh)).toBe('pixel')
    expect(coordinateModeOf(fresh)).toBe('pixel')
    const events = fresh.snapshotEvents().filter(event => event.type === 'plugin:computer-use/coordinate-mode')
    expect(events).toHaveLength(1)
    expect(events[0]?.ignorable).toBe(true)

    stampCoordinateMode(ctx, fresh)
    expect(fresh.snapshotEvents().filter(event => event.type === 'plugin:computer-use/coordinate-mode')).toHaveLength(1)

    // Non-store stub sessions fall through cleanly without writing to the log when legacy Session.create is absent.
    const stubEvents: { type: string; data: unknown }[] = []
    const stub = {
      snapshotEvents: () => stubEvents,
      append: (type: string, data: unknown) => {
        const entry = { type, data }
        stubEvents.push(entry)
        return entry
      },
    } as unknown as Session
    stampCoordinateMode(ctx, stub)
    expect(loggedCoordinateMode(stub)).toBeUndefined()
    expect(stubEvents).toEqual([])
    expect(coordinateModeOf(stub)).toBe('pixel')
    expect(coordinateModeOf(createTestSession(SessionId('cu-coord-other')))).toBe('millifraction')

    const resumed = createTestSession(SessionId('cu-coord-memory-resume'), [])
    stampCoordinateMode(ctx, resumed)
    expect(coordinateModeOf(resumed)).toBe('millifraction')
  })

  it('reads the migrated plugin: alias and does not re-stamp a log that already has the record', () => {
    const session = createTestSession(SessionId('cu-coord-alias'))
    appendPluginRecord(session, 'plugin:computer-use/coordinate-mode', { mode: 'pixel' })
    expect(loggedCoordinateMode(session)).toBe('pixel')
    expect(coordinateModeOf(session)).toBe('pixel')
    stampCoordinateMode(desktopContext(), session)
    expect(session.snapshotEvents().filter(
      event => event.type === 'computer-use/coordinate-mode' || event.type === 'plugin:computer-use/coordinate-mode',
    )).toHaveLength(1)
  })

  it('does not write an event without orbCoordinateMode', () => {
    const ctx = new Context()
    const session = createTestSession(SessionId('cu-coord-headless'))
    stampCoordinateMode(ctx, session)
    expect(loggedCoordinateMode(session)).toBeUndefined()
    expect(coordinateModeOf(session)).toBe('millifraction')
    expect(coordinateModeOf(undefined)).toBe('millifraction')
  })

  it('stamps from agent/created when the Desktop service is present', async () => {
    ;(KNOWN_SESSION_EVENT_TYPES as Set<string>).add('computer-use/coordinate-mode')
    const home = await mkdtemp(join(tmpdir(), 'dsh-cu-coord-'))
    homes.push(home)
    const ctx = new Context()
    contexts.push(ctx)
    ctx.provide('orbCoordinateMode', { currentMode: () => 'pixel' as const })
    await mountCoreToolsRuntime(ctx)
    await ctx.plugin(LocalAttachmentStore, { dshHome: home })
    applyComputerUse(ctx, createFakeDesktopBackend(), resolveComputerUseConfig({ postActionWaitMs: 0 }))
    const session = createTestSession(SessionId('cu-coord-created'))
    ctx.emit('agent/created', { agent: agentFor(session), source: 'startup' })
    expect(loggedCoordinateMode(session)).toBe('pixel')
  })
})

describe('computer-use observation raster cache', () => {
  it('remembers the observation window for the next hotkey', () => {
    const session = createTestSession(SessionId('cu-coord-window'))
    expect(lastObservedWindow(session)).toBeUndefined()
    // A raster without a window id cannot move focus.
    rememberObservation(session, [{ image: { width: 720, height: 450 } }])
    expect(lastObservedWindow(session)).toBeUndefined()
    rememberObservation(session, [{
      image: { width: 720, height: 450 },
      windowId: 5,
      transientWindowIds: [6],
      appName: 'notepad',
    }])
    expect(lastObservedWindow(session)).toEqual({ windowId: 5, transientWindowIds: [6], appName: 'notepad' })
    // An empty observation clears the window together with the raster, sentinel included.
    rememberObservation(session, [])
    expect(lastObservedWindow(session)).toBeUndefined()
    expect(lastAttachedRaster(session)).toBeUndefined()
  })

  it('remembers the attached raster and reconstructs it from a plugin notice', () => {
    const session = createTestSession(SessionId('cu-coord-raster'))
    rememberObservation(session, [{ image: { width: 720, height: 450 } }])
    expect(lastAttachedRaster(session)).toEqual({ width: 720, height: 450 })
    rememberObservation(session, [])
    expect(lastAttachedRaster(session)).toBeUndefined()

    const restored = createTestSession(SessionId('cu-coord-restore'))
    restored.append('user/message', createUserMessage({
      content: [
        { type: 'text', text: 'notice' },
        {
          type: 'image',
          attachment: {
            attachmentId: AttachmentId('sha256:cu'),
            mediaType: 'image/png',
            bytes: 4,
            width: 640,
            height: 360,
          },
        },
      ],
      source: { kind: 'computer-use', form: 'notice', summary: 'frontmost' },
    }), { surfaceOp: 'append' })
    expect(lastAttachedRaster(restored)).toEqual({ width: 640, height: 360 })
  })

  it('reconstructs from a GUI tool result and skips non-CU images', () => {
    rememberObservation(undefined, [{ image: { width: 10, height: 10 } }])
    expect(lastAttachedRaster(undefined)).toBeUndefined()
    expect(lastAttachedRaster({} as Session)).toBeUndefined()
    expect(lastAttachedRaster({
      snapshotEvents: () => [undefined],
    } as unknown as Session)).toBeUndefined()

    const userOnly = createTestSession(SessionId('cu-coord-user-only'))
    userOnly.append('user/message', createUserMessage({
      content: [{
        type: 'image',
        attachment: {
          attachmentId: AttachmentId('sha256:other'),
          mediaType: 'image/png',
          bytes: 4,
          width: 99,
          height: 99,
        },
      }],
      source: { kind: 'user' },
    }), { surfaceOp: 'append' })
    expect(lastAttachedRaster(userOnly)).toBeUndefined()

    const otherPlugin = createTestSession(SessionId('cu-coord-other-plugin'))
    otherPlugin.append('user/message', createUserMessage({
      content: [{
        type: 'image',
        attachment: {
          attachmentId: AttachmentId('sha256:other-plugin'),
          mediaType: 'image/png',
          bytes: 4,
          width: 50,
          height: 50,
        },
      }],
      source: { kind: 'user' },
    }), { surfaceOp: 'append' })
    expect(lastAttachedRaster(otherPlugin)).toBeUndefined()

    const emptyNotice = createTestSession(SessionId('cu-coord-empty-notice'))
    emptyNotice.append('user/message', createUserMessage({
      content: [
        { type: 'text', text: 'empty notice' },
        { type: 'image', attachment: { attachmentId: AttachmentId('sha256:zero'), mediaType: 'image/png', bytes: 1, width: 0, height: 0 } },
      ],
      source: { kind: 'computer-use', form: 'notice', summary: 'empty' },
    }), { surfaceOp: 'append' })
    expect(lastAttachedRaster(emptyNotice)).toBeUndefined()

    const emptyResult = createTestSession(SessionId('cu-coord-empty-result'))
    emptyResult.append('tool/result', {
      turn: 1,
      step: 1,
      message: createToolResultMessage({
        callId: ToolCallId('click-empty'),
        content: [{ type: 'text', text: 'clicked' }],
        isError: false,
      }),
    }, { surfaceOp: 'append' })
    expect(lastAttachedRaster(emptyResult)).toBeUndefined()

    const restored = createTestSession(SessionId('cu-coord-tool-result'))
    restored.append('tool/result', {
      turn: 1,
      step: 1,
      message: createToolResultMessage({
        callId: ToolCallId('click-1'),
        content: [{
          type: 'image',
          attachment: {
            attachmentId: AttachmentId('sha256:gui'),
            mediaType: 'image/png',
            bytes: 8,
            width: 320,
            height: 180,
          },
        }],
        isError: false,
      }),
    }, { surfaceOp: 'append' })
    expect(lastAttachedRaster(restored)).toEqual({ width: 320, height: 180 })
  })
})

describe('computer-use coordinate copy and schema rewrite', () => {
  it('names millifraction and pixel remain-copy, including pixel without attached size', () => {
    expect(coordinatesRemain({ coordinateMode: 'millifraction' })).toBe('Coordinates remain 0–1000.')
    expect(coordinatesRemain({ coordinateMode: 'pixel', attachedWidth: 640, attachedHeight: 360 }))
      .toBe('Coordinates remain pixels of the attached 640x360 screenshot.')
    expect(coordinatesRemain({ coordinateMode: 'pixel' }))
      .toBe('Coordinates remain pixels of the attached screenshot.')
    expect(firstFrameNotice('millifraction')).toContain('0–1000 fractions')
    expect(firstFrameNotice('pixel')).toContain('pixel columns and rows')
    expect(coordinateOutcome(undefined, [{ image: { width: 10, height: 10 } }])).toEqual({
      coordinateMode: 'millifraction',
    })
    const pixel = createTestSession(SessionId('cu-coord-outcome-pixel'))
    pixel.append('computer-use/coordinate-mode', { mode: 'pixel' })
    expect(coordinateOutcome(pixel, [])).toEqual({ coordinateMode: 'pixel' })
    expect(coordinateOutcome(pixel, [{ image: { width: 10, height: 10 } }])).toEqual({
      coordinateMode: 'pixel',
      attachedWidth: 10,
      attachedHeight: 10,
    })
  })

  it('validates viewport bounds match within rounding tolerance', async () => {
    const { boundsStillMatch, lastObservedBounds, rememberObservation } = await import('../src/coordinate-mode.ts')
    expect(boundsStillMatch(undefined, { x: 0, y: 0, width: 100, height: 80 })).toBe(true)
    expect(boundsStillMatch(
      { x: 10, y: 20, width: 500, height: 400 },
      { x: 12, y: 20, width: 501, height: 400 },
    )).toBe(true)
    expect(boundsStillMatch(
      { x: 10, y: 20, width: 500, height: 400 },
      { x: 10, y: 20, width: 650, height: 400 },
    )).toBe(false)
    const session = createTestSession(SessionId('cu-coord-bounds'))
    rememberObservation(session, [{
      image: { width: 1280, height: 720 },
      bounds: { x: 10, y: 20, width: 1000, height: 600 },
    }])
    expect(lastObservedBounds(session)).toEqual({ x: 10, y: 20, width: 1000, height: 600 })
  })

  it('guards toolsForCoordinateMode when DSH 0.2.x omits tools in system-prompt/assemble and rewrites pixel tools at registration', async () => {
    const { registerModeTool, toolsForCoordinateMode } = await import('../src/coordinate-mode.ts')
    expect(toolsForCoordinateMode(undefined, 'pixel')).toEqual([])

    const ctx = new Context()
    contexts.push(ctx)
    ctx.provide('orbCoordinateMode', { currentMode: () => 'pixel' as const })
    const def = {
      name: 'click',
      description: 'millifraction click',
      parameters: {
        type: 'object',
        properties: {
          screen_index: { type: 'integer', description: 'screen' },
          position: { type: 'array', description: '0–1000' },
        },
      },
    }
    const rewritten = registerModeTool(ctx, def)
    expect(rewritten.description).toContain('pixel position')
    expect((rewritten.parameters.properties.position as { description: string }).description).toContain('pixel columns and rows')
  })

  it('rewrites pixel position tools and leaves millifraction schemas copied', () => {
    const click: ToolSchema = {
      name: 'click',
      description: 'millifraction click',
      parameters: {
        type: 'object',
        properties: {
          position: { type: 'array', description: '0–1000' },
        },
      },
    }
    const skipField: ToolSchema = {
      name: 'click',
      description: 'millifraction click',
      parameters: {
        type: 'object',
        properties: { position: 'not-an-object' },
      },
    }
    const wait: ToolSchema = { name: 'wait', description: 'wait', parameters: { type: 'object' } }
    const noProperties: ToolSchema = {
      name: 'click',
      description: 'millifraction click',
      parameters: { type: 'object' },
    }
    const milliTools = [click, wait]
    const milli = toolsForCoordinateMode(milliTools, 'millifraction')
    expect(milli).toEqual(milliTools)
    expect(milli).not.toBe(milliTools)
    const pixel = toolsForCoordinateMode([click, wait, noProperties, skipField], 'pixel')
    expect(pixel[0]?.description).toContain('pixel position')
    expect((pixel[0]?.parameters as { properties: { position: { description: string } } }).properties.position.description)
      .toContain('pixel columns and rows')
    expect(pixel[1]).toEqual(wait)
    expect(pixel[2]?.description).toContain('pixel position')
  })
})

describe('computer-use coordinate-mode projection', () => {
  it('folds the last logged encoding', async () => {
    const home = await mkdtemp(join(tmpdir(), 'dsh-cu-proj-'))
    homes.push(home)
    const ctx = new Context()
    contexts.push(ctx)
    await mountCoreToolsRuntime(ctx)
    await ctx.plugin(LocalAttachmentStore, { dshHome: home })
    applyComputerUse(ctx, createFakeDesktopBackend(), resolveComputerUseConfig({ postActionWaitMs: 0 }))
    const session = createTestSession(SessionId('cu-coord-proj'), undefined, ctx)
    expect(ctx.sessionProjections.stateOf(session, 'computerUseCoordinateMode')).toEqual({
      mode: 'millifraction',
    })
    session.append('computer-use/coordinate-mode', { mode: 'pixel' })
    expect(ctx.sessionProjections.stateOf(session, 'computerUseCoordinateMode')).toEqual({
      mode: 'pixel',
    })
    session.append('user/message', createUserMessage({
      content: [{ type: 'text', text: 'later' }],
      source: { kind: 'user' },
    }), { surfaceOp: 'append' })
    expect(ctx.sessionProjections.stateOf(session, 'computerUseCoordinateMode')).toEqual({
      mode: 'pixel',
    })
    session.append('computer-use/coordinate-mode', { mode: 'pixel' })
    expect(ctx.sessionProjections.stateOf(session, 'computerUseCoordinateMode')).toEqual({
      mode: 'pixel',
    })
  })

  it('registers the projection when session-projection mounts after Computer Use', async () => {
    const ctx = new Context()
    contexts.push(ctx)
    await ctx.plugin(PersistedSessionDataService)
    installCoordinateMode(ctx)
    await ctx.plugin(SessionProjectionRegistry)
    const session = createTestSession(SessionId('cu-coord-late-proj'), undefined, ctx)
    session.append('computer-use/coordinate-mode', { mode: 'pixel' })
    expect(ctx.sessionProjections.stateOf(session, 'computerUseCoordinateMode')).toEqual({
      mode: 'pixel',
    })
  })

  it('folds the migrated plugin: alias', async () => {
    const home = await mkdtemp(join(tmpdir(), 'dsh-cu-proj-alias-'))
    homes.push(home)
    const ctx = new Context()
    contexts.push(ctx)
    await mountCoreToolsRuntime(ctx)
    await ctx.plugin(LocalAttachmentStore, { dshHome: home })
    applyComputerUse(ctx, createFakeDesktopBackend(), resolveComputerUseConfig({ postActionWaitMs: 0 }))
    const session = createTestSession(SessionId('cu-coord-proj-alias'), undefined, ctx)
    appendPluginRecord(session, 'plugin:computer-use/coordinate-mode', { mode: 'pixel' })
    expect(ctx.sessionProjections.stateOf(session, 'computerUseCoordinateMode')).toEqual({
      mode: 'pixel',
    })
  })
})
