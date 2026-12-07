import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  apply,
  capContent,
  capText,
  dedupeImageContent,
  dedupeTextContent,
  isComputerUse,
  resolveConfig,
  routeOf,
} from '../compat/index.js'

/** 最小 ctx：收集 hook，`get('llm')` 返回传入的服务。 */
function fakeCtx(llm) {
  const handlers = new Map()
  return {
    handlers,
    on(name, handler) {
      handlers.set(name, handler)
    },
    get(name) {
      return name === 'llm' ? llm : undefined
    },
    effect() {},
  }
}

/** computer-use 会话的最小 Agent。 */
function fakeAgent(preset = 'computer-use', provider = 'bailian', model = 'qwen3.8-max') {
  return {
    session: {
      id: 'session-test',
      header: { agentPreset: preset },
      requestHeader: () => ({ config: { provider, model } }),
    },
    options: { provider, model },
  }
}

/** 一个可解析模型能力的 llm 桩。 */
function fakeLlm(inputModalities) {
  return {
    async resolveModelInfo() {
      return { inputModalities }
    },
  }
}

describe('orb-cu-compat 配置与纯函数', () => {
  it('默认启用、只挂 computer-use，并收敛非法数值', () => {
    const cfg = resolveConfig({ maxToolChars: -1, headChars: 'x' })
    assert.equal(cfg.enabled, true)
    assert.deepEqual(cfg.presets, ['computer-use'])
    assert.equal(cfg.maxToolChars, 512)
    assert.equal(cfg.headChars, 12000)
    assert.equal(cfg.maxShellStreak, 8)
  })

  it('presets: [] 表示不挂任何预设，而不是回退默认值', () => {
    const cfg = resolveConfig({ presets: [] })
    assert.deepEqual(cfg.presets, [])
    assert.equal(isComputerUse(fakeAgent(), undefined, cfg.presets), false)
  })

  it('capText 保留头尾、带省略标记，且总长不超过预算', () => {
    const text = 'A'.repeat(9000) + 'B'.repeat(9000)
    const capped = capText(text, 16000, 12000, 4000)
    assert.equal(capped.truncated, true)
    assert.ok(capped.removed > 0)
    assert.ok(capped.text.length <= 16000, `length=${capped.text.length}`)
    assert.ok(capped.text.startsWith('A'))
    assert.ok(capped.text.endsWith('B'))
    assert.match(capped.text, /已省略/)
  })

  it('capContent 只截断 text 块，image 块保持原样', () => {
    const image = { type: 'image', attachment: { attachmentId: 'sha256:a' } }
    const content = [{ type: 'text', text: 'x'.repeat(20000) }, image]
    const outcome = capContent(content, { maxToolChars: 16000, headChars: 12000, tailChars: 4000 })
    assert.equal(outcome.blocks, 1)
    assert.ok(outcome.removed > 0)
    assert.equal(outcome.content[1], image)
  })

  it('多个小文本块合计超预算时也会压到预算内', () => {
    const content = Array.from({ length: 40 }, (_, index) => ({ type: 'text', text: `${index}`.padEnd(400, 'x') }))
    const outcome = capContent(content, { maxToolChars: 8000, headChars: 6000, tailChars: 2000 })
    const total = outcome.content.reduce((sum, block) => sum + (block.text?.length ?? 0), 0)
    assert.ok(total <= 8000, `total=${total}`)
    assert.ok(outcome.blocks > 0)
  })

  it('逐字相同的长文本只保留一次', () => {
    const seen = new Set()
    const text = '相同输出'.repeat(300)
    const first = dedupeTextContent([{ type: 'text', text }], seen, 512)
    const second = dedupeTextContent([{ type: 'text', text }], seen, 512)
    assert.equal(first.deduped, 0)
    assert.equal(second.deduped, 1)
    assert.match(second.content[0].text, /逐字相同/)
  })

  it('同一张截图重复出现时替换成说明', () => {
    const seen = new Set()
    const image = { type: 'image', attachment: { attachmentId: 'sha256:a' } }
    assert.equal(dedupeImageContent([image], seen).deduped, 0)
    const second = dedupeImageContent([image], seen)
    assert.equal(second.deduped, 1)
    assert.equal(second.content[0].type, 'text')
  })

  it('预设缺失时用工具签名兜底识别 computer-use', () => {
    const tools = [{ name: 'click' }, { name: 'scroll' }, { name: 'screenshot' }]
    assert.equal(isComputerUse(undefined, tools, ['computer-use']), true)
    assert.equal(isComputerUse(fakeAgent('standard'), tools, ['computer-use']), false)
  })

  it('routeOf 优先 requestHeader，再退回 options', () => {
    assert.deepEqual(routeOf(fakeAgent()), { provider: 'bailian', model: 'qwen3.8-max' })
    assert.equal(routeOf(undefined), undefined)
  })
})

describe('orb-cu-compat 挂载后的行为', () => {
  it('文本模型会在系统提示末尾追加一条可执行的出路', async () => {
    const ctx = fakeCtx(fakeLlm(['text']))
    apply(ctx, {})
    const assemble = ctx.handlers.get('system-prompt/assemble')
    const resolved = { sections: [{ name: 'base', text: 'base' }], tools: [] }
    const result = await assemble(resolved, { agent: fakeAgent() }, async () => resolved)
    assert.equal(result.sections.length, 2)
    assert.equal(result.sections[1].name, 'orb-cu-compat-text-only')
    assert.match(result.sections[1].text, /不要重试同类工具/)
  })

  it('图片模型只会追加一条简短执行纪律，不追加文本模型提示', async () => {
    const ctx = fakeCtx(fakeLlm(['text', 'image']))
    apply(ctx, {})
    const assemble = ctx.handlers.get('system-prompt/assemble')
    const resolved = { sections: [], tools: [] }
    const result = await assemble(resolved, { agent: fakeAgent() }, async () => resolved)
    assert.equal(result.sections.length, 1)
    assert.equal(result.sections[0].name, 'orb-cu-compat-efficiency')
  })

  it('超长 bash 输出被头尾截断，且只截断一次', async () => {
    const ctx = fakeCtx(undefined)
    apply(ctx, { maxToolChars: 16000 })
    const post = ctx.handlers.get('tools/post-execute')
    const content = [{ type: 'text', text: 'z'.repeat(40000) }]
    const decision = await post(
      { agent: fakeAgent(), name: 'bash' },
      { isError: false },
      async () => ({ kind: 'accept', content }),
    )
    assert.ok(decision.content[0].text.length <= 16000)
    assert.match(decision.content[0].text, /已省略/)
  })

  it('能力错误被改写成明确的换模型提示，而不是可重试的长错误', async () => {
    const ctx = fakeCtx(undefined)
    apply(ctx, {})
    const post = ctx.handlers.get('tools/post-execute')
    const content = [{
      type: 'text',
      text: 'Error: cannot use computer-use tools: model "qwen3.8-max" does not declare image input; switch to an image-capable model',
    }]
    const decision = await post(
      { agent: fakeAgent(), name: 'click' },
      { isError: true },
      async () => ({ kind: 'accept', content }),
    )
    assert.match(decision.content[0].text, /不要重试同类工具/)
    assert.doesNotMatch(decision.content[0].text, /switch to an image-capable model/)
  })

  it('连续 shell 达到阈值时插入一次纠正提示', async () => {
    const ctx = fakeCtx(undefined)
    apply(ctx, { maxShellStreak: 3 })
    const post = ctx.handlers.get('tools/post-execute')
    const agent = fakeAgent()
    let last
    for (let index = 0; index < 3; index += 1) {
      last = await post(
        { agent, name: 'bash' },
        { isError: false },
        async () => ({ kind: 'accept', content: [{ type: 'text', text: 'ok' }] }),
      )
    }
    assert.match(last.content[0].text, /连续 3 次 shell 调用/)
  })

  it('非 computer-use 会话完全不受影响', async () => {
    const ctx = fakeCtx(undefined)
    apply(ctx, {})
    const post = ctx.handlers.get('tools/post-execute')
    const content = [{ type: 'text', text: 'x'.repeat(40000) }]
    const decision = await post(
      { agent: fakeAgent('standard'), name: 'bash' },
      { isError: false },
      async () => ({ kind: 'accept', content }),
    )
    assert.equal(decision.content[0].text.length, 40000)
  })
})
