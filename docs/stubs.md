# Capture stubs

A service that sends events to a SIEM, a webhook receiver or a syslog host needs something to receive them. `startCaptureServer` from `@bearingsoftware/component-test-framework/stubs` starts one in the test process: it records every request, answers as scripted, and can be taken down and brought back. Nothing registers on import.

```typescript
import { startCaptureServer } from '@bearingsoftware/component-test-framework/stubs'

const hec = await startCaptureServer({ kind: 'https', tls: 'self-signed', portEnv: 'HEC_PORT' })
// give the service hec.url, and hec.ca to trust
hec.script({ match: { path: '/services/collector/event' }, respond: [503, 503, 200] })
// ... exercise the service ...
const sent = hec.requests({ path: '/services/collector/event' })
await hec.stop()
```

## Options

| Option | Meaning |
|---|---|
| `kind` | `'http'`, `'https'`, `'tcp'`, `'tls'` or `'udp'`. `tls` is a raw TCP sink over TLS, such as syslog over TLS (RFC 5425) |
| `port` | The port to listen on. `0` or unset picks a free one; read it back from `server.port` |
| `portEnv` | The name of an environment variable holding the port. It wins over `port` when set |
| `framing` | `tcp` and `tls`: `'chunk'` (default), `'line'` or `'octet-counting'`, see below |
| `tls` | `https` and `tls`: `{ cert, key }` as PEM, or `'self-signed'`, which makes a throwaway certificate with the `openssl` binary and exposes it as `server.ca` |
| `requireClientCert` | `https` and `tls`: `true` refuses a client that presents no certificate chaining to `clientCa`. Needs `clientCa` |
| `clientCa` | `https` and `tls`: PEM of the CA, or an array of CAs, that client certificates must chain to. Needs `requireClientCert: true` |

It listens on `127.0.0.1`. Under [`workerIsolation`](parallel.md) pass `port: workerPort(base)`, or leave the port unset.

## The server

| Member | Meaning |
|---|---|
| `url`, `port` | Where it listens: `http://127.0.0.1:port`, `https://…`, `tcp://…`, `tls://…`, `udp://…` |
| `requests(filter?)` | The recorded requests, oldest first, narrowed by a [match](#matching) object |
| `refusals()` | Any failed handshake when `requireClientCert` is on, as `{ at, reason }` with `reason` the error code: cert refusals, non-TLS probes (`ERR_SSL_HTTP_REQUEST`), clients that drop mid-handshake (`ECONNRESET`). Filter on `reason`: a missing cert is `ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE`, and a cert from the wrong CA has been observed as `ECONNRESET`, but that varies with TLS version and timing, so count refusals rather than assert that reason. Empty otherwise |
| `reset()` | Forget the recorded requests, the refusals and the scripted rules |
| `script(rule)` | http and https: answer matching requests. See below |
| `down()` / `up()` | Stop accepting connections, keeping the port; listen again on the same port |
| `stop()` | Close everything, and remove the certificate files |

A recorded request is `{ at, method?, path?, query?, headers?, body: Buffer, text, json?, response?, error?, clientCert? }`. `json` is set when the content type says JSON and the body parses. Header names are lower case. `response` is `{ status }`, the status the server answered, and is set on http and https records only. A tcp, tls or udp record has `at`, `body` and `text` only: each `data` chunk of a tcp or tls connection and each datagram is one record, so a sender that splits messages across writes is seen in pieces. Pass `framing: 'line'` (tcp and tls) to get one record per `\n`-terminated line instead: a trailing `\r` is dropped, partial lines are buffered, and a line the connection ends without finishing is recorded as it stands. `framing: 'octet-counting'` reads RFC 6587 §3.4.1 frames, `MSG-LEN SP MSG`, where `MSG-LEN` is the byte length of the message and has no leading zero: one record per frame, whole whatever the reads split it into. A prefix that is not a valid length records the unparsed bytes with `error: 'malformed octet count'` and the server closes that connection; a connection that ends inside a frame records the buffered bytes with `error: 'truncated frame'`. `error` is set on those records only. With `requireClientCert`, https and tls records carry `clientCert: { subject, fingerprint256 }`, the certificate the client presented; no other record has the key.

```typescript
import * as fs from 'fs'
import * as https from 'https'

// openssl made ca.crt, client.key and client.crt (client.crt signed by the CA)
const clientCa = fs.readFileSync('ca.crt', 'utf-8')
const key = fs.readFileSync('client.key', 'utf-8')
const cert = fs.readFileSync('client.crt', 'utf-8')
const siem = await startCaptureServer({ kind: 'https', requireClientCert: true, clientCa })

const get = (opts: https.RequestOptions) =>
  new Promise<void>((resolve) => {
    https.get(siem.url, { ca: siem.ca, ...opts }, (res) => res.resume().on('end', resolve)).on('error', () => resolve())
  })

await get({ key, cert })
siem.requests()[0].clientCert?.subject // 'CN=client'

await get({}) // no client certificate: refused
siem.refusals() // [{ at, reason: 'ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE' }]
```

```typescript
import * as tls from 'tls'

const syslog = await startCaptureServer({ kind: 'tls', framing: 'octet-counting' })
const client = tls.connect({ port: syslog.port, host: '127.0.0.1', ca: syslog.ca })
client.end('11 <34>1 hello') // "<34>1 hello" is 11 bytes
// ... once the server has read it ...
syslog.requests()[0].text // '<34>1 hello'
```

## Scripting

`script({ match?, respond, once? })` adds a rule. The first rule that matches the request and still has answers left decides the reply; with none, the answer is `200` (http and https). tcp, tls and udp servers accept and never reply, and `script` on them throws.

- `respond: 503` answers every match with 503.
- `respond: [503, 503, 200]` answers matches in that order. Only matching requests use up the list; once it is spent the rule stops applying.
- `respond: [{ status: 429, body: '{"retry":1}', headers: { 'retry-after': '1' } }]` sets a body and headers.
- `once: true` answers one matching request, then the rule is spent.

The status each request got is on its record, so a test can check what the service actually received back:

```typescript
hec.script({ match: { path: '/services/collector/event' }, respond: [200, 503] })
// ... exercise the service twice ...
hec.requests()[1].response?.status // 503
```

## Matching

`{ path?, method?, query?, header?, bodyIncludes? }`: every field given must hold. `path` is the exact path without the query string, `method` ignores case, `query` and `header` compare values exactly (header names ignore case) and `bodyIncludes` looks in the text. A field a tcp, tls or udp record lacks (`path`, `method`, `query`, `header`) never matches.

The steps take the same thing as a string, `;`-separated terms:

| Term | Matches |
|---|---|
| `path=/events` | The path |
| `method=POST` | The method |
| `query.NAME=value` | A query parameter |
| `header.NAME=value` | A request header |
| `body~text` | The body contains `text`. It takes the rest of the string, so put it last; it may contain `;` |

Values can't contain `;`, except in a trailing `body~` term, and `body~` drops whitespace before the text. An empty string matches every request. `parseMatch(spec)` turns a string into the object.

## Steps

Opt-in. Name the servers; a value can be a function, for a server started in a hook:

```typescript
import { registerStubSteps } from '@bearingsoftware/component-test-framework/stubs'

registerStubSteps({ siem: () => siem, syslog }, { stubWaitTimeout: 10_000 })
```

| Step | Description |
|---|---|
| `Given the {word} stub answers {int} for requests matching {string}` | Every match gets that status |
| `Given the {word} stub answers {int} once for requests matching {string}` | The next match only |
| `Then the {word} stub saw {int} request(s) matching {string}` | Exactly that many so far |
| `Then I wait for the {word} stub to see {int} request(s) matching {string}` | At least that many, within `stubWaitTimeout` (10s by default) |
| `When the {word} stub is down` / `is up` | `down()` and `up()` |

Calling `registerStubSteps` again adds servers to the same steps, and a later `stubWaitTimeout` replaces the earlier one (the wait step has no Cucumber timeout of its own). Servers keep their requests and rules across scenarios, so call `reset()` in a `Before` hook, or match on something unique to the scenario. The [`examples/stubs`](../examples/stubs/README.md) suite shows the setup.
