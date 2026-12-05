# 跨设备直连文件系统与轻量命令行 — 代码 Review 报告

> 审查日期：2026-12-05
> 对照基准：[22-remote-direct-fs-exec-prd.md](22-remote-direct-fs-exec-prd.md)（PRD）、[23-remote-direct-fs-exec-design.md](23-remote-direct-fs-exec-design.md)（技术方案）
> 审查范围：
> - `dsh-mesh`：`1c8e7ba7..5386333b`（`main`）
> - `dsh-orb-cordis`：`98390fd..0e4881e`（`docs/remote-direct-fs-exec`）
> - `dsh-orb-android`：`3d7ba43..83ba7b2`（`main`）

---

## 1. 总体评价

主链路已经打通，**基本能力可用**：
- `dsh-mesh`、`dsh-orb-cordis`、`dsh-orb-android` 三个仓库均按设计文档落地了 `mesh.fs.*` / `mesh.exec.run` 协议、8 个 `remote_fs_*` / `remote_exec` 模型工具、双向审计日志 API 与页面、桌面审批卡片以及 Android 三态存储权限探测，并在真实 Mac ↔ Windows ↔ Android 设备上跑通了核心读写与拒批流程。
- 自动化单测验证情况：
  - `dsh-mesh/packages/mesh`（`vitest`）：15 个测试文件、131 项测试通过；
  - `dsh-mesh/packages/plugin`（针对 `remote-fs-bridge.test.ts`、`remote-exec-bridge.test.ts`、`rpc-router.test.ts`）：3 个测试文件、30 项测试通过；
  - `dsh-orb-cordis`（`pnpm --pm-on-fail=ignore test`）：Node 测试及 `@dsh-orb/computer-use`（30 个测试文件、336 项测试）全部通过；
  - `dsh-orb-android`：本机环境缺少 `flutter` CLI，未在本地执行 Flutter 单测（仅人工静态审查代码）。

但逐行对比需求与设计文档后，仍发现 **6 项 P0 级缺陷/安全隐患**、**5 项 P1 级体验与契约偏差** 以及若干工程收尾问题，建议合入主干或正式发版前优先修复。

---

## 2. P0 问题（安全隐患 / 数据丢失 / 核心能力失效）

### P0-1：分块传输把审计日志刷爆且每次分块同步重写全量日志文件
- **位置**：
  - `dsh-mesh/packages/plugin/src/remote-fs-bridge.ts`（`call()` L85-108）
  - `dsh-mesh/packages/mesh/src/audit-log.ts`（`append()` L94-119）
- **问题原因**：
  1. `RemoteFsBridge.call()` 对**每一次** `mesh.fs.*` RPC 调用都调用 `this.record(...)` 写入一条入站审计记录——包括每一个 `128 KiB` 的 `readChunk` / `writeChunk` 以及预检 `stat`。
  2. `MeshAuditLog.append()` 每次写入都会**同步** `readFileSync` 读取整份 `audit-log.jsonl`，再 `writeFileSync` + `renameSync` 重写一次；且日志上限在 600 条时裁剪保留 500 条。
- **后果**：
  - 拷贝一个 `50 MiB` 的文件（约 400 个分块）会在目标端产生 **400 多条冗余入站审计记录**并触发 400 次整文件同步重写；
  - 一次大文件传输就会把过去所有的操作审计记录全部挤出 500 条窗口，导致 FR-5「可追溯」失效。
- **修复建议**：
  - `readChunk` / `writeChunk` 与内部预检 `stat` 不单独落盘审计；
  - 改为仅在传输终态（`writeCommit` / `writeAbort` 或调用方完成整文件拉取汇总）以及 `roots` / `list` / `search` / `readText` / `mkdir` / `move` / `delete` 时记录 1 条包含总字节数 `bytes` 的审计记录。

### P0-2：桌面端确认卡片静默丢弃「文件覆盖警告（原文件大小与修改时间）」
- **位置**：
  - `dsh-mesh/packages/mesh/src/remote-direct-tools.ts`（L500、L614）
  - `dsh-orb-cordis/packages/host/src/orb.ts`（`approvalText()` L1866-1883）
- **问题原因**：
  - `remote_fs_write` 与 `remote_fs_copy` 在目标文件已存在时，传入了 `extra: "原文件 ${stat.size} 字节，修改于 ..."` / `extra: "目标原文件 ${stat.size} 字节，修改于 ..."`。
  - 但桌面端 `orb.ts` 的 `approvalText()` 写死了只解析以 `目录：` 或 `Directory:` 开头的行：
    ```ts
    ...(lines.find(value => value.startsWith('目录：') || value.startsWith('Directory:')) === undefined
      ? {}
      : { extra: field('目录：') || field('Directory:') }),
    ```
- **后果**：桌面悬浮球弹窗在覆盖文件时**完全丢失了原文件大小和修改时间的警告信息**，用户只看到「操作：覆盖已存在文件」，看不到要覆盖的原文件有多大、何时改过。此外，`title` 硬编码为中文 `'跨设备操作确认'`，既没有按操作类型区分标题，在英文界面下也不会切换为英文。
- **修复建议**：`approvalText()` 应将除 `任务：`/`目标设备：`/`操作：`/`对象：` 之外的附加行统一保留到 `extra`（并支持从 `request.reason` 提取本地化标题），且在英文界面显示英文标题。

### P0-3：`remote_fs_read` / `write` / `copy` 的前置 `stat` 脱离 `withAudit` 导致异常未捕获且漏记审计
- **位置**：`dsh-mesh/packages/mesh/src/remote-direct-tools.ts`（L439、L492、L605）
- **问题原因**：
  - 三个工具在进入 `withAudit(...)` 之前直接 `await callFs(..., 'mesh.fs.stat', ...)`。
- **后果**：
  - 一旦目标设备离线、命中敏感路径（`SENSITIVE_PATH_DENIED`）、手机端未开存储权限（`ANDROID_STORAGE_PERMISSION_DENIED` / `ANDROID_STORAGE_RESTART_REQUIRED`）或对端是未升级老版本（`METHOD_NOT_FOUND`），`callFs` 会**直接抛出未捕获异常**，绕过 `toolError` 映射，也不会向 `MeshAuditLog` 写入失败/权限不足记录（与 PRD FR-4 / FR-5 及设计文档 §3.1 违背）。
- **修复建议**：将前置 `stat` 纳入统一的错误捕获与审计路径（或封装带错误转换的 `safeStat`）。

### P0-4：`remote_fs_search` 递归遍历子目录时绕过 `RemoteFsGuard`
- **位置**：`dsh-mesh/packages/plugin/src/remote-fs-bridge.ts`（`search()` L282-323）
- **问题原因**：
  - `search()` 只对入口 `params.root` 调用了 `this.assertPath(params.root)`，在递归 `walk()` 中仅通过 `if (!name.startsWith('.'))` 跳过隐藏目录，未对子目录或命中的文件调用 `RemoteFsGuard` 校验。
- **后果**：
  - 对于**不以 `.` 开头**的受保护路径（如 macOS 的 `~/Library/Keychains`、Windows 的 `%APPDATA%\Microsoft\Credentials`、或自定义的 `stateDir`），若从上级目录（如 `~/Library`）发起 `remote_fs_search(query=...)`，`walk()` 会直接进入并用 `readFileSync` 搜索内容，**绕过敏感路径黑名单**。
- **修复建议**：`walk()` 进入每个子目录前必须经过 `guard.assertAllowed`（或复用路径黑名单判定）拦截受保护目录。

### P0-5：敏感命令正则尾锚点可绕过，且 `/proc/self/environ` 未受保护
- **位置**：
  - `dsh-mesh/packages/plugin/src/remote-fs-guard.ts`（`matchesAuthPrefix` L44-47、`SENSITIVE_COMMAND_PATTERNS` L162-172）
  - `dsh-mesh/packages/mesh/src/command-policy.ts`（L25-42）
- **问题原因**：
  1. `SENSITIVE_COMMAND_PATTERNS` 中 `/(?:^|[\/\\])auth[^\/\\]*$/i` 与 `/(?:^|[\/\\])state\.json$|.../i` 末尾写了 `$` 锚点。只要命令后面加参数或管道（例如 `cat ~/.dsh/auth.json | head`、`head -n 50 /path/to/state.json`），就不会匹配 `$` 从而**直接绕过 `assertNotSensitiveCommand`**；而且 `cat ... | head` 恰好满足 `command-policy.ts` 的只读管道放行规则，变成**免确认直出凭据**。
  2. `matchesAuthPrefix()` 用 `dirname(candidate) === dir` 判断，若 `~/.dsh/auth-tokens/...` 是子目录而非文件，其内部文件不会被拦截；且未做路径大小写规范化。
  3. `command-policy.ts` 刻意排除了 `env` / `printenv` / `set`，但 Linux/Android 下 `cat /proc/self/environ`（以及 `remote_fs_read("/proc/self/environ")`）均在只读放行范围内，会直接泄露进程环境变量中的密钥。
  4. `git diff` / `git log` 在只读白名单中，但未拦截 `--output=<path>` / `--ext-diff`，可写入文件。
- **修复建议**：
  - 去掉敏感文件名正则的 `$` 尾锚点，改为边界匹配 `(?:$|\s|['";|&|])`；
  - 将 `/proc/*/environ`、`/proc/self/environ` 加入文件与命令敏感路径拦截；
  - `matchesAuthPrefix` 改用前缀匹配且规范化路径；
  - `GIT_MUTATING_FLAGS` 补充 `--output`、`--ext-diff`（含 `--output=` 前缀检测）。

### P0-6：TD-5（LAN/P2P 局域网直连）在桌面端与手机端实际均未生效
- **位置**：
  - `dsh-mesh/packages/mesh-plugin/tsdown.config.ts`（L6-7）
  - `dsh-mesh/packages/mesh-plugin/bundle/dist-DK2W_Kyc.mjs`（L19419 `await import("werift")`）
  - `dsh-orb-android/docs/testing/remote-direct-fs-exec-device.md`（L76-78）
- **问题原因**：
  - 代码里确实把 `forceRelay` 默认改成了 `false`，但 `tsdown` 打包时把 `werift` 当作外部动态 `import("werift")` 留在了包外；无论是 `dsh-orb-cordis` 的 `packages/bundle/dist/mesh` 还是 `dsh-orb-android` 的 rootfs 内都没有 `werift` 或 `@roamhq/wrtc` 依赖。
- **后果**：如真机测试文档第 76 行自述，目前两端初始化 WebRTC 均失败，**100% 回退到公网 Relay**。同一 Wi-Fi 下的“局域网直连高速传输”及 `500 MiB` 直连上限目前实际上不可用，所有流量仍压在 Relay 服务器带宽上。
- **修复建议**：真正将纯 JS `werift` 内联打进 `@dsh-mesh/plugin` bundle（或随桌面/手机运行环境打包依赖），并在真实双机上验证 `transportMode === 'LAN'` / `'P2P'` 成功建立后再算完成 TD-5。

---

## 3. P1 问题（契约偏差 / 功能漏洞 / 体验短板）

### P1-1：`remote_fs_write` / `copy` 的「覆盖标记 vs 弹窗提示」逻辑冲突，且 `move` 缺少覆盖预检
- **位置**：`dsh-mesh/packages/mesh/src/remote-direct-tools.ts`（L498、L605-623、L558-564）
- **具体表现**：
  1. `remote_fs_write` 中当目标文件已存在（`stat.exists === true`）但模型没传 `overwrite: true` 时，L498 写的是 `stat.exists && overwrite ? '覆盖已存在文件' : '写入新文件'`——**弹窗误报成“写入新文件”**，用户点「允许本次」后底层 `writeOpen` 才报错 `ALREADY_EXISTS`。
  2. `remote_fs_copy` 中目标已存在时，即使 `overwrite` 为 `false`，仍先弹窗「覆盖已存在文件」，用户允许后 `pump()` 又因 `overwrite === false` 失败 `ALREADY_EXISTS`。
  3. `remote_fs_manage(action='move')` 未对 `to_path` 做 `stat` 预检，移动覆盖已有文件时弹窗不会提示目标已存在及原文件大小。
- **建议**：若目标是已存在文件且 `overwrite !== true`，应直接在调用 `askApproval` 前返回 `ALREADY_EXISTS`（提示模型确认用户意图后再带 `overwrite: true` 发起）；仅当 `overwrite === true` 且目标确实存在时才弹「覆盖已存在文件」确认卡。

### P1-2：`remote_fs_copy` 的出站审计归属错误，且 `A←B` 缺少 Relay 50 MiB 上限校验
- **位置**：`dsh-mesh/packages/mesh/src/remote-direct-tools.ts`（L265、L622）
- **具体表现**：
  1. L622 `withAudit(to, ...)` 只把 `to` 传给了出站审计。当手机或桌面做 **`A ← B` 拉取（`to` 为 `"local"`）** 时，发起端的出站审计记录 `peerNodeId` 和 `peerDeviceName` **全变成了本机自己**，根本看不出访问了哪台远端设备；在 `B → C` 传输时，也缺少对源设备 `B` 的出站记录。
  2. `pump()` 只校验了 `DIRECT_FILE_MAX_BYTES`（500 MiB），而 `writeOpen` 仅读取接收端的 `transportMode`。当 `B` 处于 `Relay` 模式、`A` 从 `B` 拉取到本地（`localFsCall` 无 `transportMode`）时，**50 MiB 的 Relay 限制不会生效**。

### P1-3：Android 端大文本写入与跨设备审批卡片体验不完整
- **位置**：`dsh-orb-android/app/lib/notify/chat_alerts.dart`（L288-331）、`app/lib/state/notify_state.dart`（L741）
- **具体表现**：
  - `chat_alerts.dart` 只在 `approvalText()` 补了 `remote_fs_*` / `remote_exec` 的动词映射，但：
    1. `phoneApprovalPreview()`（L293）限制 `call.arguments.length <= 3072` 且发送的是 `call.name + jsonEncode(args)` 原始 JSON：当手机悬浮球在 App 外通过悬浮窗发起 `remote_fs_write`（若写入文本超过 ~3 KB）时，悬浮窗会退化成**不可审批（`canApprove: false`）**，必须切回主 App 才能点允许；且小于 3 KB 时悬浮窗展示的是原始 JSON 而非 `remote-direct-tools.ts` 构造好的中文 `displayReason`。
    2. `petApprovalText()`（L323）未包含 `remote_fs_*` / `remote_exec`（且受限 120 字符单行），导致宠物气泡本身无法一键确认跨设备变更。

### P1-4：多处边界防护与跨平台细节未处理好
1. **`remote_fs_roots` 每次只读调用都真实在磁盘建删探测文件**（`remote-fs-bridge.ts` L519-530）：`isWritable()` 在 `~/Desktop`、`~/Downloads`、`~/Documents`、`/sdcard/DCIM`、Windows `C:\` 等所有根目录创建并删除 `.dsh-write-probe-<pid>`。每次 Agent 探测目录都会触发文件系统事件，甚至可能在 macOS 上不必要地触发隐私目录写入权限提示，应改用 `accessSync(path, constants.W_OK)`。
2. **`remote_fs_read` 大于 512 KiB 的文件无法读后半部分**（`remote-fs-bridge.ts` L345-367）：`readText()` 固定从字节偏移 `0` 读取最多 `512 KiB` 再切分 `startLine` / `lineCount`，导致大日志或大文档超过前 512 KiB 的行永远读不到；同时硬截断字节可能导致末尾 UTF-8 多字节字符破损。
3. **`remote_fs_delete` 缺少高危根目录拦截**（`remote-fs-bridge.ts` L500-505）：未禁止对 `/`、`C:\`、`~`、`/sdcard` 本身执行 `recursive: true` 删除。
4. **Windows PowerShell 只读白名单的实操割裂**（`command-policy.ts` L30 + `remote-exec-bridge.ts` L189-201）：`READONLY_BASENAMES` 收录了 `get-childitem`、`get-location`、`get-content`、`get-item`，但 `spawnWindows()` 只对 `powershell` / `pwsh` 开头命令走 PowerShell，其余全走 `cmd.exe`——直接传 `Get-ChildItem` 会在 `cmd.exe` 里报错，包一层 `powershell -Command "Get-ChildItem"` 又因首词是 `powershell` 不在白名单而触发弹窗。
5. **桌面 `orb.ts` 并发审批覆盖与信号监听未清理**（`dsh-orb-cordis/packages/host/src/orb.ts` L1837、L1861）：若模型同轮并行调用两个变更工具，第二个会因为 `this.pendingApproval !== undefined` 直接 `next()` 跳过悬浮球；且正常完成审批时未 `removeEventListener('abort', onAbort)`。

### P1-5：界面入口与真机测试覆盖缺口
1. **桌面设置页「查看全部记录」不能直达日志视图**（`dsh-orb-cordis/packages/client-settings/client.js` L1574）：点击只调用了 `openMeshWindow()`，打开后仍停留在工作区树页面，用户需再手动点一次右上角「访问记录」。
2. **退出互联（unpair）后日志不可看**：桌面端 `client-settings/client.js`（L1609）仅在 `paired === true` 时渲染 `auditCard`；手机端 `mesh_page.dart` 也把 `_auditSection` 放在已配对视图内，退出互联后无法查看此前留存的审计记录。
3. **真机未覆盖场景**（对照 `dsh-orb-android/docs/testing/remote-direct-fs-exec-device.md`）：
   - 尚未在真机实测 **`remote_fs_read` 图片直读**（特别是手机端 `preset-orb-phone` 的 `ctx.attachments` 是否正常注入可用、桌面 ↔ 手机互相看图）；
   - 尚未在真机实测 **A 指挥 `B → C`（如手机指挥 Windows 传文件到 Mac）** 的流式传输链路；
   - 尚未实测 **LAN/P2P 直连模式**。

---

## 4. P2 问题（工程规范与构建维护）

1. **Git 分支与构建产物一致性**：
   - `dsh-orb-cordis` 的实现提交在文档分支 `docs/remote-direct-fs-exec` 上，而 `dsh-mesh` 与 `dsh-orb-android` 直接提交在本地 `main` 上，均未同步到统一规范的功能分支并推送。
   - `dsh-mesh/packages/mesh-plugin/dist-phone/dsh-mesh-plugin-0.1.10.tgz` 提交于 `18:48`（commit `3056b870`），早于 `19:16` 恢复单文件产物的 commit `5386333b`，建议确认并重新打包对齐最新源码，再在 `dsh-orb-cordis` 重新执行 `sync-mesh.mjs` 与 `assemble.mjs`。
2. **`dsh-mesh` 顶层 `pnpm test` 受 pnpm 版本校验阻塞**：当前 `dsh-mesh/package.json` 含旧字段 `pnpm.overrides`，在 `pnpm@11` 下直接跑 `pnpm test` 会报 `ERR_PNPM_VERIFY_DEPS_BEFORE_RUN`（需逐包直接调 `vitest`），容易误导协作者。
3. **手机端 `MeshAuditPage` 文案未接入 `l10n` ARB**：`dsh-orb-android/app/lib/ui/mesh/mesh_audit_page.dart` 将中英文文本硬编码在页面私有 `_t()` 方法内，后续维护多语言时会与 `app_zh.arb` / `app_en.arb` 脱节。

---

## 5. 建议的修复优先级

1. **立即修复（合入前必改）**：P0-1（分块不刷爆审计日志）、P0-2（桌面覆盖警告 `extra` 透传）、P0-3（前置 `stat` 纳入异常与审计）、P0-4（`search` 子目录守卫）、P0-5（敏感命令正则去尾 `$` + `/proc/self/environ` + `git --output`）、P1-1 / P1-2（`write`/`copy` 覆盖逻辑与 `A←B` 审计归属）。
2. **发版前补齐**：P0-6（内联 `werift` 让 LAN/P2P 真正通起来）、P1-4（`isWritable` 改用 `accessSync`、大文件按行流式读取、根目录删保护）、P1-3（Android 悬浮窗长内容写入审批与 `displayReason` 展示）、补做图片直读和 `B→C` 真机验收。
3. **后续打磨**：P1-5（设置页直达日志 Tab、未配对态也可查本地历史日志）、P2（分支整理、重打 tgz、`l10n` ARB 统一）。

---

## 6. 复核与处理结论（2026-12-05，同一日第二轮）

逐条对着代码复核：**6 项 P0 全部属实**，P1/P2 亦属实。已全部修复并提交，
复验记录见 `dsh-orb-android/docs/testing/remote-direct-fs-exec-review-fixes.md`。

| 编号 | 复核 | 修复要点 | 实机/单测证据 |
|---|---|---|---|
| P0-1 | 属实，并发现**关联缺陷**：`writeChunk`/`writeCommit` 的 schema 没有 `audit` 字段，所以入站写操作**从未**落过审计 | 分块不落审计；`writeCommit` 用 `writeOpen` 记下的 purpose 记一次；`MeshAuditLog.append` 改为 O(1) 追加 + 周期压缩 | 169 分块 → 审计 +0 行；5000 条 append 194 ms、磁盘 ≤600 行 |
| P0-2 | 属实 | `extra` 收所有非命名行；标题跟随 UI locale | `runtime.test.ts` 断言 `2048 字节`、中/英标题 |
| P0-3 | 属实 | 前置 `stat` 走 `withProbeAudit` + `statOrThrow` | 失败被映射并审计，不再裸抛 |
| P0-4 | 属实 | `RemoteFsGuard.allows()` + 遍历逐项校验 | `~/Library` 下搜不到 Keychains |
| P0-5 | 属实 | 去尾锚点、覆盖 `auth*/...`、`/proc/*/environ`、`git --output` 等 | `/proc/self/environ` → `SENSITIVE_PATH_DENIED` |
| P0-6 | **外置属实，但根因判断需修正**：外置的 `import("werift")` 只是症状；`loadWeriftFactory` 的**空 catch** 让真因不可见 | `werift` 进 `alwaysBundle`；catch 加 `DSH_RTC_DEBUG=1` 诊断 | 发布 chunk 上两名真实 werift peer 打通 DataChannel，`mode: "LAN"` |
| P1-1 | 属实 | 已存在且未传 overwrite → 直接 `ALREADY_EXISTS`，不弹卡；move 补目标预检 | 单测 + 真机 |
| P1-2 | 属实 | 出站审计记到远端那条腿；每个非本地腿都按传输模式取 50 MiB / 500 MiB | 单测覆盖 A←B 归属与 Relay 限额 |
| P1-3 | 属实 | 悬浮窗/宠物气泡优先渲染 host 组好的卡片 | `flutter analyze` + 19/19 |
| P1-4 | 属实 | `accessSync`、按行流式读、根目录删保护、裸 cmdlet 直连 PowerShell、并发审批转主窗口并清 abort 监听 | 22 MB/85350 行读到第 2000 行；删 `C:\` 被拒；`hostname` 返回真名 |
| P1-5 | 属实 | `/open` 支持 `{view:'audit'}` 直达；未配对也可查日志 | 代码 + 类型检查 |
| P2 | 属实 | tgz 重打为 0.1.11、`meshAudit*` 接入 ARB | `l10n_merge.py` 校验通过 |

### 仍未做（诚实记录）

- 手机端仍跑 mesh 0.1.10（无 `mesh.fs.v1`），本轮无法把它当被访问端复验；
  需要重打 rootfs + APK 才能上真机。
- 两端同时更新后的 LAN/P2P 真机对打未做；werift 的 LAN 通路已在发布产物上
  用真实 DataChannel 验证。
- Windows 对端在复验中途掉线（反复启停本机脚本实例抢占了 peer），
  App 自动重连未恢复；22:03 的 6/6 + 4/4 是在它在线时取得的。
