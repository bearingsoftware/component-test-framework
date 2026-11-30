import { execFileSync } from 'child_process'
import * as dgram from 'dgram'
import * as fs from 'fs'
import * as http from 'http'
import * as https from 'https'
import * as net from 'net'
import * as os from 'os'
import * as path from 'path'
import * as tls from 'tls'
import { matches } from './match'
import type { CaptureMatch, CapturedRequest } from './match'

export type CaptureKind = 'http' | 'https' | 'udp' | 'tcp' | 'tls'

export interface CaptureServerOptions {
  kind: CaptureKind
  /** Port to listen on; 0 (the default) picks a free one. `portEnv`, when set in the environment, wins. */
  port?: number
  /** Name of an environment variable holding the port. */
  portEnv?: string
  /** `https` and `tls` only: a certificate and key, or `'self-signed'` (needs the `openssl` binary). */
  tls?: { cert: string; key: string } | 'self-signed'
  /**
   * `tcp` and `tls` only. `'chunk'` (default) records each `data` event; `'line'` records
   * each `\n`-terminated line (the `\n` and a preceding `\r` dropped), buffering
   * partial lines, and a line left unfinished when the connection ends;
   * `'octet-counting'` records each `MSG-LEN SP MSG` frame (RFC 6587 §3.4.1).
   */
  framing?: 'chunk' | 'line' | 'octet-counting'
  /** `https` and `tls` only: refuse a client that presents no certificate chaining to `clientCa`. */
  requireClientCert?: boolean
  /** `https` and `tls` only: PEM of the CA or CAs client certificates must chain to; needs `requireClientCert`. */
  clientCa?: string | string[]
}

/** https and tls with `requireClientCert`: a handshake the server refused. */
export interface CaptureRefusal {
  at: Date
  reason: string
}

export interface Reply {
  status: number
  body?: string
  headers?: Record<string, string>
}

export interface CaptureRule {
  /** Default: every request. */
  match?: CaptureMatch
  /**
   * A status to answer every match with, or a list answered one per match, in
   * order. A spent list stops applying and later requests fall through.
   */
  respond: number | number[] | Reply[]
  /** Answer one matching request only. */
  once?: boolean
}

export interface CaptureServer {
  /** `http://127.0.0.1:port`, `https://…`, `tcp://…`, `tls://…` or `udp://…`. */
  readonly url: string
  readonly port: number
  /** The certificate to trust, for `tls: 'self-signed'`. */
  readonly ca?: string
  requests(filter?: CaptureMatch): CapturedRequest[]
  /** Any failed handshake when `requireClientCert` is on (cert refusals, non-TLS probes, clients that drop mid-handshake); filter on `reason`. Empty otherwise. */
  refusals(): CaptureRefusal[]
  /** Forget the recorded requests, the refusals and the scripted rules. */
  reset(): void
  /** http and https only. The first rule that matches and still has answers left decides. */
  script(rule: CaptureRule): void
  /** Refuse connections, keeping the port, until {@link CaptureServer.up}. */
  down(): Promise<void>
  up(): Promise<void>
  stop(): Promise<void>
}

const HOST = '127.0.0.1'

interface ActiveRule {
  match?: CaptureMatch
  queue: Reply[]
  repeat: boolean
}

function toReplies(respond: CaptureRule['respond']): Reply[] {
  const list = Array.isArray(respond) ? respond : [respond]
  return list.map((r) => (typeof r === 'number' ? { status: r } : r))
}

function selfSigned(dir: string): { cert: string; key: string } {
  const keyFile = path.join(dir, 'server.key')
  const certFile = path.join(dir, 'server.crt')
  try {
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'ec',
        '-pkeyopt',
        'ec_paramgen_curve:prime256v1',
        '-nodes',
        '-keyout',
        keyFile,
        '-out',
        certFile,
        '-days',
        '1',
        '-subj',
        '/CN=localhost',
        '-addext',
        'subjectAltName=IP:127.0.0.1,DNS:localhost',
      ],
      { stdio: 'ignore' },
    )
  } catch {
    throw new Error(
      "tls: 'self-signed' needs the openssl binary on PATH; pass { cert, key } instead",
    )
  }
  return { cert: fs.readFileSync(certFile, 'utf-8'), key: fs.readFileSync(keyFile, 'utf-8') }
}

function resolvePort(options: CaptureServerOptions): number {
  const fromEnv = options.portEnv ? process.env[options.portEnv] : undefined
  const port = fromEnv !== undefined && fromEnv !== '' ? Number(fromEnv) : (options.port ?? 0)
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`invalid capture server port: ${String(fromEnv ?? options.port)}`)
  }
  return port
}

function peerCert(socket: net.Socket): CapturedRequest['clientCert'] {
  const cert = (socket as tls.TLSSocket).getPeerX509Certificate()
  if (!cert) return undefined
  return { subject: cert.subject.replace(/\n/g, ', '), fingerprint256: cert.fingerprint256 }
}

function record(req: http.IncomingMessage, body: Buffer): CapturedRequest {
  const url = new URL(req.url ?? '/', 'http://stub')
  const headers: Record<string, string> = {}
  for (const [k, v] of Object.entries(req.headers)) {
    if (v !== undefined) headers[k] = Array.isArray(v) ? v.join(', ') : v
  }
  const text = body.toString('utf-8')
  const entry: CapturedRequest = {
    at: new Date(),
    method: req.method,
    path: url.pathname,
    query: Object.fromEntries(url.searchParams),
    headers,
    body,
    text,
  }
  if (text !== '' && (headers['content-type'] ?? '').includes('json')) {
    try {
      entry.json = JSON.parse(text)
    } catch {
      // a body that isn't JSON stays text
    }
  }
  return entry
}

/**
 * Start a server that records what it receives and answers as scripted:
 * an HTTP(S) collector, or a raw TCP or UDP sink (a syslog or SIEM receiver,
 * say). Unscripted HTTP requests get 200; tcp and udp messages are accepted
 * and never answered. Each tcp `data` chunk and each udp datagram is one record.
 */
export async function startCaptureServer(options: CaptureServerOptions): Promise<CaptureServer> {
  const { kind } = options
  if (options.framing !== undefined && kind !== 'tcp' && kind !== 'tls') {
    throw new Error(`framing is only for kinds 'tcp' and 'tls', not '${kind}'`)
  }
  if (options.tls !== undefined && kind !== 'https' && kind !== 'tls') {
    throw new Error(`tls is only for kinds 'https' and 'tls', not '${kind}'`)
  }
  for (const name of ['requireClientCert', 'clientCa'] as const) {
    if (options[name] !== undefined && kind !== 'https' && kind !== 'tls') {
      throw new Error(`${name} is only for kinds 'https' and 'tls', not '${kind}'`)
    }
  }
  if (options.requireClientCert === true && options.clientCa === undefined) {
    throw new Error('requireClientCert needs clientCa')
  }
  if (options.clientCa !== undefined && options.requireClientCert !== true) {
    throw new Error('clientCa needs requireClientCert: true')
  }
  const mtls = options.requireClientCert === true
  const requested = resolvePort(options)
  let refused: CaptureRefusal[] = []
  let recorded: CapturedRequest[] = []
  let rules: ActiveRule[] = []
  let boundPort = requested
  let ca: string | undefined
  let tlsMaterial: { cert: string; key: string } | undefined
  if (kind === 'https' || kind === 'tls') {
    if (options.tls === 'self-signed' || options.tls === undefined) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ctf-capture-'))
      try {
        tlsMaterial = selfSigned(dir)
      } finally {
        fs.rmSync(dir, { recursive: true, force: true })
      }
      ca = tlsMaterial.cert
    } else {
      tlsMaterial = options.tls
    }
  }

  const answer = (entry: CapturedRequest): Reply => {
    for (const rule of rules) {
      if (rule.queue.length === 0 || !matches(entry, rule.match)) continue
      const reply = rule.queue[0]
      if (!rule.repeat) rule.queue.shift()
      return reply
    }
    return { status: 200 }
  }

  const onHttp = (req: http.IncomingMessage, res: http.ServerResponse) => {
    const chunks: Buffer[] = []
    req.on('data', (d: Buffer) => chunks.push(d))
    req.on('end', () => {
      const entry = record(req, Buffer.concat(chunks))
      if (mtls) entry.clientCert = peerCert(req.socket)
      const reply = answer(entry)
      entry.response = { status: reply.status }
      recorded.push(entry)
      res.writeHead(reply.status, reply.headers)
      res.end(reply.body)
    })
  }

  const onStream = (socket: net.Socket) => {
    const clientCert = mtls ? peerCert(socket) : undefined
    const push = (d: Buffer, error?: string) => {
      const entry: CapturedRequest = { at: new Date(), body: d, text: d.toString('utf-8') }
      if (mtls) entry.clientCert = clientCert
      if (error !== undefined) entry.error = error
      recorded.push(entry)
    }
    if (options.framing === 'line') {
      let pending = Buffer.alloc(0)
      socket.on('data', (d: Buffer) => {
        pending = Buffer.concat([pending, d])
        for (let i = pending.indexOf(10); i >= 0; i = pending.indexOf(10)) {
          const end = i > 0 && pending[i - 1] === 13 ? i - 1 : i
          push(pending.subarray(0, end))
          pending = pending.subarray(i + 1)
        }
      })
      socket.on('end', () => {
        if (pending.length > 0) push(pending)
        pending = Buffer.alloc(0)
      })
    } else if (options.framing === 'octet-counting') {
      let pending = Buffer.alloc(0)
      let broken = false
      const isDigit = (b: number) => b >= 48 && b <= 57
      socket.on('data', (d: Buffer) => {
        if (broken) return
        pending = Buffer.concat([pending, d])
        while (pending.length > 0) {
          let i = 0
          let space = -1
          let bad = pending[0] < 49 || pending[0] > 57
          while (!bad && i < pending.length) {
            const b = pending[i]
            if (b === 32) {
              space = i
              break
            }
            if (!isDigit(b) || i >= 10) bad = true
            else i++
          }
          if (bad) {
            broken = true
            push(pending, 'malformed octet count')
            pending = Buffer.alloc(0)
            socket.destroy()
            return
          }
          if (space < 0) return
          const start = space + 1
          const len = Number(pending.toString('latin1', 0, space))
          if (pending.length - start < len) return
          push(pending.subarray(start, start + len))
          pending = pending.subarray(start + len)
        }
      })
      socket.on('end', () => {
        if (!broken && pending.length > 0) push(pending, 'truncated frame')
        pending = Buffer.alloc(0)
      })
    } else {
      socket.on('data', push)
    }
    socket.on('error', () => undefined)
  }

  const sockets = new Set<net.Socket>()
  let server: http.Server | https.Server | net.Server | tls.Server | undefined
  let udp: dgram.Socket | undefined

  const listen = async (): Promise<void> => {
    if (kind === 'udp') {
      const s = dgram.createSocket('udp4')
      s.on('message', (msg) => {
        recorded.push({ at: new Date(), body: msg, text: msg.toString('utf-8') })
      })
      await new Promise<void>((resolve, reject) => {
        s.once('error', reject)
        s.bind(boundPort, HOST, resolve)
      })
      boundPort = s.address().port
      udp = s
      return
    }
    const tlsOptions = {
      ...tlsMaterial,
      minVersion: 'TLSv1.2' as const,
      ...(mtls && { requestCert: true, rejectUnauthorized: true, ca: options.clientCa }),
    }
    const onRefused = mtls
      ? (err: Error & { code?: string }) => {
          refused.push({ at: new Date(), reason: err.code ?? err.message })
        }
      : () => undefined
    let s: http.Server | https.Server | net.Server | tls.Server
    if (kind === 'http') s = http.createServer(onHttp)
    else if (kind === 'https') {
      s = https.createServer(tlsOptions, onHttp)
      s.on('tlsClientError', onRefused)
    } else if (kind === 'tls') {
      s = tls.createServer(tlsOptions, onStream)
      s.on('tlsClientError', onRefused)
    } else {
      s = net.createServer(onStream)
    }
    // Raw sockets, so a connection mid-handshake can't hold close() open.
    s.on('connection', (socket: net.Socket) => {
      sockets.add(socket)
      socket.on('close', () => sockets.delete(socket))
    })
    await new Promise<void>((resolve, reject) => {
      s.once('error', reject)
      s.listen(boundPort, HOST, resolve)
    })
    boundPort = (s.address() as net.AddressInfo).port
    server = s
  }

  const unlisten = async (): Promise<void> => {
    const s = server
    const u = udp
    server = undefined
    udp = undefined
    for (const socket of sockets) socket.destroy()
    sockets.clear()
    if (s) await new Promise<void>((resolve) => s.close(() => resolve()))
    if (u) await new Promise<void>((resolve) => u.close(() => resolve()))
  }

  await listen()
  const scheme = kind
  let stopped = false
  let starting: Promise<void> | undefined

  return {
    get url() {
      return `${scheme}://${HOST}:${boundPort}`
    },
    get port() {
      return boundPort
    },
    ca,
    requests: (filter) => recorded.filter((r) => matches(r, filter)),
    refusals: () => [...refused],
    reset() {
      recorded = []
      refused = []
      rules = []
    },
    script(rule) {
      if (kind === 'udp' || kind === 'tcp' || kind === 'tls') {
        throw new Error(`script() answers http and https requests; a ${kind} server never replies`)
      }
      const queue = toReplies(rule.respond)
      const repeat = !Array.isArray(rule.respond) && !rule.once
      rules.push({ match: rule.match, queue: rule.once ? queue.slice(0, 1) : queue, repeat })
    },
    async down() {
      await unlisten()
    },
    up() {
      if (server || udp || stopped) return Promise.resolve()
      starting ??= listen().finally(() => {
        starting = undefined
      })
      return starting
    },
    async stop() {
      stopped = true
      await unlisten()
    },
  }
}
