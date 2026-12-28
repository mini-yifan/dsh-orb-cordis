const { contextBridge, ipcRenderer, webUtils } = require('electron')

contextBridge.exposeInMainWorld('dshOrb', {
  // Drag signals only: the main process reads the cursor itself, so no coordinates cross IPC.
  dragPress() {
    ipcRenderer.send('orb:drag-press')
  },
  dragBegin() {
    ipcRenderer.send('orb:drag-begin')
  },
  dragMove(canDock) {
    ipcRenderer.send('orb:drag-move', canDock !== false)
  },
  dragEnd(canDock) {
    return ipcRenderer.invoke('orb:drag-end', canDock !== false)
  },
  unsnap() {
    return ipcRenderer.invoke('orb:unsnap')
  },
  setExpanded(expanded) {
    return ipcRenderer.invoke('orb:expand', Boolean(expanded))
  },
  syncStrip() {
    return ipcRenderer.invoke('orb:sync-strip')
  },
  send(text, lassoId, files) {
    ipcRenderer.send(
      'orb:prompt',
      text,
      typeof lassoId === 'string' ? lassoId : undefined,
      Array.isArray(files) ? files.filter(p => typeof p === 'string') : undefined,
    )
  },
  getDroppedFilePath(file) {
    try {
      if (webUtils && typeof webUtils.getPathForFile === 'function') {
        const resolved = webUtils.getPathForFile(file)
        if (typeof resolved === 'string' && resolved !== '') return resolved
      }
    } catch { /* fallback below */ }
    return typeof file?.path === 'string' && file.path !== '' ? file.path : ''
  },
  inspectLocalPaths(paths) {
    return ipcRenderer.invoke('orb:inspect-paths', Array.isArray(paths) ? paths : [])
  },
  revealPath(filePath) {
    return ipcRenderer.invoke('orb:reveal-path', typeof filePath === 'string' ? filePath : '')
  },
  notify(payload) {
    return ipcRenderer.invoke('orb:notify', payload)
  },
  answerQuestion(id, answers) {
    ipcRenderer.send('orb:question-answer', { id, answers })
  },
  answerApproval(id, outcome) {
    ipcRenderer.send('orb:approval-answer', { id, outcome })
  },
  cancelApproval(id) {
    ipcRenderer.send('orb:approval-cancel', id)
  },
  cancelQuestion(id) {
    ipcRenderer.send('orb:question-cancel', id)
  },
  requestHistory() {
    ipcRenderer.send('orb:history')
  },
  openSession(id) {
    ipcRenderer.send('orb:open', id)
  },
  openAgent(id) {
    ipcRenderer.send('orb:agent-open', id)
  },
  dismissAgent(id) {
    ipcRenderer.send('orb:agent-dismiss', id)
  },
  newSession() {
    ipcRenderer.send('orb:new')
  },
  setPermission(preset) {
    ipcRenderer.send('orb:permission', preset)
  },
  stop() {
    ipcRenderer.send('orb:stop')
  },
  reportPinned(pinned) {
    ipcRenderer.send('orb:pinned', pinned === true)
  },
  reportActivity() {
    ipcRenderer.send('orb:activity')
  },
  lassoStart() {
    ipcRenderer.send('orb:lasso-start')
  },
  lassoPoint() {
    ipcRenderer.send('orb:lasso-point')
  },
  lassoEnd() {
    ipcRenderer.send('orb:lasso-end')
  },
  lassoCancel() {
    ipcRenderer.send('orb:lasso-cancel')
  },
  lassoDismiss(id) {
    ipcRenderer.send('orb:lasso-dismiss', id)
  },
  loadImage(ref, thumb) {
    return ipcRenderer.invoke('orb:load-image', ref, thumb === true)
  },
  previewImage(ref) {
    return ipcRenderer.invoke('orb:preview-image', ref)
  },
  copy(text) {
    ipcRenderer.send('orb:copy', text)
  },
  openMenu() {
    return ipcRenderer.invoke('orb:menu')
  },
  openExternal(url) {
    ipcRenderer.send('orb:open-external', url)
  },
  meshMemoryRequest(method, path, body) {
    return ipcRenderer.invoke('orb:ball-mesh-request', { method, path, body })
  },
  tccStatus() {
    return ipcRenderer.invoke('orb:tcc-status')
  },
  openTcc(right) {
    return ipcRenderer.invoke('orb:tcc-open', right)
  },
  onBlock(callback) {
    ipcRenderer.on('orb:block', (_event, block) => callback(block))
  },
  onBlockDrop(callback) {
    ipcRenderer.on('orb:block-drop', (_event, key) => callback(key))
  },
  onTurn(callback) {
    ipcRenderer.on('orb:turn', (_event, turn) => callback(turn))
  },
  onStatus(callback) {
    ipcRenderer.on('orb:status', (_event, text) => callback(text))
  },
  onSession(callback) {
    ipcRenderer.on('orb:session', (_event, sessionId) => callback(sessionId))
  },
  onQuestion(callback) {
    ipcRenderer.on('orb:question', (_event, question) => callback(question))
  },
  onQuestionClear(callback) {
    ipcRenderer.on('orb:question-clear', (_event, id) => callback(id))
  },
  onQuestionError(callback) {
    ipcRenderer.on('orb:question-error', (_event, payload) => callback(payload))
  },
  onApproval(callback) {
    ipcRenderer.on('orb:approval', (_event, approval) => callback(approval))
  },
  onApprovalClear(callback) {
    ipcRenderer.on('orb:approval-clear', (_event, id) => callback(id))
  },
  onApprovalError(callback) {
    ipcRenderer.on('orb:approval-error', (_event, payload) => callback(payload))
  },
  onHistory(callback) {
    ipcRenderer.on('orb:history', (_event, items) => callback(items))
  },
  onAgents(callback) {
    ipcRenderer.on('orb:agents', (_event, items) => callback(items))
  },
  onExpandState(callback) {
    ipcRenderer.on('orb:expand-state', (_event, state) => callback(state))
  },
  onPermission(callback) {
    ipcRenderer.on('orb:permission', (_event, preset) => callback(preset))
  },
  onReset(callback) {
    ipcRenderer.on('orb:reset', () => callback())
  },
  onAvatar(callback) {
    ipcRenderer.on('orb:avatar', (_event, src) => callback(src))
  },
  onAttach(callback) {
    ipcRenderer.on('orb:attach', (_event, text) => callback(text))
  },
  onLassoAttach(callback) {
    ipcRenderer.on('orb:lasso-attach', (_event, payload) => callback(payload))
  },
  onLassoDone(callback) {
    ipcRenderer.on('orb:lasso-done', () => callback())
  },
  onLassoReject(callback) {
    ipcRenderer.on('orb:lasso-reject', () => callback())
  },
  onLassoEnabled(callback) {
    ipcRenderer.on('orb:lasso-enabled', (_event, enabled) => callback(enabled === true))
  },
  onLassoSatellite(callback) {
    ipcRenderer.on('orb:lasso-satellite', (_event, payload) => callback(payload))
  },
  onAppearance(callback) {
    ipcRenderer.on('orb:appearance', (_event, appearance) => callback(appearance))
  },
  onPin(callback) {
    ipcRenderer.on('orb:pin', () => callback())
  },
  onRemoteOrb(callback) {
    ipcRenderer.on('orb:remote-orb', (_event, payload) => callback(payload))
  },
  onUnpin(callback) {
    ipcRenderer.on('orb:unpin', () => callback())
  },
  onVoiceHold(callback) {
    ipcRenderer.on('orb:voice-hold', (_event, hold) => callback(hold === true))
  },
  onVoiceMode(callback) {
    ipcRenderer.on('orb:voice-mode', (_event, mode) => callback(mode))
  },
  onVoiceLevel(callback) {
    ipcRenderer.on('orb:voice-level', (_event, level) => callback(level))
  },
  onVoiceSpeech(callback) {
    ipcRenderer.on('orb:voice-speech', (_event, open) => callback(open === true))
  },
  onVoicePrompt(callback) {
    ipcRenderer.on('orb:voice-prompt', (_event, text) => callback(text))
  },
})
