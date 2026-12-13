import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import LocalAttachmentStore from '@deepseek-ai/dsh-attachment-local'
import { createScope, type Scope } from '@deepseek-ai/dsh-scope'
import type { SessionId } from '@deepseek-ai/dsh-session'
import { mountCoreToolsRuntime } from './fixtures/dsh-runtime.ts'
import { resolveComputerUseConfig } from '../src/config.ts'
import { createFakeDesktopBackend } from '../src/fake.ts'
import { applyComputerUse } from '../src/plugin.ts'
import * as PresetRoot from '../src/preset-root.ts'
import { apply, name, PRESET_ROOT } from '../src/preset-root.ts'

const GUI_TOOLS = [
  'click', 'drag', 'hotkey', 'input_text', 'list_apps', 'long_press', 'long_wait',
  'open_app', 'open_in_browser', 'open_in_finder', 'screenshot', 'scroll', 'wait',
]

const SOURCE_OVERLAY = fileURLToPath(new URL('../cordis.source.patch.yml', import.meta.url))
const BUILT_OVERLAY = fileURLToPath(new URL('../../bundle/cordis.patch.yml', import.meta.url))
const COMPOSITION = fileURLToPath(new URL('../presets/computer-use/agent.cordis.yml', import.meta.url))
const homes: string[] = []
const contexts: Context[] = []

afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  for (const home of homes.splice(0)) await rm(home, { recursive: true, force: true })
})

async function mintAgentScope(ctx: Context, id: string): Promise<{ scope: Scope; key: Agent }> {
  const key = { id: id as SessionId } as Agent
  let scope!: Scope
  await ctx.plugin(Object.assign((inner: Context) => { scope = createScope(inner, key) }, {
    inject: ['tools', 'systemPrompt', 'attachments'],
  }))
  return { scope, key }
}

describe('computer-use preset-root locator', () => {
  it('exports loader identity without a default export', () => {
    expect(name).toBe('computer-use-preset-root')
    expect('inject' in PresetRoot).toBe(false)
    expect('default' in PresetRoot).toBe(false)
  })

  it('provides the existing extra agent-presets root and registers no tools', async () => {
    expect(existsSync(PRESET_ROOT)).toBe(true)
    const ctx = new Context()
    contexts.push(ctx)
    await mountCoreToolsRuntime(ctx)
    apply(ctx)
    expect(ctx.get('computerUsePresetRoot')).toBe(PRESET_ROOT)
    expect(ctx.computerUsePresetRoot).toBe(PRESET_ROOT)
    expect(ctx.tools.getAll().map(schema => schema.name)).toEqual([])
  })
})

describe('computer-use overlay and extra root', () => {
  it('registers the locator and extra root without inserting GUI tools on the Host', async () => {
    const source = await readFile(SOURCE_OVERLAY, 'utf8')
    expect(source).toContain('id: preset-computer-use')
    expect(source).toContain('id: computer-use')
    expect(source).toContain('name: \'./src/index.ts\'')
    expect(source).not.toContain('computer-use-preset-root')

    const built = await readFile(BUILT_OVERLAY, 'utf8')
    expect(built).toContain('id: preset-computer-use')
    expect(built).toContain('name: \'@deepseek-ai/dsh-agent-preset\'')
    expect(built).toContain('name: \'dsh-orb/computer-use\'')
    expect(built).toContain('name: \'dsh-orb/computer-use/code-agent\'')
    expect(built).not.toContain('computer-use-preset-root')
  })

  it('tells the agent to answer in reply text before the first tool call', async () => {
    for (const file of [BUILT_OVERLAY, COMPOSITION]) {
      const text = await readFile(file, 'utf8')
      expect(text).toContain('one short sentence of normal reply text')
      expect(text).toContain('Never start that work with tools alone')
      expect(text).toContain('not reasoning')
    }
  })

  it('keeps the slim Computer Use composition beside the preset patch', async () => {
    const composition = await readFile(COMPOSITION, 'utf8')
    expect(composition).toContain('name: \'../../src/index.ts\'')
    expect(composition).toContain('postActionWaitMs: 600')
    expect(composition).toContain('name: \'../../src/code-agent.ts\'')
    expect(composition).toContain('@deepseek-ai/dsh-tool-bash')
    expect(composition).toContain('@deepseek-ai/dsh-tool-web')
    expect(composition).toContain('@deepseek-ai/dsh-tool-ask-user')
    expect(composition).toContain('@deepseek-ai/dsh-compaction-basic')
    expect(composition).not.toContain('complete: true')
    expect(composition).not.toContain('name: \'@deepseek-ai/dsh-tool-fs\'')
    expect(composition).not.toContain('@deepseek-ai/dsh-tool-skill')
    expect(composition).not.toContain('@deepseek-ai/dsh-tool-todo')
    expect(composition).not.toContain('@deepseek-ai/dsh-tool-subagent')
    expect(composition).not.toContain('@deepseek-ai/dsh-plan-mode')
    expect(composition).not.toContain('@deepseek-ai/dsh-agent-instructions')
  })

  // dsh 0.2.1-rc.1 dropped the `cwd` prompt variable: `dsh-agent-loop` now
  // registers only `provider` and `model`, and the working-directory service
  // supplies the current directory as required runtime context. An unknown
  // reference fails prompt assembly, so the shipped personas must stay clean.
  // Only value lines count: YAML comments never reach the model, and those
  // comments name the removed variable on purpose.
  it('references only the prompt variables the agent loop registers', async () => {
    const registered = ['provider', 'model']
    for (const file of [BUILT_OVERLAY, COMPOSITION]) {
      const values = (await readFile(file, 'utf8'))
        .split('\n')
        .filter(line => !/^\s*#/.test(line))
        .join('\n')
      const referenced = [...values.matchAll(/\{\{([^{}]+)\}\}/g)].map(match => match[1])
      expect({ file, unknown: [...new Set(referenced)].filter(name => !registered.includes(name)) })
        .toEqual({ file, unknown: [] })
    }
  })
})

describe('computer-use scoped registration', () => {
  it('shows GUI tools only in the scoped catalog', async () => {
    const home = await mkdtemp(join(tmpdir(), 'dsh-cu-preset-'))
    homes.push(home)
    const ctx = new Context()
    contexts.push(ctx)
    await mountCoreToolsRuntime(ctx)
    await ctx.plugin(LocalAttachmentStore, { dshHome: home })
    const { scope, key } = await mintAgentScope(ctx, 'computer-use-scope')
    applyComputerUse(scope.ctx, createFakeDesktopBackend(), resolveComputerUseConfig({
      postActionWaitMs: 0,
    }))
    expect(ctx.tools.getAll().map(schema => schema.name).some(tool => GUI_TOOLS.includes(tool)))
      .toBe(false)
    expect(ctx.tools.getAll(key).map(schema => schema.name).sort()).toEqual(GUI_TOOLS)
    expect(ctx.tools.getAll(key).map(schema => schema.name)).not.toContain('code_agent')
  })
})
