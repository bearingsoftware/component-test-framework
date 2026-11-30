import { describe, it, expect, afterEach } from 'vitest'
import * as dgram from 'dgram'
import * as http from 'http'
import * as https from 'https'
import { execFileSync } from 'child_process'
import * as fs from 'fs'
import * as net from 'net'
import * as os from 'os'
import * as tls from 'tls'
import { startCaptureServer } from './capture-server'
import type { CaptureServer } from './capture-server'

const started: CaptureServer[] = []
const start = async (...args: Parameters<typeof startCaptureServer>) => {
  const s = await startCaptureServer(...args)
  started.push(s)
  return s
}
afterEach(async () => {
  for (const s of started.splice(0)) await s.stop()
})

interface Reply {
  status: number
  body: string
}

function call(
  url: string,
  init: { method?: string; body?: string; headers?: Record<string, string>; ca?: string } = {},
): Promise<Reply> {
  const mod = url.startsWith('https') ? https : http
  return new Promise((resolve, reject) => {
    const req = mod.request(
      url,
      { method: init.method ?? 'GET', headers: init.headers, ca: init.ca, agent: false },
      (res) => {
        const chunks: Buffer[] = []
        res.on('data', (d: Buffer) => chunks.push(d))
        res.on('end', () =>
          resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString() }),
        )
      },
    )
    req.on('error', reject)
    req.end(init.body)
  })
}

const eventuallyHas = async (s: CaptureServer, n: number) => {
  for (let i = 0; i < 100 && s.requests().length < n; i++)
    await new Promise((r) => setTimeout(r, 20))
}

describe('http', () => {
  it('records the request and answers 200 by default', async () => {
    const s = await start({ kind: 'http' })
    expect(s.port).toBeGreaterThan(0)
    expect(s.url).toBe(`http://127.0.0.1:${s.port}`)
    const r = await call(`${s.url}/hook?a=1&b=two`, {
      method: 'POST',
      body: '{"n":1}',
      headers: { 'content-type': 'application/json', 'x-key': 'k' },
    })
    expect(r.status).toBe(200)
    const [got] = s.requests()
    expect(got).toMatchObject({
      method: 'POST',
      path: '/hook',
      query: { a: '1', b: 'two' },
      text: '{"n":1}',
      json: { n: 1 },
    })
    expect(got.headers?.['x-key']).toBe('k')
    expect(got.body.toString()).toBe('{"n":1}')
    expect(s.requests({ path: '/other' })).toEqual([])
    s.reset()
    expect(s.requests()).toEqual([])
  })

  it('answers a status with a body and headers', async () => {
    const s = await start({ kind: 'http' })
    s.script({ respond: [{ status: 418, body: 'tea', headers: { 'x-a': 'b' } }] })
    const r = await call(`${s.url}/`)
    expect(r).toEqual({ status: 418, body: 'tea' })
  })

  it('consumes a response list in order, then falls through', async () => {
    const s = await start({ kind: 'http' })
    s.script({ match: { path: '/x' }, respond: [503, 500, 204] })
    const seen = []
    for (let i = 0; i < 4; i++) seen.push((await call(`${s.url}/x`)).status)
    expect(seen).toEqual([503, 500, 204, 200])
  })

  it('records the status each request was answered with', async () => {
    const s = await start({ kind: 'http' })
    await call(`${s.url}/`)
    expect(s.requests()[0].response).toEqual({ status: 200 })
    s.script({ respond: [200, 503] })
    await call(`${s.url}/`)
    await call(`${s.url}/`)
    expect(s.requests().map((r) => r.response?.status)).toEqual([200, 200, 503])
    expect(s.requests()[2].response).toEqual({ status: 503 })
  })

  it('repeats a bare status until reset', async () => {
    const s = await start({ kind: 'http' })
    s.script({ respond: 429 })
    expect((await call(s.url)).status).toBe(429)
    expect((await call(s.url)).status).toBe(429)
    s.reset()
    expect((await call(s.url)).status).toBe(200)
  })

  it('spends a one-shot rule only on a matching request, among concurrent others', async () => {
    const s = await start({ kind: 'http' })
    s.script({ match: { path: '/target', header: { 'x-key': 'mine' } }, respond: 503, once: true })
    const noise = Array.from({ length: 20 }, (_, i) =>
      call(`${s.url}/other${i}`, { headers: { 'x-key': 'mine' } }),
    )
    const noisy = await Promise.all([
      ...noise,
      call(`${s.url}/target`, { headers: { 'x-key': 'theirs' } }),
    ])
    expect(noisy.every((r) => r.status === 200)).toBe(true)
    const first = await call(`${s.url}/target`, { headers: { 'x-key': 'mine' } })
    const second = await call(`${s.url}/target`, { headers: { 'x-key': 'mine' } })
    expect([first.status, second.status]).toEqual([503, 200])
  })

  it('matches on method, query and body', async () => {
    const s = await start({ kind: 'http' })
    s.script({
      match: { method: 'POST', query: { q: '1' }, bodyIncludes: 'needle' },
      respond: 202,
    })
    expect((await call(`${s.url}/?q=1`, { method: 'POST', body: 'a needle b' })).status).toBe(202)
    expect((await call(`${s.url}/?q=1`, { method: 'POST', body: 'hay' })).status).toBe(200)
    expect((await call(`${s.url}/?q=2`, { method: 'POST', body: 'needle' })).status).toBe(200)
    expect((await call(`${s.url}/?q=1`, { method: 'PUT', body: 'needle' })).status).toBe(200)
  })

  it('refuses connections when down, and serves again on the same port when up', async () => {
    const s = await start({ kind: 'http' })
    const { port } = s
    await s.down()
    await expect(call(`http://127.0.0.1:${port}/`)).rejects.toThrow(/ECONNREFUSED/)
    await s.up()
    expect(s.port).toBe(port)
    expect((await call(s.url)).status).toBe(200)
  })

  it('listens once when up() is called concurrently', async () => {
    const s = await start({ kind: 'http' })
    await s.down()
    await expect(Promise.all([s.up(), s.up(), s.up()])).resolves.toBeDefined()
    expect((await call(s.url)).status).toBe(200)
  })

  it('uses the port from portEnv, then port, and starts on an ephemeral one otherwise', async () => {
    const probe = await start({ kind: 'http' })
    const free = probe.port
    await probe.stop()
    process.env.CTF_TEST_STUB_PORT = String(free)
    try {
      const s = await start({ kind: 'http', portEnv: 'CTF_TEST_STUB_PORT', port: 1 })
      expect(s.port).toBe(free)
    } finally {
      delete process.env.CTF_TEST_STUB_PORT
    }
  })

  it('rejects a bad port and tls on a plain kind', async () => {
    await expect(startCaptureServer({ kind: 'http', port: 70000 })).rejects.toThrow(/invalid/)
    await expect(startCaptureServer({ kind: 'tcp', tls: 'self-signed' })).rejects.toThrow(/https/)
  })
})

const hasOpenssl = (() => {
  try {
    execFileSync('openssl', ['version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
})()
const captureDirs = () => fs.readdirSync(os.tmpdir()).filter((f) => f.startsWith('ctf-capture-'))

describe('https', () => {
  it.skipIf(!hasOpenssl)('leaves no key on disk after a failed start', async () => {
    const held = await start({ kind: 'http' })
    const before = captureDirs()
    await expect(
      startCaptureServer({ kind: 'https', tls: 'self-signed', port: held.port }),
    ).rejects.toThrow(/EADDRINUSE/)
    expect(captureDirs()).toEqual(before)
  })

  it.skipIf(!hasOpenssl)('removes the certificate files as soon as it has started', async () => {
    const before = captureDirs()
    await start({ kind: 'https', tls: 'self-signed' })
    expect(captureDirs()).toEqual(before)
  })

  it.skipIf(!hasOpenssl)('serves a self-signed certificate the caller can trust', async () => {
    const s = await start({ kind: 'https', tls: 'self-signed' })
    expect(s.url.startsWith('https://')).toBe(true)
    expect(s.ca).toContain('BEGIN CERTIFICATE')
    s.script({ respond: 201 })
    const r = await call(`${s.url}/x`, { method: 'POST', body: 'hi', ca: s.ca })
    expect(r.status).toBe(201)
    expect(s.requests()[0]).toMatchObject({ path: '/x', text: 'hi', response: { status: 201 } })
    await expect(call(`${s.url}/x`)).rejects.toThrow()
  })

  it.skipIf(!hasOpenssl)('records the status over https too', async () => {
    const s = await start({ kind: 'https', tls: 'self-signed' })
    s.script({ respond: [503] })
    await call(`${s.url}/x`, { ca: s.ca })
    expect(s.requests()[0].response).toEqual({ status: 503 })
  })
})

describe('tcp', () => {
  it('records what is written and goes down and up', async () => {
    const s = await start({ kind: 'tcp' })
    const send = (text: string) =>
      new Promise<void>((resolve, reject) => {
        const c = net.connect(s.port, '127.0.0.1', () => c.end(text, () => resolve()))
        c.on('error', reject)
      })
    await send('<14>one')
    await eventuallyHas(s, 1)
    expect(s.requests()).toHaveLength(1)
    expect(s.requests({ bodyIncludes: 'one' })[0].text).toBe('<14>one')
    expect(s.requests()[0].path).toBeUndefined()
    await s.down()
    await expect(send('x')).rejects.toThrow(/ECONNREFUSED/)
    await s.up()
    await send('<14>two')
    await eventuallyHas(s, 2)
    expect(s.requests({ bodyIncludes: 'two' })).toHaveLength(1)
    expect('response' in s.requests()[0]).toBe(false)
    expect(() => s.script({ respond: 200 })).toThrow(/never replies/)
  })
})

describe('tcp line framing', () => {
  it('records one record per line, across split and coalesced writes', async () => {
    const s = await start({ kind: 'tcp', framing: 'line' })
    const c = net.connect(s.port, '127.0.0.1')
    c.setNoDelay(true)
    const write = async (t: string) => {
      c.write(t)
      await new Promise((r) => setTimeout(r, 30))
    }
    await write('<14>fi')
    await write('rst\n<14>second\r\n<14>thi')
    await write('rd\n')
    await write('tail')
    c.end()
    await eventuallyHas(s, 4)
    expect(s.requests().map((r) => r.text)).toEqual([
      '<14>first',
      '<14>second',
      '<14>third',
      'tail',
    ])
  })

  it('rejects framing on other kinds', async () => {
    await expect(startCaptureServer({ kind: 'udp', framing: 'line' })).rejects.toThrow(/tcp/)
  })

  it('defaults to a record per chunk', async () => {
    const s = await start({ kind: 'tcp' })
    const c = net.connect(s.port, '127.0.0.1')
    c.setNoDelay(true)
    c.write('a')
    await new Promise((r) => setTimeout(r, 30))
    c.end('b')
    await eventuallyHas(s, 2)
    expect(s.requests().map((r) => r.text)).toEqual(['a', 'b'])
  })
})

describe('udp', () => {
  it('records datagrams', async () => {
    const s = await start({ kind: 'udp' })
    expect(s.url).toBe(`udp://127.0.0.1:${s.port}`)
    const client = dgram.createSocket('udp4')
    await new Promise<void>((resolve, reject) =>
      client.send('<14>hello', s.port, '127.0.0.1', (err) => (err ? reject(err) : resolve())),
    )
    client.close()
    await eventuallyHas(s, 1)
    expect(s.requests()[0].text).toBe('<14>hello')
    await s.down()
    await s.up()
    const again = dgram.createSocket('udp4')
    await new Promise<void>((resolve, reject) =>
      again.send('<14>after', s.port, '127.0.0.1', (err) => (err ? reject(err) : resolve())),
    )
    again.close()
    await eventuallyHas(s, 2)
    expect(s.requests({ bodyIncludes: 'after' })).toHaveLength(1)
    expect('response' in s.requests()[0]).toBe(false)
  })
})

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

const connectOc = async (s: CaptureServer) => {
  const c = net.connect(s.port, '127.0.0.1')
  c.setNoDelay(true)
  await new Promise<void>((resolve) => c.once('connect', () => resolve()))
  return c
}

describe('tcp octet-counting framing', () => {
  it('records a single frame', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    c.end('11 <34>1 hello')
    await eventuallyHas(s, 1)
    expect(s.requests().map((r) => r.text)).toEqual(['<34>1 hello'])
    expect('error' in s.requests()[0]).toBe(false)
  })

  it('records two frames in one write', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    c.end('3 abc5 hello')
    await eventuallyHas(s, 2)
    expect(s.requests().map((r) => r.text)).toEqual(['abc', 'hello'])
  })

  it('records a frame written byte by byte', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    for (const ch of '11 <34>1 hello') {
      c.write(ch)
      await wait(5)
    }
    await eventuallyHas(s, 1)
    expect(s.requests().map((r) => r.text)).toEqual(['<34>1 hello'])
    c.end()
  })

  it('handles a length prefix split mid-digits', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    c.write('1')
    await wait(30)
    c.write('2 hello world!')
    await eventuallyHas(s, 1)
    expect(s.requests().map((r) => r.text)).toEqual(['hello world!'])
    c.end()
  })

  it('counts bytes, not characters', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    const body = 'é-é'
    expect(Buffer.byteLength(body)).toBe(5)
    c.end(`5 ${body}2 ok`)
    await eventuallyHas(s, 2)
    expect(s.requests().map((r) => r.text)).toEqual([body, 'ok'])
    expect(s.requests()[0].body.length).toBe(5)
  })

  it('records a malformed prefix, closes the connection and keeps serving', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    const closed = new Promise<void>((resolve) => c.once('close', () => resolve()))
    c.on('error', () => undefined)
    c.write('abc hi')
    await closed
    expect(s.requests()).toHaveLength(1)
    expect(s.requests()[0]).toMatchObject({ text: 'abc hi', error: 'malformed octet count' })
    const d = await connectOc(s)
    d.end('2 ok')
    await eventuallyHas(s, 2)
    expect(s.requests()[1]).toMatchObject({ text: 'ok' })
    expect('error' in s.requests()[1]).toBe(false)
  })

  it('treats a leading zero as malformed', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    c.on('error', () => undefined)
    c.write('05 hello')
    await eventuallyHas(s, 1)
    expect(s.requests()).toHaveLength(1)
    expect(s.requests()[0].error).toBe('malformed octet count')
  })

  it('records a truncated frame when the connection ends mid-frame', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    c.end('3 abc10 hel')
    await eventuallyHas(s, 2)
    await wait(30)
    expect(s.requests().map((r) => [r.text, r.error])).toEqual([
      ['abc', undefined],
      ['10 hel', 'truncated frame'],
    ])
  })

  it('records nothing extra when the connection ends between frames', async () => {
    const s = await start({ kind: 'tcp', framing: 'octet-counting' })
    const c = await connectOc(s)
    c.end('3 abc')
    await eventuallyHas(s, 1)
    await wait(50)
    expect(s.requests()).toHaveLength(1)
  })

  it('leaves no error key on chunk and line records', async () => {
    for (const framing of ['chunk', 'line'] as const) {
      const s = await start({ kind: 'tcp', framing })
      const c = await connectOc(s)
      c.end('a\n')
      await eventuallyHas(s, 1)
      expect('error' in s.requests()[0]).toBe(false)
    }
  })
})

describe('tls', () => {
  const secure = (s: CaptureServer) =>
    new Promise<tls.TLSSocket>((resolve, reject) => {
      const c = tls.connect({ port: s.port, host: '127.0.0.1', ca: s.ca }, () => resolve(c))
      c.on('error', reject)
    })

  it.skipIf(!hasOpenssl)('records lines over a trusted connection', async () => {
    const s = await start({ kind: 'tls', framing: 'line' })
    expect(s.url).toBe(`tls://127.0.0.1:${s.port}`)
    const c = await secure(s)
    c.end('one\ntwo\n')
    await eventuallyHas(s, 2)
    expect(s.requests().map((r) => r.text)).toEqual(['one', 'two'])
    expect(() => s.script({ respond: 200 })).toThrow(/never replies/)
  })

  it.skipIf(!hasOpenssl)('records octet-counted frames', async () => {
    const s = await start({ kind: 'tls', framing: 'octet-counting' })
    const c = await secure(s)
    c.end('11 <34>1 hello3 abc')
    await eventuallyHas(s, 2)
    expect(s.requests().map((r) => r.text)).toEqual(['<34>1 hello', 'abc'])
  })

  it.skipIf(!hasOpenssl)(
    'goes down and up on the same port, and stops with a client open',
    async () => {
      const s = await start({ kind: 'tls' })
      const port = s.port
      await s.down()
      await s.up()
      expect(s.port).toBe(port)
      const c = await secure(s)
      c.on('error', () => undefined)
      c.write('hi')
      await eventuallyHas(s, 1)
      await s.stop()
    },
  )

  it('rejects tls on tcp and framing on https', async () => {
    await expect(startCaptureServer({ kind: 'tcp', tls: 'self-signed' })).rejects.toThrow(
      /kinds 'https' and 'tls'/,
    )
    await expect(startCaptureServer({ kind: 'https', framing: 'line' })).rejects.toThrow(
      /kinds 'tcp' and 'tls'/,
    )
  })
})
