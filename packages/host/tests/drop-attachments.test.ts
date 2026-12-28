import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, it } from 'node:test'
import {
  buildPromptContent,
  MAX_INLINE_IMAGE_BYTES,
  preparePromptAttachments,
} from '../src/drop-attachments.ts'
import { registerOrbRoutes } from '../src/routes.ts'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'

describe('drop-attachments', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'orb-drop-attach-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  it('splits images into multimodal content parts and documents/folders into structured path metadata', async () => {
    const imgPath = join(root, 'cover.png')
    const docPath = join(root, 'plan.docx')
    const folder = join(root, 'materials')
    mkdirSync(folder, { recursive: true })
    writeFileSync(imgPath, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    writeFileSync(docPath, 'mock docx bytes')
    writeFileSync(join(folder, 'a.txt'), 'hello')
    writeFileSync(join(folder, '.DS_Store'), 'junk')
    writeFileSync(join(folder, '~$lock.docx'), 'lock')

    const saved: string[] = []
    const store = {
      async saveImage(input: { data: Uint8Array; mediaType: string; name?: string }) {
        saved.push(input.name ?? '')
        return {
          attachmentId: `att-${saved.length}`,
          mediaType: input.mediaType,
          bytes: input.data.byteLength,
          width: 100,
          height: 100,
          name: input.name,
        }
      },
    }

    const prepared = await preparePromptAttachments([imgPath, docPath, folder, imgPath], store)
    assert.equal(prepared.imageParts.length, 1)
    assert.equal(prepared.imageParts[0]?.mediaType, 'image/png')
    assert.equal(prepared.bubbleImages.length, 1)
    assert.deepEqual(saved, ['cover.png'])

    assert.equal(prepared.bubbleFiles.length, 2)
    assert.equal(prepared.bubbleFiles[0]?.name, 'plan.docx')
    assert.equal(prepared.bubbleFiles[1]?.kind, 'dir')
    assert.equal(prepared.bubbleFiles[1]?.fileCount, 1)

    const content = buildPromptContent('总结这些内容', prepared)
    assert.equal(content.length, 2)
    assert.equal(content[0]?.type, 'image')
    assert.equal(content[1]?.type, 'text')
    if (content[1]?.type === 'text') {
      assert.match(content[1].text, /总结这些内容/)
      assert.match(content[1].text, /\[本地附件\]/)
      assert.ok(content[1].text.includes(docPath))
      assert.ok(content[1].text.includes(folder))
      assert.match(content[1].text, /1 个文件/)
    }
  })

  it('degrades oversized images to path metadata and blocks sensitive credential paths', async () => {
    const bigImg = join(root, 'huge.png')
    writeFileSync(bigImg, Buffer.alloc(MAX_INLINE_IMAGE_BYTES + 1, 1))
    const sshKey = join(homedir(), '.ssh', 'id_rsa_nonexistent_check')

    const prepared = await preparePromptAttachments([bigImg, sshKey])
    assert.equal(prepared.imageParts.length, 0)
    assert.equal(prepared.bubbleFiles.length, 1)
    assert.equal(prepared.bubbleFiles[0]?.name, 'huge.png')
    assert.equal(prepared.blocked.length, 1)
  })
})

describe('orb mesh /drop/* proxy routes', () => {
  it('forwards drop endpoints to the mesh service', async () => {
    let handler: ((req: IncomingMessage, res: ServerResponse) => Promise<void>) | undefined
    const mesh = {
      status: () => ({ paired: true, server: { url: '', fp: '' }, node: null, connection: 'connected', peersOnline: 1, peersTotal: 1 }),
      nodes: () => [],
      tree: () => ({ nodes: [], workspaces: [], sessions: [], cursor: 0 }),
      page: () => ({ items: [], cursor: 0 }),
      stream: () => ({ items: [], cursor: 0 }),
      prompt: () => ({ ok: true as const }),
      cancel: () => ({ ok: true as const }),
      interactions: () => [],
      answer: () => ({ ok: true as const }),
      tasks: () => [],
      auditList: () => ({ items: [], total: 0 }),
      auditClear: () => ({ ok: true as const, cleared: 0 }),
      prefs: () => ({ allowIncoming: true, allowedCallers: [], allowGuardedTools: false, receiveDir: '' }),
      setPrefs: () => ({ allowIncoming: true, allowedCallers: [], allowGuardedTools: false, receiveDir: '' }),
      pair: () => ({ ok: true as const, node: { nodeId: 'a', name: 'a', platform: 'darwin' as const, hostDeviceId: 'h', online: true }, peers: [] }),
      unpair: () => ({ ok: true as const }),
      rename: () => ({ ok: true as const }),
      dropInspect: (paths: readonly string[]) => ({ items: paths.map(p => ({ path: p })), blocked: [], duplicates: [], totalFiles: paths.length, totalBytes: 10, emptyDirCount: 0, needsConfirmDrop: false, needsConfirmBackup: false }),
      dropSend: (input: { targetNodeId: string; paths: readonly string[]; confirmLarge?: boolean }) => ({ job: { jobId: 'job-1', targetNodeId: input.targetNodeId, status: 'preparing' } }),
      dropJobs: () => ({ items: [{ jobId: 'job-1', status: 'done' }] }),
      dropCancel: (jobId: string) => ({ ok: true, jobId }),
      dropEvents: (since = 0) => ({ items: [], cursor: since + 2 }),
    }
    registerOrbRoutes({
      ctx: {
        webServer: {
          port: 0,
          register(route) {
            handler = route.handler as typeof handler
            return () => undefined
          },
        },
        connection: { isAuthenticated: () => true },
      } as never,
      store: {} as never,
      tcc: {} as never,
      control: { helperAuthorized: () => true } as never,
      mesh,
    })

    const call = async (method: string, url: string, body?: unknown) => {
      const chunks: string[] = []
      let status = 0
      const res = {
        writeHead(code: number) { status = code },
        end(chunk?: string) { if (chunk !== undefined) chunks.push(chunk) },
      } as unknown as ServerResponse
      const payload = body === undefined ? undefined : JSON.stringify(body)
      const req = Object.assign(Readable.from(payload === undefined ? [] : [Buffer.from(payload)]), {
        method,
        url,
        headers: {
          host: '127.0.0.1',
          'x-dsh-orb-helper': 'tok',
          ...(payload === undefined ? {} : { 'content-type': 'application/json' }),
        },
      }) as unknown as IncomingMessage
      await handler!(req, res)
      return { status, body: JSON.parse(chunks.join('') || '{}') }
    }

    assert.equal((await call('POST', '/.dsh-orb/mesh/drop/inspect', { paths: ['/tmp/a'] })).status, 200)
    const sent = await call('POST', '/.dsh-orb/mesh/drop/send', { targetNodeId: 'win-1', paths: ['/tmp/a'] })
    assert.equal(sent.status, 200)
    assert.equal(sent.body.job.jobId, 'job-1')
    assert.equal((await call('GET', '/.dsh-orb/mesh/drop/jobs')).body.items.length, 1)
    assert.equal((await call('POST', '/.dsh-orb/mesh/drop/jobs/job-1/cancel')).body.ok, true)
    assert.equal((await call('GET', '/.dsh-orb/mesh/drop/events?since=3')).body.cursor, 5)
  })
})
