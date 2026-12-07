/**
 * orb-cu-compat — Computer Use 的兼容与省 token 附加层（Host 半边）。
 *
 * 它不是 Computer Use 的替代实现，也不改 GUI 工具本身：
 *
 * - 只挂在 `computer-use` 预设上，别的会话完全不受影响；
 * - 模型不声明 image 输入时，把「逐个 GUI 工具报错 → 用 bash 自建 OCR/点击链路」
 *   这条 46 步的弯路压成一条明确提示；
 * - 给超长工具输出（典型是 `entire contents of window` 这类 AX 转储）做头尾保留；
 * - 对重复的文本结果、重复截图做省略；
 * - 连续 shell 调用没有观察屏幕时，在结果里插入一次纠正提示。
 *
 * 设计参照 `dsh-computer-use-turbo`：先砍步数，再砍不该付的 token；每一步都
 * 是可配置、可关掉、可解释的，而不是「猜模型想干什么」。
 *
 * 本文件是纯 ESM，没有运行时依赖。这样 bundle 可以原样拷贝到 `dist/compat`，
 * 测试也可以直接用 `node --test` 跑，不需要先构建。
 */

/** Cordis 插件名。patch 里的 id 与此一致。 */
export const name = 'orb-cu-compat'

/** 只依赖工具与系统提示注册表；`llm` 通过 `ctx.get()` 可选获取。 */
export const inject = ['tools', 'systemPrompt']

/** 默认配置。所有字段都可以在 patch 里覆盖。 */
const DEFAULTS = Object.freeze({
  enabled: true,
  presets: ['computer-use'],
  textOnlyGuard: true,
  efficiencyNotice: true,
  maxToolChars: 16000,
  headChars: 12000,
  tailChars: 4000,
  dedupeText: true,
  textDedupeMinChars: 512,
  dedupeImages: true,
  maxShellStreak: 8,
  shellTools: ['bash'],
  logSavings: true,
})

/** computer-use 工具面的兜底识别：预设读不到时，用这些工具名判断。 */
const CU_TOOL_NAMES = Object.freeze([
  'click',
  'scroll',
  'screenshot',
  'input_text',
  'hotkey',
  'drag',
  'long_press',
  'open_app',
  'open_in_finder',
  'open_in_browser',
])

/** 真正的 vision 提示；只在解析到「明确不支持 image」时注入。 */
function textOnlyNotice(route) {
  const at = route === undefined ? '' : `（${route.provider}/${route.model}）`
  return [
    `[orb-cu-compat] 当前模型${at}不声明 image 输入。click / scroll / screenshot / input_text 等 GUI 工具会直接失败；`,
    '不要重试同类工具，也不要用 bash 自己搭 OCR、像素比对或 AppleScript 点击链路——那条路又慢又贵。',
    '请先请用户切换到支持图片的模型（设置 → 模型），或明确改用 code_agent / desktop CLI 完成任务。',
  ].join('')
}

/** 正常 vision 模型上的执行纪律；一句话级别，避免每步多付太多 token。 */
function efficiencyNotice(cfg) {
  return [
    '[orb-cu-compat] 执行纪律：先看已有观察再行动，不要为了确认重复截图；',
    '长脚本或批处理交给 code_agent；',
    `bash 输出超过 ${cfg.maxToolChars} 字符会被截断，命令先收窄范围。`,
  ].join('')
}

/** 错误信息里命中这条，说明路由不支持图片输入。 */
const VISION_ERROR = /does not declare image input|not declare image input|不支持图片输入/i

/**
 * 合并配置并做最小类型收敛。缺字段/类型不对时退回默认值。
 * @param {object|undefined} config - Cordis 传入的配置。
 * @returns {typeof DEFAULTS} 完整配置。
 */
export function resolveConfig(config) {
  const c = config !== null && typeof config === 'object' ? config : {}
  const number = (value, fallback, min) => {
    const n = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : fallback
    return n < min ? min : n
  }
  return {
    enabled: c.enabled !== false,
    presets: Array.isArray(c.presets)
      ? c.presets.filter((preset) => typeof preset === 'string')
      : DEFAULTS.presets,
    textOnlyGuard: c.textOnlyGuard !== false,
    efficiencyNotice: c.efficiencyNotice !== false,
    maxToolChars: number(c.maxToolChars, DEFAULTS.maxToolChars, 512),
    headChars: number(c.headChars, DEFAULTS.headChars, 0),
    tailChars: number(c.tailChars, DEFAULTS.tailChars, 0),
    dedupeText: c.dedupeText !== false,
    textDedupeMinChars: number(c.textDedupeMinChars, DEFAULTS.textDedupeMinChars, 1),
    dedupeImages: c.dedupeImages !== false,
    maxShellStreak: number(c.maxShellStreak, DEFAULTS.maxShellStreak, 0),
    shellTools: Array.isArray(c.shellTools) && c.shellTools.length > 0
      ? c.shellTools.filter((tool) => typeof tool === 'string')
      : DEFAULTS.shellTools,
    logSavings: c.logSavings !== false,
  }
}

/**
 * 截断一段文本，保留头尾与明确的省略标记。
 * @param {string} text - 原始文本。
 * @param {number} maxChars - 总预算。
 * @param {number} headChars - 头部保留字符数。
 * @param {number} tailChars - 尾部保留字符数。
 * @returns {{ text: string, truncated: boolean, removed: number }}
 */
export function capText(text, maxChars, headChars, tailChars) {
  if (typeof text !== 'string' || text.length <= maxChars) {
    return { text, truncated: false, removed: 0 }
  }
  // 先给省略标记留位置，再分配头尾预算，保证总长不超过 maxChars。
  const reserved = text.length <= 0 ? 0 : String(text.length).length * 2 + 80
  const budget = Math.max(0, maxChars - reserved)
  const head = Math.max(0, Math.min(headChars, budget))
  const tail = Math.max(0, Math.min(tailChars, budget - head))
  const removed = text.length - head - tail
  const marker = `\n\n…[orb-cu-compat] 已省略 ${removed} 字符（原始 ${text.length} 字符）。请缩小命令范围，或改用 code_agent。…\n\n`
  return {
    text: text.slice(0, head) + marker + (tail > 0 ? text.slice(text.length - tail) : ''),
    truncated: true,
    removed,
  }
}

/**
 * 对内容块做头尾截断；image 块原样保留。
 * @param {Array<object>} content - 工具结果内容块。
 * @param {{ maxToolChars: number, headChars: number, tailChars: number }} cfg - 配置。
 * @returns {{ content: Array<object>, removed: number, blocks: number }}
 */
export function capContent(content, cfg) {
  if (!Array.isArray(content)) return { content, removed: 0, blocks: 0 }
  const textBlocks = content.filter((block) => block?.type === 'text' && typeof block.text === 'string')
  if (textBlocks.length === 0) return { content, removed: 0, blocks: 0 }
  const total = textBlocks.reduce((sum, block) => sum + block.text.length, 0)
  if (total <= cfg.maxToolChars) return { content, removed: 0, blocks: 0 }

  // 多个文本块时按块均分预算；单块时用完整头尾预算。
  const perBlock = textBlocks.length === 1
    ? cfg.maxToolChars
    : Math.max(1024, Math.floor(cfg.maxToolChars / textBlocks.length))
  let removed = 0
  let blocks = 0
  let next = content.map((block) => {
    if (block?.type !== 'text' || typeof block.text !== 'string' || block.text.length <= perBlock) return block
    const capped = capText(block.text, perBlock, Math.min(cfg.headChars, perBlock), Math.min(cfg.tailChars, perBlock))
    if (!capped.truncated) return block
    removed += capped.removed
    blocks += 1
    return { ...block, text: capped.text }
  })

  // 多块都很小、但合计超预算时，合并文本后按总预算截一次，避免逐块砍不动。
  const totalAfter = next
    .filter((block) => block?.type === 'text' && typeof block.text === 'string')
    .reduce((sum, block) => sum + block.text.length, 0)
  if (totalAfter > cfg.maxToolChars) {
    const firstText = next.findIndex((block) => block?.type === 'text' && typeof block.text === 'string')
    if (firstText >= 0) {
      const joined = next
        .filter((block) => block?.type === 'text' && typeof block.text === 'string')
        .map((block) => block.text)
        .join('\n')
      const capped = capText(joined, cfg.maxToolChars, cfg.headChars, cfg.tailChars)
      if (capped.truncated) {
        let keptFirst = false
        next = next.filter((block, index) => {
          if (block?.type !== 'text' || typeof block.text !== 'string') return true
          if (!keptFirst) {
            keptFirst = true
            return true
          }
          return false
        }).map((block, index) => (index === firstText ? { ...block, text: capped.text } : block))
        removed += capped.removed
        blocks += 1
      }
    }
  }
  return { content: next, removed, blocks }
}

/**
 * 逐字节相同的大文本块用省略说明替代。
 * @param {Array<object>} content - 内容块。
 * @param {Set<string>} seen - 该 Agent 已见过的文本指纹。
 * @param {number} minChars - 触发去重的最小长度。
 * @returns {{ content: Array<object>, deduped: number }}
 */
export function dedupeTextContent(content, seen, minChars) {
  if (!Array.isArray(content)) return { content, deduped: 0 }
  const texts = content.filter((block) => block?.type === 'text' && typeof block.text === 'string')
  if (texts.length !== 1 || texts[0].text.length < minChars) return { content, deduped: 0 }
  const key = fingerprint(texts[0].text)
  if (seen.has(key)) {
    return {
      content: content.map((block) => (block === texts[0]
        ? { ...block, text: '[orb-cu-compat] 与上一次工具输出逐字相同，已省略重复内容。' }
        : block)),
      deduped: 1,
    }
  }
  seen.add(key)
  return { content, deduped: 0 }
}

/**
 * 同一张截图重复出现时改成一句说明，避免按字节重复付费。
 * @param {Array<object>} content - 内容块。
 * @param {Set<string>} seen - 该 Agent 已见过的 attachment id。
 * @returns {{ content: Array<object>, deduped: number }}
 */
export function dedupeImageContent(content, seen) {
  if (!Array.isArray(content)) return { content, deduped: 0 }
  let deduped = 0
  const next = content.map((block) => {
    if (block?.type !== 'image') return block
    const id = block.attachment?.attachmentId
    if (typeof id !== 'string' || id === '') return block
    if (seen.has(id)) {
      deduped += 1
      return { type: 'text', text: '[orb-cu-compat] 与先前截图完全相同，已省略重复图片。' }
    }
    seen.add(id)
    return block
  })
  return { content: next, deduped }
}

/**
 * 判断一个工具执行是不是 computer-use 会话。
 * @param {object|undefined} agent - 调用方 Agent。
 * @param {Array<object>|undefined} tools - 当前工具表（可选）。
 * @param {readonly string[]} presets - 启用的预设 id。
 * @returns {boolean}
 */
export function isComputerUse(agent, tools, presets) {
  try {
    const preset = agent?.session?.header?.agentPreset
    if (typeof preset === 'string' && preset !== '') return presets.includes(preset)
  } catch {
    // 读不到 header 时退回工具签名。
  }
  if (!Array.isArray(tools)) return false
  const names = new Set(tools.map((tool) => tool?.name))
  return CU_TOOL_NAMES.filter((tool) => names.has(tool)).length >= 3
}

/**
 * 读出 Agent 的模型路由（provider/model）。
 * @param {object|undefined} agent - 调用方 Agent。
 * @returns {{ provider: string, model: string }|undefined}
 */
export function routeOf(agent) {
  try {
    const routed = agent?.session?.requestHeader?.()?.config
    const provider = routed?.provider ?? agent?.options?.provider
    const model = routed?.model ?? agent?.options?.model
    return typeof provider === 'string' && typeof model === 'string' ? { provider, model } : undefined
  } catch {
    return undefined
  }
}

/** 32 位 FNV-1a；只用于会话内去重，不用于安全场景。 */
function fingerprint(text) {
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return `${text.length}:${hash.toString(16)}`
}

/**
 * 安装兼容层。
 * @param {object} ctx - Cordis 插件上下文。
 * @param {object|undefined} config - patch 配置。
 */
export function apply(ctx, config) {
  const cfg = resolveConfig(config)
  if (!cfg.enabled) return

  /** 每个 Agent 一份状态；Agent 释放后整表回收。 */
  const states = new WeakMap()
  /** 模型能力缓存，避免每次组装都问一次 llm。 */
  const capabilityCache = new Map()
  const metrics = {
    calls: 0,
    capped: 0,
    removedChars: 0,
    dedupedText: 0,
    dedupedImages: 0,
    visionErrors: 0,
    shellNudges: 0,
    promptNotes: 0,
  }

  function stateOf(agent) {
    let state = states.get(agent)
    if (state === undefined) {
      state = {
        textSeen: new Set(),
        imageSeen: new Set(),
        shellStreak: 0,
        capability: undefined,
        capabilityAt: 0,
      }
      states.set(agent, state)
    }
    return state
  }

  function llmService() {
    try {
      return ctx.get('llm')
    } catch {
      return undefined
    }
  }

  /**
   * 解析当前 Agent 的模型是否声明 image 输入。
   * @param {object|undefined} agent - 调用方 Agent。
   * @returns {Promise<boolean|undefined>} true/false/未知。
   */
  async function imageCapable(agent) {
    const state = stateOf(agent)
    const now = Date.now()
    if (state.capability !== undefined && now - state.capabilityAt < 60_000) return state.capability
    const route = routeOf(agent)
    if (route === undefined) return undefined
    const key = `${route.provider}/${route.model}`
    const cached = capabilityCache.get(key)
    if (cached !== undefined && now - cached.at < 60_000) {
      state.capability = cached.value
      state.capabilityAt = now
      return cached.value
    }
    const llm = llmService()
    if (typeof llm?.resolveModelInfo !== 'function') return undefined
    try {
      const signal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(3000) : undefined
      const info = await llm.resolveModelInfo(route.provider, route.model, signal)
      const value = Array.isArray(info?.inputModalities) && info.inputModalities.includes('image')
      capabilityCache.set(key, { at: now, value })
      state.capability = value
      state.capabilityAt = now
      return value
    } catch {
      return undefined
    }
  }

  // 1) 系统提示：明确不支持图片时，先给模型一条可执行的出路。
  ctx.on('system-prompt/assemble', async (assembly, context, next) => {
    const resolved = await next()
    try {
      const agent = context?.agent
      if (!isComputerUse(agent, resolved?.tools, cfg.presets)) return resolved
      if (!Array.isArray(resolved?.sections)) return resolved
      const capable = await imageCapable(agent)
      const has = (sectionName) => resolved.sections.some((section) => section?.name === sectionName)
      if (capable === false) {
        if (!cfg.textOnlyGuard || has('orb-cu-compat-text-only')) return resolved
        metrics.promptNotes += 1
        return {
          ...resolved,
          sections: [...resolved.sections, { name: 'orb-cu-compat-text-only', text: textOnlyNotice(routeOf(agent)) }],
        }
      }
      if (capable === true && cfg.efficiencyNotice && !has('orb-cu-compat-efficiency')) {
        metrics.promptNotes += 1
        return {
          ...resolved,
          sections: [...resolved.sections, { name: 'orb-cu-compat-efficiency', text: efficiencyNotice(cfg) }],
        }
      }
      return resolved
    } catch {
      return resolved
    }
  })

  // 2) 工具结果：先让下游决定，再做无损或显式可关的压缩。
  ctx.on('tools/post-execute', async (exec, result, next) => {
    const decision = await next()
    try {
      if (decision?.kind !== 'accept' || decision.content === undefined || decision.content === null) return decision
      const agent = exec?.agent
      if (!isComputerUse(agent, undefined, cfg.presets)) return decision
      if (result?.isError === true && !cfg.textOnlyGuard) return decision

      let content = Array.isArray(decision.content) ? [...decision.content] : decision.content
      if (!Array.isArray(content)) return decision
      const state = stateOf(agent)
      metrics.calls += 1

      // 2a) 能力错误：不让模型看见「可以重试」的原始长错误，也不让它自己搭 OCR。
      if (result?.isError === true) {
        let rewritten = false
        content = content.map((block) => {
          if (block?.type !== 'text' || typeof block.text !== 'string' || !VISION_ERROR.test(block.text)) return block
          rewritten = true
          metrics.visionErrors += 1
          state.capability = false
          state.capabilityAt = Date.now()
          return { ...block, text: textOnlyNotice(routeOf(agent)) }
        })
        if (rewritten) return { ...decision, content }
      }

      // 2b) 重复截图 / 重复文本。
      if (cfg.dedupeImages) {
        const outcome = dedupeImageContent(content, state.imageSeen)
        content = outcome.content
        metrics.dedupedImages += outcome.deduped
      }
      if (cfg.dedupeText) {
        const outcome = dedupeTextContent(content, state.textSeen, cfg.textDedupeMinChars)
        content = outcome.content
        metrics.dedupedText += outcome.deduped
      }

      // 2c) 超长输出头尾保留。
      const capped = capContent(content, cfg)
      content = capped.content
      metrics.capped += capped.blocks
      metrics.removedChars += capped.removed

      // 2d) 连续 shell 没有观察时，插入一次纠正提示；观察/GUI 动作会清零。
      const toolName = typeof exec?.name === 'string' ? exec.name : ''
      if (cfg.maxShellStreak > 0 && cfg.shellTools.includes(toolName)) {
        state.shellStreak += 1
        if (state.shellStreak >= cfg.maxShellStreak) {
          const note = `[orb-cu-compat] 已连续 ${state.shellStreak} 次 shell 调用没有屏幕观察。请停下来先观察一次，或把长任务交给 code_agent；不要继续用 shell 硬啃。`
          content = [{ type: 'text', text: note }, ...content]
          metrics.shellNudges += 1
          state.shellStreak = 0
        }
      } else if (toolName !== '') {
        state.shellStreak = 0
      }

      return { ...decision, content }
    } catch {
      return decision
    }
  })

  // 3) 卸载时汇总一次，方便在 Host 日志里核对省量。
  try {
    ctx.effect(() => () => {
      if (!cfg.logSavings) return
      console.info(
        `[orb-cu-compat] calls=${metrics.calls} capped=${metrics.capped} removedChars=${metrics.removedChars} `
        + `dedupedText=${metrics.dedupedText} dedupedImages=${metrics.dedupedImages} `
        + `visionErrors=${metrics.visionErrors} shellNudges=${metrics.shellNudges} promptNotes=${metrics.promptNotes}`,
      )
    })
  } catch {
    // effect 不可用时只少一条统计日志，不影响任何压缩行为。
  }
}
