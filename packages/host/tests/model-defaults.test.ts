import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_MODEL, ProfileStore } from '../src/preferences.ts'
import {
  catalogAdvertises,
  fallbackSelection,
  readProductDefault,
  refreshModelFallback,
} from '../src/model-defaults.ts'

const roots: string[] = []
after(() => {
  for (const path of roots) rmSync(path, { recursive: true, force: true })
})

/** A profile directory whose other preference files are irrelevant here. */
function profile(): string {
  const path = mkdtempSync(join(tmpdir(), 'orb-model-defaults-'))
  roots.push(path)
  return path
}

const official = { id: 'deepseek-official', name: 'DeepSeek', models: [{ id: 'deepseek-flash', name: 'Flash' }] }
const account = { id: 'deepseek-account', name: 'DeepSeek Account', models: [{ id: 'deepseek-flash', name: 'Flash' }] }
const flash = { provider: 'deepseek-account', model: 'deepseek-flash', reasoningEffort: 'max' }

describe('model defaults', () => {
  it('advertises exactly the provider and model pair', () => {
    assert.equal(catalogAdvertises([official, account], flash), true)
    assert.equal(catalogAdvertises([official], flash), false)
    assert.equal(catalogAdvertises([account], { provider: 'deepseek-account', model: 'not-listed' }), false)
    assert.equal(catalogAdvertises([], DEFAULT_MODEL), false)
  })

  it('prefers the product default, then the shipped pair, then the first model', () => {
    // The account route is what the sign-in wrote and the catalog advertises it, so it
    // wins even though the shipped pair is advertised too.
    assert.deepEqual(fallbackSelection([official, account], flash), flash)
    // A product default the catalog dropped must not strand the ball on it.
    assert.deepEqual(
      fallbackSelection([official], { provider: 'deepseek-account', model: 'deepseek-flash' }),
      DEFAULT_MODEL,
    )
    // Nothing shipped is advertised: the first advertised model is the last resort.
    const other = {
      id: 'other',
      name: 'Other',
      models: [{ id: 'm', name: 'M', reasoning: { efforts: [{ id: 'low', name: 'Low' }], defaultEffort: 'low' } }],
    }
    assert.deepEqual(fallbackSelection([other], undefined), { provider: 'other', model: 'm', reasoningEffort: 'low' })
    // No catalog at all: the shipped pair, so a caller always has something to route.
    assert.deepEqual(fallbackSelection([], undefined), DEFAULT_MODEL)
    assert.deepEqual(fallbackSelection([], { provider: 'gone', model: 'gone' }), DEFAULT_MODEL)
  })

  it('reads the product default defensively', () => {
    const catalog = { modelCatalog: () => ({}) }
    assert.deepEqual(readProductDefault({ sessionController: catalog, agentDefaultModel: { currentSelection: () => flash } }), flash)
    // A missing or partial selection is not usable: the shipped pair covers the read.
    assert.equal(readProductDefault({ sessionController: catalog }), undefined)
    assert.equal(readProductDefault({
      sessionController: catalog,
      agentDefaultModel: { currentSelection: () => ({ provider: '', model: 'm' }) },
    }), undefined)
    assert.equal(readProductDefault({
      sessionController: catalog,
      agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm', reasoningEffort: '' }) },
    })?.reasoningEffort, undefined)
    // A config-editor write can leave the reference mid-update.
    assert.equal(readProductDefault({
      sessionController: catalog,
      agentDefaultModel: { currentSelection: () => { throw new Error('mid-update') } },
    }), undefined)
  })

  it('installs the fallback on the store and reports when it moved', async () => {
    const store = new ProfileStore(profile())
    const source = {
      sessionController: { modelCatalog: () => ({ groups: [official, account] }) },
      agentDefaultModel: { currentSelection: () => flash },
    }
    const refreshed = await refreshModelFallback(source, store)
    assert.deepEqual(refreshed.catalog.groups.map((group) => group.id), ['deepseek-official', 'deepseek-account'])
    assert.equal(refreshed.changed, true)
    assert.deepEqual(store.models(), { overlay: flash, background: flash })
    // The same answer again is not a move: a live session must not re-select.
    assert.equal((await refreshModelFallback(source, store)).changed, false)
  })

  it('leaves the store alone when the catalog read fails', async () => {
    const store = new ProfileStore(profile())
    const source = {
      sessionController: { modelCatalog: () => { throw new Error('catalog unavailable') } },
      agentDefaultModel: { currentSelection: () => flash },
    }
    // The caller decides: the runtime keeps the previous fallback and logs the failure.
    await assert.rejects(refreshModelFallback(source, store), /catalog unavailable/)
    assert.deepEqual(store.models().overlay, DEFAULT_MODEL)
  })

  it('prefers modelController.catalog over legacy sessionController and tolerates absent catalogs', async () => {
    const store = new ProfileStore(profile())
    // Direct modelController (dsh 0.3+).
    const viaDirect = await refreshModelFallback({
      modelController: { catalog: () => ({ groups: [official, account] }) },
      sessionController: {},
      agentDefaultModel: { currentSelection: () => flash },
    }, store)
    assert.deepEqual(viaDirect.catalog.groups.map((group) => group.id), ['deepseek-official', 'deepseek-account'])
    assert.equal(viaDirect.changed, true)
    assert.deepEqual(store.models(), { overlay: flash, background: flash })

    // Service lookup via ctx.get('modelController') when modelController mounts lazily.
    const viaLookup = await refreshModelFallback({
      sessionController: {},
      get: (name) => name === 'modelController' ? { catalog: () => ({ groups: [official] }) } : undefined,
      agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek-official', model: 'deepseek-flash' }) },
    }, store)
    assert.deepEqual(viaLookup.catalog.groups.map((group) => group.id), ['deepseek-official'])

    // Neither controller has a catalog yet: degrades cleanly to an empty catalog instead of throwing.
    const empty = await refreshModelFallback({ sessionController: {} }, store)
    assert.deepEqual(empty.catalog, { groups: [] })

    // Cordis Context proxy behavior: reading `.modelController` directly without `inject` throws,
    // so `readModelCatalog` must consult `get('modelController')` first and fall back safely.
    const cordisLikeWithController: Record<string, unknown> = {
      sessionController: {},
      get: (name: string) => name === 'modelController' ? { catalog: () => ({ groups: [official, account] }) } : undefined,
      agentDefaultModel: { currentSelection: () => flash },
    }
    Object.defineProperty(cordisLikeWithController, 'modelController', {
      get() { throw new Error('cannot get property "modelController" without inject') },
    })
    const viaCordis = await refreshModelFallback(cordisLikeWithController as never, store)
    assert.deepEqual(viaCordis.catalog.groups.map((group) => group.id), ['deepseek-official', 'deepseek-account'])

    const cordisLikePending: Record<string, unknown> = {
      sessionController: { modelCatalog: () => ({ groups: [official] }) },
      get: () => undefined,
    }
    Object.defineProperty(cordisLikePending, 'modelController', {
      get() { throw new Error('cannot get property "modelController" without inject') },
    })
    const viaLegacyFallback = await refreshModelFallback(cordisLikePending as never, store)
    assert.deepEqual(viaLegacyFallback.catalog.groups.map((group) => group.id), ['deepseek-official'])
  })
})
