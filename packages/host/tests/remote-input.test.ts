import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  clampToDisplays,
  createRemoteInputService,
  isModifierToken,
  macVirtualKey,
  nextClickState,
  shouldPasteTextOnWindows,
  utf16CodeUnits,
  WIN_UNICODE_DIRECT_MAX,
  winKeyIsExtended,
  winVirtualKey,
} from '../src/remote-input.ts'

describe('remote-input pure helpers', () => {
  it('maps macOS key tokens and modifier flags', () => {
    assert.deepEqual(macVirtualKey('escape'), { code: 53, modifierFlag: 0 })
    assert.deepEqual(macVirtualKey('Esc'), { code: 53, modifierFlag: 0 })
    assert.deepEqual(macVirtualKey('backspace'), { code: 51, modifierFlag: 0 })
    assert.deepEqual(macVirtualKey('enter'), { code: 36, modifierFlag: 0 })
    assert.deepEqual(macVirtualKey('tab'), { code: 48, modifierFlag: 0 })
    assert.deepEqual(macVirtualKey('z'), { code: 6, modifierFlag: 0 })
    assert.deepEqual(macVirtualKey('cmd'), { code: 55, modifierFlag: 0x00100000 })
    assert.deepEqual(macVirtualKey('ctrl'), { code: 59, modifierFlag: 0x00040000 })
    assert.deepEqual(macVirtualKey('alt'), { code: 58, modifierFlag: 0x00080000 })
    assert.deepEqual(macVirtualKey('shift'), { code: 56, modifierFlag: 0x00020000 })
    assert.deepEqual(macVirtualKey('up'), { code: 126, modifierFlag: 0, needsFn: true })
    assert.deepEqual(macVirtualKey('left'), { code: 123, modifierFlag: 0, needsFn: true })
    assert.equal(macVirtualKey('nonexistent_key'), undefined)
  })

  it('maps Windows key tokens and extended flags', () => {
    assert.equal(winVirtualKey('escape'), 0x1b)
    assert.equal(winVirtualKey('backspace'), 0x08)
    assert.equal(winVirtualKey('enter'), 0x0d)
    assert.equal(winVirtualKey('tab'), 0x09)
    assert.equal(winVirtualKey('z'), 0x5a)
    assert.equal(winVirtualKey('ctrl'), 0x11)
    assert.equal(winVirtualKey('alt'), 0x12)
    assert.equal(winVirtualKey('f5'), 0x74)
    assert.equal(winVirtualKey('left'), 0x25)
    assert.equal(winKeyIsExtended('left'), true)
    assert.equal(winKeyIsExtended('z'), false)
    assert.equal(isModifierToken('cmd'), true)
    assert.equal(isModifierToken('enter'), false)
  })

  it('clamps coordinates across staggered multi-monitor layouts', () => {
    const displays = [
      { x: 0, y: 0, width: 1470, height: 956 },
      { x: 200, y: -1080, width: 1920, height: 1080 },
    ]
    assert.deepEqual(clampToDisplays(500, 300, displays), { x: 500, y: 300 })
    assert.deepEqual(clampToDisplays(860, -797, displays), { x: 860, y: -797 })
    assert.deepEqual(clampToDisplays(-50, 300, displays), { x: 0, y: 300 })
    assert.deepEqual(clampToDisplays(2500, -500, displays), { x: 2119, y: -500 })
    assert.deepEqual(clampToDisplays(50, -500, displays), { x: 200, y: -500 })
  })

  it('decides Windows direct Unicode vs clipboard fallback and encodes UTF-16 pairs', () => {
    assert.equal(shouldPasteTextOnWindows('你好世界'), false)
    assert.equal(shouldPasteTextOnWindows('a'.repeat(WIN_UNICODE_DIRECT_MAX)), false)
    assert.equal(shouldPasteTextOnWindows('a'.repeat(WIN_UNICODE_DIRECT_MAX + 1)), true)
    const units = utf16CodeUnits('中😀')
    assert.equal(units.length, 3)
    assert.equal(units[0], '中'.charCodeAt(0))
  })

  it('tracks multi-click state within the double-click window', () => {
    const first = nextClickState({ lastButton: null, lastAt: 0, count: 0 }, 'left', 1000)
    assert.equal(first.count, 1)
    const second = nextClickState(first.next, 'left', 1200)
    assert.equal(second.count, 2)
    const third = nextClickState(second.next, 'left', 1400)
    assert.equal(third.count, 3)
    const resetByTime = nextClickState(third.next, 'left', 2500)
    assert.equal(resetByTime.count, 1)
    const resetByButton = nextClickState(first.next, 'right', 1100)
    assert.equal(resetByButton.count, 1)
  })

  it('reports unsupported on Linux without touching native libraries', async () => {
    const service = createRemoteInputService('linux')
    const status = await service.status()
    assert.deepEqual(status, {
      supported: false,
      platform: 'linux',
      accessibilityGranted: false,
      reason: 'unsupported_platform',
    })
    await assert.rejects(() => service.apply([{ type: 'click', button: 'left' }]), { code: 'FEATURE_NOT_SUPPORTED' })
  })

  it('probes current macOS Accessibility status cleanly when run on darwin', async (t) => {
    if (process.platform !== 'darwin') {
      t.skip('macOS only')
      return
    }
    const service = createRemoteInputService('darwin')
    const status = await service.status()
    assert.equal(status.platform, 'darwin')
    assert.equal(typeof status.supported, 'boolean')
    assert.equal(typeof status.accessibilityGranted, 'boolean')
    // Creating a second handler (e.g. HMR reload) must reuse the cached koffi API.
    const calls: string[] = []
    const second = createRemoteInputService('darwin', {
      openAndPin: () => { calls.push('pin'); return true },
      insertDraft: (text) => { calls.push(`draft:${text}`); return true },
      submitPrompt: (text) => { calls.push(`send:${text}`); return true },
      openMain: () => { calls.push('openMain') },
      orbAvatarVersion: () => 'preset:heart:123',
      getOrbAvatar: async () => ({
        version: 'preset:heart:123',
        mime: 'image/png',
        dataBase64: 'iVBORw0KGgo=',
      }),
    })
    const secondStatus = await second.status()
    assert.equal(secondStatus.supported, status.supported)
    assert.equal(secondStatus.orbAvatarVersion, 'preset:heart:123')
    const orbAvatar = await second.orbAvatar?.()
    assert.deepEqual(orbAvatar, {
      version: 'preset:heart:123',
      mime: 'image/png',
      dataBase64: 'iVBORw0KGgo=',
    })
    // orb and app events route cleanly without requiring OS HID injection.
    const pinRes = await second.apply([{ type: 'orb', action: 'pin' }])
    assert.deepEqual(pinRes, { ok: true, applied: 1 })
    const draftRes = await second.apply([{ type: 'orb', action: 'draft', text: '测试草稿' }])
    assert.deepEqual(draftRes, { ok: true, applied: 1 })
    const sendRes = await second.apply([{ type: 'orb', action: 'send', text: '直接执行' }])
    assert.deepEqual(sendRes, { ok: true, applied: 1 })
    const launchRes = await second.apply([{ type: 'app', action: 'launch', appId: 'deepseek-harness' }])
    assert.deepEqual(launchRes, { ok: true, applied: 1 })
    assert.deepEqual(calls, ['pin', 'draft:测试草稿', 'send:直接执行', 'openMain'])
    service.dispose?.()
    second.dispose?.()
  })
})
