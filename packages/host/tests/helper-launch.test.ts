import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { helperLaunchArgs } from '../src/helper-launch.ts'

describe('helperLaunchArgs', () => {
  it('runs the Windows helper without the Chromium sandbox', () => {
    const userData = 'C:\\Users\\Test User\\AppData\\Roaming\\dsh-orb\\helper-data\\abc'
    const main = 'C:\\Program Files\\dsh-orb\\dist\\helper\\lib\\main.js'
    assert.deepEqual(helperLaunchArgs('win32', userData, main), [
      '--no-sandbox',
      `--user-data-dir=${userData}`,
      main,
    ])
  })

  it('keeps the Chromium sandbox and launch arguments on other platforms', () => {
    const userData = '/home/test user/.dsh/dsh-orb/helper-data/abc'
    const main = '/opt/dsh-orb/dist/helper/lib/main.js'
    for (const platform of ['darwin', 'linux'] as const) {
      assert.deepEqual(helperLaunchArgs(platform, userData, main), [
        `--user-data-dir=${userData}`,
        main,
      ])
    }
  })
})
