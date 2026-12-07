/**
 * koffi, loaded lazily from the copy the Orb host names in `DSH_ORB_KOFFI_DIR`, outside the
 * installed package: on Windows a loaded addon inside the package blocks the next
 * update from replacing it. Without that copy, koffi resolves beside this file.
 * @module @deepseek-ai/dsh-experimental-tool-computer-use/src/koffi
 */

import { createRequire } from 'node:module'
import { join } from 'node:path'

export type Koffi = typeof import('koffi')

let cachedKoffi: Koffi | undefined

/** Load and cache `koffi`, preferring `DSH_ORB_KOFFI_DIR` when staged by the host. */
export function loadKoffi(): Koffi {
  if (cachedKoffi !== undefined) return cachedKoffi
  const dir = process.env.DSH_ORB_KOFFI_DIR
  if (dir !== undefined && dir !== '') {
    try {
      cachedKoffi = createRequire(join(dir, 'index.js'))('koffi') as Koffi
      return cachedKoffi
    } catch {
      // A copy that does not load: the packaged one still works, it only blocks updates.
    }
  }
  cachedKoffi = createRequire(import.meta.url)('koffi') as Koffi
  return cachedKoffi
}
