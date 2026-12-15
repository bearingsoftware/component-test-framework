import * as http from 'http'
import type { AddressInfo } from 'net'
import { afterEach, describe, expect, it } from 'vitest'
import { WireMockClient } from './wiremock-client'

let server: http.Server
let seen: string[]

async function start(
  handler: (n: number, req: http.IncomingMessage, res: http.ServerResponse) => void,
) {
  seen = []
  server = http.createServer((req, res) => {
    seen.push(`${req.method} ${req.url}`)
    handler(seen.length, req, res)
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  return new WireMockClient(`http://127.0.0.1:${(server.address() as AddressInfo).port}`)
}

afterEach(async () => {
  server.closeAllConnections()
  await new Promise((r) => server.close(r))
})

const dropFirst = (n: number, req: http.IncomingMessage, res: http.ServerResponse) =>
  n === 1 ? req.socket.destroy() : res.end('{}')

describe('WireMockClient retries a dropped connection once (SECREPO-1429)', () => {
  it('resetAll succeeds when the first request has its socket destroyed', async () => {
    const client = await start(dropFirst)
    await client.resetAll()
    expect(seen).toEqual(['POST /__admin/reset', 'POST /__admin/reset'])
  })

  it('retries the namespaced reset and resetRequests', async () => {
    const client = await start(dropFirst)
    await client.resetRequests()
    expect(seen).toHaveLength(2)
    const ns = new WireMockClient(client.baseUrl, undefined, { namespace: '/__worker-1' })
    seen.length = 0
    await ns.resetAll()
    expect(seen[0]).toBe('POST /__admin/mappings/remove-by-metadata')
    expect(seen).toHaveLength(3)
  })

  it('servedStubKeys retries', async () => {
    const client = await start(dropFirst)
    expect(await client.servedStubKeys()).toEqual([])
    expect(seen).toHaveLength(2)
  })

  it('rejects after exactly two attempts when every request is dropped', async () => {
    const client = await start((_n, req) => req.socket.destroy())
    await expect(client.resetAll()).rejects.toThrow('fetch failed')
    expect(seen).toHaveLength(2)
  })

  it('does not retry an HTTP error response', async () => {
    const client = await start((_n, _req, res) => {
      res.statusCode = 500
      res.end('boom')
    })
    await expect(client.resetAll()).rejects.toThrow('WireMock resetAll failed (500): boom')
    expect(seen).toHaveLength(1)
  })

  it('does not retry a timeout', async () => {
    const client = await start(() => {})
    const slow = new WireMockClient(client.baseUrl, 100)
    await expect(slow.resetAll()).rejects.toThrow()
    expect(seen).toHaveLength(1)
  })

  it('does not retry addStub', async () => {
    const client = await start((_n, req) => req.socket.destroy())
    await expect(client.addStub({ request: {}, response: {} })).rejects.toThrow('fetch failed')
    expect(seen).toHaveLength(1)
  })
})
