import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  classifyDesktopApp,
  focusStrategyForApp,
  launchAndFocusDesktopApp,
  scanDesktopApps,
  sortDesktopApps,
} from '../src/remote-apps.ts'

describe('remote-apps discovery & launcher', () => {
  it('classifies mainstream AI apps and marks DeepSeek Harness as default', () => {
    const dsh = classifyDesktopApp('DeepSeek Harness', '/Applications/DeepSeek Harness.app')
    assert.equal(dsh.id, 'deepseek-harness')
    assert.equal(dsh.isAi, true)
    assert.equal(dsh.isDefault, true)
    assert.equal(dsh.focusStrategy, 'ax-composer')

    assert.equal(classifyDesktopApp('Antigravity').id, 'antigravity')
    assert.equal(classifyDesktopApp('Antigravity').focusStrategy, 'ide-chat')
    assert.equal(classifyDesktopApp('Cursor').id, 'cursor')
    assert.equal(classifyDesktopApp('Cursor').focusStrategy, 'ide-chat')
    assert.equal(classifyDesktopApp('豆包浏览器').id, 'doubao-browser')
    assert.equal(classifyDesktopApp('豆包').id, 'doubao')
    assert.equal(classifyDesktopApp('千问').id, 'qwen')
    assert.equal(classifyDesktopApp('ChatGPT').id, 'chatgpt')
    assert.equal(classifyDesktopApp('Claude').id, 'claude')
    assert.equal(classifyDesktopApp('腾讯元宝').id, 'yuanbao')
    assert.equal(classifyDesktopApp('Kimi').id, 'kimi')
    assert.equal(classifyDesktopApp('Cherry Studio').id, 'cherry-studio')
    assert.equal(classifyDesktopApp('Safari').isAi, false)
    assert.equal(focusStrategyForApp('cursor'), 'ide-chat')
  })

  it('sorts AI apps by curated priority ahead of generic apps', () => {
    const sorted = sortDesktopApps([
      { id: 'app-safari', name: 'Safari', target: '/Applications/Safari.app', isAi: false },
      { id: 'cursor', name: 'Cursor', target: '/Applications/Cursor.app', isAi: true },
      { id: 'deepseek-harness', name: 'DeepSeek Harness', target: '/Applications/DeepSeek Harness.app', isAi: true, isDefault: true },
      { id: 'antigravity', name: 'Antigravity', target: '/Applications/Antigravity.app', isAi: true },
    ])
    assert.deepEqual(sorted.map((a) => a.id), ['deepseek-harness', 'antigravity', 'cursor', 'app-safari'])
  })

  it('calls openMain when launching default DeepSeek Harness', async () => {
    let opened = false
    const res = await launchAndFocusDesktopApp('darwin', { appId: 'deepseek-harness' }, {
      openMain: () => { opened = true },
      macAccessibilityGranted: () => false,
    })
    assert.equal(opened, true)
    assert.deepEqual(res, { ok: true })
  })

  it('scans real macOS AI apps with PNG icons when run on darwin', async (t) => {
    if (process.platform !== 'darwin') {
      t.skip('macOS only')
      return
    }
    const aiResult = await scanDesktopApps('darwin', { includeAll: false })
    assert.equal(aiResult.platform, 'darwin')
    assert.ok(aiResult.apps.length >= 1)
    assert.equal(aiResult.apps[0]?.id, 'deepseek-harness')
    assert.equal(aiResult.apps[0]?.isDefault, true)
    assert.ok(aiResult.apps.every((a) => a.isAi))
    // Icons are non-empty PNG base64 strings when extracted on macOS.
    assert.ok(aiResult.apps[0]?.iconPngBase64 && aiResult.apps[0].iconPngBase64.length > 100)

    const allResult = await scanDesktopApps('darwin', { includeAll: true })
    assert.ok(allResult.apps.length >= aiResult.apps.length)
  })
})
