window.__ModuleLoader__.load({
  id: '@dsh-orb/client-ui-settings-orb',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
    const React = require('react')

    const zh = {
      nav: 'dsh-orb悬浮球',
      intro: '更改写入当前配置。',
      linux: '悬浮球在 Linux 上不可用。',
      error: '无法加载悬浮球设置。',
      saveError: '无法保存。',
      helperFailedTitle: '悬浮球没能启动',
      helperFailed: '悬浮球多次退出，已经停止重试。点「重试」立刻再拉起一次。',
      runtimeFailedTitle: '悬浮球运行时下载失败',
      runtimeFailed: '下载没有完成，所以球没有出现。点「重新下载」立即接着下——已经下好的部分不会重来，也不用重启应用。',
      permissionFallback: '权限设置无法读取，已改为工作区内修改。',
      selectionUnavailable: '划词不可用。',
      retry: '重试',
      redownload: '重新下载',
      ball: '启用悬浮球',
      ballDescription: '关闭后插件仍在，Computer Use 仍可在主窗口使用。',
      avatarTitle: '悬浮球头像',
      avatarDescription: '点一张内置动图，或选择自己的图片。上传支持 GIF、PNG、WebP，{limit} MB 以内。',
      avatarAlt: '悬浮球头像预览',
      avatarBuiltin: '内置动图',
      avatarMore: '更多动图',
      avatarMoreHint: '在图库 dshgif.hicp.fun 里浏览并下载更多动图',
      avatarPresetNames: {
        point: '指点',
        rice: '干饭',
        heart: '比心',
        cheer: '欢呼',
        cheeks: '托腮',
        smile: '微笑',
      },
      chooseImage: '选择图片',
      restoreDefault: '恢复默认',
      tooLarge: '图片超过 {limit} MB。',
      tooLargeSize: '图片 {size} MB，超过 {limit} MB 上限。',
      unreadable: '读不到这个文件，请重新选择一次。',
      invalidType: '请选择 GIF、PNG 或 WebP 图片。',
      overlayTitle: '悬浮球 Agent',
      overlayDescription: '悬浮球 Computer Use 会话使用的模型与思考强度。',
      backgroundTitle: '后台 Agent',
      backgroundDescription: '新建后台 code_agent 会话使用的模型与思考强度。',
      emptyCatalog: '暂无可用模型。',
      modelLabel: '模型',
      reasoningLabel: '思考强度',
      millifractionTitle: '千分比坐标',
      millifractionDescription: '新建对话使用截图的 0–1000 比例。关闭后使用已附加图片的像素。更改此项会新建对话。',
      millifractionToggle: '使用千分比坐标',
      selectionTitle: '划词工具栏',
      selectionDescription: '打开后，在其他应用里选中文字会出现搜索、翻译和发给 AI。',
      selectionToggle: '启用划词工具栏',
      lassoSatelliteTitle: '小卫星球',
      lassoSatelliteDescription: '圈选截图的小手柄。选择皮肤、位置和长度，也可以显示 DeepSeek 账号余额。',
      lassoEnabledToggle: '启用圈选截图',
      lassoSkinLabel: '皮肤',
      lassoSkinClassic: '经典灰',
      lassoSkinGlass: '磨砂玻璃',
      lassoSkinTheme: '主题蓝',
      lassoSkinAvatar: '跟随头像',
      lassoPositionLabel: '位置',
      lassoPositionTopLeft: '左上',
      lassoPositionTop: '正上',
      lassoPositionTopRight: '右上',
      lassoPositionLeft: '正左',
      lassoPositionRight: '正右',
      lassoPositionBottomLeft: '左下',
      lassoPositionBottom: '正下',
      lassoPositionBottomRight: '右下',
      lassoLengthLabel: '长度',
      lassoLengthValue: '{px}px',
      lassoBalanceLabel: '显示余额',
      lassoBalanceCurrent: '当前充值余额 {text}',
      lassoBalanceSignedOut: '登录 DeepSeek 账号后可显示余额。',
      lassoBalanceUnavailable: '余额暂时不可用。',
      lassoPreviewLabel: '小卫星球预览',
      millifractionConfirm: '新编码只在新对话中生效。当前对话不变，仍可从历史记录打开。取消不写入、不新建。',
      frameTitle: '观察框彩带',
      frameDescription: 'Computer Use 操作某个窗口时，窗口周围显示这条彩带。关闭后不再显示。',
      frameToggle: '显示观察框彩带',
      runtimePreparingTitle: '正在下载悬浮球运行时',
      runtimePreparing: '首次使用需要下载约 124–150 MB 的运行时，完成后悬浮球会自动出现。下载被中断或长时间不动时，点「重新下载」立即接着下。',
      whatsNew: {
        id: '0.3.5',
        title: '悬浮球 0.3.5 更新',
        lead: '0.3.5 新增兼容 DeepSeek Harness 0.4.0-rc.1，完整保留 0.3.x 互联与桌面能力：',
        items: [
          '兼容 DSH 0.4.0-rc.1（0.3.5）：更新插件依赖范围并基于 DSH 0.4.0-rc.1 完成构建与验证，解决升级 DSH 后提示“此插件与当前 DSH 版本不兼容”的问题。',
          '修复 DSH 0.3.0-rc.1 模型列表（0.3.4）：改为通过 Cordis 服务查询获取 `modelController` 目录并在激活或提供方变更时自动刷新，解决设置页与悬浮球右键菜单显示“没有可用模型”的问题。',
          '兼容 DSH 0.3.0-rc.1（0.3.3）：更新插件依赖范围，适配 `modelController` 模型目录、新版会话事件存储（`plugin:` 可忽略记录）及内置 `pnpm` 路径。',
          '跨设备直连读写与命令（0.3.2）：支持 `remote_fs_*` 与 `remote_exec` 直连工具、审批确认卡及「设置 → 互联」访问记录留痕。',
          '多设备互联与后台桌面模式：支持 Orb Mesh 多设备互联、远程工作区会话管理及增强辅助功能树后台桌面控制。',
        ],
        dismiss: '知道了',
        close: '关闭更新公告',
      },
      tccTitle: 'Mac 权限',
      tccDescription: 'Computer Use 需要屏幕录制与辅助功能。点按钮打开系统设置对应页。',
      tccAppHint: '在列表里打开 {name}。',
      tccScreenName: '屏幕录制',
      tccScreenReason: '让 agent 看见当前窗口。',
      tccScreenPath: '系统设置 → 隐私与安全性 → 屏幕录制',
      tccScreenOpen: '打开「屏幕录制」设置',
      tccAccessibilityName: '辅助功能',
      tccAccessibilityReason: '让 agent 点击和输入。',
      tccAccessibilityPath: '系统设置 → 隐私与安全性 → 辅助功能',
      tccAccessibilityOpen: '打开「辅助功能」设置',
      tccMissing: '未开启',
      tccGranted: '已开启',
      tccRelaunch: '已开启，请退出后重开',
      tccFooter: '打开开关后必须完全退出 {name} 再打开。只关主窗口无效。',
      updateTitle: '插件更新',
      updateCurrent: '当前版本 {version}。',
      updateAvailable: '新版本 {version} 可用。',
      updateNow: '更新',
      updating: '正在更新到 {version}…',
      updateDone: '已更新到 {version}，重启 {name} 后生效。',
      updateDeferred: '{version} 将在退出 {name} 后自动安装，请完全退出后稍等片刻再重新打开。',
      updateInstalling: '更新正在安装中，安装完成前请不要退出 {name}。',
      updateFailed: '更新失败：',
      updateOffline: '无法连接镜像或 npm，请检查网络后重试。',
      updateBuildBlocked: '新版本依赖的安装脚本未获授权，安装已停止。',
      updateAlreadyInstalled: '当前 Harness 不允许覆盖已安装的插件，请在插件页移除后再安装新版本。',
      updateAllowBuilds: '允许安装脚本并重试',
      updateCheck: '检查更新',
      updateChecking: '正在检查…',
      updateAuto: '自动检查更新',
      updateAutoDescription: '每天一次向 npmmirror（失败回退 npm）查询新版本，不发送任何标识信息。',
      updateManual: '当前 Harness 没有提供插件管理服务，请在插件页手动更新。',
      workspaceTitle: 'Agent 工作区',
      workspaceDescription: '悬浮球 Agent 的新会话会创建在这里。切换后旧目录内容保持不变，也可以随时恢复默认工作区。',
      workspaceCurrent: '当前工作区：',
      workspaceDefault: '默认',
      workspaceCustom: '自定义',
      workspacePick: '选择…',
      workspacePicking: '选择中…',
      workspacePickFailed: '无法打开系统目录选择器。',
      workspacePickerUnavailable: '当前环境不支持系统目录选择。',
      workspaceUseDefault: '恢复默认工作区',
      workspaceChanged: '工作区已切换。',
      workspaceInvalidPath: '请输入绝对路径。',
      workspaceNotFound: '目录不存在。',
      workspaceNotDirectory: '这个路径不是目录。',
      workspaceNotEmpty: '目录不是空的，请选择一个空目录。',
      workspaceNotReadable: '无法读取这个目录，请检查权限。',
      workspaceRunning: '悬浮球当前会话正在运行，请等它结束后再修改。',
      workspaceCreateFailed: '切换工作区失败，请重试。',
      workspaceUnavailable: '当前 Harness 不支持修改工作区。',
      workspaceChanging: '正在切换…',
      workspaceDialogTitle: '切换 Agent 工作区',
      workspaceDialogBody: '工作区将从 {old} 改为 {new}。',
      workspaceDialogKeep: '旧工作区中的会话和文件会保持不变，不会被移动或删除。',
      workspaceDialogCancel: '取消',
      workspaceDialogConfirm: '确定',
      historyTitle: '旧会话清理',
      historyDescription: '超过保留期限的会话会自动清理到系统回收站，只处理悬浮球工作区。',
      historyRetention: '保留期限',
      historyForever: '永久保留',
      historyDaysOption: '{days} 天',
      historyWorkspace: '工作区：{path}',
      historyRestoreHint: '在系统废纸篓/回收站放回会话文件夹即可恢复；恢复后的会话不会再被自动清理。',
      historyWarning: '有 {count} 个悬浮球会话无法读取，本次只清理了会话目录，截图暂时保留。',
      historyDialogTitle: '修改保留期限',
      historyDialogScanning: '正在扫描超过 {days} 天的会话…',
      historyDialogRetry: '重试',
      historyDialogDelete: '确认后，将把 {count} 个会话清理到系统回收站。',
      historyDialogNoDelete: '当前没有超过 {days} 天的会话需要立即清理。',
      historyDialogKeep: '以后只保留最近 {days} 天的会话。',
      historyDialogForever: '确认后改为永久保留，不再自动清理会话，也不会删除任何内容。',
      historyDialogMore: '还有 {count} 个会话…',
      historyDialogUnnamed: '未命名会话',
      historyDialogCancel: '取消',
      historyDialogConfirm: '确定',
      historyPreviewFailed: '无法计算要清理的会话，请重试。',
      historyLast: '上次清理：{sessions} 个会话。',
      historyCleaning: '正在清理…',
      historyRestoring: '正在从系统回收站还原…',
      historyUnavailable: '当前 Harness 或系统回收站不支持清理会话。',
      historyFailed: '清理失败：',
      voiceTitle: '语音',
      voiceIntro: '唤醒、语音输入和播报可以单独关掉。模型还没准备好时，对应的一项不会发生。',
      voiceOffIntro: '打开总开关后，可以设置唤醒、语音输入和播报。',
      voiceMasterToggle: '启用语音',
      voiceMicBody: '没有拿到麦克风，唤醒和语音输入都不会发生。球的其他功能照常。',
      voiceMicOpen: '打开「麦克风」设置',
      voiceOn: '已开启',
      voiceOff: '已关闭',
      unitSeconds: '{value} 秒',
      unitMinutes: '{value} 分钟',
      unitMinuteSeconds: '{minutes} 分 {seconds} 秒',
      wakeTitle: '语音唤醒',
      wakeToggle: '语音唤醒',
      wakeDesc: '说一句唤醒词，悬浮球就会醒过来。',
      wakeThreshold: '灵敏度',
      wakeThresholdHint: '越低越容易被唤醒；环境吵时调高，可以减少误触发。',
      wakeScore: '增强分',
      wakeScoreHint: '给唤醒词加权的程度，环境吵时可适当调高。',
      wakeChunk: '判定粒度',
      wakeChunk8: '160 毫秒',
      wakeChunk16: '320 毫秒',
      wakeChunkHint: '每次判定的音频长度，越长越省电，反应稍慢。',
      wakeCooldown: '冷却（秒）',
      wakeCooldownHint: '一次唤醒后，这段时间内不再响应新的唤醒词。',
      wakeWords: '唤醒词',
      wakeWordsHint: '一行一条，留空表示不启用唤醒。',
      wakeReply: '唤醒后的回复语',
      downloadWake: '下载语音唤醒模型',
      commandTitle: '语音输入',
      commandToggle: '语音输入',
      commandDesc: '把说的话识别成文字交给悬浮球，也可以中途插话或让它退下。',
      interjectKeyword: '插话关键词',
      interjectHint: '按拼音匹配，同音字自动生效，不需要另填别名。',
      dismissPhrases: '退下口令',
      dismissHint: '两个字以上的口令按拼音匹配，同音字自动生效。',
      dismissReply: '退下后的回复语',
      downloadAsr: '启动 ASR 语音模型',
      ttsTitle: 'TTS',
      ttsToggle: 'TTS',
      ttsDesc: '回复时用语音念出来，可选本地模型或千问。',
      ttsBackend: '播报方式',
      ttsBackendLocal: '本地模型',
      ttsBackendQwen: '千问',
      qwenApiKey: '阿里云百炼 API Key',
      qwenApiKeyNote: '云端 TTS 使用阿里云百炼的千问语音合成，不是 DeepSeek API。',
      qwenApiKeyLink: '去百炼控制台获取 API Key',
      qwenApiKeyHint: '留空时不播报。',
      qwenVoice: '音色',
      qwenVoiceStandard: '普通话与多语种',
      qwenVoiceDialect: '方言',
      qwenSpeed: '语速',
      qwenSpeedHint: '0.5 最慢，2.0 最快。',
      questionPrompt: '提问提示语',
      questionPromptHint: '打开提问卡片时念这句话，留空则不播报。',
      ttsSpeed: '语速',
      ttsSpeedHint: '1.0 为原速，数值越大语速越快。',
      ttsVolume: '音量',
      ttsVolumeHint: '100% 为模型原始音量，最高可放大到 200%。',
      downloadTts: '下载 TTS 语音播报模型',
      idleTitle: '空闲后取消固定',
      idleDesc: '悬浮球被固定后，闲置一段时间会自动取消固定。',
      idleSeconds: '空闲时长（秒）',
      idleHint: '从最后一次操作悬浮球开始计算。',
      voiceWakeModel: '唤醒模型',
      voiceAsrModel: '识别模型',
      voiceTtsModel: '播报模型',
      voiceModelReady: '已就绪',
      voiceModelMissing: '未下载 · {size}',
      voiceModelDownloading: '正在下载…',
      voiceRedownload: '重新下载',
      modelMissingWake: '要下载语音唤醒模型。',
      modelMissingTts: '要下载 TTS 模型。',
      modelMissingAsr: '要启动 ASR 语音模型。',
      asrService: '当前 DeepSeek Harness 没有官方语音识别服务，插件不会自己另下一份。',
      modelPresent: '模型已经存在，不需要重新下载',
      voiceDownload: '下载',
      voiceCancel: '取消',
      voiceClose: '确定',
      voiceSource: '来源',
      voiceSize: '约 {size} MB',
      voiceProgress: '已下载 {percent}%',
      meshCardTitle: '互联',
      meshCardDescription: '管理多设备互联、连接状态与本机名称，点击直接进入互联设置。',
      meshCardOpen: '进入互联设置',
      mesh: {
        nav: 'dsh-orb互联',
        intro: '连接其他设备，查看并继续它们的会话。',
        mock: '静态假数据',
        loading: '正在读取互联状态…',
        loadError: '无法读取互联状态。',
        retry: '重试',
        unpaired: '尚未加入互联',
        unpairedHint: '打开开关，浏览器会打开登录页；用邮箱验证码登录并授权后，这台设备就加入你的账号。',
        connectToggle: '加入互联',
        connectToggleHint: '打开后在浏览器里用邮箱验证码登录，授权这台设备。',
        waitingApproval: '已打开浏览器，等你在网页里完成授权…',
        approvalFallback: '浏览器没有自动打开？复制这个地址：',
        linked: '这台设备已加入互联。',
        server: '服务器',
        defaultServerLabel: '默认服务器',
        customServerLabel: '其他服务器',
        serverAddress: '服务器地址',
        serverAddressPlaceholder: 'https://mesh.example.com',
        serverRequired: '请填写服务器地址。',
        pairing: '配对串',
        pairingPlaceholder: 'dshmesh://…',
        pairingRequired: '请先粘贴配对串，或展开「手动填写」。',
        name: '本机名称',
        namePlaceholder: '请输入设备名称',
        nameEmpty: '设备名称不能为空。',
        connect: '连接',
        connecting: '正在连接…',
        manual: '手动配对',
        manualHint: '没有网页门户时，用管理页给的配对串。',
        address: '地址',
        addressPlaceholder: 'YOUR_SERVER_IP:443',
        code: '配对码',
        codePlaceholder: '8 位配对码',
        fingerprint: '指纹',
        fingerprintPlaceholder: '43 位服务器指纹（自签证书才需要）',
        paired: '已连接',
        connectingState: '正在连接',
        offlineState: '离线',
        unpairedState: '未连接',
        fingerprintLabel: '证书指纹',
        localName: '本机名称',
        saveName: '保存名称',
        nameSaved: '名称已保存。',
        devices: '设备',
        devicesHint: '设备列表只读，在线状态由互联服务维护。',
        online: '在线',
        offline: '离线',
        thisDevice: '本机',
        openWindow: '打开互联窗口',
        auditTitle: '最近互联访问记录',
        auditHint: '跨设备直连查文件、传文件与命令会在两端留痕；文件内容不入库。',
        auditOpen: '查看全部记录',
        auditEmpty: '暂无访问记录。',
        dropTitle: '文件互传',
        dropEnabled: '开启文件互传',
        dropEnabledHint: '开启后可通过悬浮球拖拽快速传文件/文件夹给其他在线设备，也可接收其他设备发来的文件；关闭后不再接收他端快传，AI 对话传输不受影响。',
        dropOnIntro: '当前路径：{dir}',
        dropOffIntro: '已关闭。打开后可接收他端快传并显示悬浮球快传条。',
        dropReceiveDir: '接收文件路径',
        dropReceiveDirHint: '其他设备快传来的文件，以及悬浮球模式下让 AI 传文件且未指定文件夹时，会默认保存到此目录（同名自动重命名，不覆盖）。留空并保存或点「恢复默认」可回到系统默认目录。',
        dropReceiveDirPlaceholder: '留空使用默认目录',
        dropPickFolder: '选择文件夹',
        dropPicking: '选择中…',
        dropPickUnavailable: '当前环境不支持系统文件夹选择，请直接输入或粘贴路径。',
        dropSave: '保存路径',
        dropReset: '恢复默认',
        dropSaved: '文件互传设置已保存。',
        memoryTitle: '跨端超级记忆',
        memoryBadgeZero: '服务器 0 落盘',
        memoryBadgeMailbox: '已开启密文信箱',
        memoryOffIntro: '打开总开关后，可配置离线加密信箱、文档轻摘要与记忆管理。',
        memoryOnIntro: '悬浮球工作记录与偏好将在同账号设备间端到端加密同步。',
        memoryEnabled: '开启跨端超级记忆',
        memoryEnabledHint: '自动记录悬浮球模式（含后台子 Agent）做过的事和关键偏好，并通过端到端加密同步给同账号的其他在线设备；默认不在服务器保存任何记忆数据。',
        memoryMailbox: '离线加密暂存信箱',
        memoryMailboxHint: '默认关闭（服务器严格 0 落盘）。如果没有 24 小时常开的电脑，打开此开关后，设备离线前会用本机群密钥把记忆加密成服务器无法解密的密文暂存，其他设备上线拉取后服务器立即物理删除（绝不存任何文件）。',
        memorySmartPeek: '文档轻摘要（Smart Peek）',
        memorySmartPeekHint: '主动备份 Word / PPT / PDF 等文档时，顺手提取标题和简短主题写进记忆，方便出门后在手机上用关键词直接找到它。',
        memoryOpen: '打开超级记忆本',
        memoryOpenHint: '打开互联窗口浏览、搜索、修改或一端忘掉全端真删。',
        memorySyncNow: '立即同步记忆',
        memorySynced: '已完成跨端记忆对账。',
        memoryStats: '已记录 {episodes} 条工作事件 · {facts} 条长期偏好',
        backupTitle: '记忆驱动的文件备份',
        backupOffIntro: '打开总开关后，可指定备份设备、本机接收目录与空间配额。',
        backupTargetSummary: '备份目标：{name}',
        backupTargetUnset: '未指定备份设备',
        backupEnabled: '开启任务文件备份',
        backupEnabledHint: '当悬浮球/子 Agent 改完文件，或你通过语音、打字、小卫星球圈选指定文件备份时，自动高速加密备份到下方指定的备份设备；原电脑离线后，手机可依据记忆精准调度备份机继续编辑。',
        backupTarget: '指定备份设备',
        backupTargetNone: '不指定（仅记录记忆，不上传文件）',
        backupTargetHint: '建议选择平时在线时间长的设备（如云电脑或家中常开电脑）。不要求 24 小时在线——备份时在线就立刻传，离线则老实记为未备份，绝不瞎翻备份机。',
        backupDir: '本机备份接收目录',
        backupDirHint: '当本机被其他设备选为备份机时，接收到的备份文件会落盘到此目录；支持直连优先、并行高速传输、改后增量秒传与断点续传。',
        backupMaxFile: '单文件上限（MB）',
        backupMaxFileHint: '单次自动备份或跨端直传允许的最大文件体积（1–500 MB）。',
        backupQuota: '本机备份空间配额（GB）',
        backupQuotaHint: '当本机作为备份接收机时，本地备份目录可使用的最大磁盘空间。',
        backupSave: '保存备份设置',
        backupSaved: '备份设置已保存。',
        backupUsage: '本机已存备份：{count} 个文件 · {used} MB',
        devicesOnlineCount: '{online}/{total} 在线',
        helpTipAria: '查看「{label}」说明',
        unpair: '退出互联',
        unpairConfirm: '退出互联会撤销本机在这台服务器上的身份。确定退出吗？',
        pairWarning: '配对完成，但有一个提醒：{message}',
        errors: {
          already_paired: '本机已加入另一台服务器（{address}）的互联，请先退出',
          bad_pairing: '配对串格式不对，请从管理页重新复制',
          unreachable: '连不上服务器 {address}，请检查网络或服务器是否在运行',
          fingerprint_mismatch: '服务器证书和配对串里的指纹不一致，可能连错了服务器，已停止连接',
          server_incompatible: '服务器版本（meshApi {serverApi}）和本机互联插件（meshApi {pluginApi}）不兼容，请先升级',
          code_invalid: '配对码无效，请在管理页重新生成',
          code_used: '配对码已被使用，请在管理页重新生成',
          code_expired: '配对码已过期，请在管理页重新生成',
          rate_limited: '尝试次数过多，请 1 分钟后再试',
          register_failed: '服务器拒绝了本机的注册（{reason}），请重新生成配对码再试',
          connect_failed: '已配对，但暂时连不上中继，会自动重试',
          name_taken: '名称「{name}」已被占用，暂用 {defaultName}，可在设置里再改',
          ball_disabled: '请先开启悬浮球后再打开互联窗口。',
          generic: '{message}',
        },
      },
    }
    const en = {
      nav: 'Floating ball',
      intro: 'Changes are saved in the current profile.',
      linux: 'The floating ball is not available on Linux.',
      error: 'Could not load floating-ball settings.',
      saveError: 'Could not save.',
      helperFailedTitle: 'The floating ball could not start',
      helperFailed: 'The floating ball exited too many times and stopped retrying. Retry starts it again right away.',
      runtimeFailedTitle: 'The floating-ball runtime download failed',
      runtimeFailed: 'The download did not finish, so no ball appeared. Download again picks up where it stopped — the bytes already here are kept, and no app restart is needed.',
      permissionFallback: 'The permission file could not be read. Access is now Workspace Write.',
      selectionUnavailable: 'Selection is unavailable.',
      retry: 'Retry',
      redownload: 'Download again',
      ball: 'Enable the floating ball',
      ballDescription: 'Turning this off keeps the plugin loaded. Computer Use stays available in the main window.',
      avatarTitle: 'Ball image',
      avatarDescription: 'Pick a built-in animation, or choose your own image. Uploads accept GIF, PNG, and WebP up to {limit} MB.',
      avatarAlt: 'Floating-ball image preview',
      avatarBuiltin: 'Built-in animations',
      avatarMore: 'More animations',
      avatarMoreHint: 'Browse and download more animations from the dshgif.hicp.fun gallery',
      avatarPresetNames: {
        point: 'Point',
        rice: 'Rice',
        heart: 'Heart',
        cheer: 'Cheer',
        cheeks: 'Cheeks',
        smile: 'Smile',
      },
      chooseImage: 'Choose image',
      restoreDefault: 'Restore default',
      tooLarge: 'The image is larger than {limit} MB.',
      tooLargeSize: 'The image is {size} MB — over the {limit} MB limit.',
      unreadable: 'That file could not be read. Choose it again.',
      invalidType: 'Choose a GIF, PNG, or WebP image.',
      overlayTitle: 'Floating-ball Agent',
      overlayDescription: 'Model and reasoning effort for the ball\'s Computer Use session.',
      backgroundTitle: 'Background Agent',
      backgroundDescription: 'Model and reasoning effort for new background code_agent sessions.',
      emptyCatalog: 'No models available.',
      modelLabel: 'Model',
      reasoningLabel: 'Reasoning effort',
      millifractionTitle: 'Millifraction coordinates',
      millifractionDescription: 'New chats use 0–1000 fractions of the screenshot. Turn off to use pixels of the attached image. Changing this creates a new conversation.',
      millifractionToggle: 'Use millifraction coordinates',
      selectionTitle: 'Selection toolbar',
      selectionDescription: 'When on, selecting text in another app shows Search, Translate, and Send to AI.',
      selectionToggle: 'Enable the selection toolbar',
      lassoSatelliteTitle: 'Lasso ball',
      lassoSatelliteDescription: 'The lasso handle. Pick its skin, position, and length, and optionally show the DeepSeek account balance.',
      lassoEnabledToggle: 'Enable lasso screenshots',
      lassoSkinLabel: 'Skin',
      lassoSkinClassic: 'Classic gray',
      lassoSkinGlass: 'Frosted glass',
      lassoSkinTheme: 'Theme blue',
      lassoSkinAvatar: 'Follow avatar',
      lassoPositionLabel: 'Position',
      lassoPositionTopLeft: 'Top left',
      lassoPositionTop: 'Top',
      lassoPositionTopRight: 'Top right',
      lassoPositionLeft: 'Left',
      lassoPositionRight: 'Right',
      lassoPositionBottomLeft: 'Bottom left',
      lassoPositionBottom: 'Bottom',
      lassoPositionBottomRight: 'Bottom right',
      lassoLengthLabel: 'Length',
      lassoLengthValue: '{px}px',
      lassoBalanceLabel: 'Show balance',
      lassoBalanceCurrent: 'Current top-up balance {text}',
      lassoBalanceSignedOut: 'Sign in to DeepSeek to show the balance.',
      lassoBalanceUnavailable: 'The balance is unavailable right now.',
      lassoPreviewLabel: 'Lasso ball preview',
      millifractionConfirm: 'The new encoding takes effect in a new conversation. The current conversation stays unchanged and remains in History. Cancel leaves the default and this chat as they are.',
      frameTitle: 'Observation ribbon',
      frameDescription: 'Draws the coloured ribbon around the window Computer Use is working on. Turn it off to hide it.',
      frameToggle: 'Show the observation ribbon',
      runtimePreparingTitle: 'Downloading the floating-ball runtime',
      runtimePreparing: 'The first launch downloads a ~124–150 MB runtime, then the ball appears on its own. If the download was interrupted or looks stuck, Download again picks it up from where it stopped.',
      whatsNew: {
        id: '0.3.5',
        title: 'Floating ball 0.3.5 update',
        lead: 'Version 0.3.5 adds compatibility for DeepSeek Harness 0.4.0-rc.1 alongside all 0.3.x Interconnect and background desktop features:',
        items: [
          'DSH 0.4.0-rc.1 compatibility (0.3.5): updated peer dependency ranges and verified against DeepSeek Harness 0.4.0-rc.1 so the plugin loads cleanly after upgrading DSH.',
          'DSH 0.3.0-rc.1 model catalog fix (0.3.4): resolves `modelController` via Cordis service lookup and refreshes the ball menu on late activation or provider updates, fixing empty model selectors in Settings and the ball context menu.',
          'DSH 0.3.0-rc.1 compatibility (0.3.3): updated peer dependency ranges, `modelController` catalog lookup, `plugin:` session record writes, and updated bundled `pnpm` runtime path.',
          'Direct cross-device FS & exec (0.3.2): `remote_fs_*` and `remote_exec` tools with approval cards and audit logs in Settings → Interconnect.',
          'Multi-device Interconnect & background desktop: Orb Mesh pairing, workspace sessions, and accessibility-first background desktop control.',
        ],
        dismiss: 'Got it',
        close: 'Close update note',
      },
      tccTitle: 'Mac permissions',
      tccDescription: 'Computer Use needs Screen Recording and Accessibility. Each button opens that System Settings pane.',
      tccAppHint: 'In the list, turn on {name}.',
      tccScreenName: 'Screen Recording',
      tccScreenReason: 'Lets the agent see the current window.',
      tccScreenPath: 'System Settings → Privacy & Security → Screen Recording',
      tccScreenOpen: 'Open Screen Recording settings',
      tccAccessibilityName: 'Accessibility',
      tccAccessibilityReason: 'Lets the agent click and type.',
      tccAccessibilityPath: 'System Settings → Privacy & Security → Accessibility',
      tccAccessibilityOpen: 'Open Accessibility settings',
      tccMissing: 'Off',
      tccGranted: 'On',
      tccRelaunch: 'On — quit and reopen',
      tccFooter: 'After you turn the switches on, quit {name} fully, then open it again. Closing the main window does not quit.',
      updateTitle: 'Plugin update',
      updateCurrent: 'Version {version}.',
      updateAvailable: 'Version {version} is available.',
      updateNow: 'Update',
      updating: 'Updating to {version}…',
      updateDone: 'Updated to {version}. Restart {name} to apply it.',
      updateDeferred: '{version} installs once {name} quits. Quit it fully, wait a moment, then reopen it.',
      updateInstalling: 'The update is installing now. Do not quit {name} until it finishes.',
      updateFailed: 'Update failed: ',
      updateOffline: 'no registry could be reached. Check the network and try again.',
      updateBuildBlocked: 'A dependency of the new version needs install-script approval, so the install stopped.',
      updateAlreadyInstalled: 'This Harness build refuses to install over a plugin that is already installed. Remove it on the Plugins page, then install the new version.',
      updateAllowBuilds: 'Allow these scripts and retry',
      updateCheck: 'Check for updates',
      updateChecking: 'Checking…',
      updateAuto: 'Check for updates automatically',
      updateAutoDescription: 'Asks npmmirror once a day (falling back to npm) for the newest version. Nothing identifying is sent.',
      updateManual: 'This Harness build ships no plugin manager — update from the Plugins page instead.',
      workspaceTitle: 'Agent workspace',
      workspaceDescription: 'New floating-ball Agent conversations are created here. The old directory is left untouched, and you can restore the default workspace at any time.',
      workspaceCurrent: 'Current workspace: ',
      workspaceDefault: 'default',
      workspaceCustom: 'custom',
      workspacePick: 'Choose…',
      workspacePicking: 'Choosing…',
      workspacePickFailed: 'Could not open the system directory picker.',
      workspacePickerUnavailable: 'This environment cannot open a system directory picker.',
      workspaceUseDefault: 'Restore default workspace',
      workspaceChanged: 'Workspace changed.',
      workspaceInvalidPath: 'Enter an absolute path.',
      workspaceNotFound: 'The directory does not exist.',
      workspaceNotDirectory: 'That path is not a directory.',
      workspaceNotEmpty: 'The directory is not empty. Choose an empty directory.',
      workspaceNotReadable: 'The directory cannot be read. Check its permissions.',
      workspaceRunning: 'The floating-ball conversation is running. Wait for it to finish before changing the workspace.',
      workspaceCreateFailed: 'Could not change the workspace. Try again.',
      workspaceUnavailable: 'This Harness build cannot change the workspace.',
      workspaceChanging: 'Switching…',
      workspaceDialogTitle: 'Change Agent workspace',
      workspaceDialogBody: 'The workspace will change from {old} to {new}.',
      workspaceDialogKeep: 'Conversations and files in the old workspace stay unchanged; nothing is moved or deleted.',
      workspaceDialogCancel: 'Cancel',
      workspaceDialogConfirm: 'Confirm',
      historyTitle: 'Old conversations',
      historyDescription: 'Conversations past the retention period are moved to the system trash. Only the floating-ball workspace is cleaned.',
      historyRetention: 'Keep for',
      historyForever: 'Keep forever',
      historyDaysOption: '{days} days',
      historyWorkspace: 'Workspace: {path}',
      historyRestoreHint: 'Put a conversation folder back from the system trash to restore it; a restored conversation will not be cleaned automatically again.',
      historyWarning: '{count} floating-ball conversations could not be read. Their session folders were cleaned, but screenshots were kept for now.',
      historyDialogTitle: 'Change retention',
      historyDialogScanning: 'Scanning conversations older than {days} days…',
      historyDialogRetry: 'Retry',
      historyDialogDelete: 'This will move {count} conversations to the system trash.',
      historyDialogNoDelete: 'No conversations are older than {days} days right now.',
      historyDialogKeep: 'Afterwards only conversations from the last {days} days are kept.',
      historyDialogForever: 'Afterwards conversations are kept forever and will not be cleaned automatically. Nothing is deleted.',
      historyDialogMore: 'and {count} more conversations…',
      historyDialogUnnamed: 'Untitled conversation',
      historyDialogCancel: 'Cancel',
      historyDialogConfirm: 'Confirm',
      historyPreviewFailed: 'Could not calculate what to clean. Try again.',
      historyLast: 'Last cleanup: {sessions} conversations.',
      historyCleaning: 'Cleaning…',
      historyRestoring: 'Restoring from the system trash…',
      historyUnavailable: 'This Harness build or the system trash cannot clean up conversations.',
      historyFailed: 'Cleanup failed: ',
      voiceTitle: 'Voice',
      voiceIntro: 'Wake word, voice input, and speech can each be turned off. A column whose model is not ready does not run.',
      voiceOffIntro: 'Turn the master switch on to set up the wake word, voice input, and speech.',
      voiceMasterToggle: 'Enable voice',
      voiceMicBody: 'The microphone is not available, so wake word and voice input do not run. The rest of the ball still works.',
      voiceMicOpen: 'Open Microphone settings',
      voiceOn: 'On',
      voiceOff: 'Off',
      unitSeconds: '{value} s',
      unitMinutes: '{value} min',
      unitMinuteSeconds: '{minutes} min {seconds} s',
      wakeTitle: 'Wake word',
      wakeToggle: 'Wake word',
      wakeDesc: 'Say a wake word and the floating ball wakes up.',
      wakeThreshold: 'Sensitivity',
      wakeThresholdHint: 'Lower wakes more easily. Raise it in noisy rooms to cut false wakes.',
      wakeScore: 'Boost',
      wakeScoreHint: 'How strongly a wake word is boosted. Raise it in noisy rooms.',
      wakeChunk: 'Chunk',
      wakeChunk8: '160 ms',
      wakeChunk16: '320 ms',
      wakeChunkHint: 'Audio window per decision. Longer saves power and reacts a little slower.',
      wakeCooldown: 'Cooldown (seconds)',
      wakeCooldownHint: 'After one wake, new wake words are ignored for this long.',
      wakeWords: 'Wake words',
      wakeWordsHint: 'One per line. Empty means no wake word.',
      wakeReply: 'Reply after wake',
      downloadWake: 'Download wake-word model',
      commandTitle: 'Voice input',
      commandToggle: 'Voice input',
      commandDesc: 'Speech becomes text for the ball; you can also interject or dismiss it.',
      interjectKeyword: 'Interjection keyword',
      interjectHint: 'Matched by pinyin; homophones work automatically, no aliases needed.',
      dismissPhrases: 'Dismiss phrases',
      dismissHint: 'Phrases of two or more syllables match by pinyin; homophones work automatically.',
      dismissReply: 'Reply after dismiss',
      downloadAsr: 'Start ASR speech model',
      ttsTitle: 'TTS',
      ttsToggle: 'TTS',
      ttsDesc: 'Read replies aloud with the local model or Qwen.',
      ttsBackend: 'Speech backend',
      ttsBackendLocal: 'Local model',
      ttsBackendQwen: 'Qwen',
      qwenApiKey: 'Alibaba Cloud Bailian API Key',
      qwenApiKeyNote: 'Cloud TTS uses Qwen on Alibaba Cloud Bailian, not the DeepSeek API.',
      qwenApiKeyLink: 'Get an API key in Bailian',
      qwenApiKeyHint: 'Nothing is spoken while this is empty.',
      qwenVoice: 'Voice',
      qwenVoiceStandard: 'Mandarin and multilingual',
      qwenVoiceDialect: 'Dialects',
      qwenSpeed: 'Speed',
      qwenSpeedHint: '0.5 is slowest, 2.0 is fastest.',
      questionPrompt: 'Question prompt',
      questionPromptHint: 'Spoken when the question card opens. Empty means silence.',
      ttsSpeed: 'Speed',
      ttsSpeedHint: '1.0 is normal speed; higher speaks faster.',
      ttsVolume: 'Volume',
      ttsVolumeHint: '100% is the model\'s own level; up to 200% boosts it.',
      downloadTts: 'Download TTS speech model',
      idleTitle: 'Unpin after idle',
      idleDesc: 'While pinned, the ball unpins itself after this much idle time.',
      idleSeconds: 'Idle time (seconds)',
      idleHint: 'Counted from the last interaction with the ball.',
      voiceWakeModel: 'Wake model',
      voiceAsrModel: 'Recognition model',
      voiceTtsModel: 'Speech model',
      voiceModelReady: 'Ready',
      voiceModelMissing: 'Not downloaded · {size}',
      voiceModelDownloading: 'Downloading…',
      voiceRedownload: 'Download again',
      modelMissingWake: 'Download the wake-word model.',
      modelMissingTts: 'Download the TTS model.',
      modelMissingAsr: 'Start the ASR speech model.',
      asrService: 'This DeepSeek Harness has no official speech service, so the plugin will not download another copy.',
      modelPresent: 'The model is already present; there is no need to download it again.',
      voiceDownload: 'Download',
      voiceCancel: 'Cancel',
      voiceClose: 'OK',
      voiceSource: 'Source',
      voiceSize: 'about {size} MB',
      voiceProgress: '{percent}% downloaded',
      meshCardTitle: 'Interconnect',
      meshCardDescription: 'Manage device interconnect, pairing status, and device name.',
      meshCardOpen: 'Open interconnect settings',
      mesh: {
        nav: 'Interconnect',
        intro: 'Connect other devices to view and continue their sessions.',
        mock: 'Static mock',
        loading: 'Reading the interconnect status…',
        loadError: 'Could not read the interconnect status.',
        retry: 'Retry',
        unpaired: 'Not connected yet',
        unpairedHint: 'Turn the switch on to open the sign-in page. After approving with an email code, this device joins your account.',
        connectToggle: 'Join interconnect',
        connectToggleHint: 'Opens the browser to sign in with an email code and approve this device.',
        waitingApproval: 'Browser opened. Finish approving there…',
        approvalFallback: 'Did the browser not open? Copy this address:',
        linked: 'This device joined the interconnect.',
        server: 'Server',
        defaultServerLabel: 'Default server',
        customServerLabel: 'Another server',
        serverAddress: 'Server address',
        serverAddressPlaceholder: 'https://mesh.example.com',
        serverRequired: 'Enter a server address.',
        pairing: 'Pairing string',
        pairingPlaceholder: 'dshmesh://…',
        pairingRequired: 'Paste a pairing string first, or open the manual fields.',
        name: 'This device name',
        namePlaceholder: 'Enter a name for this device',
        nameEmpty: 'Device name cannot be empty.',
        connect: 'Connect',
        connecting: 'Connecting…',
        manual: 'Pair manually',
        manualHint: 'Use the pairing string from the management page when there is no web portal.',
        address: 'Address',
        addressPlaceholder: 'YOUR_SERVER_IP:443',
        code: 'Pairing code',
        codePlaceholder: '8-character code',
        fingerprint: 'Fingerprint',
        fingerprintPlaceholder: '43-character fingerprint (self-signed only)',
        paired: 'Connected',
        connectingState: 'Connecting',
        offlineState: 'Offline',
        unpairedState: 'Not connected',
        fingerprintLabel: 'Certificate fingerprint',
        localName: 'This device name',
        saveName: 'Save name',
        nameSaved: 'Name saved.',
        devices: 'Devices',
        devicesHint: 'The device list is read-only; the interconnect service maintains presence.',
        online: 'Online',
        offline: 'Offline',
        thisDevice: 'This device',
        openWindow: 'Open interconnect window',
        auditTitle: 'Recent interconnect access',
        auditHint: 'Direct cross-device file reads, transfers and commands are logged on both ends; file contents are never stored.',
        auditOpen: 'View all records',
        auditEmpty: 'No access records yet.',
        dropTitle: 'File Transfer',
        dropEnabled: 'Enable file transfer',
        dropEnabledHint: 'Allows dragging files/folders onto the floating orb to quick-send to online devices and receiving inbound drops. Turning it off blocks incoming quick drops without affecting AI chat transfers.',
        dropOnIntro: 'Current folder: {dir}',
        dropOffIntro: 'Disabled. Turn on to receive quick drops and show the orb transfer bar.',
        dropReceiveDir: 'Receive folder',
        dropReceiveDirHint: 'Inbound quick drops and AI agent transfers without an explicit destination folder are saved here (non-overwriting rename on conflict).',
        dropReceiveDirPlaceholder: 'Leave empty for system default',
        dropPickFolder: 'Choose folder',
        dropPicking: 'Choosing…',
        dropPickUnavailable: 'System folder picker is unavailable here; enter or paste a path instead.',
        dropSave: 'Save folder',
        dropReset: 'Reset to default',
        dropSaved: 'File transfer settings saved.',
        memoryTitle: 'Cross-device Super Memory',
        memoryBadgeZero: 'Zero server storage',
        memoryBadgeMailbox: 'Encrypted mailbox on',
        memoryOffIntro: 'Turn on the master switch to configure offline mailbox, Smart Peek, and memory controls.',
        memoryOnIntro: 'Floating-orb episodes and preferences sync E2EE across your devices.',
        memoryEnabled: 'Enable cross-device Super Memory',
        memoryEnabledHint: 'Automatically remembers floating-orb work (including sub-agents) and user preferences, syncing E2EE to online devices. Zero memory data is stored on the server by default.',
        memoryMailbox: 'Offline encrypted mailbox',
        memoryMailboxHint: 'Strictly off (0 bytes on server) by default. If you do not keep a computer always online, enabling this caches AES-256-GCM ciphertext encrypted with your device-group key; the server cannot decrypt it, stores no files, and deletes each envelope immediately after devices acknowledge receipt.',
        memorySmartPeek: 'Document Smart Peek',
        memorySmartPeekHint: 'When manually backing up Word / PPT / PDF files, extracts a short title and topic excerpt into memory so you can find the file by keyword on mobile later.',
        memoryOpen: 'Open Super Memory',
        memoryOpenHint: 'Browse, search, edit, or permanently forget memories across all devices.',
        memorySyncNow: 'Sync memories now',
        memorySynced: 'Cross-device memory reconciliation complete.',
        memoryStats: '{episodes} episodes · {facts} facts',
        backupTitle: 'Memory-driven file backup',
        backupOffIntro: 'Turn on the master switch to configure your backup device, receive folder, and quota.',
        backupTargetSummary: 'Target: {name}',
        backupTargetUnset: 'No backup device selected',
        backupEnabled: 'Enable task file backup',
        backupEnabledHint: 'Automatically backs up files edited by the orb or delegated via Lasso/voice/text/drag-drop to your chosen backup device so mobile can continue offline work accurately from memory.',
        backupTarget: 'Backup device',
        backupTargetNone: 'None (memory only)',
        backupTargetHint: 'Pick a device that stays online often (e.g. a cloud PC or home desktop). Does not need to be 24/7 online — offline targets are honestly recorded as not backed up.',
        backupDir: 'Local backup receive folder',
        backupDirHint: 'Used when another device backs up files to this machine. Supports direct-first parallel transfers, delta sync and resumable chunks.',
        backupMaxFile: 'Max file size (MB)',
        backupMaxFileHint: 'Maximum file size per automatic backup or cross-device transfer (1–500 MB).',
        backupQuota: 'Local backup quota (GB)',
        backupQuotaHint: 'Maximum disk space used when this computer stores backups for other devices.',
        backupSave: 'Save backup settings',
        backupSaved: 'Backup settings saved.',
        backupUsage: 'Stored locally: {count} files · {used} MB',
        devicesOnlineCount: '{online}/{total} online',
        helpTipAria: 'About {label}',
        unpair: 'Leave interconnect',
        unpairConfirm: 'Leaving revokes this computer’s identity on the server. Continue?',
        pairWarning: 'Connected, with a warning: {message}',
        errors: {
          already_paired: 'This computer already joined another server ({address}). Leave that interconnect first.',
          bad_pairing: 'The pairing string is malformed. Copy it from the management page again.',
          unreachable: 'Could not reach server {address}; check the network or whether the server is running.',
          fingerprint_mismatch: 'The server certificate does not match the fingerprint in the pairing string; the connection was stopped.',
          server_incompatible: 'Server meshApi {serverApi} is not compatible with this plugin’s meshApi {pluginApi}; upgrade first.',
          code_invalid: 'The pairing code is invalid. Generate a new one on the management page.',
          code_used: 'The pairing code was already used. Generate a new one on the management page.',
          code_expired: 'The pairing code expired. Generate a new one on the management page.',
          rate_limited: 'Too many attempts. Try again in a minute.',
          register_failed: 'The server rejected this computer’s registration ({reason}). Generate a new pairing code and retry.',
          connect_failed: 'Paired, but the relay is temporarily unreachable. The connection retries automatically.',
          name_taken: 'The name “{name}” is taken; using {defaultName} for now. You can change it here later.',
          ball_disabled: 'Enable the floating ball before opening the interconnect window.',
          generic: '{message}',
        },
      },
    }

    // The community GIF gallery behind the "more animations" tile. It is a plain
    // outbound link: the desktop shell hands http(s) window opens to the system
    // browser, and a page served in a browser just opens a tab.
    const AVATAR_GALLERY_URL = 'https://dshgif.hicp.fun/'
    /** Alibaba Cloud Bailian (DashScope) API-key page; the cloud TTS is Qwen, not DeepSeek. */
    const BAILIAN_API_KEY_URL = 'https://bailian.console.aliyun.com/?apiKey=1#/api-key'

    /**
     * Upload cap, mirroring the host's MAX_AVATAR_BYTES. The check here is for the
     * message, not for safety: it turns a rejected upload into a sentence with the file's
     * own size in it, instead of a 413 the page can only report as "too large".
     */
    const AVATAR_MAX_BYTES = 4 * 1024 * 1024
    const AVATAR_MAX_MB = String(AVATAR_MAX_BYTES / (1024 * 1024))

    /** One decimal below 10 MB, whole numbers above: 3.4 MB, 12 MB. */
    function megabytes(bytes) {
      const value = bytes / (1024 * 1024)
      return value >= 10 ? value.toFixed(0) : value.toFixed(1)
    }

    // The main window's resolved locale rides <html lang> (dsh-client-locale);
    // a page without it falls back to the browser languages.
    function copy() {
      const lang = `${document.documentElement?.lang || ''}${navigator.language || ''}`
      return lang.toLowerCase().startsWith('zh') ? zh : en
    }

    function h(tag, props, ...children) {
      return React.createElement(tag, props, ...children)
    }

    async function request(path, options) {
      const response = await fetch(path, {
        cache: 'no-store',
        ...options,
        headers: {
          accept: 'application/json',
          ...(options && options.headers ? options.headers : {}),
        },
      })
      const text = await response.text()
      let body = null
      if (text) {
        try {
          body = JSON.parse(text)
        } catch {
          body = { error: text.slice(0, 200) }
        }
      }
      if (!response.ok) {
        const error = new Error(body && body.error ? body.error : 'request failed')
        error.status = response.status
        throw error
      }
      return body
    }

    function findModel(catalog, selection) {
      const groups = catalog && catalog.groups ? catalog.groups : []
      for (const group of groups) {
        if (!selection || group.id !== selection.provider) continue
        for (const model of group.models || []) {
          if (model.id === selection.model) return model
        }
      }
      return undefined
    }

    function Toggle(props) {
      return h('button', {
        type: 'button',
        role: 'switch',
        className: `dsh-orb-set-switch${props.checked ? ' is-on' : ''}${props.locked ? ' is-locked' : ''}`,
        'aria-checked': props.checked ? 'true' : 'false',
        'aria-disabled': props.locked ? 'true' : undefined,
        'aria-label': props.label,
        disabled: props.disabled,
        onClick: () => {
          if (props.disabled) return
          if (props.locked) {
            props.onLocked()
            return
          }
          props.onChange(!props.checked)
        },
      })
    }

    /**
     * Model and reasoning effort as two labelled fields. The page uses the same field
     * vocabulary as the voice panels, so a picker reads as one value among settings
     * rather than as a bare dropdown pinned to the card's edge.
     */
    function ModelPicker(props) {
      const text = copy()
      const groups = props.catalog && props.catalog.groups ? props.catalog.groups : []
      const current = props.current || { provider: '', model: '' }
      const value = `${current.provider}\u001f${current.model}`
      const known = findModel(props.catalog, current)
      const options = []
      if (!known && current.provider && current.model) {
        options.push(h('option', { key: value, value }, `${current.provider} / ${current.model}`))
      }
      for (const group of groups) {
        options.push(h('optgroup', { key: group.id, label: group.name },
          ...(group.models || []).map((model) => h('option', {
            key: `${group.id}\u001f${model.id}`,
            value: `${group.id}\u001f${model.id}`,
          }, model.name))))
      }
      const efforts = known && known.reasoning ? known.reasoning.efforts || [] : []
      return h('div', { className: 'dsh-orb-set-model-fields' },
        h('label', { className: 'dsh-orb-set-field' },
          h('span', { className: 'dsh-orb-set-field-label' }, text.modelLabel),
          h('span', { className: 'dsh-orb-set-select-wrap' },
            h('select', {
              className: 'dsh-orb-set-input',
              'aria-label': props.label,
              disabled: props.disabled || (options.length === 0),
              value: options.length === 0 ? '' : value,
              onChange: (event) => {
                const [provider, model] = String(event.target.value).split('\u001f')
                if (!provider || !model) return
                const next = findModel(props.catalog, { provider, model })
                const effort = next && next.reasoning ? next.reasoning.defaultEffort : undefined
                props.onSelect(effort ? { provider, model, reasoningEffort: effort } : { provider, model })
              },
            }, options.length === 0 ? h('option', { value: '' }, text.emptyCatalog) : options))),
        efforts.length === 0 ? null : h('label', { className: 'dsh-orb-set-field' },
          h('span', { className: 'dsh-orb-set-field-label' }, text.reasoningLabel),
          h('span', { className: 'dsh-orb-set-select-wrap' },
            h('select', {
              className: 'dsh-orb-set-input',
              'aria-label': text.reasoningLabel,
              disabled: props.disabled,
              value: current.reasoningEffort || known.reasoning.defaultEffort || efforts[0].id,
              onChange: (event) => {
                props.onSelect({ provider: current.provider, model: current.model, reasoningEffort: event.target.value })
              },
            }, efforts.map((effort) => h('option', { key: effort.id, value: effort.id }, effort.name || effort.id))))))
    }

    function statusText(text, state) {
      if (state === 'granted') return text.tccGranted
      if (state === 'needsRelaunch') return text.tccRelaunch
      return text.tccMissing
    }

    /**
     * The lasso handle's card: skin, rim position, length, and the optional recharge
     * balance. The preview is local maths, not the helper's DOM, so it updates while
     * the slider moves and before the host answers.
     */
    function LassoSatelliteCard(props) {
      const { text, snap, disabled, mutate } = props
      const satellite = snap.lassoSatellite || {
        enabled: true,
        skin: 'classic',
        position: 'bottom',
        length: 26,
        balance: true,
      }
      const balance = snap.lassoBalance || { text: null, full: null, state: 'unavailable' }
      const [length, setLength] = React.useState(satellite.length)
      React.useEffect(() => { setLength(satellite.length) }, [satellite.length])
      const update = (patch) => { void mutate('/.dsh-orb/lasso-satellite', patch) }
      const balanceText = typeof balance.text === 'string' ? balance.text : ''
      const balanceFull = typeof balance.full === 'string' ? balance.full : balanceText
      const balanceReady = balance.state === 'ready' && balanceFull !== ''
      const showBalance = satellite.balance === true && balanceReady
      const hint = balanceReady
        ? text.lassoBalanceCurrent.replace('{text}', balanceFull)
        : balance.state === 'signed-out'
          ? text.lassoBalanceSignedOut
          : text.lassoBalanceUnavailable
      // A missing cached value is not a reason to block the switch: enabling it asks the
      // host to read the account, and the hint below reports what came back.
      const balanceDisabled = disabled
      const showSatellite = satellite.enabled === true
      const skins = [
        ['classic', text.lassoSkinClassic],
        ['glass', text.lassoSkinGlass],
        ['theme', text.lassoSkinTheme],
        ['avatar', text.lassoSkinAvatar],
      ]
      const positions = [
        ['top-left', '↖', text.lassoPositionTopLeft],
        ['top', '↑', text.lassoPositionTop],
        ['top-right', '↗', text.lassoPositionTopRight],
        ['left', '←', text.lassoPositionLeft],
        [null, null, null],
        ['right', '→', text.lassoPositionRight],
        ['bottom-left', '↙', text.lassoPositionBottomLeft],
        ['bottom', '↓', text.lassoPositionBottom],
        ['bottom-right', '↘', text.lassoPositionBottomRight],
      ]
      const directions = {
        'top-left': [-1, -1],
        top: [0, -1],
        'top-right': [1, -1],
        left: [-1, 0],
        right: [1, 0],
        'bottom-left': [-1, 1],
        bottom: [0, 1],
        'bottom-right': [1, 1],
      }
      const direction = directions[satellite.position] || directions['bottom-right']
      const previewSize = 148
      const previewCenter = previewSize / 2
      const rim = 32
      const previewHeight = 24
      const previewLength = showBalance
        ? Math.min(72, Math.max(length, 16 + balanceText.length * 6))
        : length
      const satelliteLeft = Math.max(2, Math.min(previewSize - previewLength - 2, previewCenter + direction[0] * rim - previewLength / 2))
      const satelliteTop = Math.max(2, Math.min(previewSize - previewHeight - 2, previewCenter + direction[1] * rim - previewHeight / 2))
      const avatarImage = `url("${snap.avatarUrl}")`
      // Read the released input's own value: the preview state may be one render behind
      // the pointer when a drag ends, and the DOM already holds the number the user chose.
      const commitLength = (event) => {
        const value = Number(event?.target?.value)
        const next = Number.isFinite(value) ? value : length
        if (next !== satellite.length) update({ length: next })
      }
      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-lasso' },
        h('header', { className: 'dsh-orb-set-head' },
          h('span', { className: 'dsh-orb-set-head-icon', 'aria-hidden': 'true' }, orbIcon('orb')),
          h('div', { className: 'dsh-orb-set-head-text' },
            h('h3', null, text.lassoSatelliteTitle),
            h('p', null, text.lassoSatelliteDescription)),
          h('div', { className: 'dsh-orb-set-head-control' },
            h('span', { className: 'dsh-orb-set-head-state' }, satellite.enabled ? text.voiceOn : text.voiceOff),
            h(Toggle, {
              checked: satellite.enabled === true,
              label: text.lassoEnabledToggle,
              disabled,
              onChange: (enabled) => update({ enabled }),
            }))),
        satellite.enabled === true ? h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-lasso-layout' },
            h('div', { className: 'dsh-orb-set-lasso-controls' },
              h('div', { className: 'dsh-orb-set-lasso-group' },
                h('span', { className: 'dsh-orb-set-lasso-label' }, text.lassoSkinLabel),
                h('div', { className: 'dsh-orb-set-lasso-skins' },
                  skins.map(([skin, label]) => h('button', {
                    key: skin,
                    type: 'button',
                    className: 'dsh-orb-set-lasso-skin',
                    'data-skin': skin,
                    'aria-pressed': String(satellite.skin === skin),
                    disabled,
                    onClick: () => update({ skin }),
                  },
                    h('span', {
                      className: 'dsh-orb-set-lasso-dot',
                      style: skin === 'avatar' ? { backgroundImage: avatarImage } : undefined,
                    }),
                    label)))),
              h('div', { className: 'dsh-orb-set-lasso-group' },
                h('span', { className: 'dsh-orb-set-lasso-label' }, text.lassoPositionLabel),
                h('div', { className: 'dsh-orb-set-lasso-grid', role: 'group', 'aria-label': text.lassoPositionLabel },
                  positions.map(([position, glyph, label], index) => position === null
                    ? h('span', { key: `center-${index}`, className: 'dsh-orb-set-lasso-center', 'aria-hidden': 'true' })
                    : h('button', {
                      key: position,
                      type: 'button',
                      className: 'dsh-orb-set-lasso-cell',
                      'aria-pressed': String(satellite.position === position),
                      'aria-label': label,
                      title: label,
                      disabled,
                      onClick: () => update({ position }),
                    }, glyph)))),
              h('div', { className: 'dsh-orb-set-lasso-group' },
                h('div', { className: 'dsh-orb-set-lasso-length' },
                  h('span', { className: 'dsh-orb-set-lasso-label' }, text.lassoLengthLabel),
                  h('span', { className: 'dsh-orb-set-lasso-length-value' }, text.lassoLengthValue.replace('{px}', String(length)))),
                h('input', {
                  type: 'range',
                  className: 'dsh-orb-set-range',
                  min: 26,
                  max: 56,
                  step: 2,
                  value: length,
                  disabled,
                  'aria-label': text.lassoLengthLabel,
                  onChange: (event) => setLength(Number(event.target.value)),
                  onPointerUp: commitLength,
                  onKeyUp: commitLength,
                  onBlur: commitLength,
                })),
              h('div', { className: 'dsh-orb-set-lasso-group' },
                h('div', { className: 'dsh-orb-set-lasso-balance-row' },
                  h('span', { className: 'dsh-orb-set-lasso-label' }, text.lassoBalanceLabel),
                  h(Toggle, {
                    checked: satellite.balance === true,
                    label: text.lassoBalanceLabel,
                    disabled: balanceDisabled,
                    onChange: (enabled) => update({ balance: enabled }),
                  })),
                h('p', { className: 'dsh-orb-set-lasso-hint' }, hint))),
            h('div', { className: 'dsh-orb-set-lasso-preview-wrap' },
              h('div', {
                className: 'dsh-orb-set-lasso-preview',
                role: 'img',
                'aria-label': text.lassoPreviewLabel,
              },
                h('div', { className: 'dsh-orb-set-lasso-preview-ball' },
                  h('img', { src: snap.avatarUrl, alt: '' })),
                showSatellite ? h('div', {
                  className: 'dsh-orb-set-lasso-preview-satellite',
                  'data-skin': satellite.skin,
                  style: {
                    left: `${satelliteLeft}px`,
                    top: `${satelliteTop}px`,
                    width: `${previewLength}px`,
                    ...(satellite.skin === 'avatar' ? { backgroundImage: avatarImage } : {}),
                  },
                }, showBalance ? balanceText : '') : null),
              h('span', { className: 'dsh-orb-set-lasso-preview-caption' }, text.lassoPreviewLabel)))) : null)
    }

    /**
     * Mesh routes this page talks to. The plugin's own `/.dsh-mesh/v1/*` has exactly these
     * paths; orb-host currently adapts them and serves static mock data. When R0 ships,
     * changing this constant is the whole switch — the UI below does not move.
     */
    const MESH_API = '/.dsh-orb/mesh'

    async function meshCall(path, options) {
      const response = await fetch(`${MESH_API}${path}`, {
        cache: 'no-store',
        ...options,
        headers: {
          accept: 'application/json',
          ...(options && options.headers ? options.headers : {}),
        },
      })
      const text = await response.text()
      let body = null
      if (text) {
        try {
          body = JSON.parse(text)
        } catch {
          body = { error: 'invalid-response', message: text.slice(0, 200) }
        }
      }
      if (!response.ok) {
        const error = new Error(body && body.message ? body.message : body && body.error ? body.error : 'request failed')
        error.status = response.status
        error.code = body && typeof body.error === 'string' ? body.error : undefined
        error.body = body
        throw error
      }
      return body
    }

    /** The address a pairing string names, used by messages that must show it verbatim. */
    function pairingAddress(pairing) {
      try {
        const url = new URL(String(pairing))
        return `https://${url.hostname}:${url.port || '443'}`
      } catch {
        return ''
      }
    }

    /**
     * The docs/18 §3.2 table in one place. The plugin's `message` is authoritative when
     * it is all we have; a known error code is rendered here so both locales read alike.
     */
    function meshErrorMessage(code, body, text, pairing) {
      const errors = text.mesh.errors
      const known = typeof code === 'string' && code !== 'generic' && Object.prototype.hasOwnProperty.call(errors, code)
      const details = body && typeof body === 'object' ? body : {}
      if (!known) {
        if (typeof details.message === 'string' && details.message !== '') return details.message
        return errors.generic.replaceAll('{message}', typeof code === 'string' ? code : 'request failed')
      }
      const address = typeof details.address === 'string' && details.address !== ''
        ? details.address
        : pairingAddress(pairing)
      return errors[code]
        .replaceAll('{address}', address || '—')
        .replaceAll('{serverApi}', String(details.serverApi === undefined ? '?' : details.serverApi))
        .replaceAll('{pluginApi}', String(details.pluginApi === undefined ? '?' : details.pluginApi))
        .replaceAll('{reason}', String(details.reason === undefined ? details.message ?? '—' : details.reason))
        .replaceAll('{name}', String(details.requestedName === undefined ? details.name ?? '—' : details.requestedName))
        .replaceAll('{defaultName}', String(details.defaultName === undefined ? details.name ?? '—' : details.defaultName))
    }

    function meshFact(label, value, monospace) {
      return h('div', { className: 'dsh-orb-mesh-fact' },
        h('dt', null, label),
        h('dd', { className: monospace ? 'dsh-orb-mesh-mono' : undefined }, value))
    }

    function formatPlatform(platform) {
      const value = String(platform || '').toLowerCase()
      if (value === 'darwin' || value === 'macos') return 'macOS'
      if (value === 'win32' || value === 'windows') return 'Windows'
      if (value === 'android') return 'Android'
      if (value === 'ios') return 'iOS'
      if (value === 'linux') return 'Linux'
      return platform || ''
    }

    function meshDeviceRow(node, localNodeId, text) {
      const online = node.online === true
      const platform = formatPlatform(node.platform)
      return h('div', { key: node.nodeId, className: 'dsh-orb-mesh-device' },
        h('span', { className: `dsh-orb-mesh-device-dot${online ? ' is-online' : ''}`, 'aria-hidden': 'true' }),
        h('span', { className: 'dsh-orb-mesh-device-name' }, node.name || node.nodeId),
        node.nodeId === localNodeId
          ? h('span', { className: 'dsh-orb-mesh-tag' }, text.mesh.thisDevice)
          : null,
        platform ? h('span', { className: 'dsh-orb-mesh-device-platform' }, platform) : null,
        h('span', { className: `dsh-orb-mesh-device-state${online ? ' is-online' : ''}` },
          online ? text.mesh.online : text.mesh.offline))
    }

    /**
     * The interconnect settings section. It deliberately owns no credentials: the
     * pairing string goes out once, and every displayed address, fingerprint, and device
     * comes back from the service on each read.
     */
    function OrbMeshSection() {
      const text = copy()
      const [state, setState] = React.useState({ status: 'loading', error: '', snapshot: null, nodes: [], audit: [], prefs: null, memory: null, backup: null })
      const [dropDirDraft, setDropDirDraft] = React.useState('')
      const [pickingDropDir, setPickingDropDir] = React.useState(false)
      const dropDirTouched = React.useRef(false)
      const [backupDirDraft, setBackupDirDraft] = React.useState('')
      const [backupMaxMb, setBackupMaxMb] = React.useState('100')
      const [backupQuotaGb, setBackupQuotaGb] = React.useState('10')
      const [busy, setBusy] = React.useState(false)
      const [actionError, setActionError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [pairing, setPairing] = React.useState('')
      const [name, setName] = React.useState('')
      const [manual, setManual] = React.useState(false)
      const [address, setAddress] = React.useState('')
      const [code, setCode] = React.useState('')
      const [fingerprint, setFingerprint] = React.useState('')
      const [editName, setEditName] = React.useState('')
      // Hosted-mode switch: one toggle that opens the browser and waits for the
      // approval, instead of pasting a pairing string.
      const [serverChoice, setServerChoice] = React.useState('default')
      const [customServer, setCustomServer] = React.useState('')
      const [linkStage, setLinkStage] = React.useState('idle')
      const [approveUrl, setApproveUrl] = React.useState('')
      const [openTip, setOpenTip] = React.useState(null)
      const requestSeq = React.useRef(0)
      const nameTouched = React.useRef(false)

      React.useEffect(() => {
        if (openTip === null || typeof document.addEventListener !== 'function') return undefined
        const onMouseDown = (event) => {
          const target = event && event.target
          if (target && typeof target.closest === 'function' && target.closest('.dsh-orb-tip-wrap')) return
          setOpenTip(null)
        }
        const onKeyDown = (event) => {
          if (event && event.key === 'Escape') setOpenTip(null)
        }
        document.addEventListener('mousedown', onMouseDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
          document.removeEventListener('mousedown', onMouseDown)
          document.removeEventListener('keydown', onKeyDown)
        }
      }, [openTip])

      function helpTip(tipId, tipText, ariaTarget, align = 'center', placement = 'top') {
        if (!tipText) return null
        const isOpen = openTip === tipId
        return h('span', {
          className: `dsh-orb-tip-wrap${isOpen ? ' is-open' : ''} is-align-${align} is-place-${placement}`,
        },
          h('button', {
            type: 'button',
            className: 'dsh-orb-tip-btn',
            'aria-label': text.mesh.helpTipAria.replace('{label}', String(ariaTarget || '')),
            'aria-expanded': isOpen ? 'true' : 'false',
            onClick: (event) => {
              event?.preventDefault?.()
              event?.stopPropagation?.()
              setOpenTip((prev) => (prev === tipId ? null : tipId))
            },
          }, '?'),
          h('span', { className: 'dsh-orb-tip-pop', role: 'tooltip' }, tipText))
      }

      function labelWithTip(labelText, tipId, tipText, opts) {
        const align = opts && opts.align ? opts.align : 'center'
        const placement = opts && opts.placement ? opts.placement : 'top'
        return h('span', { className: 'dsh-orb-tip-label' },
          h('span', null, labelText),
          helpTip(tipId, tipText, labelText, align, placement))
      }

      async function load() {
        const seq = requestSeq.current + 1
        requestSeq.current = seq
        try {
          const [snapshot, nodes, audit, prefs, memory, backup] = await Promise.all([
            meshCall('/status'),
            meshCall('/nodes'),
            meshCall('/audit?direction=all&limit=3').catch(() => ({ items: [] })),
            meshCall('/prefs').catch(() => null),
            meshCall('/memory/status').catch(() => null),
            meshCall('/backup/status').catch(() => null),
          ])
          if (seq !== requestSeq.current) return
          setState({
            status: 'ready', error: '', snapshot,
            nodes: Array.isArray(nodes) ? nodes : [],
            audit: Array.isArray(audit && audit.items) ? audit.items : [],
            prefs,
            memory,
            backup,
          })
          if (prefs && !dropDirTouched.current) {
            const shownDir = (typeof prefs.receiveDir === 'string' && prefs.receiveDir.trim() !== '')
              ? prefs.receiveDir
              : (typeof prefs.effectiveReceiveDir === 'string' ? prefs.effectiveReceiveDir : (prefs.defaultReceiveDir || ''))
            setDropDirDraft(shownDir)
          }
          if (backup && backup.prefs) {
            if (typeof backup.prefs.backupDir === 'string') setBackupDirDraft(backup.prefs.backupDir)
            if (typeof backup.prefs.maxFileBytes === 'number') setBackupMaxMb(String(Math.max(1, Math.round(backup.prefs.maxFileBytes / (1024 * 1024)))))
            if (typeof backup.prefs.quotaBytes === 'number') setBackupQuotaGb(String(Math.max(1, Math.round(backup.prefs.quotaBytes / (1024 * 1024 * 1024)))))
          }
          const nodeName = snapshot && snapshot.node && typeof snapshot.node.name === 'string' ? snapshot.node.name : ''
          const resolvedName = snapshot && typeof snapshot.deviceName === 'string' && snapshot.deviceName.trim() !== ''
            ? snapshot.deviceName
            : nodeName
          setEditName(nodeName || resolvedName)
          if (!nameTouched.current && resolvedName !== '') {
            setName(resolvedName)
          }
        } catch (error) {
          if (seq !== requestSeq.current) return
          setState((prev) => ({
            ...prev,
            status: prev.snapshot ? 'ready' : 'error',
            error: error instanceof Error ? error.message : String(error),
          }))
        }
      }

      React.useEffect(() => {
        void load()
        const onFocus = () => { void load() }
        window.addEventListener?.('focus', onFocus)
        return () => { window.removeEventListener?.('focus', onFocus) }
      }, [])

      function composedPairing() {
        // The address/code/fingerprint trio is optional: when the copied pairing
        // string is present it is authoritative, and the trio only fills in when
        // the user pasted nothing.
        const direct = pairing.trim()
        if (direct !== '') return direct
        const host = address.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
        if (host === '' || code.trim() === '') return ''
        const fp = fingerprint.trim()
        // A public certificate needs no pin, so an empty fingerprint is valid.
        return `dshmesh://${host}/pair?v=1&code=${encodeURIComponent(code.trim().toUpperCase())}${fp === '' ? '' : `&fp=${encodeURIComponent(fp)}`}`
      }

      async function connect() {
        if (busy) return
        const deviceName = name.trim()
        if (deviceName === '') {
          setNotice('')
          setActionError(text.mesh.nameEmpty)
          window.setTimeout?.(() => {
            const input = document.querySelector?.('.dsh-orb-mesh-name-input')
            if (input && typeof input.focus === 'function') input.focus()
          }, 40)
          return
        }
        const value = composedPairing()
        if (value === '') {
          setNotice('')
          setActionError(text.mesh.pairingRequired)
          return
        }
        setBusy(true)
        setActionError('')
        setNotice('')
        try {
          const body = await meshCall('/pair', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              pairing: value,
              name: deviceName,
            }),
          })
          setPairing('')
          nameTouched.current = false
          if (body && body.warning === 'name_taken') {
            setNotice(text.mesh.pairWarning.replace('{message}', meshErrorMessage('name_taken', {
              ...body,
              requestedName: deviceName,
            }, text, value)))
          }
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, value))
        } finally {
          setBusy(false)
        }
      }

      /**
       * Hosted mode: open the browser to approve this device, then wait for the
       * plugin to receive its credentials.
       *
       * The server call blocks until approval, so the browser is launched from
       * the approval URL returned in the response — but we open the window
       * immediately with a placeholder and swap the location once the URL
       * exists, otherwise popup blockers reject a delayed `window.open`.
       */
      async function toggleLink() {
        if (busy) return
        const deviceName = name.trim()
        if (deviceName === '') {
          setActionError(text.mesh.nameEmpty)
          setNotice('')
          window.setTimeout?.(() => {
            const input = document.querySelector?.('.dsh-orb-mesh-name-input')
            if (input && typeof input.focus === 'function') input.focus()
          }, 40)
          return
        }
        setBusy(true)
        setActionError('')
        setNotice('')
        setApproveUrl('')
        setLinkStage('starting')

        const target = effectiveChoice === 'custom' ? customServer.trim() : defaultServer()
        if (target === '') {
          setBusy(false)
          setLinkStage('idle')
          setActionError(text.mesh.serverRequired)
          window.setTimeout?.(() => {
            const input = document.querySelector?.('.dsh-orb-mesh-server-input')
            if (input && typeof input.focus === 'function') input.focus()
          }, 40)
          return
        }

        // Open a placeholder window synchronously inside the click handler.
        // A window opened after an await is treated as a popup and blocked.
        let popup = null
        try { popup = window.open?.('', '_blank') ?? null } catch { popup = null }

        try {
          // Step 1: create the link. Returns immediately with the approval URL;
          // it must not wait for approval or we would never get the URL to open.
          const started = await meshCall('/link', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              serverUrl: target,
              name: deviceName,
            }),
          })
          const url = started && typeof started.approvalUrl === 'string' ? started.approvalUrl : ''
          if (url === '') throw new Error('服务器没有返回授权地址')
          setApproveUrl(url)
          setLinkStage('waiting')

          // The settings page runs inside Electron, where window.open is blocked
          // for remote URLs. Ask the host process to open a real browser tab; the
          // URL is still rendered below so the user can copy it if that fails.
          let opened = false
          try {
            await meshCall('/open-external', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ url }),
            })
            opened = true
          } catch { opened = false }
          if (!opened) {
            if (popup && !popup.closed) {
              try { popup.location.href = url } catch { popup = null }
            }
            if (!popup) {
              try { window.open?.(url, '_blank', 'noopener') } catch { /* user can copy */ }
            }
          } else if (popup && !popup.closed) {
            // The system browser has it; close the blank popup we reserved.
            try { popup.close() } catch { /* ignore */ }
          }

          // Step 2: wait for the browser approval. This is the long call the
          // spinner covers.
          await meshCall('/link/finish', { method: 'POST' })
          setLinkStage('idle')
          setApproveUrl('')
          nameTouched.current = false
          await load()
          setNotice(text.mesh.linked)
        } catch (error) {
          if (popup && !popup.closed) { try { popup.close() } catch { /* ignore */ } }
          setLinkStage('idle')
          setActionError(meshErrorMessage(error.code, error.body, text, target))
        } finally {
          setBusy(false)
        }
      }

      async function saveName() {
        const value = editName.trim()
        if (busy) return
        if (value === '') {
          setNotice('')
          setActionError(text.mesh.nameEmpty)
          return
        }
        setBusy(true)
        setActionError('')
        setNotice('')
        try {
          await meshCall('/name', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: value }),
          })
          nameTouched.current = false
          setNotice(text.mesh.nameSaved)
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      async function openMeshWindow(view) {
        if (busy) return
        setBusy(true)
        setActionError('')
        setNotice('')
        try {
          // `view: 'audit'` opens the interconnect window on the access log
          // instead of the workspace tree, so "view all records" is one click.
          await meshCall('/open', view === undefined
            ? { method: 'POST' }
            : {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ view }),
              })
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      async function unpair() {
        if (busy) return
        if (typeof window.confirm === 'function' && !window.confirm(text.mesh.unpairConfirm)) return
        setBusy(true)
        setActionError('')
        setNotice('')
        try {
          await meshCall('/unpair', { method: 'POST' })
          nameTouched.current = false
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      const snap = state.snapshot
      const paired = snap !== null && snap !== undefined && snap.paired === true
      /** Operator-configured default server, empty when none is bundled. */
      const defaultServer = () => (snap && typeof snap.defaultServer === 'string' ? snap.defaultServer : '')
      // Without a bundled default there is nothing to select, so the address
      // field is always visible.
      const effectiveChoice = defaultServer() === '' ? 'custom' : serverChoice
      const connection = snap && typeof snap.connection === 'string' ? snap.connection : 'unpaired'
      const connectionLabel = connection === 'connected'
        ? text.mesh.paired
        : connection === 'connecting'
          ? text.mesh.connectingState
          : connection === 'offline' ? text.mesh.offlineState : text.mesh.unpairedState

      const pairCard = h('section', { className: 'dsh-orb-set-card' },
        cardHead('mesh', text.mesh.unpaired, text.mesh.connectToggleHint,
          toggleHead(text, busy, text.mesh.connectToggle, busy, () => { void toggleLink() }),
          helpTip('mesh.unpaired', text.mesh.unpairedHint, text.mesh.unpaired, 'start', 'bottom')),
        h('div', { className: 'dsh-orb-set-card-body' },
          busy
            ? h('p', { className: 'dsh-orb-set-banner dsh-orb-mesh-inline-banner', role: 'status' }, text.mesh.waitingApproval)
            : null,
          approveUrl === ''
            ? null
            : h('p', { className: 'dsh-orb-mesh-approval-box' },
                text.mesh.approvalFallback,
                h('br'),
                h('code', { className: 'dsh-orb-mesh-approval-url' }, approveUrl)),
          h('div', { className: 'dsh-orb-set-panel dsh-orb-mesh-panel-stack' },
            h('div', { className: 'dsh-orb-mesh-form-grid' },
              h('label', { className: 'dsh-orb-set-field' },
                h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.server),
                h('span', { className: 'dsh-orb-set-select-wrap' },
                  h('select', {
                    className: 'dsh-orb-set-input',
                    value: effectiveChoice,
                    disabled: busy,
                    onChange: (event) => { setServerChoice(event.target.value) },
                  },
                    defaultServer() === ''
                      ? h('option', { value: 'custom' }, text.mesh.customServerLabel)
                      : h('option', { value: 'default' }, `${text.mesh.defaultServerLabel} · ${defaultServer()}`),
                    defaultServer() === ''
                      ? null
                      : h('option', { value: 'custom' }, text.mesh.customServerLabel)))),
              h('label', { className: 'dsh-orb-set-field' },
                h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.name),
                h('input', {
                  className: 'dsh-orb-set-input dsh-orb-mesh-name-input',
                  value: name,
                  placeholder: text.mesh.namePlaceholder,
                  disabled: busy,
                  onChange: (event) => {
                    nameTouched.current = true
                    setName(event.target.value)
                  },
                }))),
            effectiveChoice === 'custom'
              ? h('label', { className: 'dsh-orb-set-field' },
                  h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.serverAddress),
                  h('input', {
                    className: 'dsh-orb-set-input dsh-orb-mesh-server-input',
                    value: customServer,
                    placeholder: text.mesh.serverAddressPlaceholder,
                    autoComplete: 'off',
                    spellCheck: false,
                    disabled: busy,
                    onChange: (event) => { setCustomServer(event.target.value) },
                  }))
              : null),
          h('div', { className: 'dsh-orb-mesh-card-foot' },
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-ghost',
              'aria-expanded': manual ? 'true' : 'false',
              onClick: () => { setManual(!manual) },
            }, text.mesh.manual)),
          manual
            ? h('div', { className: 'dsh-orb-mesh-manual' },
                h('div', { className: 'dsh-orb-mesh-manual-head' },
                  labelWithTip(text.mesh.pairing, 'mesh.manual', text.mesh.manualHint, { align: 'start' })),
                h('div', { className: 'dsh-orb-mesh-name-row' },
                  h('input', {
                    className: 'dsh-orb-set-input',
                    value: pairing,
                    placeholder: text.mesh.pairingPlaceholder,
                    autoComplete: 'off',
                    spellCheck: false,
                    disabled: busy,
                    onChange: (event) => { setPairing(event.target.value) },
                  }),
                  h('button', {
                    type: 'button',
                    className: 'dsh-orb-set-button dsh-orb-set-primary',
                    disabled: busy,
                    onClick: () => { void connect() },
                  }, busy ? text.mesh.connecting : text.mesh.connect)),
                h('details', { className: 'dsh-orb-mesh-manual-more' },
                  h('summary', null, text.mesh.manual),
                  h('div', { className: 'dsh-orb-mesh-manual-fields' },
                    h('label', { className: 'dsh-orb-set-field' },
                      h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.address),
                      h('input', {
                        className: 'dsh-orb-set-input',
                        value: address,
                        placeholder: text.mesh.addressPlaceholder,
                        disabled: busy,
                        onChange: (event) => { setAddress(event.target.value) },
                      })),
                    h('label', { className: 'dsh-orb-set-field' },
                      h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.code),
                      h('input', {
                        className: 'dsh-orb-set-input',
                        value: code,
                        placeholder: text.mesh.codePlaceholder,
                        disabled: busy,
                        onChange: (event) => { setCode(event.target.value) },
                      })),
                    h('label', { className: 'dsh-orb-set-field' },
                      h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.fingerprint),
                      h('input', {
                        className: 'dsh-orb-set-input',
                        value: fingerprint,
                        placeholder: text.mesh.fingerprintPlaceholder,
                        disabled: busy,
                        onChange: (event) => { setFingerprint(event.target.value) },
                      })))))
            : null))
      const onlineCount = state.nodes.filter((node) => node && node.online === true).length
      const pairedCard = snap === null || snap === undefined ? null : h('section', { className: 'dsh-orb-set-card' },
        cardHead('mesh', text.mesh.nav, null,
          h('span', { className: `dsh-orb-mesh-state is-${connection}` }, connectionLabel)),
        snap && snap.error
          ? h('p', { className: 'dsh-orb-set-error' }, snap.error)
          : null,
        h('div', { className: 'dsh-orb-set-card-body dsh-orb-mesh-card-stack' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-mesh-panel-stack' },
            h('dl', { className: 'dsh-orb-mesh-facts' },
              meshFact(text.mesh.server, snap.server && snap.server.url ? snap.server.url : '—', true),
              meshFact(text.mesh.fingerprintLabel, snap.server && snap.server.fp ? snap.server.fp : '—', true)),
            h('div', { className: 'dsh-orb-mesh-divider' }),
            h('div', { className: 'dsh-orb-mesh-name-row' },
              h('label', { className: 'dsh-orb-set-field' },
                h('span', { className: 'dsh-orb-set-field-label' }, text.mesh.localName),
                h('input', {
                  className: 'dsh-orb-set-input',
                  value: editName,
                  disabled: busy,
                  onChange: (event) => { setEditName(event.target.value) },
                })),
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button',
                disabled: busy || editName.trim() === '',
                onClick: () => { void saveName() },
              }, text.mesh.saveName))),
          h('div', { className: 'dsh-orb-set-panel' },
            h('div', { className: 'dsh-orb-mesh-devices-head' },
              labelWithTip(text.mesh.devices, 'mesh.devices', text.mesh.devicesHint, { align: 'start' }),
              h('span', { className: 'dsh-orb-mesh-pill' },
                text.mesh.devicesOnlineCount
                  .replace('{online}', String(onlineCount))
                  .replace('{total}', String(state.nodes.length)))),
            h('div', { className: 'dsh-orb-mesh-devices-list' },
              ...state.nodes.map((node) => meshDeviceRow(node, snap.node ? snap.node.nodeId : '', text)))),
          h('div', { className: 'dsh-orb-mesh-card-foot' },
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-primary',
              disabled: busy,
              onClick: () => { void openMeshWindow() },
            }, text.mesh.openWindow),
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-ghost dsh-orb-mesh-danger-btn',
              disabled: busy,
              onClick: () => { void unpair() },
            }, text.mesh.unpair))))

      async function saveDropPref(patch) {
        if (busy) return
        setBusy(true); setActionError(''); setNotice('')
        try {
          await meshCall('/prefs', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(patch),
          })
          if (patch.receiveDir !== undefined) dropDirTouched.current = false
          setNotice(text.mesh.dropSaved)
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      async function pickDropDirectory() {
        if (busy || pickingDropDir) return
        setPickingDropDir(true); setActionError(''); setNotice('')
        try {
          const response = await request('/.dsh-orb/workspace/pick', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: '{}',
          })
          const picked = response && typeof response.path === 'string' ? response.path.trim() : ''
          if (picked !== '') {
            dropDirTouched.current = true
            setDropDirDraft(picked)
            await saveDropPref({ receiveDir: picked })
          }
        } catch (cause) {
          const code = cause instanceof Error ? cause.message : String(cause)
          setActionError(code === 'workspace-picker-unavailable' ? text.mesh.dropPickUnavailable : (text.workspacePickFailed || code))
        } finally {
          setPickingDropDir(false)
        }
      }

      async function saveMemoryPref(patch) {
        if (busy) return
        setBusy(true); setActionError(''); setNotice('')
        try {
          await meshCall('/memory/prefs', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(patch),
          })
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      async function triggerMemorySync() {
        if (busy) return
        setBusy(true); setActionError(''); setNotice('')
        try {
          await meshCall('/memory/sync', { method: 'POST' })
          setNotice(text.mesh.memorySynced)
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      async function saveBackupPref(patch) {
        if (busy) return
        setBusy(true); setActionError(''); setNotice('')
        try {
          await meshCall('/backup/prefs', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(patch),
          })
          setNotice(text.mesh.backupSaved)
          await load()
        } catch (error) {
          setActionError(meshErrorMessage(error.code, error.body, text, pairing))
        } finally {
          setBusy(false)
        }
      }

      const dropPrefs = state.prefs || { dropEnabled: true, receiveDir: '', defaultReceiveDir: '', effectiveReceiveDir: '' }
      const dropOn = dropPrefs.dropEnabled !== false
      const effectiveDropDir = (typeof dropPrefs.effectiveReceiveDir === 'string' && dropPrefs.effectiveReceiveDir.trim() !== '')
        ? dropPrefs.effectiveReceiveDir
        : (dropPrefs.receiveDir || dropPrefs.defaultReceiveDir || '')
      const dropSubtitle = dropOn
        ? text.mesh.dropOnIntro.replace('{dir}', effectiveDropDir || '-')
        : text.mesh.dropOffIntro

      const dropCard = h('section', { className: 'dsh-orb-set-card' },
        cardHead('drop', text.mesh.dropTitle, dropSubtitle,
          toggleHead(text, dropOn, text.mesh.dropEnabled, busy, (enabled) => { void saveDropPref({ dropEnabled: enabled }) }),
          helpTip('drop.main', text.mesh.dropEnabledHint, text.mesh.dropTitle, 'start')),
        h('div', { className: 'dsh-orb-set-card-body dsh-orb-mesh-card-stack' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-mesh-panel-stack' },
            h('div', { className: 'dsh-orb-mesh-name-row' },
              h('label', { className: 'dsh-orb-set-field' },
                labelWithTip(text.mesh.dropReceiveDir, 'drop.dir', text.mesh.dropReceiveDirHint, { align: 'start' }),
                h('input', {
                  className: 'dsh-orb-set-input dsh-orb-mesh-mono',
                  value: dropDirDraft,
                  placeholder: dropPrefs.defaultReceiveDir || text.mesh.dropReceiveDirPlaceholder,
                  disabled: busy || pickingDropDir,
                  onChange: (event) => {
                    dropDirTouched.current = true
                    setDropDirDraft(event.target.value)
                  },
                })),
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button',
                disabled: busy || pickingDropDir,
                onClick: () => { void pickDropDirectory() },
              }, pickingDropDir ? text.mesh.dropPicking : text.mesh.dropPickFolder))),
          h('div', { className: 'dsh-orb-mesh-card-foot' },
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button',
              disabled: busy,
              onClick: () => { void saveDropPref({ receiveDir: '' }) },
            }, text.mesh.dropReset),
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-primary',
              disabled: busy,
              onClick: () => { void saveDropPref({ receiveDir: dropDirDraft.trim() }) },
            }, text.mesh.dropSave))))

      const mem = state.memory
      const memPrefs = (mem && mem.prefs) || { enabled: true, offlineMailboxEnabled: false, smartPeekEnabled: true, incognito: false }
      const bk = state.backup
      const bkPrefs = (bk && bk.prefs) || { enabled: false, targetNodeId: '', backupDir: '', maxFileBytes: 100 * 1024 * 1024, quotaBytes: 10 * 1024 * 1024 * 1024 }
      const selfId = snap && snap.node ? snap.node.nodeId : ''
      const backupPeers = state.nodes.filter((n) => n && n.self !== true && n.nodeId !== selfId)

      const memOn = memPrefs.enabled !== false
      const bkOn = bkPrefs.enabled === true
      const selectedBackupNode = backupPeers.find((n) => n && n.nodeId === bkPrefs.targetNodeId)
      const memSubtitle = memOn
        ? (mem
          ? text.mesh.memoryStats.replace('{episodes}', String(mem.episodeCount || 0)).replace('{facts}', String(mem.factCount || 0))
            + (mem.lastSyncAt ? ` · ${new Date(mem.lastSyncAt).toLocaleString()}` : '')
          : text.mesh.memoryOnIntro)
        : text.mesh.memoryOffIntro
      const bkUsageText = bk
        ? text.mesh.backupUsage
            .replace('{count}', String(bk.localFileCount || 0))
            .replace('{used}', String(Math.round((bk.localUsedBytes || 0) / (1024 * 1024))))
        : ''
      const bkSubtitle = bkOn
        ? (selectedBackupNode
          ? text.mesh.backupTargetSummary.replace('{name}', `${selectedBackupNode.name} (${selectedBackupNode.online ? text.mesh.online : text.mesh.offline})`)
          : text.mesh.backupTargetUnset)
        : text.mesh.backupOffIntro

      const memoryCard = h('section', { className: 'dsh-orb-set-card' },
        cardHead('memory', text.mesh.memoryTitle, memSubtitle,
          toggleHead(text, memOn, text.mesh.memoryEnabled, busy, (enabled) => { void saveMemoryPref({ enabled }) }),
          [
            helpTip('memory.main', text.mesh.memoryEnabledHint, text.mesh.memoryTitle, 'start'),
            memOn
              ? h('span', { className: `dsh-orb-mesh-pill${memPrefs.offlineMailboxEnabled ? ' is-accent' : ' is-safe'}` },
                  memPrefs.offlineMailboxEnabled ? text.mesh.memoryBadgeMailbox : text.mesh.memoryBadgeZero)
              : null,
          ]),
        memOn ? h('div', { className: 'dsh-orb-set-card-body dsh-orb-mesh-card-stack' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-mesh-setting-list' },
            h('div', { className: 'dsh-orb-mesh-setting-row' },
              labelWithTip(text.mesh.memoryMailbox, 'memory.mailbox', text.mesh.memoryMailboxHint, { align: 'start' }),
              h('div', { className: 'dsh-orb-set-panel-switch' },
                h('span', { className: 'dsh-orb-set-panel-state' }, memPrefs.offlineMailboxEnabled ? text.voiceOn : text.voiceOff),
                h(Toggle, {
                  checked: memPrefs.offlineMailboxEnabled === true,
                  label: text.mesh.memoryMailbox,
                  disabled: busy,
                  onChange: (enabled) => { void saveMemoryPref({ offlineMailboxEnabled: enabled }) },
                }))),
            h('div', { className: 'dsh-orb-mesh-setting-row' },
              labelWithTip(text.mesh.memorySmartPeek, 'memory.smartpeek', text.mesh.memorySmartPeekHint, { align: 'start' }),
              h('div', { className: 'dsh-orb-set-panel-switch' },
                h('span', { className: 'dsh-orb-set-panel-state' }, memPrefs.smartPeekEnabled ? text.voiceOn : text.voiceOff),
                h(Toggle, {
                  checked: memPrefs.smartPeekEnabled === true,
                  label: text.mesh.memorySmartPeek,
                  disabled: busy,
                  onChange: (enabled) => { void saveMemoryPref({ smartPeekEnabled: enabled }) },
                })))),
          h('div', { className: 'dsh-orb-mesh-card-foot is-start' },
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-primary',
              disabled: busy,
              onClick: () => { void openMeshWindow('memory') },
            }, text.mesh.memoryOpen),
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button',
              disabled: busy,
              onClick: () => { void triggerMemorySync() },
            }, text.mesh.memorySyncNow),
            helpTip('memory.open', text.mesh.memoryOpenHint, text.mesh.memoryOpen, 'start'))) : null)

      const backupCard = h('section', { className: 'dsh-orb-set-card' },
        cardHead('backup', text.mesh.backupTitle, bkSubtitle,
          toggleHead(text, bkOn, text.mesh.backupEnabled, busy, (enabled) => { void saveBackupPref({ enabled }) }),
          helpTip('backup.main', text.mesh.backupEnabledHint, text.mesh.backupTitle, 'start')),
        bkOn ? h('div', { className: 'dsh-orb-set-card-body dsh-orb-mesh-card-stack' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-mesh-panel-stack' },
            h('label', { className: 'dsh-orb-set-field' },
              labelWithTip(text.mesh.backupTarget, 'backup.target', text.mesh.backupTargetHint, { align: 'start' }),
              h('span', { className: 'dsh-orb-set-select-wrap' },
                h('select', {
                  className: 'dsh-orb-set-input',
                  value: bkPrefs.targetNodeId || '',
                  disabled: busy,
                  onChange: (event) => { void saveBackupPref({ targetNodeId: event.target.value }) },
                },
                  h('option', { value: '' }, text.mesh.backupTargetNone),
                  ...backupPeers.map((node) => h('option', { key: node.nodeId, value: node.nodeId },
                    `${node.name} (${node.online ? text.mesh.online : text.mesh.offline})`))))),
            h('label', { className: 'dsh-orb-set-field' },
              labelWithTip(text.mesh.backupDir, 'backup.dir', text.mesh.backupDirHint, { align: 'start' }),
              h('input', {
                className: 'dsh-orb-set-input dsh-orb-mesh-mono',
                value: backupDirDraft,
                disabled: busy,
                onChange: (event) => { setBackupDirDraft(event.target.value) },
              })),
            h('div', { className: 'dsh-orb-mesh-form-grid' },
              h('label', { className: 'dsh-orb-set-field' },
                labelWithTip(text.mesh.backupMaxFile, 'backup.maxfile', text.mesh.backupMaxFileHint, { align: 'start' }),
                h('input', {
                  className: 'dsh-orb-set-input',
                  type: 'number',
                  min: 1,
                  max: 500,
                  value: backupMaxMb,
                  disabled: busy,
                  onChange: (event) => { setBackupMaxMb(event.target.value) },
                })),
              h('label', { className: 'dsh-orb-set-field' },
                labelWithTip(text.mesh.backupQuota, 'backup.quota', text.mesh.backupQuotaHint, { align: 'end' }),
                h('input', {
                  className: 'dsh-orb-set-input',
                  type: 'number',
                  min: 1,
                  max: 500,
                  value: backupQuotaGb,
                  disabled: busy,
                  onChange: (event) => { setBackupQuotaGb(event.target.value) },
                })))),
          h('div', { className: 'dsh-orb-mesh-card-foot' },
            bkUsageText ? h('span', { className: 'dsh-orb-mesh-usage' }, bkUsageText) : h('span', null),
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-primary',
              disabled: busy,
              onClick: () => {
                void saveBackupPref({
                  backupDir: backupDirDraft.trim(),
                  maxFileBytes: Math.max(1, Number(backupMaxMb) || 100) * 1024 * 1024,
                  quotaBytes: Math.max(1, Number(backupQuotaGb) || 10) * 1024 * 1024 * 1024,
                })
              },
            }, text.mesh.backupSave))) : null)

      const auditCard = h('section', { className: 'dsh-orb-set-card' },
        cardHead('audit', text.mesh.auditTitle, null,
          h('div', { className: 'dsh-orb-set-head-control' },
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button',
              disabled: busy,
              onClick: () => { void openMeshWindow('audit') },
            }, text.mesh.auditOpen)),
          helpTip('audit.main', text.mesh.auditHint, text.mesh.auditTitle, 'start')),
        h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-mesh-audit-panel' },
            state.audit.length === 0
              ? h('p', { className: 'dsh-orb-mesh-audit-empty' }, text.mesh.auditEmpty)
              : h('div', { className: 'dsh-orb-mesh-audit-list' },
                  ...state.audit.map((entry) => h('div', { className: 'dsh-orb-mesh-audit-row', key: entry.id },
                    h('span', { className: `dsh-orb-mesh-dir${entry.direction === 'outbound' ? ' is-out' : ' is-in'}` },
                      `${entry.direction === 'outbound' ? '→' : '←'} ${entry.peerDeviceName || entry.peerNodeId}`),
                    h('span', { className: 'dsh-orb-mesh-audit-purpose' }, String(entry.purpose || '')),
                    h('span', { className: 'dsh-orb-mesh-audit-time' }, new Date(entry.timestamp).toLocaleString())))))))

      return h('div', { className: 'dsh-orb-set dsh-orb-mesh' },
        h('header', { className: 'dsh-orb-set-hero' },
          h('span', { className: 'dsh-orb-set-hero-icon', 'aria-hidden': 'true' }, orbIcon('mesh')),
          h('div', { className: 'dsh-orb-set-hero-text' },
            h('h2', { className: 'dsh-orb-set-title' }, text.mesh.nav),
            h('p', { className: 'dsh-orb-set-intro' }, text.mesh.intro)),
        ),
        state.status === 'loading'
          ? h('p', { className: 'dsh-orb-mesh-note', role: 'status' }, text.mesh.loading)
          : null,
        state.status === 'error' && snap === null
          ? h('div', { className: 'dsh-orb-mesh-load-error' },
              h('p', { className: 'dsh-orb-set-error', role: 'alert' }, `${text.mesh.loadError} ${state.error}`),
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button',
                disabled: busy,
                onClick: () => {
                  setState((prev) => ({ ...prev, status: 'loading', error: '' }))
                  void load()
                },
              }, text.mesh.retry))
          : null,
        state.error && snap !== null
          ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, state.error)
          : null,
        actionError
          ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, actionError)
          : null,
        notice
          ? h('p', { className: 'dsh-orb-set-banner', role: 'status' }, notice)
          : null,
        // The access log outlives pairing: after unpair the user must still be
        // able to audit what had already happened on this machine.
        snap === null ? null : h(React.Fragment, null, paired ? pairedCard : pairCard, paired ? dropCard : null, paired ? memoryCard : null, paired ? backupCard : null, auditCard))
    }

    function OrbSettingsSection(props) {
      const openMeshSettings = props && typeof props.openMeshSettings === 'function' ? props.openMeshSettings : undefined
      const text = copy()
      // Re-render when the app's locale changes (<html lang>), so every copy()
      // call in this section re-evaluates against the new language.
      const [, bumpLocale] = React.useState(0)
      React.useEffect(() => {
        if (typeof MutationObserver !== 'function' || !document.documentElement) return undefined
        const observer = new MutationObserver(() => { bumpLocale((count) => count + 1) })
        observer.observe(document.documentElement, { attributeFilter: ['lang'] })
        return () => { observer.disconnect() }
      }, [])
      const [state, setState] = React.useState({
        status: 'loading',
        error: '',
        snapshot: null,
        catalog: { groups: [] },
        busy: false,
        avatarError: '',
        /** Size of the file that failed the check, 0 when only the host knows it. */
        avatarSize: 0,
      })

      // Responses overtake each other: a focus-triggered load, a poll, and a save can all be
      // in flight. Every request takes a ticket, and a GET only lands while it is still the
      // newest request in line and no save has settled since it was sent — a stale GET can
      // neither undo a save nor be trusted for state the host changed after answering it.
      // Refs, not locals: the component body re-runs on every render, so a `let` here would
      // give the mount/poll closures and the click handlers different counters.
      const requestSeq = React.useRef(0)
      const saveSeq = React.useRef(0)
      const settledSaves = React.useRef(0)
      const openSaves = React.useRef(0)

      /** Place in line for one request, plus the save count it was sent with. */
      function takeTicket(isSave) {
        const ticket = { seq: ++requestSeq.current, saves: settledSaves.current, save: 0 }
        if (isSave) {
          openSaves.current += 1
          ticket.save = ++saveSeq.current
        }
        return ticket
      }

      /** Apply a GET response, unless a newer request started or a save settled after it. */
      function applyGet(ticket, next) {
        if (ticket.seq !== requestSeq.current || ticket.saves !== settledSaves.current) return
        setState(next)
      }

      /**
       * Settle a save: only the newest save that started writes its snapshot, and the
       * fieldset is re-enabled once no save is left in flight — even when this response
       * lost the race and was dropped.
       */
      function settleSave(ticket, next) {
        settledSaves.current += 1
        openSaves.current -= 1
        if (ticket.save === saveSeq.current) setState(next)
        if (openSaves.current <= 0) {
          openSaves.current = 0
          setState((prev) => (prev.busy ? { ...prev, busy: false } : prev))
        }
      }

      async function load() {
        const ticket = takeTicket(false)
        setState((prev) => ({ ...prev, status: prev.snapshot ? prev.status : 'loading', error: '', avatarError: '', avatarSize: 0 }))
        try {
          const [snapshot, catalog] = await Promise.all([
            request('/.dsh-orb/settings'),
            request('/.dsh-orb/models'),
          ])
          applyGet(ticket, { status: 'ready', error: '', snapshot, catalog: catalog || { groups: [] }, busy: false, avatarError: '', avatarSize: 0 })
        } catch (error) {
          applyGet(ticket, (prev) => ({
            ...prev,
            status: 'error',
            busy: false,
            error: error instanceof Error ? error.message : String(error),
          }))
        }
      }

      React.useEffect(() => {
        void load()
        const onFocus = () => { void load() }
        window.addEventListener?.('focus', onFocus)
        return () => { window.removeEventListener?.('focus', onFocus) }
      }, [])

      // An install runs for minutes inside the host; the page polls it instead of holding a request open.
      // `installing` is polled too: the host clears it when the waited install finishes, and a
      // page that only polled `updating` would keep telling the user not to quit.
      const installing = state.snapshot?.update?.updating === true || state.snapshot?.update?.installing === true
      React.useEffect(() => {
        if (!installing) return undefined
        const timer = setInterval(() => { void refreshUpdate() }, 2000)
        return () => { clearInterval(timer) }
      }, [installing])

      // The first launch prepares the helper runtime inside the host; poll until
      // the ball lands or the failure surfaces, so the waiting line tracks it.
      const preparing = typeof state.snapshot?.helperPhase === 'string' && state.snapshot.helperPhase !== ''
      React.useEffect(() => {
        if (!preparing) return undefined
        const timer = setInterval(() => { void refreshSettings() }, 2000)
        return () => { clearInterval(timer) }
      }, [preparing])

      const voiceModels = state.snapshot && state.snapshot.voiceModels
      const voiceDownloading = Boolean(voiceModels && ['wake', 'tts', 'asr'].some((kind) => voiceModels[kind] && voiceModels[kind].downloading))
      React.useEffect(() => {
        if (!voiceDownloading) return undefined
        const timer = setInterval(() => { void refreshSettings() }, 1000)
        return () => { clearInterval(timer) }
      }, [voiceDownloading])

      async function refreshSettings() {
        const ticket = takeTicket(false)
        try {
          const snapshot = await request('/.dsh-orb/settings')
          applyGet(ticket, (prev) => prev.snapshot ? { ...prev, snapshot } : prev)
        } catch {
          // Keep the last known state; the next poll or a page reload tries again.
        }
      }

      async function refreshUpdate() {
        const ticket = takeTicket(false)
        try {
          const update = await request('/.dsh-orb/update')
          applyGet(ticket, (prev) => prev.snapshot ? { ...prev, snapshot: { ...prev.snapshot, update } } : prev)
        } catch {
          // Keep the last known state; the next poll or a page reload tries again.
        }
      }

      async function refreshHistory() {
        const ticket = takeTicket(false)
        try {
          const history = await request('/.dsh-orb/history')
          applyGet(ticket, (prev) => prev.snapshot ? { ...prev, snapshot: { ...prev.snapshot, history } } : prev)
        } catch {
          // Keep the last known state; the next poll or a page reload tries again.
        }
      }

      async function mutate(path, body, avatarError) {
        // This save outranks every GET already in flight (the confirm-dialog focus load, a
        // poll), and every GET sent before it settles.
        const ticket = takeTicket(true)
        setState((prev) => ({ ...prev, busy: true, avatarError: avatarError || '' }))
        try {
          const snapshot = await request(path, {
            method: 'POST',
            headers: body instanceof ArrayBuffer
              ? { 'content-type': 'application/octet-stream' }
              : { 'content-type': 'application/json' },
            body: body instanceof ArrayBuffer ? body : JSON.stringify(body),
          })
          settleSave(ticket, (prev) => ({ ...prev, status: 'ready', snapshot, busy: false, avatarError: '', avatarSize: 0 }))
          return snapshot
        } catch (error) {
          const code = error instanceof Error ? error.message : ''
          settleSave(ticket, (prev) => ({
            ...prev,
            busy: false,
            avatarError: code === 'too-large' || code === 'invalid-type' ? code : prev.avatarError,
            error: code === 'too-large' || code === 'invalid-type' ? '' : code,
            status: code === 'too-large' || code === 'invalid-type' ? prev.status : 'error',
          }))
          return undefined
        }
      }

      if (state.status === 'error' && !state.snapshot) {
        return h('div', { className: 'dsh-orb-set' },
          h('p', { className: 'dsh-orb-set-error', role: 'alert' }, `${text.error} ${state.error}`),
          h('button', { type: 'button', className: 'dsh-orb-set-button', onClick: () => { void load() } }, text.retry))
      }
      if (!state.snapshot) return h('div', { className: 'dsh-orb-set' }, h('p', null, text.nav))

      const snap = state.snapshot
      const disabled = !snap.supported || state.busy
      // A local check knows the file's size, so say it: "2.6 MB, over the 4 MB limit" is a
      // sentence; "too large" is a puzzle. Only a host-side 413 arrives without a size.
      const avatarMessage = state.avatarError === 'too-large'
        ? (state.avatarSize > 0 ? text.tooLargeSize : text.tooLarge)
          .replaceAll('{size}', megabytes(state.avatarSize))
          .replaceAll('{limit}', AVATAR_MAX_MB)
        : state.avatarError === 'invalid-type'
          ? text.invalidType
          : state.avatarError === 'unreadable'
            ? text.unreadable
            : ''
      return h('div', { className: 'dsh-orb-set' },
        h('header', { className: 'dsh-orb-set-hero' },
          h('span', { className: 'dsh-orb-set-hero-icon', 'aria-hidden': 'true' }, orbIcon('orb')),
          h('div', { className: 'dsh-orb-set-hero-text' },
            h('h2', { className: 'dsh-orb-set-title' }, text.nav),
            h('p', { className: 'dsh-orb-set-intro' }, text.intro))),
        state.status === 'error' && state.error
          ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, `${text.saveError} ${state.error}`)
          : null,
        snap.supported ? null : h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.linux),
        helperNotice(text, snap, disabled, mutate),
        snap.permissionFallback === true
          ? h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.permissionFallback)
          : null,
        // A monitor that cannot load (no accessibility grant, no native library) is the reason
        // the toolbar never appears, so it belongs next to the other startup warnings.
        snap.supported && snap.selectionAvailable === false
          ? h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.selectionUnavailable)
          : null,
        // Below the runtime wait/failure: an interrupted download is more urgent than release
        // notes. Above the update card because this note is the reason the user came to look.
        whatsNewNotice(text, snap, mutate),
        // Outside the fieldset: an update is worth offering even where the ball itself is off.
        updateCard(text, snap, mutate),
        h('fieldset', { className: 'dsh-orb-set-fields', disabled },
          card({
            icon: 'orb',
            title: text.ball,
            description: text.ballDescription,
            control: toggleHead(text, snap.ballEnabled === true, text.ball, disabled,
              (enabled) => { void mutate('/.dsh-orb/ball', { enabled }) }),
          }),
          avatarCard(text, snap, disabled, mutate, avatarMessage, (next) => setState((prev) => ({ ...prev, ...next }))),
          card({
            icon: 'agent',
            title: text.overlayTitle,
            description: text.overlayDescription,
            body: h('div', { className: 'dsh-orb-set-panel' }, h(ModelPicker, {
              label: text.overlayTitle,
              catalog: state.catalog,
              current: snap.overlay,
              disabled,
              onSelect: (selection) => { void mutate('/.dsh-orb/overlay-model', selection) },
            })),
          }),
          card({
            icon: 'background',
            title: text.backgroundTitle,
            description: text.backgroundDescription,
            body: h('div', { className: 'dsh-orb-set-panel' }, h(ModelPicker, {
              label: text.backgroundTitle,
              catalog: state.catalog,
              current: snap.background,
              disabled,
              onSelect: (selection) => { void mutate('/.dsh-orb/background-model', selection) },
            })),
          }),
          // Voice sits right after the two Agent cards: it is the other per-session choice
          // people come here to make, not a trailing detail of the coordinate and frame rows.
          h(VoiceCard, { text, snap, disabled, mutate }),
          card({
            icon: 'millifraction',
            title: text.millifractionTitle,
            description: text.millifractionDescription,
            control: toggleHead(text, snap.millifractionEnabled === true, text.millifractionToggle, disabled,
              (enabled) => {
                if (enabled === snap.millifractionEnabled) return
                if (!window.confirm(text.millifractionConfirm)) return
                void mutate('/.dsh-orb/millifraction', { enabled })
              }),
          }),
          card({
            icon: 'frame',
            title: text.frameTitle,
            description: text.frameDescription,
            control: toggleHead(text, snap.observationFrameEnabled !== false, text.frameToggle, disabled,
              (enabled) => {
                if (enabled === snap.observationFrameEnabled) return
                void mutate('/.dsh-orb/observation-frame', { enabled })
              }),
          }),
          // Sits with the other behaviour toggles: like the ribbon and the coordinate encoder,
          // this turns something the ball does outside its own panel on or off.
          card({
            icon: 'orb',
            title: text.selectionTitle,
            description: text.selectionDescription,
            control: toggleHead(text, snap.selectionEnabled === true, text.selectionToggle, disabled,
              (enabled) => { void mutate('/.dsh-orb/selection', { enabled }) }),
          }),
          h(LassoSatelliteCard, { text, snap, disabled, mutate }),
          h(IdleCard, { text, snap, mutate }),
          snap.tcc && snap.tcc.applicable ? tccCard(text, snap, disabled, mutate) : null),
        h(WorkspaceCard, { text, snap, refreshSettings }),
        h(HistoryCard, { text, snap, mutate, refreshHistory }),
        card({
          icon: 'mesh',
          title: text.meshCardTitle,
          description: text.meshCardDescription,
          control: h('button', {
            type: 'button',
            className: 'dsh-orb-set-button',
            onClick: () => { openMeshSettings?.() },
          }, text.meshCardOpen),
        }))
    }

    /** The shared card header: a tinted icon, a title with one line of explanation, an optional control. */
    function cardHead(icon, title, description, control, titleExtra) {
      return h('header', { className: 'dsh-orb-set-head' },
        h('span', { className: 'dsh-orb-set-head-icon', 'aria-hidden': 'true' }, orbIcon(icon)),
        h('div', { className: 'dsh-orb-set-head-text' },
          titleExtra
            ? h('h3', { className: 'dsh-orb-set-head-title-row' }, title, titleExtra)
            : h('h3', null, title),
          description ? h('p', null, description) : null),
        control || null)
    }

    /** A top-level switch with its state spelled out, exactly like the voice panels. */
    function toggleHead(text, checked, label, disabled, onChange) {
      return h('div', { className: 'dsh-orb-set-head-control' },
        h('span', { className: 'dsh-orb-set-head-state' }, checked ? text.voiceOn : text.voiceOff),
        h(Toggle, { checked, label, disabled, onChange }))
    }

    /**
     * One settings card: icon head, then either a single control on the head line or a
     * body below it. Modelled on the voice card so every row of this page reads alike.
     */
    function card(options) {
      return h('section', { className: `dsh-orb-set-card${options.className ? ` ${options.className}` : ''}` },
        cardHead(options.icon, options.title, options.description, options.control),
        options.body ? h('div', { className: 'dsh-orb-set-card-body' }, options.body) : null)
    }

    /** The avatar picker: the current picture and its two actions, then the shipped GIFs. */
    function avatarCard(text, snap, disabled, mutate, avatarMessage, onAvatarError) {
      return h('section', { className: 'dsh-orb-set-card' },
        cardHead('avatar', text.avatarTitle, text.avatarDescription.replaceAll('{limit}', AVATAR_MAX_MB)),
        h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-avatar-row' },
            h('div', { className: 'dsh-orb-set-avatar-frame' },
              h('img', { className: 'dsh-orb-set-avatar', src: snap.avatarUrl, alt: text.avatarAlt })),
            h('div', { className: 'dsh-orb-set-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button dsh-orb-set-primary',
                disabled,
                onClick: () => {
                  const input = document.createElement('input')
                  input.type = 'file'
                  input.accept = 'image/gif,image/png,image/webp,.gif,.png,.webp'
                  input.onchange = () => {
                    const file = input.files && input.files[0]
                    if (!file) return
                    if (file.size > AVATAR_MAX_BYTES) {
                      onAvatarError({ avatarError: 'too-large', avatarSize: file.size })
                      return
                    }
                    // A failed read used to vanish into the void: no request, no message,
                    // nothing on the ball. Say so instead.
                    void file.arrayBuffer().then(
                      (bytes) => mutate('/.dsh-orb/avatar', bytes),
                      () => { onAvatarError({ avatarError: 'unreadable', avatarSize: 0 }) },
                    )
                  }
                  input.click()
                },
              }, text.chooseImage),
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button dsh-orb-set-ghost',
                disabled,
                onClick: () => { void mutate('/.dsh-orb/avatar/restore', {}) },
              }, text.restoreDefault))),
          avatarMessage ? h('p', { className: 'dsh-orb-set-error dsh-orb-set-avatar-error', role: 'alert' }, avatarMessage) : null,
          presetGallery(text, snap, disabled, mutate)))
    }

    /**
     * Why the ball is not on screen yet: preparing (first-launch runtime), or failed with an
     * action that starts the work over. Nothing shows while a ball is up or the ball is off.
     *
     * The notice is deliberately loud. A quiet grey line in this page is what users walked past:
     * the failure colour follows a title and a filled button, and the waiting tone keeps its
     * own action so an interrupted first download can be restarted without leaving the page.
     */
    function helperNotice(text, snap, disabled, mutate) {
      if (snap.ballEnabled === false) return null
      const retryBall = () => {
        // POST the toggle's own value: the host restarts the helper and grants
        // a fresh download budget.
        void mutate('/.dsh-orb/ball', { enabled: true })
      }
      const redownload = () => {
        // Cancels the attempt in flight, clears what an interrupted one left behind, and
        // downloads again — no app restart, no waiting out a backoff.
        void mutate('/.dsh-orb/runtime/redownload', {})
      }
      if (snap.helperError === 'helper-exited') {
        return runtimeNotice(text.helperFailedTitle, text.helperFailed, 'error', text.retry, disabled, retryBall)
      }
      if (snap.helperError === 'runtime-download') {
        return runtimeNotice(text.runtimeFailedTitle, text.runtimeFailed, 'error', text.redownload, disabled, redownload)
      }
      if (typeof snap.helperPhase === 'string' && snap.helperPhase !== '') {
        return runtimeNotice(text.runtimePreparingTitle, text.runtimePreparing, 'wait', text.redownload, disabled, redownload)
      }
      return null
    }

    /**
     * One runtime notice: tone mark, title, body, and a filled action button on the same row.
     * The button is the point of the block, so it is a primary button, not the ghost one this
     * page used to render underneath the sentence.
     */
    function runtimeNotice(title, body, tone, action, disabled, onClick) {
      return h('section', {
        className: `dsh-orb-set-notice is-${tone}`,
        role: tone === 'error' ? 'alert' : 'status',
      },
        h('span', { className: 'dsh-orb-set-notice-mark', 'aria-hidden': 'true' }, tone === 'error' ? '!' : null),
        h('div', { className: 'dsh-orb-set-notice-main' },
          h('h3', { className: 'dsh-orb-set-notice-title' }, title),
          h('p', { className: 'dsh-orb-set-notice-body' }, body)),
        h('button', { type: 'button', className: 'dsh-orb-set-notice-action', disabled, onClick }, action))
    }

    /**
     * The one-time release note. The host decides whether this profile still needs it;
     * the page owns the localized copy and only draws it when that copy names the same note.
     * Both the corner × and the "Got it" button go through the same dismiss route.
     */
    function whatsNewNotice(text, snap, mutate) {
      const note = snap.supported && text.whatsNew && snap.whatsNew && text.whatsNew.id === snap.whatsNew.id
        ? text.whatsNew
        : null
      if (!note) return null
      const dismiss = () => { void mutate('/.dsh-orb/whats-new/dismiss', { id: note.id }) }
      return h('section', {
        className: 'dsh-orb-set-notice is-info dsh-orb-set-whats-new',
        role: 'region',
        'aria-labelledby': 'dsh-orb-set-whats-new-title',
      },
        h('span', { className: 'dsh-orb-set-notice-mark', 'aria-hidden': 'true' }, '✦'),
        h('div', { className: 'dsh-orb-set-notice-main' },
          h('div', { className: 'dsh-orb-set-whats-new-head' },
            h('h3', { className: 'dsh-orb-set-notice-title', id: 'dsh-orb-set-whats-new-title' }, note.title),
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-whats-new-close',
              'aria-label': note.close,
              title: note.close,
              onClick: dismiss,
            }, '×')),
          h('p', { className: 'dsh-orb-set-notice-body' }, note.lead),
          h('ul', { className: 'dsh-orb-set-whats-new-list' },
            note.items.map((item, index) => h('li', { key: index }, item))),
          h('div', { className: 'dsh-orb-set-whats-new-foot' },
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-notice-action dsh-orb-set-whats-new-known',
              onClick: dismiss,
            }, note.dismiss))))
    }

    /** Current version, the newest published one, and the one-click upgrade. */
    function updateCard(text, snap, mutate) {
      const update = snap.update
      // No version means an unknown install layout (a source checkout): stay out of the way.
      if (!update || !update.currentVersion) return null
      const installed = update.installedVersion || update.currentVersion
      const control = update.available
        ? h('button', {
          type: 'button',
          className: 'dsh-orb-set-button dsh-orb-set-primary',
          disabled: update.updating,
          onClick: () => { void mutate('/.dsh-orb/update/install', {}) },
        }, update.updating ? text.updating.replaceAll('{version}', update.latestVersion || installed) : text.updateNow)
        : h('button', {
          type: 'button',
          className: 'dsh-orb-set-button dsh-orb-set-ghost',
          disabled: update.checking,
          onClick: () => { void mutate('/.dsh-orb/update/check', {}) },
        }, update.checking ? text.updateChecking : text.updateCheck)
      const allowBuilds = update.error === 'build-blocked' && Array.isArray(update.pendingBuilds) && update.pendingBuilds.length > 0
        ? h('button', {
          type: 'button',
          className: 'dsh-orb-set-button dsh-orb-set-primary dsh-orb-set-update-builds',
          onClick: () => { void mutate('/.dsh-orb/update/install', { approvedBuilds: update.pendingBuilds }) },
        }, text.updateAllowBuilds)
        : null
      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-update' },
        cardHead('update',
          text.updateTitle,
          text.updateCurrent.replaceAll('{version}', installed),
          h('div', { className: 'dsh-orb-set-head-control' }, control)),
        updateNotice(text, snap, update),
        allowBuilds,
        h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-panel' },
            h('div', { className: 'dsh-orb-set-panel-row' },
              h('div', { className: 'dsh-orb-set-panel-text' },
                h('h4', null, text.updateAuto),
                h('p', null, text.updateAutoDescription)),
              h('div', { className: 'dsh-orb-set-panel-switch' },
                h('span', { className: 'dsh-orb-set-panel-state' }, update.autoCheck === true ? text.voiceOn : text.voiceOff),
                h(Toggle, {
                  checked: update.autoCheck === true,
                  label: text.updateAuto,
                  disabled: false,
                  onChange: (enabled) => { void mutate('/.dsh-orb/update/auto', { enabled }) },
                })))),
          update.canUpdate ? null : h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.updateManual)))
    }

    function updateNotice(text, snap, update) {
      if (update.updating) {
        return h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.updating.replaceAll('{version}', update.latestVersion || update.installedVersion))
      }
      if (update.error) {
        const detail = update.error === 'network'
          ? text.updateOffline
          : update.error === 'build-blocked'
            ? text.updateBuildBlocked
            : update.error === 'already-installed'
              ? text.updateAlreadyInstalled
              : update.error
        return h('p', { className: 'dsh-orb-set-error', role: 'alert' }, `${text.updateFailed}${detail}`)
      }
      if (update.installing) {
        const app = snap.tcc && snap.tcc.appName ? snap.tcc.appName : 'DeepSeek Harness'
        return h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.updateInstalling
          .replaceAll('{name}', app))
      }
      if (update.deferred) {
        const app = snap.tcc && snap.tcc.appName ? snap.tcc.appName : 'DeepSeek Harness'
        return h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.updateDeferred
          .replaceAll('{version}', update.latestVersion || '')
          .replaceAll('{name}', app))
      }
      if (update.restartRequired) {
        const app = snap.tcc && snap.tcc.appName ? snap.tcc.appName : 'DeepSeek Harness'
        return h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.updateDone
          .replaceAll('{version}', update.installedVersion)
          .replaceAll('{name}', app))
      }
      if (update.available) {
        return h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.updateAvailable
          .replaceAll('{version}', update.latestVersion))
      }
      return null
    }

    /**
     * The Agent workspace is the cwd new floating-ball sessions are created in. Switching
     * never moves the old directory: only the pointer in this profile changes.
     */
    function WorkspaceCard({ text, snap, refreshSettings }) {
      const workspace = snap.workspace
      const [busy, setBusy] = React.useState(false)
      const [picking, setPicking] = React.useState(false)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [dialog, setDialog] = React.useState(null)
      if (!workspace || !workspace.path) return null

      function workspaceError(code) {
        if (code === 'workspace-running') return text.workspaceRunning
        if (code === 'workspace-not-empty') return text.workspaceNotEmpty
        if (code === 'workspace-not-found') return text.workspaceNotFound
        if (code === 'workspace-not-directory') return text.workspaceNotDirectory
        if (code === 'workspace-not-readable') return text.workspaceNotReadable
        if (code === 'workspace-create-failed') return text.workspaceCreateFailed
        if (code === 'workspace-invalid-path' || code === 'workspace-not-absolute') return text.workspaceInvalidPath
        if (code === 'workspace-unavailable') return text.workspaceUnavailable
        return code || text.workspaceCreateFailed
      }

      async function pickDirectory() {
        if (busy || picking || dialog) return
        setPicking(true)
        setError('')
        setNotice('')
        try {
          const response = await request('/.dsh-orb/workspace/pick', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: '{}',
          })
          const picked = response && typeof response.path === 'string' ? response.path : ''
          if (picked !== '' && picked !== workspace.path) setDialog({ path: picked, restore: false })
        } catch (cause) {
          const code = cause instanceof Error ? cause.message : String(cause)
          setError(code === 'workspace-picker-unavailable' ? text.workspacePickerUnavailable : text.workspacePickFailed)
        } finally {
          setPicking(false)
        }
      }

      function beginDefault() {
        setError('')
        setNotice('')
        setDialog({ path: workspace.defaultPath, restore: true })
      }

      function cancelDialog() {
        if (busy) return
        setDialog(null)
        setError('')
      }

      async function applyDialog() {
        if (!dialog || busy) return
        setBusy(true)
        setError('')
        try {
          await request('/.dsh-orb/workspace', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ path: dialog.path }),
          })
          setDialog(null)
          setNotice(text.workspaceChanged)
          await refreshSettings()
        } catch (cause) {
          const code = cause instanceof Error ? cause.message : String(cause)
          setDialog((prev) => prev ? { ...prev, error: workspaceError(code) } : prev)
        } finally {
          setBusy(false)
        }
      }

      function workspaceDialog() {
        if (!dialog) return null
        return h('div', {
          className: 'dsh-orb-set-dialog-backdrop',
          onClick: (event) => { if (event.target === event.currentTarget && !busy) cancelDialog() },
        },
          h('div', {
            className: 'dsh-orb-set-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': text.workspaceDialogTitle,
          },
            h('h3', null, text.workspaceDialogTitle),
            h('p', null, text.workspaceDialogBody
              .replaceAll('{old}', workspace.path)
              .replaceAll('{new}', dialog.path)),
            h('p', { className: 'dsh-orb-set-muted' }, text.workspaceDialogKeep),
            dialog.error ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, dialog.error) : null,
            h('div', { className: 'dsh-orb-set-dialog-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button dsh-orb-set-ghost',
                autoFocus: true,
                disabled: busy,
                onClick: cancelDialog,
              }, text.workspaceDialogCancel),
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-button dsh-orb-set-primary',
                disabled: busy,
                onClick: () => { void applyDialog() },
              }, busy ? text.workspaceChanging : text.workspaceDialogConfirm))))
      }

      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-workspace' },
        cardHead('folder', text.workspaceTitle, text.workspaceDescription),
        h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-set-workspace-panel' },
            h('div', { className: 'dsh-orb-set-workspace-top' },
              h('p', { className: 'dsh-orb-set-muted dsh-orb-set-workspace-path' },
                `${text.workspaceCurrent}${workspace.path}${workspace.custom ? `（${text.workspaceCustom}）` : `（${text.workspaceDefault}）`}`),
              h('span', { className: `dsh-orb-set-badge${workspace.custom ? ' is-custom' : ''}` },
                workspace.custom ? text.workspaceCustom : text.workspaceDefault)),
            h('div', { className: 'dsh-orb-set-workspace-controls' },
              h('button', {
                type: 'button',
                className: 'dsh-orb-set-path',
                title: text.workspacePick,
                disabled: busy || picking || dialog !== null,
                onClick: () => { void pickDirectory() },
              }, workspace.path),
              h('div', { className: 'dsh-orb-set-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-orb-set-button dsh-orb-set-ghost',
                  disabled: busy || picking || !workspace.custom,
                  onClick: beginDefault,
                }, text.workspaceUseDefault),
                h('button', {
                  type: 'button',
                  className: 'dsh-orb-set-button dsh-orb-set-primary dsh-orb-set-pick',
                  title: text.workspacePick,
                  'aria-label': text.workspacePick,
                  disabled: busy || picking || dialog !== null,
                  onClick: () => { void pickDirectory() },
                }, picking ? text.workspacePicking : text.workspacePick))),
            error ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, error) : null,
            notice ? h('p', { className: 'dsh-orb-set-muted', role: 'status' }, notice) : null),
          workspaceDialog()))
    }

    /** Retention choices shared with the Host's accepted values. */
    const HISTORY_RETENTION_DAYS = [0, 1, 7, 14, 30, 60]

    /**
     * Old floating-ball conversations. A select is the whole control: choosing a
     * finite window previews and confirms, then saves the policy and starts the
     * cleanup; choosing forever saves a zero policy and deletes nothing.
     */
    function HistoryCard({ text, snap, mutate, refreshHistory }) {
      const history = snap.history
      const current = history && HISTORY_RETENTION_DAYS.includes(history.retentionDays)
        ? String(history.retentionDays)
        : '0'
      const [choice, setChoice] = React.useState(current)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [dialog, setDialog] = React.useState(null)
      const scanRef = React.useRef(0)
      const abortRef = React.useRef(null)
      React.useEffect(() => {
        if (!history || history.cleaning !== true) return undefined
        const timer = setInterval(() => { void refreshHistory() }, 2000)
        return () => { clearInterval(timer) }
      }, [history && history.cleaning])
      React.useEffect(() => () => {
        scanRef.current += 1
        abortRef.current?.abort()
      }, [])
      React.useEffect(() => {
        if (!dialog) return undefined
        const onKey = (event) => {
          if (event.key === 'Escape') {
            setDialog(null)
            setChoice(current)
          }
        }
        window.addEventListener('keydown', onKey)
        return () => { window.removeEventListener('keydown', onKey) }
      }, [dialog, current])
      if (!history) return null
      if (history.available === false) {
        return h('section', { className: 'dsh-orb-set-card dsh-orb-set-history' },
          cardHead('history', text.historyTitle, text.historyDescription),
          h('div', { className: 'dsh-orb-set-card-body' },
            h('p', { className: 'dsh-orb-set-banner', role: 'status' }, text.historyUnavailable)))
      }
      const cleaning = history.cleaning === true
      const pending = busy || cleaning || dialog !== null

      async function saveRetention(days) {
        await request('/.dsh-orb/history/retention', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ days }),
        })
      }

      async function scan(next) {
        scanRef.current += 1
        const token = scanRef.current
        abortRef.current?.abort()
        const controller = new AbortController()
        abortRef.current = controller
        setDialog((prev) => prev && prev.next === next ? { ...prev, scanning: true, error: '', preview: null } : prev)
        try {
          const response = await request('/.dsh-orb/history/preview', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ days: next }),
            signal: controller.signal,
          })
          if (scanRef.current !== token) return
          if (!response || !response.preview) throw new Error(text.historyPreviewFailed)
          setDialog((prev) => prev && prev.next === next ? { ...prev, scanning: false, preview: response.preview } : prev)
        } catch (cause) {
          if (controller.signal.aborted || scanRef.current !== token) return
          setDialog((prev) => prev && prev.next === next
            ? { ...prev, scanning: false, error: cause instanceof Error ? cause.message : String(cause) }
            : prev)
        } finally {
          if (abortRef.current === controller) abortRef.current = null
        }
      }

      function choose(next) {
        if (pending) return
        if (next === history.retentionDays) {
          setChoice(current)
          return
        }
        setError('')
        setChoice(String(next))
        if (next === 0) {
          setDialog({ next: 0, preview: null, scanning: false, error: '' })
          return
        }
        setDialog({ next, preview: null, scanning: true, error: '' })
        void scan(next)
      }

      function cancelDialog() {
        scanRef.current += 1
        abortRef.current?.abort()
        abortRef.current = null
        setDialog(null)
        setChoice(current)
      }

      function retryScan() {
        if (!dialog || dialog.next === 0) return
        void scan(dialog.next)
      }

      async function applyDialog() {
        if (!dialog || dialog.scanning || dialog.error) return
        const next = dialog.next
        scanRef.current += 1
        abortRef.current?.abort()
        abortRef.current = null
        setDialog(null)
        setError('')
        setBusy(true)
        try {
          await saveRetention(next)
          if (next === 0) {
            await refreshHistory()
          } else {
            // The retention is already saved; the clean run now uses that new cutoff.
            await mutate('/.dsh-orb/history/clean', {})
          }
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : String(cause))
          setChoice(current)
        } finally {
          setBusy(false)
        }
      }

      function dialogList() {
        const preview = dialog && dialog.preview
        if (!preview || !Array.isArray(preview.sessions) || preview.sessions.length === 0) return null
        const shown = preview.sessions.slice(0, 10)
        const more = Math.max(0, (preview.roots ?? 0) - shown.length)
        return h('ul', { className: 'dsh-orb-set-dialog-list' },
          shown.map((session) => h('li', { key: session.id }, session.title || text.historyDialogUnnamed)),
          more > 0 ? h('li', { className: 'dsh-orb-set-muted' }, text.historyDialogMore.replaceAll('{count}', String(more))) : null)
      }

      function retentionDialog() {
        if (!dialog) return null
        const next = dialog.next
        const preview = dialog.preview
        const cancel = h('button', {
          type: 'button',
          className: 'dsh-orb-set-button dsh-orb-set-ghost',
          autoFocus: true,
          onClick: cancelDialog,
        }, text.historyDialogCancel)
        const confirm = h('button', {
          type: 'button',
          className: 'dsh-orb-set-button dsh-orb-set-primary',
          disabled: dialog.scanning || dialog.error !== '',
          onClick: () => { void applyDialog() },
        }, text.historyDialogConfirm)
        const retry = h('button', {
          type: 'button',
          className: 'dsh-orb-set-button dsh-orb-set-primary',
          onClick: retryScan,
        }, text.historyDialogRetry)
        let body
        if (dialog.scanning) {
          body = h('div', null,
            h('p', null, text.historyDialogScanning.replaceAll('{days}', String(next))),
            h('div', { className: 'dsh-orb-set-dialog-progress', role: 'progressbar', 'aria-label': text.historyDialogScanning.replaceAll('{days}', String(next)) },
              h('div', { className: 'dsh-orb-set-dialog-progress-fill' })))
        } else if (dialog.error) {
          body = h('p', { className: 'dsh-orb-set-error', role: 'alert' }, `${text.historyFailed}${dialog.error}`)
        } else if (next === 0) {
          body = h('p', null, text.historyDialogForever)
        } else {
          body = h('div', null,
            h('p', null, preview && preview.roots > 0
              ? text.historyDialogDelete.replaceAll('{count}', String(preview.roots))
              : text.historyDialogNoDelete.replaceAll('{days}', String(next))),
            h('p', { className: 'dsh-orb-set-muted' }, text.historyDialogKeep.replaceAll('{days}', String(next))),
            dialogList())
        }
        return h('div', {
          className: 'dsh-orb-set-dialog-backdrop',
          onClick: (event) => { if (event.target === event.currentTarget) cancelDialog() },
        },
          h('div', {
            className: 'dsh-orb-set-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': text.historyDialogTitle,
          },
            h('h3', null, text.historyDialogTitle),
            body,
            h('div', { className: 'dsh-orb-set-dialog-actions' },
              cancel,
              dialog.error ? retry : confirm)))
      }

      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-history' },
        cardHead('history', text.historyTitle, text.historyDescription),
        h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-panel' },
            h('div', { className: 'dsh-orb-set-history-row' },
              h('div', { className: 'dsh-orb-set-panel-text' },
                h('h4', null, text.historyRetention),
                h('p', null, text.historyWorkspace.replaceAll('{path}', String(history.workspacePath || '')))),
              h('label', { className: 'dsh-orb-set-field dsh-orb-set-history-field' },
                h('span', { className: 'dsh-orb-set-select-wrap' },
                  h('select', {
                    className: 'dsh-orb-set-input',
                    'aria-label': text.historyRetention,
                    value: choice,
                    disabled: pending,
                    onChange: (event) => { void choose(Number(event.target.value)) },
                  },
                    HISTORY_RETENTION_DAYS.map((days) => h('option', { key: days, value: String(days) },
                      days === 0 ? text.historyForever : text.historyDaysOption.replaceAll('{days}', String(days))))))))),
          h('p', { className: 'dsh-orb-set-history-hint' }, text.historyRestoreHint),
          error ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, error) : null,
          cleaning ? h('p', { className: 'dsh-orb-set-banner', role: 'status' }, history.phase === 'restoring' ? text.historyRestoring : text.historyCleaning) : null,
          history.error ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, `${text.historyFailed}${history.error}`) : null,
          history.warning === 'images-kept'
            ? h('p', { className: 'dsh-orb-set-muted' }, text.historyWarning.replaceAll('{count}', String(history.warningSessions || 0)))
            : null,
          history.lastCleanupAt ? h('p', { className: 'dsh-orb-set-history-last' }, text.historyLast.replaceAll('{sessions}', String(history.lastDeletedSessions))) : null,
          retentionDialog()))
    }

    // Official sources and sizes. The host snapshot overrides these when it sends them.
    // Keep the URLs aligned with packages/voice/src/manifest.ts.
    const VOICE_OFFERS = {
      wake: {
        sources: [
          'https://registry.npmmirror.com/dsh-orb-kws/-/dsh-orb-kws-2026.10.0.tgz',
          'https://registry.npmjs.org/dsh-orb-kws/-/dsh-orb-kws-2026.10.0.tgz',
        ],
        bytes: 9_024_132,
      },
      tts: {
        sources: [
          'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/matcha-icefall-zh-baker.tar.bz2',
          'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/matcha-icefall-en_US-ljspeech.tar.bz2',
          'https://github.com/k2-fsa/sherpa-onnx/releases/download/vocoder-models/vocos-22khz-univ.onnx',
        ],
        bytes: 214 * 1024 * 1024,
      },
      asr: {
        sources: ['https://huggingface.co', 'https://hf-mirror.com'],
        bytes: 239233841 + 315894 + 1807522,
      },
    }

    const VOICE_DEFAULTS = {
      voiceEnabled: false,
      wakeEnabled: true,
      wakeWords: ['你好大肥鱼'],
      wakeThreshold: 0.25,
      wakeScore: 1,
      wakeChunk: 8,
      wakeCooldownMs: 1500,
      wakeReply: '我在',
      commandEnabled: true,
      interjectKeyword: '大肥鱼',
      dismissPhrases: ['你退下吧', '退下吧'],
      dismissReply: '好的，再见',
      ttsEnabled: true,
      ttsBackend: 'local',
      qwenApiKey: '',
      qwenVoice: 'Cherry',
      qwenSpeed: 1.4,
      questionPrompt: '我有几个问题，你来选一下',
      ttsSpeed: 1.5,
      ttsVolume: 1,
      idleMs: 30000,
    }

    function normalizeVoice(raw) {
      const present = raw !== null && typeof raw === 'object' && !Array.isArray(raw)
      const item = present ? raw : {}
      // A host that predates the master field kept voice on if any column was on.
      const legacyOn = item.wakeEnabled === true || item.commandEnabled === true || item.ttsEnabled === true
      return {
        voiceEnabled: typeof item.voiceEnabled === 'boolean' ? item.voiceEnabled : legacyOn,
        wakeEnabled: typeof item.wakeEnabled === 'boolean' ? item.wakeEnabled : VOICE_DEFAULTS.wakeEnabled,
        wakeWords: Array.isArray(item.wakeWords) ? item.wakeWords : VOICE_DEFAULTS.wakeWords,
        wakeThreshold: typeof item.wakeThreshold === 'number' ? item.wakeThreshold : VOICE_DEFAULTS.wakeThreshold,
        wakeScore: typeof item.wakeScore === 'number' ? item.wakeScore : VOICE_DEFAULTS.wakeScore,
        wakeChunk: item.wakeChunk === 16 ? 16 : 8,
        wakeCooldownMs: typeof item.wakeCooldownMs === 'number' ? item.wakeCooldownMs : VOICE_DEFAULTS.wakeCooldownMs,
        wakeReply: typeof item.wakeReply === 'string' ? item.wakeReply : VOICE_DEFAULTS.wakeReply,
        commandEnabled: typeof item.commandEnabled === 'boolean' ? item.commandEnabled : VOICE_DEFAULTS.commandEnabled,
        interjectKeyword: typeof item.interjectKeyword === 'string' ? item.interjectKeyword : VOICE_DEFAULTS.interjectKeyword,
        dismissPhrases: Array.isArray(item.dismissPhrases) ? item.dismissPhrases : VOICE_DEFAULTS.dismissPhrases,
        dismissReply: typeof item.dismissReply === 'string' ? item.dismissReply : VOICE_DEFAULTS.dismissReply,
        ttsEnabled: typeof item.ttsEnabled === 'boolean' ? item.ttsEnabled : VOICE_DEFAULTS.ttsEnabled,
        ttsBackend: item.ttsBackend === 'qwen' ? 'qwen' : 'local',
        qwenApiKey: typeof item.qwenApiKey === 'string' ? item.qwenApiKey : VOICE_DEFAULTS.qwenApiKey,
        qwenVoice: typeof item.qwenVoice === 'string' ? item.qwenVoice : VOICE_DEFAULTS.qwenVoice,
        qwenSpeed: typeof item.qwenSpeed === 'number' ? item.qwenSpeed : VOICE_DEFAULTS.qwenSpeed,
        questionPrompt: typeof item.questionPrompt === 'string' ? item.questionPrompt : VOICE_DEFAULTS.questionPrompt,
        ttsSpeed: typeof item.ttsSpeed === 'number' ? item.ttsSpeed : VOICE_DEFAULTS.ttsSpeed,
        ttsVolume: typeof item.ttsVolume === 'number' ? item.ttsVolume : VOICE_DEFAULTS.ttsVolume,
        idleMs: typeof item.idleMs === 'number' ? item.idleMs : VOICE_DEFAULTS.idleMs,
      }
    }

    function normalizeModel(raw, offer) {
      const item = raw && typeof raw === 'object' ? raw : {}
      const sources = Array.isArray(item.sources) ? item.sources.filter((entry) => typeof entry === 'string' && entry !== '') : []
      return {
        present: item.present === true,
        downloading: item.downloading === true,
        progress: typeof item.progress === 'number' ? item.progress : 0,
        sources: sources.length > 0 ? sources : offer.sources,
        bytes: typeof item.bytes === 'number' ? item.bytes : offer.bytes,
        error: typeof item.error === 'string' ? item.error : '',
        notice: item.notice === 'present' ? 'present' : '',
        official: item.official === false ? false : item.official === true ? true : undefined,
      }
    }

    function voiceLocks(control, models, backend) {
      const missing = []
      if ((control === 'wake' || control === 'wake-reply') && !models.wake.present) missing.push('wake')
      // Qwen does not use the local files: while it is selected those controls stay editable.
      if (backend !== 'qwen'
        && (control === 'wake-reply' || control === 'dismiss-reply' || control === 'tts')
        && !models.tts.present) missing.push('tts')
      if (control === 'command' && !models.asr.present) missing.push('asr')
      return missing
    }

    function splitLines(value) {
      return String(value).split(/\n/).map((line) => line.trim()).filter(Boolean)
    }

    /** Inline line icons for the settings page: they inherit the surrounding colour and size. */
    function orbIcon(name) {
      if (name === 'orb') {
        // A ball, not a progress ring: the tinted body plus one highlight reads as an orb
        // at both 20 px (the card head) and 26 px (the page head).
        return h('svg', {
          viewBox: '0 0 24 24',
          width: 20,
          height: 20,
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
          h('circle', { cx: 12, cy: 12, r: 8.6, fill: 'currentColor', opacity: 0.12 }),
          h('circle', { cx: 12, cy: 12, r: 8.6, stroke: 'currentColor', strokeWidth: 1.5 }),
          h('ellipse', { cx: 9.3, cy: 8.3, rx: 2.5, ry: 1.45, fill: 'currentColor', opacity: 0.5, transform: 'rotate(-32 9.3 8.3)' }))
      }
      const paths = {
        update: [
          'M20 12a8 8 0 1 1-2.34-5.66',
          'M20 4.5V10h-5.5',
        ],
        avatar: [
          'M4.5 4.5h15A1.5 1.5 0 0 1 21 6v12a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V6a1.5 1.5 0 0 1 1.5-1.5Z',
          'M8.6 10.4a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Z',
          'M21 15.6l-4.7-4.5-8.8 8.4',
        ],
        agent: [
          'M3.8 6.4a2 2 0 0 1 2-2h12.4a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2Z',
          'M9 20h6',
          'M12 16.4V20',
          'M9.5 8.1 15 11.7l-2.6.8-.9 2.6-2-7Z',
        ],
        background: [
          'M12 3.5 21 8l-9 4.5L3 8l9-4.5Z',
          'M3 11.8 12 16.3l9-4.5',
          'M3 15.6 12 20.1l9-4.5',
        ],
        millifraction: [
          'M4 9V4h5',
          'M15 4h5v5',
          'M20 15v5h-5',
          'M9 20H4v-5',
          'M12 8.4v7.2',
          'M8.4 12h7.2',
        ],
        frame: [
          'M6.5 3.5v14a2 2 0 0 0 2 2h12',
          'M3.5 6.5h14a2 2 0 0 1 2 2v12',
        ],
        shield: [
          'M12 3.5 5 6.2v5.6c0 4.2 2.9 7.4 7 8.7 4.1-1.3 7-4.5 7-8.7V6.2L12 3.5Z',
          'M9 12l2.2 2.2L15.4 10',
        ],
        folder: [
          'M3.5 7.5a2 2 0 0 1 2-2h3.2l2 2.2h7.8a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z',
          'M3.5 10.6h17',
        ],
        history: [
          'M4.5 12a7.5 7.5 0 1 0 2.2-5.3',
          'M4.5 4.5v4h4',
          'M12 8v4.2l2.8 1.7',
        ],
        drop: [
          'M4.5 8.5h14',
          'M14.5 4.5l4 4-4 4',
          'M19.5 15.5h-14',
          'M9.5 19.5l-4-4 4-4',
        ],
        voice: [
          'M12 3.5a2.7 2.7 0 0 1 2.7 2.7v5.3a2.7 2.7 0 0 1-5.4 0V6.2A2.7 2.7 0 0 1 12 3.5Z',
          'M6.5 11.1v.5a5.5 5.5 0 0 0 11 0v-.5',
          'M12 17.4v3.1',
          'M9.5 20.5h5',
        ],
        wake: [
          'M12 3.6a2.6 2.6 0 0 1 2.6 2.6v4.9a2.6 2.6 0 0 1-5.2 0V6.2A2.6 2.6 0 0 1 12 3.6Z',
          'M7 10.9v.5a5 5 0 0 0 10 0v-.5',
          'M12 16.4v2.1',
          'M9.9 19.7h4.2',
          'M19.2 4.2a8.7 8.7 0 0 1 0 9.3',
          'M21.4 2.4a11.6 11.6 0 0 1 0 12.9',
        ],
        command: [
          'M4.5 10.5v3',
          'M8.3 7.5v9',
          'M12 4.8v14.4',
          'M15.7 8.2v7.6',
          'M19.5 10.5v3',
        ],
        tts: [
          'M4 9.4h3.3L12 5.6v12.8L7.3 14.6H4Z',
          'M15.7 9.1a4.1 4.1 0 0 1 0 5.8',
          'M18.3 6.5a7.8 7.8 0 0 1 0 11',
        ],
        idle: [
          'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
          'M12 7.2v5l3.2 1.9',
        ],
        micOff: [
          'M4 4l16 16',
          'M9.4 5.1A2.6 2.6 0 0 1 14.6 7v3.7',
          'M17 9.4v2a5 5 0 0 1-1.3 3.4',
          'M7 10.9v.5a5 5 0 0 0 7.4 4.5',
          'M12 16.4v2.1',
          'M9.9 19.7h4.2',
        ],
        mesh: [
          'M7 3.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z',
          'M17 15.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z',
          'M9.2 9.1 15 14.6',
          'M17 3.4v7.2',
          'M13.4 7h7.2',
        ],
        memory: [
          'M12 3.8l1.6 4.4L18 9.8l-4.4 1.6L12 15.8l-1.6-4.4L6 9.8l4.4-1.6Z',
          'M18.2 15.2l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z',
          'M6 15.8l.6 1.5 1.5.6-1.5.6L6 20l-.6-1.5-1.5-.6 1.5-.6Z',
        ],
        backup: [
          'M7 18.2h10.2a3.8 3.8 0 0 0 .5-7.6A5.6 5.6 0 0 0 7 9.1a3.9 3.9 0 0 0 0 9.1Z',
          'M12 11.4v7',
          'M9.4 14l2.6-2.6 2.6 2.6',
        ],
        audit: [
          'M6.2 3.6h8.2L18.4 7.6v11.2a1.6 1.6 0 0 1-1.6 1.6H6.2a1.6 1.6 0 0 1-1.6-1.6V5.2a1.6 1.6 0 0 1 1.6-1.6Z',
          'M14.2 3.6v4.2h4.2',
          'M8.4 12h7.2',
          'M8.4 15.4h5.2',
        ],
      }
      const lines = paths[name] || paths.orb
      return h('svg', {
        viewBox: '0 0 24 24',
        width: 20,
        height: 20,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, lines.map((d, index) => h('path', { key: index, d })))
    }

    /** A value with its unit, so 600 seconds reads as 10 分钟. */
    function secondsLabel(value, text) {
      const total = Math.round(value)
      if (total < 60) return text.unitSeconds.replaceAll('{value}', String(total))
      const minutes = Math.floor(total / 60)
      const rest = total % 60
      return rest === 0
        ? text.unitMinutes.replaceAll('{value}', String(minutes))
        : text.unitMinuteSeconds.replaceAll('{minutes}', String(minutes)).replaceAll('{seconds}', String(rest))
    }

    function voiceFieldHead(label, valueText) {
      return h('span', { className: 'dsh-orb-set-voice-field-head' },
        h('span', { className: 'dsh-orb-set-voice-field-label' }, label),
        valueText === null ? null : h('span', { className: 'dsh-orb-set-voice-field-value' }, valueText))
    }

    /**
     * One stored value as a slider. `factor` converts display units to stored units:
     * 1000 for milliseconds, 0.01 for the volume fraction, 1 for the rest. The caller owns
     * the draft and the save; `settled` de-duplicates the release and the blur that follows.
     * A plain node builder rather than a component: the value and its state live in the caller.
     */
    function voiceSliderNode({ label, value, spec, hint, locked, wide, settled, stateKey, onLocked, onPreview, onCommit }) {
      const stepText = String(spec.step)
      const dot = stepText.indexOf('.')
      const stepDecimals = dot === -1 ? 0 : stepText.length - dot - 1
      const factor = spec.factor ?? 1
      const raw = Number(value)
      const stored = Number.isFinite(raw) ? raw : (spec.fallback ?? spec.min * factor)
      let display = stored / factor
      if (!Number.isFinite(display)) display = spec.min
      display = Math.min(spec.max, Math.max(spec.min, Number(display.toFixed(stepDecimals))))
      const percent = spec.max === spec.min ? 0 : ((display - spec.min) / (spec.max - spec.min)) * 100
      const shownValue = spec.format(display)
      const storedFrom = (next) => {
        const stepped = Math.round((next - spec.min) / spec.step) * spec.step + spec.min
        return Number((stepped * factor).toFixed(spec.decimals ?? 2))
      }
      const commit = (event) => {
        if (locked) return
        let next = display
        if (event && event.target && event.target.value !== undefined && event.target.value !== '') {
          const parsed = Number(event.target.value)
          if (Number.isFinite(parsed)) next = parsed
        }
        next = Math.min(spec.max, Math.max(spec.min, next))
        const nextStored = storedFrom(next)
        // A release already saved this value; the blur that follows it must not save twice.
        if (settled[stateKey] === nextStored) return
        settled[stateKey] = nextStored
        onCommit(nextStored)
      }
      return h('label', { className: `dsh-orb-set-voice-field${wide ? ' is-wide' : ''}` },
        voiceFieldHead(label, shownValue),
        h('input', {
          type: 'range',
          className: `dsh-orb-set-voice-field-range${locked ? ' is-locked' : ''}`,
          'aria-label': label,
          'aria-valuetext': shownValue,
          'aria-disabled': locked ? 'true' : 'false',
          min: spec.min,
          max: spec.max,
          step: spec.step,
          value: String(display),
          style: { '--dsh-orb-voice-fill': `${Math.max(0, Math.min(100, percent))}%` },
          onChange: (event) => {
            if (locked) return
            const next = Number(event.target.value)
            if (!Number.isFinite(next)) return
            delete settled[stateKey]
            onPreview(storedFrom(next))
          },
          onMouseDown: (event) => {
            if (!locked) return
            event.preventDefault()
            if (onLocked) onLocked()
          },
          onClick: () => {
            if (locked && onLocked) onLocked()
          },
          onPointerUp: commit,
          onKeyUp: (event) => {
            if (!event) return
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home'
              || event.key === 'End' || event.key === 'PageUp' || event.key === 'PageDown') commit(event)
          },
          onBlur: commit,
        }),
        h('span', { className: 'dsh-orb-set-voice-field-scale' },
          h('span', null, spec.format(spec.min)),
          h('span', null, spec.format(spec.max))),
        hint ? h('span', { className: 'dsh-orb-set-voice-field-hint' }, hint) : null)
    }

    /**
     * Voice group on the floating-ball page. A missing model looks unavailable, but the
     * control still takes a click and explains which model to prepare. Native `disabled`
     * would swallow that click.
     *
     * The three columns are cards of their own: an icon and a switch in the header, the
     * adjustable values below. Every bounded value is a slider, so nobody has to type a
     * number whose unit and range they only learn from an error message.
     */
    function VoiceCard({ text, snap, disabled, mutate }) {
      const [dialog, setDialog] = React.useState(null)
      const draftRef = React.useRef({})
      const settledRef = React.useRef({})
      const [, bump] = React.useState(0)
      const voice = normalizeVoice(snap.voice)
      const models = {
        wake: normalizeModel(snap.voiceModels && snap.voiceModels.wake, VOICE_OFFERS.wake),
        tts: normalizeModel(snap.voiceModels && snap.voiceModels.tts, VOICE_OFFERS.tts),
        asr: normalizeModel(snap.voiceModels && snap.voiceModels.asr, VOICE_OFFERS.asr),
      }
      const missingText = {
        wake: text.modelMissingWake,
        tts: text.modelMissingTts,
        asr: text.modelMissingAsr,
      }

      function shown(key) {
        return Object.prototype.hasOwnProperty.call(draftRef.current, key) ? draftRef.current[key] : voice[key]
      }

      function remember(key, value) {
        draftRef.current = { ...draftRef.current, [key]: value }
        bump((count) => count + 1)
      }

      function save(patch) {
        const merged = { ...voice, ...draftRef.current, ...patch }
        if (typeof merged.wakeWords === 'string') merged.wakeWords = splitLines(merged.wakeWords)
        if (typeof merged.dismissPhrases === 'string') merged.dismissPhrases = splitLines(merged.dismissPhrases)
        void mutate('/.dsh-orb/voice', merged)
      }

      function openLock(missing) {
        setDialog({ type: 'locked', missing })
      }

      async function startDownload(kind) {
        if (models[kind].downloading) return
        setDialog(null)
        const snapshot = await mutate('/.dsh-orb/voice/download', { kind })
        if (snapshot && snapshot.voiceModels && snapshot.voiceModels[kind] && snapshot.voiceModels[kind].notice === 'present') {
          setDialog({ type: 'present' })
        }
      }

      function onDownload(kind) {
        if (disabled || models[kind].downloading) return
        if (kind === 'asr' && models.asr.official === false) {
          setDialog({ type: 'service' })
          return
        }
        if (!models[kind].present) {
          setDialog({ type: 'confirm', kind })
          return
        }
        void startDownload(kind)
      }

      function lockedProps(missing) {
        return {
          onMouseDown: (event) => {
            if (missing.length === 0) return
            event.preventDefault()
            openLock(missing)
          },
          onClick: () => {
            if (missing.length === 0) return
            openLock(missing)
          },
        }
      }

      function rangeField(label, key, missing, spec, wide) {
        return voiceSliderNode({
          label,
          value: shown(key),
          spec,
          hint: spec.hint,
          locked: missing.length > 0,
          wide,
          settled: settledRef.current,
          stateKey: key,
          onLocked: () => openLock(missing),
          onPreview: (stored) => remember(key, stored),
          onCommit: (stored) => {
            remember(key, stored)
            save({})
          },
        })
      }

      function textInput(label, key, missing, hint, options) {
        const value = shown(key)
        const secret = options && options.secret === true
        const note = options && options.note ? options.note : null
        return h('label', { className: 'dsh-orb-set-voice-field is-wide' },
          h('span', { className: 'dsh-orb-set-voice-field-label' }, label),
          note,
          h('input', {
            className: `dsh-orb-set-voice-input${missing.length ? ' is-locked' : ''}`,
            type: secret ? 'password' : 'text',
            autoComplete: 'off',
            spellCheck: false,
            'aria-label': label,
            'aria-disabled': missing.length ? 'true' : 'false',
            value: String(value ?? ''),
            onChange: (event) => {
              if (missing.length) return
              remember(key, event.target.value)
            },
            onBlur: (event) => {
              if (missing.length) return
              remember(key, event.target.value)
              save({})
            },
            ...lockedProps(missing),
          }),
          hint ? h('span', { className: 'dsh-orb-set-voice-field-hint' }, hint) : null)
      }

      function linesInput(label, key, missing, hint) {
        const value = shown(key)
        return h('label', { className: 'dsh-orb-set-voice-field is-wide' },
          h('span', { className: 'dsh-orb-set-voice-field-label' }, label),
          h('textarea', {
            className: `dsh-orb-set-voice-input dsh-orb-set-voice-textarea${missing.length ? ' is-locked' : ''}`,
            'aria-label': label,
            'aria-disabled': missing.length ? 'true' : 'false',
            rows: 2,
            value: Array.isArray(value) ? value.join('\n') : String(value ?? ''),
            onChange: (event) => {
              if (missing.length) return
              remember(key, event.target.value)
            },
            onBlur: (event) => {
              if (missing.length) return
              remember(key, splitLines(event.target.value))
              save({})
            },
            ...lockedProps(missing),
          }),
          hint ? h('span', { className: 'dsh-orb-set-voice-field-hint' }, hint) : null)
      }

      /** Two or three fixed choices read as buttons, not as another form control to decipher. */
      function segmentedField(label, options, current, missing, pick, hint, wide) {
        return h('div', { className: `dsh-orb-set-voice-field${wide ? ' is-wide' : ''}` },
          h('span', { className: 'dsh-orb-set-voice-field-label' }, label),
          h('div', {
            className: 'dsh-orb-set-voice-seg',
            role: 'radiogroup',
            'aria-label': label,
            'aria-disabled': missing.length ? 'true' : 'false',
          }, options.map((option) => h('button', {
            key: String(option.value),
            type: 'button',
            role: 'radio',
            className: `dsh-orb-set-voice-seg-item${option.value === current ? ' is-active' : ''}${missing.length ? ' is-locked' : ''}`,
            'aria-checked': option.value === current ? 'true' : 'false',
            'aria-disabled': missing.length ? 'true' : 'false',
            onMouseDown: (event) => {
              if (missing.length === 0) return
              event.preventDefault()
              openLock(missing)
            },
            onClick: () => {
              if (missing.length) {
                openLock(missing)
                return
              }
              pick(option.value)
            },
          }, option.label))),
          hint ? h('span', { className: 'dsh-orb-set-voice-field-hint' }, hint) : null)
      }

      /** The host owns the 48 names; the page only groups and formats them. */
      function qwenVoiceField() {
        const listed = Array.isArray(snap.qwenVoices)
          ? snap.qwenVoices.filter((item) => item && typeof item.voice === 'string')
          : []
        const current = String(shown('qwenVoice') ?? 'Cherry')
        const voices = listed.length > 0
          ? listed
          : [{ voice: current, label: current, group: 'standard' }]
        const groups = [
          { id: 'standard', label: text.qwenVoiceStandard },
          { id: 'dialect', label: text.qwenVoiceDialect },
        ]
        const options = groups.flatMap((group) => {
          const items = voices.filter((item) => (item.group === 'dialect' ? 'dialect' : 'standard') === group.id)
          if (items.length === 0) return []
          return [h('optgroup', { key: group.id, label: group.label },
            items.map((item) => h('option', { key: item.voice, value: item.voice }, item.label || item.voice)))]
        })
        return h('label', { className: 'dsh-orb-set-voice-field is-wide' },
          h('span', { className: 'dsh-orb-set-voice-field-label' }, text.qwenVoice),
          h('span', { className: 'dsh-orb-set-voice-select' },
            h('select', {
              className: 'dsh-orb-set-voice-input',
              'aria-label': text.qwenVoice,
              value: current,
              onChange: (event) => {
                const next = event.target.value
                remember('qwenVoice', next)
                save({ qwenVoice: next })
              },
            }, options)))
      }

      const sizeText = (bytes) => text.voiceSize.replaceAll('{size}', String(Math.round(bytes / (1024 * 1024))))

      function modelFooter(kind, label) {
        const model = models[kind]
        const percent = Math.max(0, Math.min(100, Math.round(model.progress * 100)))
        const name = kind === 'wake'
          ? text.voiceWakeModel
          : kind === 'asr'
            ? text.voiceAsrModel
            : text.voiceTtsModel
        const state = model.downloading
          ? text.voiceModelDownloading
          : model.present
            ? text.voiceModelReady
            : text.voiceModelMissing.replaceAll('{size}', sizeText(model.bytes))
        const action = kind === 'asr' && model.present
          ? null
          : h('button', {
            type: 'button',
            className: `dsh-orb-set-button dsh-orb-set-voice-action${model.present ? ' dsh-orb-set-ghost' : ' dsh-orb-set-primary'}`,
            onClick: () => onDownload(kind),
          }, model.present ? text.voiceRedownload : label)
        return h('div', { className: 'dsh-orb-set-voice-model-block' },
          h('div', { className: 'dsh-orb-set-voice-model' },
            h('div', { className: 'dsh-orb-set-voice-model-info' },
              h('span', {
                className: `dsh-orb-set-voice-model-dot${model.present ? ' is-ready' : ''}${model.downloading ? ' is-active' : ''}`,
                'aria-hidden': 'true',
              }),
              h('div', { className: 'dsh-orb-set-voice-model-text' },
                h('span', { className: 'dsh-orb-set-voice-model-name' }, name),
                h('span', { className: 'dsh-orb-set-voice-model-state' }, state))),
            action),
          model.downloading ? h('div', {
            className: 'dsh-orb-set-voice-progress',
            role: 'progressbar',
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': percent,
            'aria-label': label,
          },
            h('div', { className: 'dsh-orb-set-voice-progress-track' },
              h('span', { style: { width: `${percent}%` } })),
            h('p', { className: 'dsh-orb-set-voice-progress-text' }, text.voiceProgress.replaceAll('{percent}', String(percent)))) : null,
          model.error ? h('p', { className: 'dsh-orb-set-error', role: 'alert' }, model.error) : null)
      }

      function voicePanel(icon, title, description, control, body, footer) {
        return h('section', { key: icon, className: 'dsh-orb-set-voice-panel' },
          h('header', { className: 'dsh-orb-set-voice-panel-head' },
            h('span', { className: 'dsh-orb-set-voice-panel-icon', 'aria-hidden': 'true' }, orbIcon(icon)),
            h('div', { className: 'dsh-orb-set-voice-panel-heading' },
              h('h4', null, title),
              h('p', null, description)),
            control),
          h('div', { className: 'dsh-orb-set-voice-panel-body' }, body),
          footer)
      }

      function panelSwitch(label, checked, missing, onChange) {
        return h('div', { className: 'dsh-orb-set-voice-panel-switch' },
          h('span', { className: 'dsh-orb-set-voice-panel-state' }, checked ? text.voiceOn : text.voiceOff),
          h(Toggle, {
            checked,
            label,
            disabled,
            locked: missing.length > 0,
            onLocked: () => openLock(missing),
            onChange,
          }))
      }

      const backend = shown('ttsBackend') === 'qwen' ? 'qwen' : 'local'
      const wakeLocks = voiceLocks('wake', models, backend)
      const wakeReplyLocks = voiceLocks('wake-reply', models, backend)
      const commandLocks = voiceLocks('command', models, backend)
      const dismissReplyLocks = voiceLocks('dismiss-reply', models, backend)
      const ttsLocks = voiceLocks('tts', models, backend)
      const currentChunk = Number(shown('wakeChunk')) === 16 ? 16 : 8

      const dialogNode = dialog === null ? null : h('div', { className: 'dsh-orb-set-dialog-backdrop' },
        h('div', { className: 'dsh-orb-set-dialog', role: 'dialog' },
          dialog.type === 'locked' ? [
            h('h3', { key: 'title' }, text.voiceTitle),
            ...dialog.missing.map((code) => h('p', { key: code }, missingText[code])),
            h('div', { key: 'actions', className: 'dsh-orb-set-dialog-actions' },
              h('button', { type: 'button', className: 'dsh-orb-set-button dsh-orb-set-primary', onClick: () => setDialog(null) }, text.voiceClose)),
          ] : null,
          dialog.type === 'present' ? [
            h('h3', { key: 'title' }, text.voiceTitle),
            h('p', { key: 'body' }, text.modelPresent),
            h('div', { key: 'actions', className: 'dsh-orb-set-dialog-actions' },
              h('button', { type: 'button', className: 'dsh-orb-set-button dsh-orb-set-primary', onClick: () => setDialog(null) }, text.voiceClose)),
          ] : null,
          dialog.type === 'service' ? [
            h('h3', { key: 'title' }, text.downloadAsr),
            h('p', { key: 'body' }, text.asrService),
            h('div', { key: 'actions', className: 'dsh-orb-set-dialog-actions' },
              h('button', { type: 'button', className: 'dsh-orb-set-button dsh-orb-set-primary', onClick: () => setDialog(null) }, text.voiceClose)),
          ] : null,
          dialog.type === 'confirm' ? [
            h('h3', { key: 'title' }, dialog.kind === 'wake' ? text.downloadWake : dialog.kind === 'tts' ? text.downloadTts : text.downloadAsr),
            h('p', { key: 'source-label' }, text.voiceSource),
            ...models[dialog.kind].sources.map((source) => h('p', { key: source }, source)),
            h('p', { key: 'size' }, sizeText(models[dialog.kind].bytes)),
            h('div', { key: 'actions', className: 'dsh-orb-set-dialog-actions' },
              h('button', { type: 'button', className: 'dsh-orb-set-button dsh-orb-set-ghost', onClick: () => setDialog(null) }, text.voiceCancel),
              h('button', { type: 'button', className: 'dsh-orb-set-button dsh-orb-set-primary', onClick: () => { void startDownload(dialog.kind) } }, text.voiceDownload)),
          ] : null))

      const wakePanel = voicePanel('wake', text.wakeTitle, text.wakeDesc,
        panelSwitch(text.wakeToggle, voice.wakeEnabled === true, wakeLocks, (enabled) => save({ wakeEnabled: enabled })),
        h('div', { className: 'dsh-orb-set-voice-fields' },
          rangeField(text.wakeThreshold, 'wakeThreshold', wakeLocks, {
            min: 0.05,
            max: 0.9,
            step: 0.01,
            fallback: 0.25,
            format: (value) => value.toFixed(2),
            hint: text.wakeThresholdHint,
          }),
          rangeField(text.wakeScore, 'wakeScore', wakeLocks, {
            min: 0.5,
            max: 4,
            step: 0.1,
            fallback: 1,
            format: (value) => value.toFixed(1),
            hint: text.wakeScoreHint,
          }),
          segmentedField(text.wakeChunk, [
            { value: 8, label: text.wakeChunk8 },
            { value: 16, label: text.wakeChunk16 },
          ], currentChunk, wakeLocks, (next) => {
            remember('wakeChunk', Number(next))
            save({ wakeChunk: Number(next) })
          }, text.wakeChunkHint),
          rangeField(text.wakeCooldown, 'wakeCooldownMs', wakeLocks, {
            min: 0.5,
            max: 5,
            step: 0.1,
            factor: 1000,
            decimals: 0,
            fallback: 1500,
            format: (value) => text.unitSeconds.replaceAll('{value}', value.toFixed(1)),
            hint: text.wakeCooldownHint,
          }),
          linesInput(text.wakeWords, 'wakeWords', wakeLocks, text.wakeWordsHint),
          textInput(text.wakeReply, 'wakeReply', wakeReplyLocks, null)),
        modelFooter('wake', text.downloadWake))

      const commandPanel = voicePanel('command', text.commandTitle, text.commandDesc,
        panelSwitch(text.commandToggle, voice.commandEnabled === true, commandLocks, (enabled) => save({ commandEnabled: enabled })),
        h('div', { className: 'dsh-orb-set-voice-fields' },
          textInput(text.interjectKeyword, 'interjectKeyword', commandLocks, text.interjectHint),
          linesInput(text.dismissPhrases, 'dismissPhrases', commandLocks, text.dismissHint),
          textInput(text.dismissReply, 'dismissReply', dismissReplyLocks, null)),
        modelFooter('asr', text.downloadAsr))

      const ttsPanel = voicePanel('tts', text.ttsTitle, text.ttsDesc,
        panelSwitch(text.ttsToggle, voice.ttsEnabled === true, ttsLocks, (enabled) => save({ ttsEnabled: enabled })),
        h('div', { className: 'dsh-orb-set-voice-fields' },
          segmentedField(text.ttsBackend, [
            { value: 'local', label: text.ttsBackendLocal },
            { value: 'qwen', label: text.ttsBackendQwen },
          ], backend, [], (next) => {
            remember('ttsBackend', next)
            save({ ttsBackend: next })
          }, null, true),
          rangeField(text.ttsVolume, 'ttsVolume', ttsLocks, {
            min: 0,
            max: 200,
            step: 1,
            factor: 0.01,
            decimals: 2,
            fallback: 1,
            format: (value) => `${Math.round(value)}%`,
            hint: text.ttsVolumeHint,
          }),
          backend === 'qwen'
            ? rangeField(text.qwenSpeed, 'qwenSpeed', [], {
              min: 0.5,
              max: 2,
              step: 0.1,
              fallback: 1.4,
              format: (value) => `${value.toFixed(1)}×`,
              hint: text.qwenSpeedHint,
            })
            : rangeField(text.ttsSpeed, 'ttsSpeed', ttsLocks, {
              min: 1,
              max: 3,
              step: 0.1,
              fallback: 1.5,
              format: (value) => `${value.toFixed(1)}×`,
              hint: text.ttsSpeedHint,
            }),
          textInput(text.questionPrompt, 'questionPrompt', ttsLocks, text.questionPromptHint),
          backend === 'qwen'
            ? textInput(text.qwenApiKey, 'qwenApiKey', [], String(shown('qwenApiKey') ?? '').trim() === '' ? text.qwenApiKeyHint : null, {
              secret: true,
              note: h('span', { className: 'dsh-orb-set-voice-field-hint' },
                text.qwenApiKeyNote,
                ' ',
                h('a', {
                  className: 'dsh-orb-set-voice-link',
                  href: BAILIAN_API_KEY_URL,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                }, text.qwenApiKeyLink)),
            })
            : null,
          backend === 'qwen' ? qwenVoiceField() : null),
        // Qwen has no local files; its footer (status + download) belongs to the local backend only.
        backend === 'local' ? modelFooter('tts', text.downloadTts) : null)

      // The master switch is the whole card's gate. Off hides every column, but the three
      // column switches keep their stored values, so the next switch-on restores the mix.
      const voiceOn = shown('voiceEnabled') === true

      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-voice' },
        cardHead('voice', text.voiceTitle, voiceOn ? text.voiceIntro : text.voiceOffIntro,
          h('div', { className: 'dsh-orb-set-head-control' },
            h('span', { className: 'dsh-orb-set-head-state' }, voiceOn ? text.voiceOn : text.voiceOff),
            h(Toggle, {
              checked: voiceOn,
              label: text.voiceMasterToggle,
              disabled,
              onChange: (enabled) => {
                remember('voiceEnabled', enabled)
                save({ voiceEnabled: enabled })
              },
            }))),
        voiceOn ? [
          snap.voiceMic === false ? h('div', { key: 'mic', className: 'dsh-orb-set-voice-mic' },
            h('span', { className: 'dsh-orb-set-voice-mic-icon', 'aria-hidden': 'true' }, orbIcon('micOff')),
            h('p', { className: 'dsh-orb-set-voice-mic-text' }, text.voiceMicBody),
            h('button', {
              type: 'button',
              className: 'dsh-orb-set-button dsh-orb-set-voice-action',
              onClick: () => { void mutate('/.dsh-orb/voice/mic', {}) },
            }, text.voiceMicOpen)) : null,
          wakePanel,
          commandPanel,
          ttsPanel,
        ] : null,
        dialogNode)
    }

    /**
     * Idle unpin is a ball behavior, not a voice column. It lives outside the voice card so
     * the master switch can collapse the long voice form without taking this setting with it.
     */
    function IdleCard({ text, snap, mutate }) {
      const voice = normalizeVoice(snap.voice)
      const settledRef = React.useRef({})
      const [draft, setDraft] = React.useState(null)
      const value = draft === null ? voice.idleMs : draft
      function commit(stored) {
        setDraft(stored)
        void mutate('/.dsh-orb/voice', { ...voice, idleMs: stored }).then((saved) => {
          if (saved) setDraft(null)
        })
      }
      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-idle' },
        cardHead('idle', text.idleTitle, text.idleDesc),
        h('div', { className: 'dsh-orb-set-card-body' },
          h('div', { className: 'dsh-orb-set-panel dsh-orb-set-idle-body' },
            voiceSliderNode({
              label: text.idleSeconds,
              value,
              spec: {
                min: 5,
                max: 600,
                step: 1,
                factor: 1000,
                decimals: 0,
                fallback: 30000,
                format: (seconds) => secondsLabel(seconds, text),
              },
              hint: text.idleHint,
              locked: false,
              wide: true,
              settled: settledRef.current,
              stateKey: 'idleMs',
              onPreview: (stored) => setDraft(stored),
              onCommit: commit,
            }))))
    }

    /**
     * The shipped GIFs as clickable animated thumbnails, with the outbound link to the
     * community gallery trailing the row. The host owns the preset list, this page the
     * names; the gallery link is this page's own, so an older host that sends no presets
     * still gets it.
     */
    function presetGallery(text, snap, disabled, mutate) {
      const presets = Array.isArray(snap.avatarPresets) ? snap.avatarPresets : []
      const names = text.avatarPresetNames || {}
      const tiles = presets.map((preset) => {
        const name = names[preset.id] || preset.id
        const selected = snap.avatarPresetId === preset.id
        return h('button', {
          key: preset.id,
          type: 'button',
          className: `dsh-orb-set-preset${selected ? ' is-selected' : ''}`,
          'aria-pressed': selected ? 'true' : 'false',
          title: name,
          disabled,
          onClick: () => { void mutate('/.dsh-orb/avatar/preset', { preset: preset.id }) },
        },
          h('img', { src: preset.url, alt: '', draggable: false }),
          h('span', null, name))
      })
      // A text link taking the row's leftover space, not a seventh tile: it is no avatar, so
      // the row keeps exactly the built-ins. An anchor rather than a button, so the shell
      // hands the https open to the system browser — and so browsing the gallery stays
      // available while the ball is off or a save is in flight, where fieldset disabled-ness
      // cannot reach it. Kept to the label alone (no arrow, no padding): the leftover after
      // six 72px tiles is about 62px in a half-width window, and a wider link would wrap onto
      // a line of its own instead of sitting in that space. With no presets it sits flush left.
      tiles.push(h('a', {
        key: 'more',
        className: `dsh-orb-set-more${presets.length === 0 ? ' is-alone' : ''}`,
        href: AVATAR_GALLERY_URL,
        target: '_blank',
        rel: 'noopener noreferrer',
        title: text.avatarMoreHint,
      }, text.avatarMore))
      return h('div', { className: 'dsh-orb-set-presets' },
        presets.length === 0
          ? null
          : h('p', { className: 'dsh-orb-set-presets-title', id: 'dsh-orb-presets-label' }, text.avatarBuiltin),
        h('div', {
          className: 'dsh-orb-set-presets-row',
          role: 'group',
          ...(presets.length === 0
            ? { 'aria-label': text.avatarMore }
            : { 'aria-labelledby': 'dsh-orb-presets-label' }),
        }, ...tiles))
    }

    function tccCard(text, snap, disabled, mutate) {
      const name = snap.tcc.appName || ''
      const tone = (state) => state === 'granted' ? 'ok' : state === 'needsRelaunch' ? 'wait' : 'off'
      return h('section', { className: 'dsh-orb-set-card dsh-orb-set-tcc-card' },
        cardHead('shield', text.tccTitle, text.tccDescription),
        h('div', { className: 'dsh-orb-set-card-body' },
          h('p', { className: 'dsh-orb-set-tcc-hint' }, text.tccAppHint.replaceAll('{name}', name)),
          h('div', { className: 'dsh-orb-set-perms' },
            tccRow(text.tccScreenName, text.tccScreenReason, text.tccScreenPath,
              statusText(text, snap.tcc.screen), tone(snap.tcc.screen), text.tccScreenOpen,
              disabled || snap.tcc.screen === 'granted', () => {
                void mutate('/.dsh-orb/tcc', { right: 'screen' })
              }),
            tccRow(text.tccAccessibilityName, text.tccAccessibilityReason, text.tccAccessibilityPath,
              statusText(text, snap.tcc.accessibility), tone(snap.tcc.accessibility), text.tccAccessibilityOpen,
              disabled || snap.tcc.accessibility === 'granted', () => {
                void mutate('/.dsh-orb/tcc', { right: 'accessibility' })
              })),
          h('p', { className: 'dsh-orb-set-tcc-foot' }, text.tccFooter.replaceAll('{name}', name))))
    }

    function tccRow(name, reason, path, status, tone, open, disabled, onClick) {
      return h('div', { className: `dsh-orb-set-perm is-${tone}` },
        h('div', { className: 'dsh-orb-set-perm-main' },
          h('div', { className: 'dsh-orb-set-perm-title' },
            h('h4', null, name),
            h('span', { className: `dsh-orb-set-perm-status is-${tone}` }, status)),
          h('p', { className: 'dsh-orb-set-perm-reason' }, reason),
          h('p', { className: 'dsh-orb-set-perm-path' }, path)),
        h('button', {
          type: 'button',
          className: `dsh-orb-set-button${tone === 'ok' ? ' dsh-orb-set-ghost' : ' dsh-orb-set-primary'}`,
          disabled,
          onClick,
        }, open))
    }

    const style = `
/* The page borrows the voice card's vocabulary: a tinted icon, a title with one
   line of explanation, a control on the head line, and nested panels below. */
.dsh-orb-set {
  --dsh-orb-accent: var(--dsw-alias-button-info-fill, #2f6fed);
  --dsh-orb-line: color-mix(in srgb, currentColor 9%, transparent);
  --dsh-orb-line-soft: color-mix(in srgb, currentColor 7.5%, transparent);
  --dsh-orb-panel: color-mix(in srgb, currentColor 2.4%, transparent);
  display: flex; flex-direction: column; gap: 14px; max-width: 720px; color: inherit;
}
.dsh-orb-set p { margin: 0; color: color-mix(in srgb, currentColor 68%, transparent); font-size: 13px; line-height: 1.5; }
.dsh-orb-set h3, .dsh-orb-set h4 { margin: 0; }

/* Page header */
.dsh-orb-set-hero { display: flex; align-items: center; gap: 14px; padding: 2px 0 6px; }
.dsh-orb-set-hero-icon {
  flex: none; width: 48px; height: 48px; border-radius: 15px;
  display: flex; align-items: center; justify-content: center; color: var(--dsh-orb-accent);
  background: linear-gradient(145deg, color-mix(in srgb, var(--dsh-orb-accent) 16%, transparent), color-mix(in srgb, var(--dsh-orb-accent) 7%, transparent));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-orb-accent) 14%, transparent);
}
.dsh-orb-set-hero-icon svg { width: 26px; height: 26px; }
.dsh-orb-set-hero-text { min-width: 0; }
.dsh-orb-set .dsh-orb-set-title { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.02em; line-height: 1.25; }
.dsh-orb-set .dsh-orb-set-intro { margin: 3px 0 0; font-size: 13px; line-height: 1.5; color: color-mix(in srgb, currentColor 62%, transparent); }

/* Cards */
.dsh-orb-set-fields { border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.dsh-orb-set-fields:disabled { opacity: 0.55; }
.dsh-orb-set-card { border: 1px solid var(--dsh-orb-line); border-radius: 14px; padding: 16px 16px 17px; }
.dsh-orb-set-head { display: flex; align-items: flex-start; gap: 12px; }
.dsh-orb-set-head-icon {
  flex: none; width: 38px; height: 38px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 11%, transparent);
}
.dsh-orb-set-head-icon svg { width: 20px; height: 20px; }
.dsh-orb-set-head-text { flex: 1; min-width: 0; padding-top: 1px; }
.dsh-orb-set .dsh-orb-set-head-text h3 { font-size: 15px; font-weight: 600; line-height: 1.35; color: inherit; }
.dsh-orb-set .dsh-orb-set-head-text p { margin-top: 3px; font-size: 12.5px; line-height: 1.5; color: color-mix(in srgb, currentColor 62%, transparent); }
.dsh-orb-set-head-control { flex: none; display: flex; align-items: center; gap: 9px; margin-left: auto; padding-top: 2px; }
.dsh-orb-set-head-control .dsh-orb-set-ghost { border-color: color-mix(in srgb, currentColor 18%, transparent); color: color-mix(in srgb, currentColor 78%, transparent); }
.dsh-orb-set-head-state { font-size: 11px; line-height: 1.6; color: color-mix(in srgb, currentColor 55%, transparent); white-space: nowrap; }
.dsh-orb-set-card-body { margin-top: 14px; }
.dsh-orb-set-card > .dsh-orb-set-banner { margin-top: 10px; }

/* Nested panel, the sub-card voice uses for each column */
.dsh-orb-set-panel { border: 1px solid var(--dsh-orb-line-soft); border-radius: 12px; padding: 13px 14px; background: var(--dsh-orb-panel); }
.dsh-orb-set-panel + .dsh-orb-set-panel { margin-top: 10px; }
.dsh-orb-set-panel-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.dsh-orb-set-panel-text { min-width: 0; }
.dsh-orb-set .dsh-orb-set-panel-text h4 { font-size: 13.5px; font-weight: 600; color: inherit; }
.dsh-orb-set .dsh-orb-set-panel-text p { margin-top: 3px; font-size: 12px; line-height: 1.5; color: color-mix(in srgb, currentColor 58%, transparent); }
.dsh-orb-set-panel-switch { flex: none; display: flex; align-items: center; gap: 8px; }
.dsh-orb-set-panel-state { font-size: 11px; line-height: 1.6; color: color-mix(in srgb, currentColor 55%, transparent); white-space: nowrap; }

/* Fields and inputs */
.dsh-orb-set-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; font-size: 12px; }
.dsh-orb-set-field-label { font-size: 12.5px; font-weight: 500; line-height: 1.4; color: color-mix(in srgb, currentColor 84%, transparent); }
.dsh-orb-set-input {
  box-sizing: border-box; width: 100%; min-width: 0;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent); border-radius: 9px;
  background: color-mix(in srgb, currentColor 2.5%, transparent); color: inherit;
  font: inherit; font-size: 12.5px; line-height: 1.45; padding: 7px 10px;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.dsh-orb-set-input:focus { outline: none; border-color: var(--dsh-orb-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsh-orb-accent) 15%, transparent); }
.dsh-orb-set-select-wrap { position: relative; display: block; min-width: 0; }
.dsh-orb-set-select-wrap::after {
  content: ''; position: absolute; right: 13px; top: 50%; width: 6px; height: 6px;
  border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
  transform: translateY(-70%) rotate(45deg); opacity: 0.5; pointer-events: none;
}
.dsh-orb-set select.dsh-orb-set-input { appearance: none; -webkit-appearance: none; padding-right: 30px; cursor: pointer; }
.dsh-orb-set-model-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; align-items: start; }

/* Buttons */
.dsh-orb-set-button {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 2%, transparent); color: inherit;
  border-radius: 8px; padding: 7px 12px; font: inherit; font-size: 12.5px; font-weight: 500;
  line-height: 1.2; white-space: nowrap; cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease, transform 120ms ease;
}
.dsh-orb-set-button:hover:not(:disabled) { background: color-mix(in srgb, currentColor 6%, transparent); border-color: color-mix(in srgb, currentColor 26%, transparent); }
.dsh-orb-set-button:active:not(:disabled) { transform: translateY(0.5px); }
.dsh-orb-set-button:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; }
.dsh-orb-set-button:disabled { opacity: 0.5; cursor: default; }
.dsh-orb-set-ghost { border-color: transparent; background: transparent; }
.dsh-orb-set-ghost:hover:not(:disabled) { background: color-mix(in srgb, currentColor 4%, transparent); border-color: color-mix(in srgb, currentColor 14%, transparent); }
.dsh-orb-set-primary { background: var(--dsh-orb-accent); border-color: transparent; color: var(--dsw-alias-label-primary-inverted, #fff); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); }
.dsh-orb-set-primary:hover:not(:disabled) { background: var(--dsh-orb-accent); filter: brightness(1.06); border-color: transparent; }

/* Switch */
.dsh-orb-set-switch {
  width: 40px; height: 24px; border-radius: 999px; border: 0; padding: 0; flex: none;
  background: color-mix(in srgb, currentColor 18%, transparent); position: relative;
  cursor: pointer; transition: background 160ms ease;
}
.dsh-orb-set-switch:hover:not(:disabled) { background: color-mix(in srgb, currentColor 26%, transparent); }
.dsh-orb-set-switch::after {
  content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px;
  border-radius: 50%; background: var(--dsw-static-neutral-bluish-00, #fff);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); transition: transform 140ms ease;
}
.dsh-orb-set-switch.is-on { background: var(--dsh-orb-accent); }
.dsh-orb-set-switch.is-on:hover:not(:disabled) { background: var(--dsh-orb-accent); filter: brightness(1.05); }
.dsh-orb-set-switch.is-on::after { transform: translateX(16px); }
.dsh-orb-set-switch:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; }
.dsh-orb-set-switch:disabled { opacity: 0.55; cursor: default; }
.dsh-orb-set .is-locked { opacity: 0.45; }

/* Avatar */
.dsh-orb-set-avatar-row { display: flex; align-items: center; gap: 16px; }
.dsh-orb-set-avatar-frame {
  flex: none; padding: 3px; border-radius: 50%;
  background: linear-gradient(145deg, color-mix(in srgb, var(--dsh-orb-accent) 26%, transparent), color-mix(in srgb, var(--dsh-orb-accent) 6%, transparent));
}
.dsh-orb-set-avatar { display: block; width: 64px; height: 64px; border-radius: 50%; object-fit: cover; background: color-mix(in srgb, currentColor 8%, transparent); }
.dsh-orb-set-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; justify-content: flex-end; }
.dsh-orb-set-avatar-error { margin-top: 8px; }
/* Lasso satellite */
.dsh-orb-set-lasso-layout { display: grid; grid-template-columns: minmax(0, 1fr) 160px; gap: 18px; align-items: start; }
.dsh-orb-set-lasso-controls { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.dsh-orb-set-lasso-group { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-orb-set-lasso-label { font-size: 12.5px; font-weight: 500; line-height: 1.4; color: color-mix(in srgb, currentColor 84%, transparent); }
.dsh-orb-set-lasso-skins { display: flex; flex-wrap: wrap; gap: 6px; }
.dsh-orb-set-lasso-skin {
  display: inline-flex; align-items: center; gap: 6px;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent); border-radius: 8px;
  background: transparent; color: inherit; padding: 6px 9px;
  font: inherit; font-size: 12px; line-height: 1.2; cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
}
.dsh-orb-set-lasso-skin:hover:not(:disabled) { background: color-mix(in srgb, currentColor 4%, transparent); }
.dsh-orb-set-lasso-skin[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--dsh-orb-accent) 48%, transparent);
  background: color-mix(in srgb, var(--dsh-orb-accent) 9%, transparent);
  color: var(--dsh-orb-accent); font-weight: 600;
}
.dsh-orb-set-lasso-skin:disabled { opacity: 0.5; cursor: default; }
.dsh-orb-set-lasso-dot {
  flex: none; width: 14px; height: 14px; border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  background: rgba(138, 138, 147, 0.8); background-position: center; background-size: cover;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}
.dsh-orb-set-lasso-skin[data-skin="glass"] .dsh-orb-set-lasso-dot { background: rgba(28, 28, 34, 0.52); }
.dsh-orb-set-lasso-skin[data-skin="theme"] .dsh-orb-set-lasso-dot { background: #3b82f6; }
.dsh-orb-set-lasso-grid { display: grid; grid-template-columns: repeat(3, 30px); gap: 4px; width: max-content; }
.dsh-orb-set-lasso-cell {
  width: 30px; height: 30px; padding: 0;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent); border-radius: 8px;
  background: transparent; color: inherit; font: inherit; font-size: 14px; line-height: 1;
  cursor: pointer; transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
}
.dsh-orb-set-lasso-cell:hover:not(:disabled) { background: color-mix(in srgb, currentColor 4%, transparent); }
.dsh-orb-set-lasso-cell[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--dsh-orb-accent) 52%, transparent);
  background: color-mix(in srgb, var(--dsh-orb-accent) 10%, transparent);
  color: var(--dsh-orb-accent);
}
.dsh-orb-set-lasso-cell:disabled { opacity: 0.5; cursor: default; }
.dsh-orb-set-lasso-center {
  width: 30px; height: 30px; border-radius: 50%; align-self: center; justify-self: center;
  background: color-mix(in srgb, currentColor 12%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 10%, transparent);
}
.dsh-orb-set-lasso-length { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dsh-orb-set-lasso-length-value { font-size: 11.5px; color: color-mix(in srgb, currentColor 55%, transparent); font-variant-numeric: tabular-nums; }
.dsh-orb-set-range { width: 100%; accent-color: var(--dsh-orb-accent); }
.dsh-orb-set-lasso-balance-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dsh-orb-set-lasso-hint { font-size: 12px; line-height: 1.5; color: color-mix(in srgb, currentColor 58%, transparent); }
.dsh-orb-set-lasso-preview-wrap { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.dsh-orb-set-lasso-preview {
  position: relative; width: 148px; height: 148px; box-sizing: border-box;
  border: 1px solid var(--dsh-orb-line-soft); border-radius: 14px;
  background: var(--dsh-orb-panel); overflow: hidden;
}
.dsh-orb-set-lasso-preview-ball {
  position: absolute; left: 50%; top: 50%; width: 64px; height: 64px;
  transform: translate(-50%, -50%); border-radius: 50%; overflow: hidden;
  background: color-mix(in srgb, currentColor 8%, transparent);
  box-shadow: 0 3px 8px rgba(17, 17, 17, 0.28);
}
.dsh-orb-set-lasso-preview-ball img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dsh-orb-set-lasso-preview-satellite {
  position: absolute; height: 24px; box-sizing: border-box;
  display: flex; align-items: center; justify-content: center;
  padding: 0 8px; border: 2px solid rgba(255, 255, 255, 0.9); border-radius: 999px;
  background: rgba(138, 138, 147, 0.8); color: #fff;
  font-size: 10px; font-weight: 700; line-height: 1; white-space: nowrap;
  box-shadow: 0 2px 6px rgba(17, 17, 17, 0.3);
  background-position: center; background-size: cover;
}
.dsh-orb-set-lasso-preview-satellite[data-skin="glass"] { background: rgba(28, 28, 34, 0.52); }
.dsh-orb-set-lasso-preview-satellite[data-skin="theme"] { background: #3b82f6; }
.dsh-orb-set-lasso-preview-satellite[data-skin="avatar"] {
  background-color: rgba(28, 28, 34, 0.4);
  background-blend-mode: multiply;
}
.dsh-orb-set-lasso-preview-caption { font-size: 11px; color: color-mix(in srgb, currentColor 52%, transparent); }
@media (max-width: 560px) {
  .dsh-orb-set-lasso-layout { grid-template-columns: 1fr; }
  .dsh-orb-set-lasso-preview-wrap { flex-direction: row; }
}

.dsh-orb-set-presets { margin-top: 12px; padding: 12px 13px 11px; border: 1px solid var(--dsh-orb-line-soft); border-radius: 12px; background: var(--dsh-orb-panel); }
.dsh-orb-set-presets-title { margin: 0 0 7px; font-size: 11.5px; font-weight: 600; letter-spacing: 0.02em; color: color-mix(in srgb, currentColor 55%, transparent); }
.dsh-orb-set-presets-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.dsh-orb-set-preset {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 5px;
  width: 68px; padding: 6px 4px 5px; border: 1px solid transparent; border-radius: 11px;
  background: transparent; color: inherit; font: inherit; cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}
.dsh-orb-set-preset img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; background: color-mix(in srgb, currentColor 8%, transparent); }
.dsh-orb-set-preset span { font-size: 11px; line-height: 1.2; color: color-mix(in srgb, currentColor 72%, transparent); }
.dsh-orb-set-preset:hover:not(:disabled) { border-color: color-mix(in srgb, currentColor 12%, transparent); background: color-mix(in srgb, currentColor 4%, transparent); }
.dsh-orb-set-preset.is-selected { border-color: color-mix(in srgb, var(--dsh-orb-accent) 40%, transparent); background: color-mix(in srgb, var(--dsh-orb-accent) 8%, transparent); }
.dsh-orb-set-preset.is-selected span { color: var(--dsh-orb-accent); font-weight: 600; }
.dsh-orb-set-preset.is-selected::after { content: ''; position: absolute; top: 4px; right: 9px; width: 7px; height: 7px; border-radius: 50%; background: var(--dsh-orb-accent); box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-3, #fff); }
.dsh-orb-set-preset:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 1px; }
.dsh-orb-set-more { margin-left: auto; align-self: center; padding: 4px 2px; color: var(--dsh-orb-accent); font-size: 12px; font-weight: 500; line-height: 1.2; text-decoration: none; white-space: nowrap; }
.dsh-orb-set-more.is-alone { margin-left: 0; }
.dsh-orb-set-more:hover { text-decoration: underline; }
.dsh-orb-set-more:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; border-radius: 4px; }

/* Width, errors, notices */
.dsh-orb-set-banner { color: color-mix(in srgb, currentColor 62%, transparent); }
.dsh-orb-set-card > .dsh-orb-set-banner { display: flex; align-items: center; gap: 7px; font-size: 12px; line-height: 1.5; }
.dsh-orb-set > .dsh-orb-set-banner { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border: 1px solid color-mix(in srgb, currentColor 10%, transparent); border-radius: 10px; background: color-mix(in srgb, currentColor 2.5%, transparent); font-size: 12.5px; }
.dsh-orb-set > .dsh-orb-set-banner::before { content: ''; flex: none; width: 6px; height: 6px; margin-top: 6px; border-radius: 50%; background: color-mix(in srgb, currentColor 38%, transparent); }
.dsh-orb-set-card > .dsh-orb-set-banner::before { content: ''; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsh-orb-accent); }
.dsh-orb-set-error { margin-top: 8px; color: var(--dsw-alias-state-error-primary, #d92d20); }
.dsh-orb-set > .dsh-orb-set-error { margin-top: 0; }
.dsh-orb-set p.dsh-orb-set-error { margin-top: 8px; color: var(--dsw-alias-state-error-primary, #d92d20); }
.dsh-orb-set > .dsh-orb-set-error { margin-top: 0; }
.dsh-orb-set-muted { color: color-mix(in srgb, currentColor 58%, transparent); }
.dsh-orb-set-update-builds { margin-top: 10px; }
.dsh-orb-set-notice { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: 14px; border: 1px solid transparent; }
.dsh-orb-set-notice.is-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d92d20) 40%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d92d20) 8%, transparent); }
.dsh-orb-set-notice.is-wait { border-color: color-mix(in srgb, var(--dsh-orb-accent) 35%, transparent); background: color-mix(in srgb, var(--dsh-orb-accent) 7%, transparent); }
.dsh-orb-set-notice.is-info { border-color: color-mix(in srgb, var(--dsh-orb-accent) 32%, transparent); background: color-mix(in srgb, var(--dsh-orb-accent) 6%, transparent); }
.dsh-orb-set-notice-mark { flex: none; width: 23px; height: 23px; margin-top: -1px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; line-height: 1; }
.dsh-orb-set-notice.is-error .dsh-orb-set-notice-mark { background: var(--dsw-alias-state-error-primary, #d92d20); color: var(--dsw-static-neutral-bluish-00, #fff); }
.dsh-orb-set-notice.is-wait .dsh-orb-set-notice-mark { border: 2px solid color-mix(in srgb, var(--dsh-orb-accent) 28%, transparent); border-top-color: var(--dsh-orb-accent); animation: dsh-orb-set-spin 0.9s linear infinite; }
.dsh-orb-set-notice.is-info .dsh-orb-set-notice-mark { background: var(--dsh-orb-accent); color: var(--dsw-alias-label-primary-inverted, #fff); font-size: 13px; }
@keyframes dsh-orb-set-spin { to { transform: rotate(360deg); } }
.dsh-orb-set-notice-main { flex: 1; min-width: 0; }
.dsh-orb-set .dsh-orb-set-notice-title { margin: 0; font-size: 14px; font-weight: 600; color: inherit; }
.dsh-orb-set-notice.is-error .dsh-orb-set-notice-title { color: var(--dsw-alias-state-error-primary, #d92d20); }
.dsh-orb-set p.dsh-orb-set-notice-body { margin: 4px 0 0; font-size: 12.5px; line-height: 1.5; color: color-mix(in srgb, currentColor 72%, transparent); }
.dsh-orb-set .dsh-orb-set-notice-action { flex: none; margin-left: auto; align-self: center; border: 0; border-radius: 8px; padding: 8px 14px; font: inherit; font-size: 12.5px; font-weight: 600; white-space: nowrap; cursor: pointer; background: var(--dsh-orb-accent); color: var(--dsw-alias-label-primary-inverted, #fff); }
.dsh-orb-set .dsh-orb-set-notice-action:hover:enabled { filter: brightness(1.08); }
.dsh-orb-set .dsh-orb-set-notice-action:disabled { opacity: 0.5; cursor: default; }
.dsh-orb-set .dsh-orb-set-notice-action:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; }
.dsh-orb-set-whats-new-head { display: flex; align-items: flex-start; gap: 10px; }
.dsh-orb-set-whats-new-head .dsh-orb-set-notice-title { flex: 1; min-width: 0; }
.dsh-orb-set .dsh-orb-set-whats-new-close { flex: none; margin: -3px -4px 0 0; border: 0; border-radius: 6px; padding: 0 5px; background: transparent; color: inherit; font: inherit; font-size: 20px; line-height: 1.1; opacity: 0.55; cursor: pointer; }
.dsh-orb-set .dsh-orb-set-whats-new-close:hover { opacity: 1; }
.dsh-orb-set .dsh-orb-set-whats-new-close:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; }
.dsh-orb-set-whats-new-list { margin: 8px 0 0; padding-left: 18px; list-style: disc; font-size: 12.5px; line-height: 1.6; color: color-mix(in srgb, currentColor 72%, transparent); }
.dsh-orb-set-whats-new-list li { margin: 3px 0; }
.dsh-orb-set-whats-new-foot { display: flex; justify-content: flex-end; margin-top: 10px; }
.dsh-orb-set-whats-new-foot .dsh-orb-set-notice-action { margin-left: 0; }

/* Permissions */
.dsh-orb-set .dsh-orb-set-tcc-hint { font-size: 12.5px; color: color-mix(in srgb, currentColor 62%, transparent); }
.dsh-orb-set-perms { margin-top: 10px; display: flex; flex-direction: column; border: 1px solid var(--dsh-orb-line-soft); border-radius: 12px; background: var(--dsh-orb-panel); overflow: hidden; }
.dsh-orb-set-perm { display: flex; align-items: center; gap: 14px; padding: 12px 14px; }
.dsh-orb-set-perm + .dsh-orb-set-perm { border-top: 1px dashed color-mix(in srgb, currentColor 10%, transparent); }
.dsh-orb-set-perm-main { flex: 1; min-width: 0; }
.dsh-orb-set-perm-title { display: flex; align-items: center; gap: 8px; }
.dsh-orb-set .dsh-orb-set-perm-title h4 { font-size: 13.5px; font-weight: 600; color: inherit; }
.dsh-orb-set-perm-status { flex: none; font-size: 10.5px; font-weight: 600; line-height: 1.6; padding: 1px 8px; border-radius: 999px; }
.dsh-orb-set-perm-status.is-ok { color: var(--dsw-alias-state-success-primary, #12b76a); background: color-mix(in srgb, #12b76a 13%, transparent); }
.dsh-orb-set-perm-status.is-off { color: var(--dsw-alias-state-warn-primary, #b45309); background: color-mix(in srgb, #d97706 12%, transparent); }
.dsh-orb-set-perm-status.is-wait { color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 11%, transparent); }
.dsh-orb-set .dsh-orb-set-perm-reason { margin-top: 2px; font-size: 12px; line-height: 1.45; color: color-mix(in srgb, currentColor 60%, transparent); }
.dsh-orb-set .dsh-orb-set-perm-path { margin-top: 2px; font-size: 11px; line-height: 1.45; color: color-mix(in srgb, currentColor 46%, transparent); }
.dsh-orb-set-perm .dsh-orb-set-button { flex: none; }
.dsh-orb-set .dsh-orb-set-tcc-foot { margin-top: 10px; font-size: 11.5px; line-height: 1.55; color: color-mix(in srgb, currentColor 52%, transparent); }

/* Workspace */
.dsh-orb-set-workspace-top { display: flex; align-items: center; gap: 10px; }
.dsh-orb-set .dsh-orb-set-workspace-path { flex: 1; min-width: 0; font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; color: color-mix(in srgb, currentColor 60%, transparent); }
.dsh-orb-set-badge { flex: none; font-size: 10.5px; font-weight: 600; line-height: 1.6; padding: 1px 8px; border-radius: 999px; color: color-mix(in srgb, currentColor 58%, transparent); background: color-mix(in srgb, currentColor 7%, transparent); }
.dsh-orb-set-badge.is-custom { color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 10%, transparent); }
.dsh-orb-set-workspace-controls { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.dsh-orb-set-workspace-controls .dsh-orb-set-actions { margin-left: 0; }
.dsh-orb-set-path {
  flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  text-align: start; cursor: pointer; border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  background: color-mix(in srgb, currentColor 2%, transparent); color: inherit; border-radius: 8px;
  padding: 7px 10px; font: inherit; font-size: 12px;
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  transition: border-color 120ms ease;
}
.dsh-orb-set-path:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dsh-orb-accent) 45%, transparent); }
.dsh-orb-set-path:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; }
.dsh-orb-set-path:disabled { opacity: 0.6; cursor: default; }
.dsh-orb-set-pick { flex: none; }

/* History */
.dsh-orb-set-history-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.dsh-orb-set-history-field { flex: none; min-width: 132px; }
.dsh-orb-set .dsh-orb-set-history-hint { margin-top: 10px; font-size: 11.5px; line-height: 1.55; color: color-mix(in srgb, currentColor 52%, transparent); }
.dsh-orb-set .dsh-orb-set-history-last { margin-top: 6px; display: flex; align-items: center; gap: 6px; font-size: 11.5px; line-height: 1.55; color: color-mix(in srgb, currentColor 52%, transparent); }
.dsh-orb-set .dsh-orb-set-history-last::before { content: ''; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary, #12b76a); box-shadow: 0 0 0 3px color-mix(in srgb, #12b76a 14%, transparent); }
.dsh-orb-set-history > .dsh-orb-set-card-body > .dsh-orb-set-banner { display: flex; align-items: center; gap: 7px; margin-top: 10px; font-size: 12px; }
.dsh-orb-set-history > .dsh-orb-set-card-body > .dsh-orb-set-banner::before { content: ''; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsh-orb-accent); }

/* Dialogs */
.dsh-orb-set-dialog-backdrop { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.32)); backdrop-filter: blur(2px); }
.dsh-orb-set-dialog {
  width: min(480px, 100%); max-height: min(72vh, 600px); overflow: auto;
  border: 1px solid var(--dsh-orb-line-soft); border-radius: 16px; padding: 22px 22px 20px;
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-3, #fff));
  box-shadow: 0 24px 80px var(--dsw-alias-bg-mask-3, rgba(0, 0, 0, 0.28));
}
.dsh-orb-set-dialog h3 { margin: 0 0 10px; font-size: 16px; font-weight: 600; }
.dsh-orb-set-dialog p { margin: 8px 0; font-size: 13px; line-height: 1.55; color: color-mix(in srgb, currentColor 68%, transparent); overflow-wrap: anywhere; }
.dsh-orb-set-dialog .dsh-orb-set-muted { color: color-mix(in srgb, currentColor 52%, transparent); }
.dsh-orb-set-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
.dsh-orb-set-dialog-list { margin: 12px 0 0; padding-left: 20px; max-height: 200px; overflow: auto; }
.dsh-orb-set-dialog-list li { margin: 4px 0; font-size: 12.5px; overflow-wrap: anywhere; }
.dsh-orb-set-dialog-progress { height: 4px; margin: 16px 0 4px; border-radius: 999px; background: color-mix(in srgb, currentColor 12%, transparent); overflow: hidden; }
.dsh-orb-set-dialog-progress-fill { width: 34%; height: 100%; border-radius: inherit; background: var(--dsh-orb-accent); animation: dsh-orb-set-progress 1.1s ease-in-out infinite; }
@keyframes dsh-orb-set-progress { from { transform: translateX(-110%); } to { transform: translateX(320%); } }

/* Voice: the reference card, unchanged in structure, now sharing the page head */
.dsh-orb-set-idle-body { margin: 0; }
.dsh-orb-set-voice-panel { margin-top: 12px; padding: 14px 15px 15px; border: 1px solid var(--dsh-orb-line-soft); border-radius: 13px; background: var(--dsh-orb-panel); }
.dsh-orb-set-voice-panel-head { display: flex; align-items: center; gap: 11px; }
.dsh-orb-set-voice-panel-icon { flex: none; width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 11%, transparent); }
.dsh-orb-set-voice-panel-icon svg { width: 19px; height: 19px; }
.dsh-orb-set-voice-panel-heading { flex: 1; min-width: 0; }
.dsh-orb-set .dsh-orb-set-voice-panel-heading h4 { font-size: 13.5px; font-weight: 600; color: inherit; }
.dsh-orb-set .dsh-orb-set-voice-panel-heading p { margin-top: 2px; font-size: 12px; line-height: 1.45; color: color-mix(in srgb, currentColor 58%, transparent); }
.dsh-orb-set-voice-panel-switch { flex: none; display: flex; align-items: center; gap: 8px; }
.dsh-orb-set-voice-panel-state { font-size: 11px; line-height: 1.6; color: color-mix(in srgb, currentColor 55%, transparent); white-space: nowrap; }
.dsh-orb-set-voice-panel-body { margin-top: 13px; }
.dsh-orb-set-voice-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px 20px; align-items: start; }
.dsh-orb-set-voice-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; font-size: 12px; }
.dsh-orb-set-voice-field.is-wide { grid-column: 1 / -1; }
.dsh-orb-set-voice-field-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.dsh-orb-set-voice-field-label { font-size: 12.5px; font-weight: 500; color: color-mix(in srgb, currentColor 84%, transparent); }
.dsh-orb-set-voice-field-value { flex: none; font-size: 11.5px; font-weight: 600; line-height: 1.4; padding: 1px 8px; border-radius: 999px; color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 10%, transparent); font-variant-numeric: tabular-nums; white-space: nowrap; }
.dsh-orb-set-voice-field-scale { display: flex; justify-content: space-between; gap: 8px; font-size: 10.5px; line-height: 1.2; color: color-mix(in srgb, currentColor 52%, transparent); font-variant-numeric: tabular-nums; }
.dsh-orb-set-voice-field-hint { font-size: 11px; line-height: 1.5; color: color-mix(in srgb, currentColor 56%, transparent); }
.dsh-orb-set-voice-link { color: var(--dsh-orb-accent); text-decoration: none; font-weight: 500; }
.dsh-orb-set-voice-link:hover { text-decoration: underline; }
.dsh-orb-set-voice-link:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 2px; border-radius: 4px; }
.dsh-orb-set-voice-field-range { -webkit-appearance: none; appearance: none; width: 100%; height: 20px; margin: 0; padding: 0; background: transparent; cursor: pointer; }
.dsh-orb-set-voice-field-range::-webkit-slider-runnable-track { height: 5px; border-radius: 999px; background: linear-gradient(90deg, var(--dsh-orb-accent) 0 var(--dsh-orb-voice-fill, 0%), color-mix(in srgb, currentColor 13%, transparent) var(--dsh-orb-voice-fill, 0%) 100%); }
.dsh-orb-set-voice-field-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; margin-top: -5.5px; border-radius: 50%; border: 2px solid var(--dsh-orb-accent); background: var(--dsw-alias-bg-overlay, #fff); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22); transition: transform 120ms ease, box-shadow 120ms ease; }
.dsh-orb-set-voice-field-range:hover::-webkit-slider-thumb { transform: scale(1.08); }
.dsh-orb-set-voice-field-range:focus { outline: none; }
.dsh-orb-set-voice-field-range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsh-orb-accent) 20%, transparent); }
.dsh-orb-set-voice-field-range::-moz-range-track { height: 5px; border-radius: 999px; background: color-mix(in srgb, currentColor 13%, transparent); }
.dsh-orb-set-voice-field-range::-moz-range-progress { height: 5px; border-radius: 999px; background: var(--dsh-orb-accent); }
.dsh-orb-set-voice-field-range::-moz-range-thumb { width: 13px; height: 13px; border-radius: 50%; border: 2px solid var(--dsh-orb-accent); background: var(--dsw-alias-bg-overlay, #fff); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22); }
.dsh-orb-set-voice-input { box-sizing: border-box; width: 100%; min-width: 0; border: 1px solid color-mix(in srgb, currentColor 16%, transparent); border-radius: 9px; background: color-mix(in srgb, currentColor 2.5%, transparent); color: inherit; font: inherit; font-size: 12.5px; line-height: 1.45; padding: 7px 10px; transition: border-color 120ms ease, box-shadow 120ms ease; }
.dsh-orb-set-voice-input:focus { outline: none; border-color: var(--dsh-orb-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsh-orb-accent) 15%, transparent); }
.dsh-orb-set textarea.dsh-orb-set-voice-input { min-height: 56px; resize: vertical; }
.dsh-orb-set-voice-select { position: relative; display: block; }
.dsh-orb-set-voice-select::after { content: ''; position: absolute; right: 13px; top: 50%; width: 6px; height: 6px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: translateY(-70%) rotate(45deg); opacity: 0.5; pointer-events: none; }
.dsh-orb-set-voice-select select { appearance: none; -webkit-appearance: none; padding-right: 30px; }
.dsh-orb-set-voice-seg { display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: color-mix(in srgb, currentColor 6%, transparent); }
.dsh-orb-set-voice-seg-item { flex: 1; min-width: 0; border: 0; border-radius: 7px; background: transparent; color: color-mix(in srgb, currentColor 68%, transparent); font: inherit; font-size: 12px; font-weight: 500; padding: 6px 8px; cursor: pointer; white-space: nowrap; transition: background 120ms ease, color 120ms ease, box-shadow 120ms ease; }
.dsh-orb-set-voice-seg-item:hover:not(.is-active) { background: color-mix(in srgb, currentColor 5%, transparent); color: inherit; }
.dsh-orb-set-voice-seg-item.is-active { background: var(--dsh-orb-accent); color: var(--dsw-alias-label-primary-inverted, #fff); box-shadow: 0 1px 4px color-mix(in srgb, var(--dsh-orb-accent) 35%, transparent); }
.dsh-orb-set-voice-seg-item:focus-visible { outline: 2px solid var(--dsh-orb-accent); outline-offset: 1px; }
.dsh-orb-set-voice-model-block { margin-top: 14px; padding-top: 12px; border-top: 1px dashed color-mix(in srgb, currentColor 13%, transparent); }
.dsh-orb-set-voice-model { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dsh-orb-set-voice-model-info { display: flex; align-items: center; gap: 9px; min-width: 0; }
.dsh-orb-set-voice-model-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: color-mix(in srgb, currentColor 28%, transparent); }
.dsh-orb-set-voice-model-dot.is-ready { background: #12b76a; box-shadow: 0 0 0 3px color-mix(in srgb, #12b76a 16%, transparent); }
.dsh-orb-set-voice-model-dot.is-active { background: var(--dsh-orb-accent); animation: dsh-orb-set-voice-pulse 1.4s ease-in-out infinite; }
@keyframes dsh-orb-set-voice-pulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsh-orb-accent) 32%, transparent); } 50% { box-shadow: 0 0 0 5px transparent; } }
.dsh-orb-set-voice-model-text { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; min-width: 0; }
.dsh-orb-set-voice-model-name { font-size: 12.5px; font-weight: 600; }
.dsh-orb-set-voice-model-state { font-size: 11.5px; color: color-mix(in srgb, currentColor 58%, transparent); }
.dsh-orb-set .dsh-orb-set-voice-action { flex: none; padding: 6px 11px; border-radius: 8px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.dsh-orb-set-voice-model .dsh-orb-set-ghost { border-color: color-mix(in srgb, currentColor 18%, transparent); color: color-mix(in srgb, currentColor 78%, transparent); }
.dsh-orb-set-voice-progress { margin-top: 10px; }
.dsh-orb-set-voice-progress-track { height: 5px; border-radius: 999px; background: color-mix(in srgb, currentColor 12%, transparent); overflow: hidden; }
.dsh-orb-set-voice-progress-track > span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, color-mix(in srgb, var(--dsh-orb-accent) 65%, #fff), var(--dsh-orb-accent)); transition: width 240ms ease; }
.dsh-orb-set .dsh-orb-set-voice-progress-text { margin: 5px 0 0; font-size: 11px; color: color-mix(in srgb, currentColor 55%, transparent); }
.dsh-orb-set-voice-mic { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding: 10px 12px; border-radius: 11px; border: 1px solid color-mix(in srgb, #d97706 22%, transparent); background: color-mix(in srgb, #d97706 8%, transparent); }
.dsh-orb-set-voice-mic-icon { flex: none; display: flex; color: var(--dsw-alias-state-warning-primary, #b45309); }
.dsh-orb-set .dsh-orb-set-voice-mic-text { flex: 1; min-width: 0; margin: 0; font-size: 12px; line-height: 1.45; color: inherit; }

/* Help tip popover (? circle: hover or click to pin) */
.dsh-orb-set-head-title-row { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.dsh-orb-tip-label { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 500; line-height: 1.4; color: color-mix(in srgb, currentColor 86%, transparent); }
.dsh-orb-tip-wrap { position: relative; display: inline-flex; align-items: center; flex: none; vertical-align: middle; }
.dsh-orb-tip-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 16px; height: 16px; padding: 0; border-radius: 50%;
  border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  background: transparent; color: color-mix(in srgb, currentColor 54%, transparent);
  font: inherit; font-size: 10.5px; font-weight: 600; line-height: 1;
  cursor: pointer; transition: color 120ms ease, border-color 120ms ease, background 120ms ease;
}
.dsh-orb-tip-btn:hover,
.dsh-orb-tip-wrap.is-open .dsh-orb-tip-btn,
.dsh-orb-tip-btn:focus-visible {
  color: var(--dsh-orb-accent);
  border-color: color-mix(in srgb, var(--dsh-orb-accent) 55%, transparent);
  background: color-mix(in srgb, var(--dsh-orb-accent) 10%, transparent);
  outline: none;
}
.dsh-orb-tip-pop {
  position: absolute; z-index: 60; width: 264px; max-width: min(290px, 72vw);
  padding: 9px 11px; border-radius: 10px;
  border: 1px solid var(--dsh-orb-line);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-3, #fff));
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 11.5px; font-weight: 400; line-height: 1.55; text-align: start; white-space: normal;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.16), 0 2px 6px rgba(0, 0, 0, 0.06);
  opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity 140ms ease, transform 140ms ease, visibility 140ms ease;
}
.dsh-orb-tip-pop::before { content: ''; position: absolute; left: 0; right: 0; height: 10px; }
.dsh-orb-tip-wrap.is-place-top .dsh-orb-tip-pop { bottom: calc(100% + 8px); transform: translateY(4px); }
.dsh-orb-tip-wrap.is-place-top .dsh-orb-tip-pop::before { top: 100%; }
.dsh-orb-tip-wrap.is-place-bottom .dsh-orb-tip-pop { top: calc(100% + 8px); transform: translateY(-4px); }
.dsh-orb-tip-wrap.is-place-bottom .dsh-orb-tip-pop::before { bottom: 100%; }
.dsh-orb-tip-wrap.is-align-start .dsh-orb-tip-pop { left: -6px; }
.dsh-orb-tip-wrap.is-align-end .dsh-orb-tip-pop { right: -6px; }
.dsh-orb-tip-wrap.is-align-center .dsh-orb-tip-pop { left: 50%; transform: translateX(-50%) translateY(4px); }
.dsh-orb-tip-wrap.is-align-center.is-place-bottom .dsh-orb-tip-pop { transform: translateX(-50%) translateY(-4px); }
.dsh-orb-tip-wrap:hover .dsh-orb-tip-pop,
.dsh-orb-tip-wrap:focus-within .dsh-orb-tip-pop,
.dsh-orb-tip-wrap.is-open .dsh-orb-tip-pop {
  opacity: 1; visibility: visible; pointer-events: auto; transform: translateY(0);
}
.dsh-orb-tip-wrap.is-align-center:hover .dsh-orb-tip-pop,
.dsh-orb-tip-wrap.is-align-center:focus-within .dsh-orb-tip-pop,
.dsh-orb-tip-wrap.is-align-center.is-open .dsh-orb-tip-pop {
  transform: translateX(-50%) translateY(0);
}

/* Interconnect */
.dsh-orb-mesh-note { margin: 0; font-size: 12.5px; color: color-mix(in srgb, currentColor 55%, transparent); }
.dsh-orb-mesh-load-error { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.dsh-orb-mesh-load-error .dsh-orb-set-error { flex: 1; min-width: 220px; margin: 0; }
.dsh-orb-mesh-card-stack { display: flex; flex-direction: column; gap: 12px; }
.dsh-orb-mesh-panel-stack { display: flex; flex-direction: column; gap: 12px; }
.dsh-orb-mesh-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; align-items: end; }
.dsh-orb-mesh-divider { border-top: 1px dashed color-mix(in srgb, currentColor 11%, transparent); }
.dsh-orb-mesh-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.dsh-orb-mesh-card-foot.is-start { justify-content: flex-start; }
.dsh-orb-mesh-card-foot:not(:first-child) { margin-top: 2px; }
.dsh-orb-mesh-inline-banner { margin-bottom: 10px; padding: 8px 11px; border-radius: 9px; background: color-mix(in srgb, var(--dsh-orb-accent) 8%, transparent); font-size: 12px; }
.dsh-orb-mesh-approval-box { margin-bottom: 10px !important; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--dsh-orb-line-soft); background: var(--dsh-orb-panel); font-size: 12px !important; }
.dsh-orb-mesh-manual { margin-top: 12px; padding-top: 12px; border-top: 1px dashed color-mix(in srgb, currentColor 13%, transparent); display: flex; flex-direction: column; gap: 10px; }
.dsh-orb-mesh-manual-head { display: flex; align-items: center; }
.dsh-orb-mesh-manual-more { margin-top: 2px; }
.dsh-orb-mesh-manual-more > summary { cursor: pointer; font-size: 12px; color: color-mix(in srgb, currentColor 60%, transparent); }
.dsh-orb-mesh-manual-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px 16px; margin-top: 10px; }
.dsh-orb-mesh-setting-list { padding: 2px 14px; }
.dsh-orb-mesh-setting-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 11px 0; }
.dsh-orb-mesh-setting-row + .dsh-orb-mesh-setting-row { border-top: 1px dashed color-mix(in srgb, currentColor 10%, transparent); }
.dsh-orb-mesh-usage { font-size: 11.5px; color: color-mix(in srgb, currentColor 56%, transparent); font-variant-numeric: tabular-nums; }
.dsh-orb-mesh-pill {
  flex: none; display: inline-flex; align-items: center; padding: 1px 8px; border-radius: 999px;
  font-size: 10.5px; font-weight: 500; line-height: 17px;
  color: color-mix(in srgb, currentColor 64%, transparent);
  background: color-mix(in srgb, currentColor 7%, transparent);
}
.dsh-orb-mesh-pill.is-safe { color: #12b76a; background: color-mix(in srgb, #12b76a 12%, transparent); }
.dsh-orb-mesh-pill.is-accent { color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 11%, transparent); }
.dsh-orb-mesh-danger-btn { color: var(--dsw-alias-state-error-primary, #b42318); }
.dsh-orb-mesh-danger-btn:hover:not(:disabled) {
  color: var(--dsw-alias-state-error-primary, #b42318);
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #b42318) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #b42318) 7%, transparent);
}
.dsh-orb-mesh-approval-url { display: inline-block; margin-top: 5px; padding: 4px 7px; border-radius: 6px; background: color-mix(in srgb, currentColor 7%, transparent); font-family: var(--ds-font-family-code, monospace); font-size: 11.5px; overflow-wrap: anywhere; user-select: all; }
.dsh-orb-mesh-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px 18px; margin: 0; }
.dsh-orb-mesh-fact { min-width: 0; }
.dsh-orb-mesh-fact dt { font-size: 11.5px; color: color-mix(in srgb, currentColor 54%, transparent); }
.dsh-orb-mesh-fact dd { margin: 3px 0 0; font-size: 12.5px; overflow-wrap: anywhere; }
.dsh-orb-mesh-mono { font-family: var(--ds-font-family-code, monospace); font-size: 11.5px; line-height: 1.5; }
.dsh-orb-mesh-name-row { display: flex; align-items: end; gap: 10px; }
.dsh-orb-mesh-name-row > .dsh-orb-set-field,
.dsh-orb-mesh-name-row > .dsh-orb-set-input { flex: 1; min-width: 0; }
.dsh-orb-mesh-devices-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.dsh-orb-mesh-devices-list { display: flex; flex-direction: column; gap: 6px; }
.dsh-orb-mesh-device {
  display: flex; align-items: center; gap: 8px; min-width: 0; padding: 8px 10px;
  border-radius: 9px; border: 1px solid var(--dsh-orb-line-soft);
  background: color-mix(in srgb, currentColor 1.4%, transparent);
}
.dsh-orb-mesh-device-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: color-mix(in srgb, currentColor 30%, transparent); }
.dsh-orb-mesh-device-dot.is-online { background: #12b76a; box-shadow: 0 0 0 3px color-mix(in srgb, #12b76a 16%, transparent); }
.dsh-orb-mesh-device-name { min-width: 0; font-size: 12.5px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-orb-mesh-tag { flex: none; padding: 0 7px; border-radius: 999px; font-size: 10px; line-height: 16px; color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 10%, transparent); }
.dsh-orb-mesh-device-platform { margin-left: auto; flex: none; font-size: 10.5px; color: color-mix(in srgb, currentColor 48%, transparent); }
.dsh-orb-mesh-device-state { flex: none; font-size: 11px; color: color-mix(in srgb, currentColor 54%, transparent); min-width: 28px; text-align: end; }
.dsh-orb-mesh-device-state.is-online { color: #12b76a; font-weight: 500; }
.dsh-orb-mesh-state { flex: none; padding: 2px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 500; line-height: 18px; color: color-mix(in srgb, currentColor 60%, transparent); background: color-mix(in srgb, currentColor 7%, transparent); }
.dsh-orb-mesh-state.is-connected { color: #12b76a; background: color-mix(in srgb, #12b76a 12%, transparent); }
.dsh-orb-mesh-state.is-offline { color: var(--dsw-alias-state-error-primary, #b42318); background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #b42318) 10%, transparent); }
.dsh-orb-mesh-audit-panel { padding: 4px 14px; }
.dsh-orb-mesh-audit-empty { padding: 9px 0; font-size: 12px; color: color-mix(in srgb, currentColor 52%, transparent); }
.dsh-orb-mesh-audit-list { display: flex; flex-direction: column; }
.dsh-orb-mesh-audit-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; font-size: 12px; min-width: 0; }
.dsh-orb-mesh-audit-row + .dsh-orb-mesh-audit-row { border-top: 1px dashed color-mix(in srgb, currentColor 10%, transparent); }
.dsh-orb-mesh-dir { flex: none; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 500; white-space: nowrap; }
.dsh-orb-mesh-dir.is-out { color: var(--dsh-orb-accent); background: color-mix(in srgb, var(--dsh-orb-accent) 10%, transparent); }
.dsh-orb-mesh-dir.is-in { color: #12b76a; background: color-mix(in srgb, #12b76a 12%, transparent); }
.dsh-orb-mesh-audit-purpose { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: inherit; }
.dsh-orb-mesh-audit-time { flex: none; font-size: 11px; color: color-mix(in srgb, currentColor 50%, transparent); white-space: nowrap; font-variant-numeric: tabular-nums; }

@media (max-width: 620px) {
  .dsh-orb-set-head { flex-wrap: wrap; }
  .dsh-orb-set-head-control { margin-left: 0; padding-left: 50px; }
  .dsh-orb-set-head-state { display: none; }
  .dsh-orb-set-voice-panel-switch .dsh-orb-set-voice-panel-state { display: none; }
  .dsh-orb-set-avatar-row { align-items: flex-start; }
  .dsh-orb-set-actions { margin-left: 0; }
  .dsh-orb-set-workspace-controls { flex-wrap: wrap; }
  .dsh-orb-set-path { flex-basis: 100%; }
  .dsh-orb-set-history-row { align-items: flex-start; flex-direction: column; }
  .dsh-orb-set-history-field { width: 100%; }
  .dsh-orb-set-workspace-controls .dsh-orb-set-actions { width: 100%; justify-content: flex-end; }
  .dsh-orb-set-voice-model { flex-wrap: wrap; }
  .dsh-orb-set-model-fields { grid-template-columns: 1fr; }
  .dsh-orb-mesh-form-grid { grid-template-columns: 1fr; }
  .dsh-orb-mesh-audit-row { flex-wrap: wrap; }
  .dsh-orb-mesh-audit-time { margin-left: auto; }
  .dsh-orb-set-more { flex-basis: 100%; margin-left: 0; }
}
`

    /** Settings-section ids this page registers; the ball's menu rows name them. */
    const SECTION_ID = 'orb'
    const MESH_SECTION_ID = 'orb-mesh'
    const SECTION_IDS = [SECTION_ID, MESH_SECTION_ID]

    const inject = ['slots']

    function apply(ctx) {
      // Rewrite the node, don't just skip when it exists: a hot reload keeps the previous
      // run's <style> in the document, and an early return would leave old rules applied
      // to markup that already expects the new ones.
      let styleNode = document.getElementById('dsh-orb-settings-style')
      if (!styleNode) {
        styleNode = document.createElement('style')
        styleNode.id = 'dsh-orb-settings-style'
        document.head.append(styleNode)
      }
      styleNode.textContent = style
      /**
       * Show one of this page's sections in the main window's settings modal, switching
       * away from whichever section is up. The shell owns modal visibility: its store
       * handle is the ledger currency of the `sidebar.settings` entry, and its create()
       * hands back the mounted instance, whose openSection also opens the modal. Reports
       * false when no shell can be reached yet, so the caller leaves the request armed
       * and retries instead of dropping the click.
       * @param {string} sectionId - `orb` or `orb-mesh`; anything else falls back to `orb`.
       */
      function showSettingsSection(sectionId) {
        const targetId = SECTION_IDS.includes(sectionId) ? sectionId : SECTION_ID
        let entries
        let sections
        try {
          entries = ctx.slots.entries('sidebar.settings')
          sections = ctx.slots.entries('settings.section')
        } catch {
          return false
        }
        // openSection does not validate its id: opening one this page no longer occupies
        // would show the panel with no matching nav row and nothing in it.
        const ours = (sections ?? []).some((entry) => entry && entry.options && entry.options.id === targetId)
        if (!ours) return false
        for (const entry of entries ?? []) {
          // The handle rides the entry itself: SlotCore keeps only id/order/label/priority
          // inside `options`, and the mounted-store axis resolves `entry.store`.
          const handle = entry === undefined || entry === null
            ? undefined
            : entry.store ?? (entry.options === undefined ? undefined : entry.options.store)
          if (!handle || typeof handle !== 'object' || typeof handle.create !== 'function') continue
          let instance
          try {
            // A mounted shell returns the same instance every time; a bare store handle
            // would mint a fresh, invisible one per call — opening that helps nobody.
            instance = handle.create()
            if (instance !== handle.create()) continue
          } catch {
            continue
          }
          const openSection = instance && instance.actions ? instance.actions.openSection : undefined
          if (typeof openSection !== 'function') continue
          try {
            openSection(targetId)
          } catch {
            return false
          }
          return true
        }
        return false
      }
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: SECTION_ID,
        order: 25,
        label: () => copy().nav,
        inject: () => ({ openMeshSettings: () => showSettingsSection(MESH_SECTION_ID) }),
      }, OrbSettingsSection))
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: MESH_SECTION_ID,
        order: 26,
        label: () => copy().mesh.nav,
        inject: () => ({}),
      }, OrbMeshSection))
      // Main-window bridge. The ball cannot reach this window, so it arms targets on the
      // host and this page consumes them. Bookmark jumps open a session through the
      // workspace navigator: a bare sessions.retain would stack a second mainView
      // reference while the current session keeps its own, and the main view would never
      // move. The settings row asks this page to show the floating-ball section the ball
      // belongs to. Both are confirmed with a POST via request() — mutate() lives inside
      // the settings component and is not in scope here.
      ctx.effect(() => {
        let openedKey = ''
        let openedSettingsAt = 0
        const poll = setInterval(() => { void consume(); void consumeSettings() }, 2000)
        async function consume() {
          let target
          try {
            target = await request('/.dsh-orb/jump')
          } catch {
            return
          }
          const sessionId = target && typeof target.sessionId === 'string' ? target.sessionId : ''
          if (sessionId === '') {
            openedKey = ''
            return
          }
          // The arm timestamp makes the key: reading the same armed target
          // twice means the earlier confirm failed — re-confirm only, never
          // re-open, or every poll would yank the main view back.
          const key = `${sessionId}:${typeof target.at === 'number' ? target.at : 0}`
          if (key !== openedKey) {
            let workspace
            try {
              workspace = ctx.get('uiWorkspace')
            } catch {
              workspace = undefined
            }
            if (workspace === undefined || typeof workspace.openSession !== 'function') return
            try {
              workspace.openSession(sessionId)
            } catch {
              // The session may not be listed yet; the target stays armed until it expires.
              return
            }
            openedKey = key
          }
          try {
            await request('/.dsh-orb/jump', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ sessionId }),
            })
          } catch {
            // Consuming is best-effort; the same-target guard above stops any yank loop.
          }
        }
        async function consumeSettings() {
          let target
          try {
            target = await request('/.dsh-orb/settings-open')
          } catch {
            return
          }
          const at = target && typeof target.at === 'number' ? target.at : 0
          if (at === 0) {
            openedSettingsAt = 0
            return
          }
          // Older hosts only send `at`; the floating-ball page is the old behaviour.
          const section = target && typeof target.section === 'string' ? target.section : SECTION_ID
          // Same guard as jumps, keyed on the arm timestamp: a confirm that got lost
          // re-confirms on the next poll instead of re-opening the panel.
          if (at !== openedSettingsAt) {
            if (!showSettingsSection(section)) {
              // The settings shell is not on the ledger yet (a cold launch composes
              // plugins after the first poll); the target stays armed and we retry.
              return
            }
            openedSettingsAt = at
          }
          try {
            await request('/.dsh-orb/settings-open', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ at, section }),
            })
          } catch {
            // Consuming is best-effort; the arm timestamp guard stops any reopen loop.
          }
        }
        return () => {
          clearInterval(poll)
        }
      }, 'dsh-orb: main-window bridge')
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})
