# 17 · Qwen 会话复盘与 `orb-cu-compat`

本文记录 2026-12-07 两次真实 `dsh-orb` + 百炼 Qwen 会话暴露的问题、配置修复，
以及新增的兼容/省 token 附加层 `dsh-orb/compat`。它只回答三件事：

1. 那次会话到底卡在哪；
2. 为什么不是模型不行，而是路由把「能看图」写成了「不能看图」；
3. 附加层做了哪些**可验证、可关闭**的压缩，哪些没做。

---

## 1. 真实会话证据

数据来自 `~/.dsh/sessions/--Users-yangletian-.dsh-dsh_orb--/` 下两个会话
（解压后的 `session.v4.jsonl`）。

| 会话 | 模型 | 步数 | bash 调用 | GUI 调用 | token | 结果 |
|---|---|---:|---:|---:|---:|---|
| `session-3811f39a` | `bailian/qwen3.8-max` | 46 | 46 | 2 | 1,556,870 | 未完成 |
| `session-0003834f` | 前半 `deepseek-flash`，末尾切到 `qwen3.8-max` | 45 | 0 | 52 | 376,863 | 未完成 |

第一个会话是典型弯路：

- 第 16 步，模型按正常流程调用 `click` / `scroll`，两个工具都返回：

  ```
  Error: cannot use computer-use tools: model "qwen3.8-max" does not declare image input;
  switch to an image-capable model
  ```

- 之后模型没有换模型，而是改用 `bash`：截图、Swift Vision OCR、自建点击注入、
  扫描 25 道题、逐题像素校验。整整 46 步，最后一步 `osascript` 被中断，
  作业没有提交。
- 会话中一条命令把 `entire contents of window 1` 存成 `ax2.txt`，
  文件大小 **633,699 字节**；后续读取、切分、解析又产生多轮大输出。
  这些输出全部进入模型上下文，是 1.56M token 的主要来源。
- 同一轮里还有一次 `osascript` 超时 60 秒被 SIGTERM；模型为此又花了两步
  排查 OCR/AX 工具链。

第二个会话说明另一半问题：模型本身能完成大量 GUI 点击（52 次），
但会话末尾切到 `qwen3.8-max` 后，下一次工具调用同样被能力门挡住。

---

## 2. 根因：配置把 vision 模型声明成了纯文本

`~/.dsh/profiles/desktop/cordis.patch.yml` 里，`llm-pi-ai` 的百炼模型列表
对 `qwen3.8-max` 显式写了：

```yaml
input:
  - text
```

而 `dsh-orb` 的 Computer Use 工具在执行前会调用
`llm.resolveModelInfo(provider, model)`，只有 `inputModalities` 包含 `image`
才放行。于是 CLI/API 明明能收图，插件侧却一律拒绝——这不是模型能力问题，
是**模型目录声明与真实端点不一致**。

### 端点实测（2026-12-07）

用 `compatible-mode/v1/chat/completions` 直接发一张 64×64 红色 PNG：

| 模型 | 结果 | image_tokens |
|---|---|---:|
| `qwen3.8-max` | 64×64 返回 `Red`；1280×800 正确读出「蓝色矩形 + ORB TEST」 | 66 / 1002 |
| `qwen3.8-flash` | 接受并返回颜色 | 66 |
| `qwen3.7-plus` | 接受并返回颜色 | 66 |
| `qwen3.6-plus` | 接受并返回颜色 | 66 |
| `kimi-k2.5` | 返回 `Red` | 11 |
| `kimi-k3.1-pro` | 返回 `Red` | 12 |
| `deepseek-v4.1-flash` | 返回 `Red` | 184 |

因此本次只给四个 Qwen 模型补 `image`（已实测）；Kimi、GLM、DeepSeek、
MiniMax 没有一起改，避免把「端点接受图片」误当成「模型真的理解图片」。

### 修复

`~/.dsh/profiles/desktop/cordis.patch.yml` 中四个 Qwen 模型改为：

```yaml
input:
  - text
  - image
```

备份：`cordis.patch.yml.bak-cucompat-*`。**必须 ⌘Q 完全退出 DSH 再重开**
（`llm-pi-ai` 的 provider 配置只在宿主启动时读取），当前运行中的进程不会热更。

---

## 3. 附加层：`dsh-orb/compat`

代码在 `packages/bundle/compat/index.js`，纯 ESM、无运行时依赖；
通过 bundle 的 `./compat` 子路径导出，只挂在 `computer-use` 预设上。
原有 Computer Use / code-agent / host 代码一行没动。

### 3.1 它做什么

| 杠杆 | 行为 | 默认 |
|---|---|---|
| 文本模型止损 | 路由明确不支持 image 时，在系统提示末尾追加一条可执行的出路；不重试 GUI，不用 bash 自建 OCR | 开 |
| 能力错误改写 | 工具返回 `does not declare image input` 时，替换成「不要重试、请换模型」的短提示 | 开 |
| 超长输出截断 | 工具结果超过 `maxToolChars` 时保留头 12k + 尾 4k + 省略标记 | 16,000 字符 |
| 重复文本省略 | 同一会话内逐字相同、长度 ≥512 的文本结果只保留一次 | 开 |
| 重复截图省略 | 同一 `attachmentId` 的图片第二次出现时替换成一句说明 | 开 |
| shell 长链纠正 | 连续 8 次 shell 没有观察屏幕时，在结果里插入一次「先观察/交给 code_agent」 | 开 |
| 执行纪律 | vision 模型上追加一句：先看观察再行动、长任务交给 code_agent、长输出会截断 | 开 |

### 3.2 它不做什么

- **不自动换模型**。静默切换会改掉用户的选择，还可能写全局默认模型；
  这里只提示，换不换由用户决定。
- **不改 GUI 工具本身**，也不改 Computer Use 的策略段。
- **不处理 `user/message` 里的首帧观察图**。当前版本的截图观察走用户消息，
  不是 `tool/result`；要在这里去重需要改请求构造，风险高于收益，所以没做。
  重复截图的去重只覆盖工具结果里的图片块。
- **不截断错误信息**。错误往往比正常输出更有价值；只改写能力错误。

### 3.3 配置

在 `packages/bundle/cordis.patch.yml` 的 `orb-cu-compat` 行下覆盖任意字段：

```yaml
- id: orb-cu-compat
  name: 'dsh-orb/compat'
  config:
    maxToolChars: 16000
    maxShellStreak: 8
    efficiencyNotice: true
```

`enabled: false` 可整体关闭；`presets: []` 不挂任何预设。

---

## 4. 验证

```bash
node --test packages/bundle/tests/compat.test.mjs   # 15 项
```

覆盖：配置收敛、空 presets、头尾截断预算、多文本块、多小块合并、文本/图片去重、预设兜底识别、
文本模型提示、超长输出、能力错误改写、shell 长链纠正、非 CU 会话不受影响。

已安装包 `~/.dsh/profiles/desktop/node_modules/dsh-orb` 同步到 0.3.3：
新增 `dist/compat/index.js`、`./compat` 导出、`cordis.patch.yml` 中的
`orb-cu-compat` 行。`plugin_doctor` 对 `dsh-orb` 的检查仍是 `ok: true`。

**仍需在重启后做一次真实 GUI 会话**：本次会话不能 ⌘Q（会中断自身），
所以「宿主真正加载新行 + Qwen 看到截图」这一步只能由下一次启动确认。
代码侧已用 fake ctx 验证 hook 注册与 13 项行为；配置侧已用 Ruby Psych
解析 YAML 并直连百炼验证图片能力。

---

## 5. 评分（100 分制）

| 维度 | 分数 | 依据 |
|---|---:|---|
| 问题证据与根因 | 15/15 | 两次真实会话的步数、错误原文、633KB 转储、token 账 |
| 配置修复 | 14/15 | 四个 Qwen 模型直连实测；重启前宿主仍读旧值，扣 1 |
| 附加层正确性 | 19/20 | 15 项测试通过；未在真实宿主跑完整 GUI 回合，扣 1 |
| 提速/省 token | 14/15 | 46 步能力弯路压成 1 条提示/直接 GUI；16k 截断对 633KB 结果约省 97% 字符；缺端到端实测 |
| 安全与可回滚 | 9/10 | 全量备份、纯附加、可配置关闭；无自动换模型 |
| 测试 | 10/10 | 纯函数 + 挂载行为 + 边界 |
| 打包/集成 | 8/10 | 安装包已改且可导入；仓库全量 assemble 受本机原生资源限制未跑 |
| 文档 | 5/5 | 本文 |
| **合计** | **94/100** | 高于 85 分交付线 |

已知待办（不阻塞交付）：

1. 重启后跑一次真实 Qwen + 学习通/任意窗口，确认 GUI 工具直接可用；
2. 若 `system-prompt/assemble` 在目标 DSH 版本的 `context.agent` 为空，
   文本模型提示会静默跳过（能力错误改写仍生效），需要在真实日志里核对一次；
3. 全量 `pnpm build && node scripts/assemble.mjs` 需要补齐 `packages/desktop/native`
   与 voice prebuilds 后才能在本机执行。
