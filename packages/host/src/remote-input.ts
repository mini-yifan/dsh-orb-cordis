/**
 * Low-latency in-process remote input service (`orbRemoteInput`) for Windows
 * and macOS desktop hosts.
 *
 * `@dsh-mesh/plugin` resolves this service dynamically from Cordis so the mesh
 * bundle stays free of native `.node` addons and runs identically on Android,
 * macOS, and Windows.
 */

import { execFile } from 'node:child_process'
import { requireKoffi } from './native-images.ts'
import {
  launchAndFocusDesktopApp,
  scanDesktopApps,
  type RemoteDesktopAppsResult,
} from './remote-apps.ts'
import type { RemoteOrbAvatarResult } from './remote-orb-avatar.ts'

export type { RemoteDesktopApp, RemoteDesktopAppsResult } from './remote-apps.ts'
export type { RemoteOrbAvatarResult } from './remote-orb-avatar.ts'

export type RemoteInputButton = 'left' | 'right' | 'middle'

export type RemoteInputEvent =
  | { readonly type: 'move'; readonly dx: number; readonly dy: number }
  | { readonly type: 'mouseDown'; readonly button: RemoteInputButton }
  | { readonly type: 'mouseUp'; readonly button: RemoteInputButton }
  | { readonly type: 'click'; readonly button: RemoteInputButton; readonly count?: 1 | 2 }
  | { readonly type: 'scroll'; readonly dx: number; readonly dy: number }
  | { readonly type: 'key'; readonly keys: readonly string[] }
  | { readonly type: 'text'; readonly text: string; readonly submit?: boolean }
  | { readonly type: 'orb'; readonly action: 'pin' | 'draft' | 'send'; readonly text?: string }
  | { readonly type: 'app'; readonly action: 'launch'; readonly appId: string; readonly target?: string; readonly name?: string }
  | { readonly type: 'releaseAll' }

export interface RemoteOrbControl {
  openAndPin(): boolean
  insertDraft(text: string): boolean
  submitPrompt?(text: string): boolean
  openMain?(): Promise<void> | void
  orbAvatarVersion?(): string | undefined
  getOrbAvatar?(): Promise<RemoteOrbAvatarResult | null> | RemoteOrbAvatarResult | null
}

export interface RemoteInputStatusResult {
  readonly supported: boolean
  readonly platform: string
  readonly accessibilityGranted: boolean
  readonly reason?: string
  readonly orbAvatarVersion?: string
}

export interface RemoteInputSendResult {
  readonly ok: true
  readonly applied: number
  readonly warning?: string
}

export interface RemoteInputHandler {
  status(): Promise<RemoteInputStatusResult> | RemoteInputStatusResult
  apply(events: readonly RemoteInputEvent[]): Promise<RemoteInputSendResult>
  listApps?(options?: { includeAll?: boolean }): Promise<RemoteDesktopAppsResult> | RemoteDesktopAppsResult
  orbAvatar?(): Promise<RemoteOrbAvatarResult | null> | RemoteOrbAvatarResult | null
  releaseAll(): Promise<void> | void
  dispose?(): void
}

export interface DisplayRect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

// ── Shared Error Helper ──────────────────────────────────────────────────────

function createInputError(code: 'PERMISSION_DENIED' | 'FEATURE_NOT_SUPPORTED' | 'INVALID_MESSAGE', message: string): Error {
  const err = new Error(message) as Error & { code: string }
  err.code = code
  return err
}

// ── Multi-monitor Pointer Clamp (pure, unit-tested) ──────────────────────────

/**
 * Clamp `(x, y)` onto the active displays. If the point already lies inside a
 * display, it is returned unchanged; otherwise it snaps to the nearest point on
 * the closest display rectangle (handles L-shaped / staggered multi-monitor setups).
 */
export function clampToDisplays(
  x: number,
  y: number,
  displays: readonly DisplayRect[],
): { readonly x: number; readonly y: number } {
  if (displays.length === 0) return { x, y }
  let bestX = x
  let bestY = y
  let bestDistSq = Number.POSITIVE_INFINITY
  for (const d of displays) {
    if (d.width <= 0 || d.height <= 0) continue
    const minX = d.x
    const maxX = d.x + d.width - 1
    const minY = d.y
    const maxY = d.y + d.height - 1
    const cx = Math.min(maxX, Math.max(minX, x))
    const cy = Math.min(maxY, Math.max(minY, y))
    if (cx === x && cy === y) return { x, y }
    const dx = x - cx
    const dy = y - cy
    const distSq = dx * dx + dy * dy
    if (distSq < bestDistSq) {
      bestDistSq = distSq
      bestX = cx
      bestY = cy
    }
  }
  return { x: bestX, y: bestY }
}

// ── Key Token Mappings (pure, unit-tested) ───────────────────────────────────

const MAC_FLAG_SHIFT = 0x00020000
const MAC_FLAG_CTRL = 0x00040000
const MAC_FLAG_ALT = 0x00080000
const MAC_FLAG_CMD = 0x00100000
const MAC_FLAG_FN = 0x00800000

const MAC_FN_KEYS = new Set(['left', 'right', 'down', 'up', 'home', 'end', 'pageup', 'pagedown'])

const MAC_KEY_CODES: Record<string, number> = {
  a: 0, s: 1, d: 2, f: 3, h: 4, g: 5, z: 6, x: 7, c: 8, v: 9,
  b: 11, q: 12, w: 13, e: 14, r: 15, y: 16, t: 17,
  '1': 18, '2': 19, '3': 20, '4': 21, '6': 22, '5': 23,
  '=': 24, equal: 24, '9': 25, '7': 26, '-': 27, minus: 27,
  '8': 28, '0': 29, ']': 30, rightbracket: 30, o: 31, u: 32,
  '[': 33, leftbracket: 33, i: 34, p: 35,
  return: 36, enter: 36,
  l: 37, j: 38, "'": 39, quote: 39, k: 40, ';': 41, semicolon: 41,
  '\\': 42, backslash: 42, ',': 43, comma: 43, '/': 44, slash: 44,
  n: 45, m: 46, '.': 47, period: 47,
  tab: 48, space: 49, '`': 50, grave: 50,
  backspace: 51,
  escape: 53, esc: 53,
  cmd: 55, command: 55, meta: 55, super: 55, win: 55,
  shift: 56,
  capslock: 57,
  alt: 58, option: 58,
  ctrl: 59, control: 59,
  f1: 122, f2: 120, f3: 99, f4: 118, f5: 96, f6: 97,
  f7: 98, f8: 100, f9: 101, f10: 109, f11: 103, f12: 111,
  home: 115, pageup: 116, delete: 117, del: 117,
  end: 119, pagedown: 121,
  left: 123, right: 124, down: 125, up: 126,
}

export function macVirtualKey(key: string): { readonly code: number; readonly modifierFlag: number; readonly needsFn?: boolean } | undefined {
  const token = key.trim().toLowerCase()
  const code = MAC_KEY_CODES[token]
  if (code === undefined) return undefined
  let modifierFlag = 0
  if (token === 'shift') modifierFlag = MAC_FLAG_SHIFT
  else if (token === 'ctrl' || token === 'control') modifierFlag = MAC_FLAG_CTRL
  else if (token === 'alt' || token === 'option') modifierFlag = MAC_FLAG_ALT
  else if (token === 'cmd' || token === 'command' || token === 'meta' || token === 'super' || token === 'win') {
    modifierFlag = MAC_FLAG_CMD
  }
  return MAC_FN_KEYS.has(token)
    ? { code, modifierFlag, needsFn: true }
    : { code, modifierFlag }
}

const WIN_KEY_CODES: Record<string, number> = {
  backspace: 0x08, tab: 0x09, return: 0x0d, enter: 0x0d,
  shift: 0x10, ctrl: 0x11, control: 0x11, alt: 0x12, option: 0x12,
  pause: 0x13, capslock: 0x14, escape: 0x1b, esc: 0x1b, space: 0x20,
  pageup: 0x21, pagedown: 0x22, end: 0x23, home: 0x24,
  left: 0x25, up: 0x26, right: 0x27, down: 0x28,
  insert: 0x2d, delete: 0x2e, del: 0x2e,
  win: 0x5b, meta: 0x5b, cmd: 0x5b, command: 0x5b, super: 0x5b,
  ';': 0xba, semicolon: 0xba, '=': 0xbb, equal: 0xbb,
  ',': 0xbc, comma: 0xbc, '-': 0xbd, minus: 0xbd,
  '.': 0xbe, period: 0xbe, '/': 0xbf, slash: 0xbf,
  '`': 0xc0, grave: 0xc0, '[': 0xdb, leftbracket: 0xdb,
  '\\': 0xdc, backslash: 0xdc, ']': 0xdd, rightbracket: 0xdd,
  "'": 0xde, quote: 0xde,
}

const WIN_EXTENDED_KEYS = new Set([
  'insert', 'delete', 'del', 'home', 'end', 'pageup', 'pagedown',
  'left', 'up', 'right', 'down', 'win', 'meta', 'cmd', 'command', 'super',
])

export function winVirtualKey(key: string): number | undefined {
  const token = key.trim().toLowerCase()
  const named = WIN_KEY_CODES[token]
  if (named !== undefined) return named
  if (/^[a-z]$/.test(token)) return token.toUpperCase().charCodeAt(0)
  if (/^[0-9]$/.test(token)) return token.charCodeAt(0)
  const fn = /^f([1-9]|1[0-2])$/.exec(token)
  if (fn !== null) return 0x70 + Number(fn[1]) - 1
  return undefined
}

export function winKeyIsExtended(key: string): boolean {
  return WIN_EXTENDED_KEYS.has(key.trim().toLowerCase())
}

export function isModifierToken(key: string): boolean {
  const token = key.trim().toLowerCase()
  return token === 'shift' || token === 'ctrl' || token === 'control'
    || token === 'alt' || token === 'option'
    || token === 'cmd' || token === 'command' || token === 'meta' || token === 'super' || token === 'win'
}

/** Max length typed directly via Win32 `KEYEVENTF_UNICODE` before falling back to clipboard paste. */
export const WIN_UNICODE_DIRECT_MAX = 500

export function shouldPasteTextOnWindows(text: string): boolean {
  return text.length > WIN_UNICODE_DIRECT_MAX
}

/** Convert text into UTF-16 code units, preserving surrogate pairs for emoji. */
export function utf16CodeUnits(text: string): number[] {
  const units: number[] = []
  for (let i = 0; i < text.length; i += 1) {
    units.push(text.charCodeAt(i))
  }
  return units
}

// ── State helper for held buttons (pure, unit-tested) ────────────────────────

export function nextClickState(
  state: { lastButton: RemoteInputButton | null; lastAt: number; count: number },
  button: RemoteInputButton,
  now: number,
  windowMs = 450,
): { readonly count: number; readonly next: { lastButton: RemoteInputButton; lastAt: number; count: number } } {
  const count = state.lastButton === button && now - state.lastAt <= windowMs
    ? Math.min(3, state.count + 1)
    : 1
  return { count, next: { lastButton: button, lastAt: now, count } }
}

// ── macOS CoreGraphics + ApplicationServices Backend ─────────────────────────

const CG_HID_EVENT_TAP = 0
const CG_EVENT_SOURCE_HID_STATE = 1
const CG_SCROLL_UNIT_PIXEL = 0

const CG_EVENT_LEFT_DOWN = 1
const CG_EVENT_LEFT_UP = 2
const CG_EVENT_RIGHT_DOWN = 3
const CG_EVENT_RIGHT_UP = 4
const CG_EVENT_MOUSE_MOVED = 5
const CG_EVENT_LEFT_DRAGGED = 6
const CG_EVENT_RIGHT_DRAGGED = 7
const CG_EVENT_OTHER_DOWN = 25
const CG_EVENT_OTHER_UP = 26
const CG_EVENT_OTHER_DRAGGED = 27

const CG_BUTTON_LEFT = 0
const CG_BUTTON_RIGHT = 1
const CG_BUTTON_CENTER = 2

const CG_FIELD_CLICK_STATE = 1
const CG_FIELD_DELTA_X = 4
const CG_FIELD_DELTA_Y = 5

const OSASCRIPT = '/usr/bin/osascript'
const DISPLAY_CACHE_MS = 2000

const MAC_PASTE_RUNTIME = `
ObjC.import('Cocoa')
const HID = 0
const SRC = $.CGEventSourceCreate(1)
const FLAG_CMD = 0x00100000
const KEY_CMD = 55
const KEY_V = 9
const KEY_ENTER = 36
function sleep(ms) { $.NSThread.sleepForTimeInterval(ms / 1000) }
function postKey(code, down, flags) {
  const event = $.CGEventCreateKeyboardEvent(SRC, code, down)
  $.CGEventSetFlags(event, flags)
  $.CGEventPost(HID, event)
}
function tapKey(code, flags) {
  postKey(code, true, flags)
  sleep(16)
  postKey(code, false, flags)
  sleep(12)
}
function chordCmdV() {
  postKey(KEY_CMD, true, FLAG_CMD)
  sleep(16)
  tapKey(KEY_V, FLAG_CMD)
  postKey(KEY_CMD, false, 0)
  sleep(16)
}
function clearPasteboard(pb) { var discarded = pb.clearContents }
function clipboardSnapshot(pb) {
  var items = []
  var entries = pb.pasteboardItems
  if (!entries) return items
  for (var i = 0; i < entries.count; i++) {
    var source = entries.objectAtIndex(i)
    var types = source.types
    var item = []
    for (var t = 0; t < types.count; t++) {
      var type = types.objectAtIndex(t)
      var data = source.dataForType(type)
      if (data) item.push({ type: type, data: data })
    }
    if (item.length > 0) items.push(item)
  }
  return items
}
function restoreClipboard(pb, items) {
  clearPasteboard(pb)
  for (var i = 0; i < items.length; i++) {
    var item = $.NSPasteboardItem.alloc.init
    for (var t = 0; t < items[i].length; t++) {
      item.setDataForType(items[i][t].data, items[i][t].type)
    }
    pb.writeObjects($([item]))
  }
}
`

function macPasteTextScript(text: string, submit: boolean): string {
  const lines = [
    MAC_PASTE_RUNTIME,
    'var pb = $.NSPasteboard.generalPasteboard',
    'var previous = clipboardSnapshot(pb)',
    'clearPasteboard(pb)',
    `pb.setStringForType($.NSString.stringWithString(${JSON.stringify(text)}), $.NSPasteboardTypeString)`,
    'chordCmdV()',
    'sleep(120)',
    'restoreClipboard(pb, previous)',
  ]
  if (submit) lines.push('tapKey(KEY_ENTER, 0)', 'sleep(30)')
  return lines.join('\n')
}

interface MacPoint { x: number; y: number }
interface MacRect { origin: MacPoint; size: { width: number; height: number } }

interface MacCgApi {
  readonly source: unknown
  axIsProcessTrusted(): boolean
  eventCreate(source: unknown): unknown
  eventGetLocation(event: unknown): MacPoint
  eventCreateMouseEvent(source: unknown, type: number, pos: MacPoint, button: number): unknown
  eventSetIntegerField(event: unknown, field: number, value: number): void
  eventCreateScrollWheelEvent2(
    source: unknown,
    units: number,
    wheelCount: number,
    wheel1: number,
    wheel2: number,
    wheel3: number,
  ): unknown
  eventCreateKeyboardEvent(source: unknown, virtualKey: number, keyDown: boolean): unknown
  eventSetFlags(event: unknown, flags: number): void
  eventPost(tap: number, event: unknown): void
  getActiveDisplayList(maxDisplays: number, activeDisplays: Uint32Array, displayCount: number[]): number
  displayBounds(displayId: number): MacRect
  cfRelease(cf: unknown): void
}

function loadMacCgApi(): MacCgApi {
  type KoffiLike = {
    struct(name: string, fields: Record<string, unknown>): unknown
    load(path: string): { func(sig: string): (...args: unknown[]) => unknown }
  }
  const koffi = requireKoffi<KoffiLike>(import.meta.url)
  const CGPoint = koffi.struct('DSH_RI_CGPoint', { x: 'double', y: 'double' })
  const CGSize = koffi.struct('DSH_RI_CGSize', { width: 'double', height: 'double' })
  koffi.struct('DSH_RI_CGRect', { origin: CGPoint, size: CGSize })
  const cg = koffi.load('/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics')
  const app = koffi.load('/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices')
  const cf = koffi.load('/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation')

  const createSource = cg.func('void* CGEventSourceCreate(int32 stateID)')
  const source = createSource(CG_EVENT_SOURCE_HID_STATE)
  const axTrusted = app.func('bool AXIsProcessTrusted()')
  const evCreate = cg.func('void* CGEventCreate(void* source)')
  const evLoc = cg.func('DSH_RI_CGPoint CGEventGetLocation(void* event)')
  const evMouse = cg.func('void* CGEventCreateMouseEvent(void* source, uint32 mouseType, DSH_RI_CGPoint mouseCursorPosition, uint32 mouseButton)')
  const evSetInt = cg.func('void CGEventSetIntegerValueField(void* event, uint32 field, int64 value)')
  const evScroll = cg.func('void* CGEventCreateScrollWheelEvent2(void* source, uint32 units, uint32 wheelCount, int32 wheel1, int32 wheel2, int32 wheel3)')
  const evKey = cg.func('void* CGEventCreateKeyboardEvent(void* source, uint16 virtualKey, bool keyDown)')
  const evFlags = cg.func('void CGEventSetFlags(void* event, uint64 flags)')
  const evPost = cg.func('void CGEventPost(uint32 tap, void* event)')
  const getDisplays = cg.func('uint32 CGGetActiveDisplayList(uint32 maxDisplays, _Out_ uint32* activeDisplays, _Out_ uint32* displayCount)')
  const dispBounds = cg.func('DSH_RI_CGRect CGDisplayBounds(uint32 display)')
  const cfRelease = cf.func('void CFRelease(void* cf)')

  return {
    source,
    axIsProcessTrusted: () => axTrusted() === true,
    eventCreate: (s) => evCreate(s),
    eventGetLocation: (e) => evLoc(e) as MacPoint,
    eventCreateMouseEvent: (s, t, p, b) => evMouse(s, t, p, b),
    eventSetIntegerField: (e, f, v) => { evSetInt(e, f, v) },
    eventCreateScrollWheelEvent2: (s, u, c, w1, w2, w3) => evScroll(s, u, c, w1, w2, w3),
    eventCreateKeyboardEvent: (s, k, d) => evKey(s, k, d),
    eventSetFlags: (e, f) => { evFlags(e, f) },
    eventPost: (t, e) => { evPost(t, e) },
    getActiveDisplayList: (m, ids, count) => Number(getDisplays(m, ids, count)),
    displayBounds: (id) => dispBounds(id) as MacRect,
    cfRelease: (ptr) => { if (ptr) cfRelease(ptr) },
  }
}

let cachedMacCgApi: MacCgApi | null | undefined

function getSharedMacCgApi(): MacCgApi | null {
  if (cachedMacCgApi !== undefined) return cachedMacCgApi
  try {
    cachedMacCgApi = loadMacCgApi()
  } catch (error) {
    console.error(`dsh-orb: macOS remote input unavailable: ${error instanceof Error ? error.message : String(error)}`)
    cachedMacCgApi = null
  }
  return cachedMacCgApi
}

function createMacRemoteInputHandler(orbControl?: RemoteOrbControl): RemoteInputHandler {
  const held = new Set<RemoteInputButton>()
  let clickState = { lastButton: null as RemoteInputButton | null, lastAt: 0, count: 0 }
  let cachedDisplays: DisplayRect[] = []
  let displaysAt = 0
  let textQueue: Promise<void> = Promise.resolve()

  const ensureApi = (): MacCgApi | null => getSharedMacCgApi()

  const activeDisplays = (cg: MacCgApi): readonly DisplayRect[] => {
    const now = Date.now()
    if (cachedDisplays.length > 0 && now - displaysAt < DISPLAY_CACHE_MS) return cachedDisplays
    const ids = new Uint32Array(16)
    const count = [0]
    if (cg.getActiveDisplayList(16, ids, count) === 0 && count[0]! > 0) {
      const next: DisplayRect[] = []
      for (let i = 0; i < count[0]!; i += 1) {
        const b = cg.displayBounds(ids[i]!)
        next.push({ x: b.origin.x, y: b.origin.y, width: b.size.width, height: b.size.height })
      }
      cachedDisplays = next
      displaysAt = now
    }
    return cachedDisplays
  }

  const currentPos = (cg: MacCgApi): MacPoint => {
    const ev = cg.eventCreate(null)
    try {
      return ev ? cg.eventGetLocation(ev) : { x: 0, y: 0 }
    } finally {
      cg.cfRelease(ev)
    }
  }

  const postMouseButton = (cg: MacCgApi, button: RemoteInputButton, down: boolean, clickCount?: number, posOverride?: MacPoint): void => {
    const pos = posOverride ?? currentPos(cg)
    const type = button === 'left'
      ? (down ? CG_EVENT_LEFT_DOWN : CG_EVENT_LEFT_UP)
      : button === 'right'
        ? (down ? CG_EVENT_RIGHT_DOWN : CG_EVENT_RIGHT_UP)
        : (down ? CG_EVENT_OTHER_DOWN : CG_EVENT_OTHER_UP)
    const cgButton = button === 'left' ? CG_BUTTON_LEFT : button === 'right' ? CG_BUTTON_RIGHT : CG_BUTTON_CENTER
    const ev = cg.eventCreateMouseEvent(cg.source, type, pos, cgButton)
    try {
      if (ev) {
        if (clickCount !== undefined) cg.eventSetIntegerField(ev, CG_FIELD_CLICK_STATE, clickCount)
        cg.eventPost(CG_HID_EVENT_TAP, ev)
      }
    } finally {
      cg.cfRelease(ev)
    }
  }

  const postMove = (cg: MacCgApi, dx: number, dy: number, posOverride?: MacPoint): MacPoint => {
    const cur = posOverride ?? currentPos(cg)
    const clamped = clampToDisplays(cur.x + dx, cur.y + dy, activeDisplays(cg))
    let type = CG_EVENT_MOUSE_MOVED
    let button = CG_BUTTON_LEFT
    if (held.has('left')) { type = CG_EVENT_LEFT_DRAGGED; button = CG_BUTTON_LEFT }
    else if (held.has('right')) { type = CG_EVENT_RIGHT_DRAGGED; button = CG_BUTTON_RIGHT }
    else if (held.has('middle')) { type = CG_EVENT_OTHER_DRAGGED; button = CG_BUTTON_CENTER }
    const nextPos = { x: clamped.x, y: clamped.y }
    const ev = cg.eventCreateMouseEvent(cg.source, type, nextPos, button)
    try {
      if (ev) {
        cg.eventSetIntegerField(ev, CG_FIELD_DELTA_X, Math.round(dx))
        cg.eventSetIntegerField(ev, CG_FIELD_DELTA_Y, Math.round(dy))
        cg.eventPost(CG_HID_EVENT_TAP, ev)
      }
    } finally {
      cg.cfRelease(ev)
    }
    return nextPos
  }

  const postScroll = (cg: MacCgApi, dx: number, dy: number): void => {
    const wy = Math.round(dy)
    const wx = Math.round(dx)
    if (wy === 0 && wx === 0) return
    const ev = cg.eventCreateScrollWheelEvent2(cg.source, CG_SCROLL_UNIT_PIXEL, 2, wy, wx, 0)
    try {
      if (ev) cg.eventPost(CG_HID_EVENT_TAP, ev)
    } finally {
      cg.cfRelease(ev)
    }
  }

  const postKeyCombo = (cg: MacCgApi, keys: readonly string[]): void => {
    const parsed = keys.map(k => macVirtualKey(k))
    if (parsed.some(item => item === undefined)) {
      throw createInputError('INVALID_MESSAGE', `Unsupported key token in combo: ${keys.join('+')}`)
    }
    const items = parsed as Array<{ readonly code: number; readonly modifierFlag: number; readonly needsFn?: boolean }>
    const mods = items.filter(i => i.modifierFlag !== 0)
    const regulars = items.filter(i => i.modifierFlag === 0)
    let flags = 0
    for (const m of mods) {
      flags |= m.modifierFlag
      const ev = cg.eventCreateKeyboardEvent(cg.source, m.code, true)
      try { if (ev) { cg.eventSetFlags(ev, flags); cg.eventPost(CG_HID_EVENT_TAP, ev) } } finally { cg.cfRelease(ev) }
    }
    for (const r of regulars) {
      // macOS Mission Control (Ctrl+Up), App Exposé (Ctrl+Down), and Spaces
      // (Ctrl+Left/Right) expect SecondaryFn alongside modifier flags.
      const keyFlags = r.needsFn ? (flags | MAC_FLAG_FN) : flags
      const down = cg.eventCreateKeyboardEvent(cg.source, r.code, true)
      try { if (down) { cg.eventSetFlags(down, keyFlags); cg.eventPost(CG_HID_EVENT_TAP, down) } } finally { cg.cfRelease(down) }
      const up = cg.eventCreateKeyboardEvent(cg.source, r.code, false)
      try { if (up) { cg.eventSetFlags(up, keyFlags); cg.eventPost(CG_HID_EVENT_TAP, up) } } finally { cg.cfRelease(up) }
    }
    for (let i = mods.length - 1; i >= 0; i -= 1) {
      let remaining = 0
      for (let j = 0; j < i; j += 1) remaining |= mods[j]!.modifierFlag
      const up = cg.eventCreateKeyboardEvent(cg.source, mods[i]!.code, false)
      try { if (up) { cg.eventSetFlags(up, remaining); cg.eventPost(CG_HID_EVENT_TAP, up) } } finally { cg.cfRelease(up) }
    }
  }

  const pasteText = (text: string, submit: boolean): Promise<void> => {
    const task = textQueue.catch(() => undefined).then(() => new Promise<void>((resolve, reject) => {
      execFile(
        OSASCRIPT,
        ['-l', 'JavaScript', '-e', macPasteTextScript(text, submit)],
        { timeout: 10_000 },
        (error, _stdout, stderr) => {
          if (error === null) { resolve(); return }
          const detail = (stderr ?? '').trim()
          reject(createInputError(
            detail.toLowerCase().includes('assist') || detail.toLowerCase().includes('permission')
              ? 'PERMISSION_DENIED'
              : 'INVALID_MESSAGE',
            detail || error.message,
          ))
        },
      )
    }))
    textQueue = task.catch(() => undefined)
    return task
  }

  const releaseAll = (): void => {
    const cg = ensureApi()
    if (!cg || held.size === 0) { held.clear(); return }
    const buttons = [...held]
    held.clear()
    for (const btn of buttons) {
      try { postMouseButton(cg, btn, false) } catch { /* ignore on shutdown */ }
    }
  }

  return {
    status(): RemoteInputStatusResult {
      const orbAvatarVersion = orbControl?.orbAvatarVersion?.()
      const cg = ensureApi()
      if (!cg) {
        return {
          supported: false,
          platform: 'darwin',
          accessibilityGranted: false,
          reason: 'native_unavailable',
          ...(orbAvatarVersion ? { orbAvatarVersion } : {}),
        }
      }
      const granted = cg.axIsProcessTrusted()
      return {
        supported: true,
        platform: 'darwin',
        accessibilityGranted: granted,
        ...(granted ? {} : { reason: 'accessibility_required' }),
        ...(orbAvatarVersion ? { orbAvatarVersion } : {}),
      }
    },
    async apply(events: readonly RemoteInputEvent[]): Promise<RemoteInputSendResult> {
      const needsHid = events.some(ev => ev.type !== 'orb' && ev.type !== 'app')
      const cg = needsHid ? ensureApi() : null
      if (needsHid) {
        if (!cg) throw createInputError('FEATURE_NOT_SUPPORTED', 'macOS CoreGraphics backend is unavailable.')
        if (!cg.axIsProcessTrusted()) {
          throw createInputError('PERMISSION_DENIED', 'macOS Accessibility permission is required for remote control.')
        }
      }
      let applied = 0
      let warning: string | undefined
      let batchPos: MacPoint | undefined
      for (const ev of events) {
        if (ev.type === 'orb') {
          let ok = false
          if (ev.action === 'pin') {
            ok = orbControl?.openAndPin() ?? false
          } else if (ev.action === 'send' && typeof ev.text === 'string' && ev.text.length > 0) {
            ok = orbControl?.submitPrompt?.(ev.text) ?? orbControl?.insertDraft(ev.text) ?? false
          } else if (typeof ev.text === 'string' && ev.text.length > 0) {
            ok = orbControl?.insertDraft(ev.text) ?? false
          } else {
            ok = orbControl?.openAndPin() ?? false
          }
          if (!ok) warning = 'orb_unavailable'
          applied += 1
          continue
        }
        if (ev.type === 'app') {
          const macCg = ensureApi()
          const res = await launchAndFocusDesktopApp('darwin', ev, {
            ...(orbControl?.openMain ? { openMain: orbControl.openMain } : {}),
            macAccessibilityGranted: () => macCg?.axIsProcessTrusted() === true,
            ...(macCg ? { sendKeyCombo: (keys) => postKeyCombo(macCg, keys) } : {}),
          })
          if (!res.ok && res.warning) warning = res.warning
          applied += 1
          continue
        }
        switch (ev.type) {
          case 'move':
            batchPos = postMove(cg!, ev.dx, ev.dy, batchPos)
            break
          case 'mouseDown':
            held.add(ev.button)
            batchPos = batchPos ?? currentPos(cg!)
            postMouseButton(cg!, ev.button, true, 1, batchPos)
            break
          case 'mouseUp':
            held.delete(ev.button)
            batchPos = batchPos ?? currentPos(cg!)
            postMouseButton(cg!, ev.button, false, 1, batchPos)
            break
          case 'click': {
            const count = ev.count ?? 1
            batchPos = batchPos ?? currentPos(cg!)
            if (count === 2) {
              postMouseButton(cg!, ev.button, true, 1, batchPos)
              postMouseButton(cg!, ev.button, false, 1, batchPos)
              postMouseButton(cg!, ev.button, true, 2, batchPos)
              postMouseButton(cg!, ev.button, false, 2, batchPos)
            } else {
              const info = nextClickState(clickState, ev.button, Date.now())
              clickState = info.next
              postMouseButton(cg!, ev.button, true, info.count, batchPos)
              postMouseButton(cg!, ev.button, false, info.count, batchPos)
            }
            break
          }
          case 'scroll':
            postScroll(cg!, ev.dx, ev.dy)
            break
          case 'key':
            postKeyCombo(cg!, ev.keys)
            break
          case 'text':
            await pasteText(ev.text, ev.submit === true)
            break
          case 'releaseAll':
            releaseAll()
            break
        }
        applied += 1
      }
      return { ok: true, applied, ...(warning ? { warning } : {}) }
    },
    listApps(options?: { includeAll?: boolean }): Promise<RemoteDesktopAppsResult> {
      return scanDesktopApps('darwin', options)
    },
    async orbAvatar(): Promise<RemoteOrbAvatarResult | null> {
      return (await orbControl?.getOrbAvatar?.()) ?? null
    },
    releaseAll,
    dispose() {
      releaseAll()
    },
  }
}

// ── Windows Win32 SendInput Backend ──────────────────────────────────────────

const WIN_INPUT_MOUSE = 0
const WIN_INPUT_KEYBOARD = 1
const WIN_MOUSEEVENTF_MOVE = 0x0001
const WIN_MOUSEEVENTF_LEFTDOWN = 0x0002
const WIN_MOUSEEVENTF_LEFTUP = 0x0004
const WIN_MOUSEEVENTF_RIGHTDOWN = 0x0008
const WIN_MOUSEEVENTF_RIGHTUP = 0x0010
const WIN_MOUSEEVENTF_MIDDLEDOWN = 0x0020
const WIN_MOUSEEVENTF_MIDDLEUP = 0x0040
const WIN_MOUSEEVENTF_WHEEL = 0x0800
const WIN_MOUSEEVENTF_HWHEEL = 0x1000
const WIN_KEYEVENTF_EXTENDEDKEY = 0x0001
const WIN_KEYEVENTF_KEYUP = 0x0002
const WIN_KEYEVENTF_UNICODE = 0x0004
const WIN_VK_RETURN = 0x0d
const WIN_CF_UNICODETEXT = 13
const WIN_GMEM_MOVEABLE = 0x0002

interface WinRemoteApi {
  readonly inputSize: number
  SendInput(count: number, inputs: unknown[], size: number): number
  OpenClipboard(hwnd: number): number
  CloseClipboard(): number
  EmptyClipboard(): number
  GetClipboardData(format: number): unknown
  SetClipboardData(format: number, hMem: unknown): unknown
  EnumClipboardFormats(format: number): number
  GlobalAlloc(flags: number, bytes: number): unknown
  GlobalLock(hMem: unknown): unknown
  GlobalUnlock(hMem: unknown): number
  GlobalSize(hMem: unknown): number
  GlobalFree(hMem: unknown): unknown
  koffi: {
    decode(ptr: unknown, type: string, len?: number): unknown
    encode(ptr: unknown, type: string, value: unknown): void
  }
}

function loadWinRemoteApi(): WinRemoteApi {
  type KoffiLike = {
    struct(name: string, fields: Record<string, unknown>): unknown
    union(name: string, fields: Record<string, unknown>): unknown
    sizeof(type: unknown): number
    decode(ptr: unknown, type: string, len?: number): unknown
    encode(ptr: unknown, type: string, value: unknown): void
    load(path: string): { func(sig: string): (...args: unknown[]) => unknown }
  }
  const koffi = requireKoffi<KoffiLike>(import.meta.url)
  const MOUSEINPUT = koffi.struct('DSH_RI_MOUSEINPUT', {
    dx: 'int32', dy: 'int32', mouseData: 'uint32', dwFlags: 'uint32', time: 'uint32', dwExtraInfo: 'uintptr',
  })
  const KEYBDINPUT = koffi.struct('DSH_RI_KEYBDINPUT', {
    wVk: 'uint16', wScan: 'uint16', dwFlags: 'uint32', time: 'uint32', dwExtraInfo: 'uintptr',
  })
  const INPUT_UNION = koffi.union('DSH_RI_INPUT_UNION', { mi: MOUSEINPUT, ki: KEYBDINPUT })
  const INPUT = koffi.struct('DSH_RI_INPUT', { type: 'uint32', u: INPUT_UNION })
  const user32 = koffi.load('user32.dll')
  const kernel32 = koffi.load('kernel32.dll')

  return {
    inputSize: koffi.sizeof(INPUT),
    SendInput: user32.func('uint32 __stdcall SendInput(uint32 cInputs, DSH_RI_INPUT *pInputs, int cbSize)') as WinRemoteApi['SendInput'],
    OpenClipboard: user32.func('int __stdcall OpenClipboard(uintptr hWndNewOwner)') as WinRemoteApi['OpenClipboard'],
    CloseClipboard: user32.func('int __stdcall CloseClipboard()') as WinRemoteApi['CloseClipboard'],
    EmptyClipboard: user32.func('int __stdcall EmptyClipboard()') as WinRemoteApi['EmptyClipboard'],
    GetClipboardData: user32.func('void* __stdcall GetClipboardData(uint32 uFormat)') as WinRemoteApi['GetClipboardData'],
    SetClipboardData: user32.func('void* __stdcall SetClipboardData(uint32 uFormat, void* hMem)') as WinRemoteApi['SetClipboardData'],
    EnumClipboardFormats: user32.func('uint32 __stdcall EnumClipboardFormats(uint32 format)') as WinRemoteApi['EnumClipboardFormats'],
    GlobalAlloc: kernel32.func('void* __stdcall GlobalAlloc(uint32 uFlags, size_t dwBytes)') as WinRemoteApi['GlobalAlloc'],
    GlobalLock: kernel32.func('void* __stdcall GlobalLock(void* hMem)') as WinRemoteApi['GlobalLock'],
    GlobalUnlock: kernel32.func('int __stdcall GlobalUnlock(void* hMem)') as WinRemoteApi['GlobalUnlock'],
    GlobalSize: kernel32.func('size_t __stdcall GlobalSize(void* hMem)') as WinRemoteApi['GlobalSize'],
    GlobalFree: kernel32.func('void* __stdcall GlobalFree(void* hMem)') as WinRemoteApi['GlobalFree'],
    koffi,
  }
}

let cachedWinRemoteApi: WinRemoteApi | null | undefined

function getSharedWinRemoteApi(): WinRemoteApi | null {
  if (cachedWinRemoteApi !== undefined) return cachedWinRemoteApi
  try {
    cachedWinRemoteApi = loadWinRemoteApi()
  } catch (error) {
    console.error(`dsh-orb: Windows remote input unavailable: ${error instanceof Error ? error.message : String(error)}`)
    cachedWinRemoteApi = null
  }
  return cachedWinRemoteApi
}

function createWinRemoteInputHandler(orbControl?: RemoteOrbControl): RemoteInputHandler {
  const held = new Set<RemoteInputButton>()
  let remX = 0
  let remY = 0
  let textQueue: Promise<void> = Promise.resolve()

  const ensureApi = (): WinRemoteApi | null => getSharedWinRemoteApi()

  const sendMouse = (win: WinRemoteApi, flags: number, dx: number, dy: number, mouseData = 0): boolean => {
    const input = {
      type: WIN_INPUT_MOUSE,
      u: { mi: { dx, dy, mouseData: mouseData >>> 0, dwFlags: flags, time: 0, dwExtraInfo: 0 } },
    }
    return win.SendInput(1, [input], win.inputSize) === 1
  }

  const sendVk = (win: WinRemoteApi, vk: number, down: boolean, extended: boolean): boolean => {
    const input = {
      type: WIN_INPUT_KEYBOARD,
      u: {
        ki: {
          wVk: vk,
          wScan: 0,
          dwFlags: (down ? 0 : WIN_KEYEVENTF_KEYUP) | (extended ? WIN_KEYEVENTF_EXTENDEDKEY : 0),
          time: 0,
          dwExtraInfo: 0,
        },
      },
    }
    return win.SendInput(1, [input], win.inputSize) === 1
  }

  const sendMouseButton = (win: WinRemoteApi, button: RemoteInputButton, down: boolean): boolean => {
    const flag = button === 'left'
      ? (down ? WIN_MOUSEEVENTF_LEFTDOWN : WIN_MOUSEEVENTF_LEFTUP)
      : button === 'right'
        ? (down ? WIN_MOUSEEVENTF_RIGHTDOWN : WIN_MOUSEEVENTF_RIGHTUP)
        : (down ? WIN_MOUSEEVENTF_MIDDLEDOWN : WIN_MOUSEEVENTF_MIDDLEUP)
    return sendMouse(win, flag, 0, 0)
  }

  const sendKeyCombo = (win: WinRemoteApi, keys: readonly string[]): boolean => {
    const parsed = keys.map(k => {
      const vk = winVirtualKey(k)
      return vk === undefined ? undefined : { vk, extended: winKeyIsExtended(k), mod: isModifierToken(k) }
    })
    if (parsed.some(item => item === undefined)) {
      throw createInputError('INVALID_MESSAGE', `Unsupported key token in combo: ${keys.join('+')}`)
    }
    const items = parsed as Array<{ readonly vk: number; readonly extended: boolean; readonly mod: boolean }>
    const mods = items.filter(i => i.mod)
    const regulars = items.filter(i => !i.mod)
    let ok = true
    for (const m of mods) ok = sendVk(win, m.vk, true, m.extended) && ok
    for (const r of regulars) {
      ok = sendVk(win, r.vk, true, r.extended) && ok
      ok = sendVk(win, r.vk, false, r.extended) && ok
    }
    for (let i = mods.length - 1; i >= 0; i -= 1) {
      ok = sendVk(win, mods[i]!.vk, false, mods[i]!.extended) && ok
    }
    return ok
  }

  const typeUnicodeDirect = (win: WinRemoteApi, text: string, submit: boolean): boolean => {
    const inputs: unknown[] = []
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i]!
      if (ch === '\r') continue
      if (ch === '\n') {
        inputs.push({ type: WIN_INPUT_KEYBOARD, u: { ki: { wVk: WIN_VK_RETURN, wScan: 0, dwFlags: 0, time: 0, dwExtraInfo: 0 } } })
        inputs.push({ type: WIN_INPUT_KEYBOARD, u: { ki: { wVk: WIN_VK_RETURN, wScan: 0, dwFlags: WIN_KEYEVENTF_KEYUP, time: 0, dwExtraInfo: 0 } } })
        continue
      }
      const unit = text.charCodeAt(i)
      inputs.push({ type: WIN_INPUT_KEYBOARD, u: { ki: { wVk: 0, wScan: unit, dwFlags: WIN_KEYEVENTF_UNICODE, time: 0, dwExtraInfo: 0 } } })
      inputs.push({ type: WIN_INPUT_KEYBOARD, u: { ki: { wVk: 0, wScan: unit, dwFlags: WIN_KEYEVENTF_UNICODE | WIN_KEYEVENTF_KEYUP, time: 0, dwExtraInfo: 0 } } })
    }
    if (submit) {
      inputs.push({ type: WIN_INPUT_KEYBOARD, u: { ki: { wVk: WIN_VK_RETURN, wScan: 0, dwFlags: 0, time: 0, dwExtraInfo: 0 } } })
      inputs.push({ type: WIN_INPUT_KEYBOARD, u: { ki: { wVk: WIN_VK_RETURN, wScan: 0, dwFlags: WIN_KEYEVENTF_KEYUP, time: 0, dwExtraInfo: 0 } } })
    }
    if (inputs.length === 0) return true
    const chunkSize = 128
    let ok = true
    for (let i = 0; i < inputs.length; i += chunkSize) {
      const slice = inputs.slice(i, i + chunkSize)
      if (win.SendInput(slice.length, slice, win.inputSize) !== slice.length) ok = false
    }
    return ok
  }

  const pasteClipboardText = async (win: WinRemoteApi, text: string, submit: boolean): Promise<boolean> => {
    const saved: Array<{ format: number; bytes: Buffer }> = []
    if (!win.OpenClipboard(0)) {
      return typeUnicodeDirect(win, text, submit)
    }
    try {
      let fmt = 0
      let total = 0
      while ((fmt = win.EnumClipboardFormats(fmt)) !== 0) {
        const handle = win.GetClipboardData(fmt)
        if (!handle) continue
        const size = win.GlobalSize(handle)
        if (size <= 0 || size > 16 * 1024 * 1024 || total + size > 16 * 1024 * 1024) continue
        const ptr = win.GlobalLock(handle)
        if (!ptr) continue
        try {
          const data = win.koffi.decode(ptr, 'uint8_t', size) as Uint8Array
          saved.push({ format: fmt, bytes: Buffer.from(data) })
          total += size
        } finally {
          win.GlobalUnlock(handle)
        }
      }
      win.EmptyClipboard()
      const utf16 = Buffer.from(`${text}\0`, 'utf16le')
      const mem = win.GlobalAlloc(WIN_GMEM_MOVEABLE, utf16.length)
      if (mem) {
        const ptr = win.GlobalLock(mem)
        if (ptr) {
          try {
            win.koffi.encode(ptr, `uint8_t[${utf16.length}]`, utf16)
          } finally {
            win.GlobalUnlock(mem)
          }
          if (!win.SetClipboardData(WIN_CF_UNICODETEXT, mem)) win.GlobalFree(mem)
        } else {
          win.GlobalFree(mem)
        }
      }
    } finally {
      win.CloseClipboard()
    }
    let ok = sendKeyCombo(win, ['ctrl', 'v'])
    await new Promise(resolve => setTimeout(resolve, 120))
    if (win.OpenClipboard(0)) {
      try {
        win.EmptyClipboard()
        for (const item of saved) {
          const mem = win.GlobalAlloc(WIN_GMEM_MOVEABLE, item.bytes.length)
          if (!mem) continue
          const ptr = win.GlobalLock(mem)
          if (!ptr) { win.GlobalFree(mem); continue }
          try {
            win.koffi.encode(ptr, `uint8_t[${item.bytes.length}]`, item.bytes)
          } finally {
            win.GlobalUnlock(mem)
          }
          if (!win.SetClipboardData(item.format, mem)) win.GlobalFree(mem)
        }
      } finally {
        win.CloseClipboard()
      }
    }
    if (submit) ok = sendVk(win, WIN_VK_RETURN, true, false) && sendVk(win, WIN_VK_RETURN, false, false) && ok
    return ok
  }

  const releaseAll = (): void => {
    const win = ensureApi()
    if (!win || held.size === 0) { held.clear(); return }
    const buttons = [...held]
    held.clear()
    for (const btn of buttons) {
      try { sendMouseButton(win, btn, false) } catch { /* ignore */ }
    }
  }

  return {
    status(): RemoteInputStatusResult {
      const orbAvatarVersion = orbControl?.orbAvatarVersion?.()
      const win = ensureApi()
      if (!win) {
        return {
          supported: false,
          platform: 'win32',
          accessibilityGranted: false,
          reason: 'native_unavailable',
          ...(orbAvatarVersion ? { orbAvatarVersion } : {}),
        }
      }
      return {
        supported: true,
        platform: 'win32',
        accessibilityGranted: true,
        ...(orbAvatarVersion ? { orbAvatarVersion } : {}),
      }
    },
    async apply(events: readonly RemoteInputEvent[]): Promise<RemoteInputSendResult> {
      const needsHid = events.some(ev => ev.type !== 'orb' && ev.type !== 'app')
      const win = needsHid ? ensureApi() : null
      if (needsHid && !win) {
        throw createInputError('FEATURE_NOT_SUPPORTED', 'Windows SendInput backend is unavailable.')
      }
      let applied = 0
      let hadFailure = false
      let warning: string | undefined
      for (const ev of events) {
        if (ev.type === 'orb') {
          let ok = false
          if (ev.action === 'pin') {
            ok = orbControl?.openAndPin() ?? false
          } else if (ev.action === 'send' && typeof ev.text === 'string' && ev.text.length > 0) {
            ok = orbControl?.submitPrompt?.(ev.text) ?? orbControl?.insertDraft(ev.text) ?? false
          } else if (typeof ev.text === 'string' && ev.text.length > 0) {
            ok = orbControl?.insertDraft(ev.text) ?? false
          } else {
            ok = orbControl?.openAndPin() ?? false
          }
          if (!ok) warning = 'orb_unavailable'
          applied += 1
          continue
        }
        if (ev.type === 'app') {
          const winApi = ensureApi()
          const res = await launchAndFocusDesktopApp('win32', ev, {
            ...(orbControl?.openMain ? { openMain: orbControl.openMain } : {}),
            ...(winApi ? { sendKeyCombo: (keys) => { sendKeyCombo(winApi, keys) } } : {}),
          })
          if (!res.ok && res.warning) warning = res.warning
          applied += 1
          continue
        }
        switch (ev.type) {
          case 'move': {
            remX += ev.dx
            remY += ev.dy
            const ix = Math.trunc(remX)
            const iy = Math.trunc(remY)
            remX -= ix
            remY -= iy
            if (ix !== 0 || iy !== 0) {
              if (!sendMouse(win!, WIN_MOUSEEVENTF_MOVE, ix, iy)) hadFailure = true
            }
            break
          }
          case 'mouseDown':
            held.add(ev.button)
            if (!sendMouseButton(win!, ev.button, true)) hadFailure = true
            break
          case 'mouseUp':
            held.delete(ev.button)
            if (!sendMouseButton(win!, ev.button, false)) hadFailure = true
            break
          case 'click': {
            const count = ev.count ?? 1
            for (let i = 0; i < count; i += 1) {
              if (!sendMouseButton(win!, ev.button, true)) hadFailure = true
              if (!sendMouseButton(win!, ev.button, false)) hadFailure = true
            }
            break
          }
          case 'scroll': {
            const wy = Math.round(ev.dy * 4)
            const wx = Math.round(-ev.dx * 4)
            if (wy !== 0 && !sendMouse(win!, WIN_MOUSEEVENTF_WHEEL, 0, 0, wy)) hadFailure = true
            if (wx !== 0 && !sendMouse(win!, WIN_MOUSEEVENTF_HWHEEL, 0, 0, wx)) hadFailure = true
            break
          }
          case 'key':
            if (!sendKeyCombo(win!, ev.keys)) hadFailure = true
            break
          case 'text': {
            const run = textQueue.catch(() => undefined).then(async () => {
              const ok = shouldPasteTextOnWindows(ev.text)
                ? await pasteClipboardText(win!, ev.text, ev.submit === true)
                : typeUnicodeDirect(win!, ev.text, ev.submit === true)
              if (!ok) hadFailure = true
            })
            textQueue = run.catch(() => undefined)
            await run
            break
          }
          case 'releaseAll':
            releaseAll()
            break
        }
        applied += 1
      }
      const outWarning = hadFailure ? 'elevated_window' : warning
      return {
        ok: true,
        applied,
        ...(outWarning ? { warning: outWarning } : {}),
      }
    },
    listApps(options?: { includeAll?: boolean }): Promise<RemoteDesktopAppsResult> {
      return scanDesktopApps('win32', options)
    },
    async orbAvatar(): Promise<RemoteOrbAvatarResult | null> {
      return (await orbControl?.getOrbAvatar?.()) ?? null
    },
    releaseAll,
    dispose() {
      releaseAll()
    },
  }
}

// ── Factory ──────────────────────────────────────────────────────────────────

export function createRemoteInputService(
  platform: NodeJS.Platform = process.platform,
  orbControl?: RemoteOrbControl,
): RemoteInputHandler {
  if (platform === 'darwin') return createMacRemoteInputHandler(orbControl)
  if (platform === 'win32') return createWinRemoteInputHandler(orbControl)
  return {
    status: () => ({
      supported: false,
      platform,
      accessibilityGranted: false,
      reason: 'unsupported_platform',
    }),
    apply: async () => {
      throw createInputError('FEATURE_NOT_SUPPORTED', `Remote input is not supported on ${platform}.`)
    },
    releaseAll: () => undefined,
  }
}
