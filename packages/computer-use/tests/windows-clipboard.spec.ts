import { describe, expect, it } from 'vitest'
import {
  isNonGlobalMemoryClipboardFormat,
  snapshotClipboardWithApi,
  type ClipboardApi,
} from '../src/windows-native.ts'

describe('windows-native clipboard snapshot', () => {
  it('skips GDI/object handle formats, invalid HGLOBAL handles, and oversized entries', () => {
    const sizedOrLocked: number[] = []
    const textBytes = Buffer.from('hello\0', 'utf16le')
    const dibBytes = Buffer.from([40, 0, 0, 0, 1, 0, 0, 0])
    const formats = [2, 3, 9, 14, 15, 0x0080, 0x0082, 0x0083, 0x008e, 0x0300, 0x03ff, 50001, 50002, 8, 13]
    const handles: Record<number, { handle: number; flags: number; size: number; data?: Buffer }> = {
      50001: { handle: 101, flags: 0x8000, size: 999 }, // GMEM_INVALID_HANDLE
      50002: { handle: 102, flags: 0, size: 40 * 1024 * 1024 }, // > 32 MiB format limit
      8: { handle: 103, flags: 0, size: dibBytes.length, data: dibBytes },
      13: { handle: 104, flags: 0, size: textBytes.length, data: textBytes },
    }
    const api: ClipboardApi = {
      OpenClipboard: () => 1,
      CloseClipboard: () => 1,
      EnumClipboardFormats: (prev) => {
        if (prev === 0) return formats[0] ?? 0
        const index = formats.indexOf(prev)
        return index >= 0 && index + 1 < formats.length ? (formats[index + 1] ?? 0) : 0
      },
      GetClipboardData: (format) => {
        if (isNonGlobalMemoryClipboardFormat(format)) sizedOrLocked.push(format)
        return handles[format]?.handle ?? 999
      },
      GlobalFlags: (handle) => {
        const entry = Object.values(handles).find(item => item.handle === handle)
        if (entry === undefined) sizedOrLocked.push(-(handle as number))
        return entry?.flags ?? 0
      },
      GlobalSize: (handle) => {
        const entry = Object.values(handles).find(item => item.handle === handle)
        if (entry === undefined || entry.flags !== 0) sizedOrLocked.push(-(handle as number))
        return entry?.size ?? 0
      },
      GlobalLock: (handle) => {
        const entry = Object.values(handles).find(item => item.handle === handle)
        if (entry === undefined || entry.flags !== 0 || entry.size > 32 * 1024 * 1024) {
          sizedOrLocked.push(-(handle as number))
          return null
        }
        return entry.data ?? null
      },
      GlobalUnlock: () => 1,
      RtlMoveMemory: (dest, src, len) => {
        Buffer.from(src as Buffer).copy(dest as Buffer, 0, 0, len)
      },
    }

    const snap = snapshotClipboardWithApi(api)
    expect(sizedOrLocked).toEqual([])
    expect(snap.entries.map(e => e.format)).toEqual([13, 8])
    expect(snap.entries[0]?.bytes).toEqual(textBytes)
    expect(snap.entries[1]?.bytes).toEqual(dibBytes)
    expect(snap.dropped).toEqual([50002])
  })

  it('guards pass 2 when a handle becomes invalid between enumeration and lock', () => {
    let calls = 0
    const api: ClipboardApi = {
      OpenClipboard: () => 1,
      CloseClipboard: () => 1,
      EnumClipboardFormats: (prev) => (prev === 0 ? 13 : 0),
      GetClipboardData: () => 201,
      GlobalFlags: () => (calls++ === 0 ? 0 : 0x8000),
      GlobalSize: () => 12,
      GlobalLock: () => { throw new Error('must not lock invalid handle') },
      GlobalUnlock: () => 1,
      RtlMoveMemory: () => undefined,
    }
    const snap = snapshotClipboardWithApi(api)
    expect(snap.entries).toEqual([])
    expect(snap.dropped).toEqual([13])
  })
})
