import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { ProfileStore } from '../src/preferences.ts'
import {
  clearRemoteOrbAvatarCache,
  computeOrbAvatarVersion,
  readRemoteOrbAvatar,
} from '../src/remote-orb-avatar.ts'

describe('remote-orb-avatar', () => {
  it('computes distinct version tokens for default, preset, custom, and restored avatars', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-orb-avatar-test-'))
    try {
      const store = new ProfileStore(dir)
      assert.equal(computeOrbAvatarVersion(store), 'default')

      store.selectAvatarPreset('heart')
      const heartVer = computeOrbAvatarVersion(store)
      assert.match(heartVer, /^preset:heart:\d+$/)

      store.selectAvatarPreset('smile')
      const smileVer = computeOrbAvatarVersion(store)
      assert.match(smileVer, /^preset:smile:\d+$/)
      assert.notEqual(smileVer, heartVer)

      // Minimal valid 1x1 PNG header bytes.
      const tinyPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        'base64',
      )
      store.writeAvatar(tinyPng, 'image/png')
      const customVer = computeOrbAvatarVersion(store)
      assert.match(customVer, /^custom:image\/png:\d+$/)

      store.restoreAvatar()
      assert.equal(computeOrbAvatarVersion(store), 'default')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('extracts compact static PNG thumbnails and caches by version on macOS', async (t) => {
    if (process.platform !== 'darwin') {
      t.skip('macOS sips only')
      return
    }
    const dir = mkdtempSync(join(tmpdir(), 'dsh-orb-avatar-mac-'))
    clearRemoteOrbAvatarCache()
    try {
      const store = new ProfileStore(dir)

      const def = await readRemoteOrbAvatar(store, 'darwin')
      assert.ok(def !== null)
      assert.equal(def.version, 'default')
      assert.equal(def.mime, 'image/png')
      const defBytes = Buffer.from(def.dataBase64, 'base64')
      assert.deepEqual(Array.from(defBytes.subarray(0, 4)), [0x89, 0x50, 0x4e, 0x47])
      assert.ok(defBytes.byteLength > 0 && defBytes.byteLength < 128 * 1024)

      // Repeated call hits the in-memory cache and returns the exact same object.
      const defCached = await readRemoteOrbAvatar(store, 'darwin')
      assert.equal(defCached, def)

      store.selectAvatarPreset('heart')
      const heart = await readRemoteOrbAvatar(store, 'darwin')
      assert.ok(heart !== null)
      assert.match(heart.version, /^preset:heart:\d+$/)
      assert.equal(heart.mime, 'image/png')
      const heartBytes = Buffer.from(heart.dataBase64, 'base64')
      assert.deepEqual(Array.from(heartBytes.subarray(0, 4)), [0x89, 0x50, 0x4e, 0x47])
      assert.ok(heartBytes.byteLength > 0 && heartBytes.byteLength < 128 * 1024)
      assert.notEqual(heart.dataBase64, def.dataBase64)
    } finally {
      clearRemoteOrbAvatarCache()
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
