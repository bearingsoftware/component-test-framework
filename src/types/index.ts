import type { Page } from '@playwright/test'
import type { BasePage } from '../pages/base.page'

/** Maps an OpenAPI operationId to its HTTP method and URL path. */
export interface OperationEntry {
  method: string
  path: string
}

/** Consumer-provided map of operationId -> HTTP method and path. */
export type OperationMap = Record<string, OperationEntry>

/** Record of a single service call made during a scenario. */
export interface CallRecord {
  service: string
  requestFile: string
  response: { status: number; body: unknown; headers?: Record<string, string> }
  timestamp: Date
}

/** Snapshot of a UI element value captured during a scenario step. */
export interface UIStateSnapshot {
  step: string
  values: Record<string, string>
}

/** A page object class, as the `pages` option takes it. */
export type PageClass = new (page: Page, baseUrl: string) => BasePage

/** How the API under test issues tokens, for the login and token steps. */
export interface AuthOptions {
  /**
   * Where the access token is in a login (or token) response body, as a dot
   * path. Default `access_token`.
   */
  tokenPath?: string
  /** Where the refresh token is, if any. Default `refresh_token`. */
  refreshTokenPath?: string
  /** Path of the login endpoint, e.g. `/auth/login`. Needed by the login steps. */
  loginPath?: string
  /** HTTP method for login. Default `POST`. */
  loginMethod?: string
  /**
   * The login request body for a username and password. Default
   * `{ email: username, password }`.
   */
  loginBody?: (username: string, password: string) => unknown
}

/**
 * What `registerHooks` keeps apart between Cucumber `--parallel` workers.
 * Each part takes effect only in a parallel run: run serially, a suite with
 * these set behaves exactly as without them.
 */
export interface WorkerIsolationOptions {
  /**
   * Share one WireMock between workers, each under its own path prefix
   * (`/__worker-<n>`): the worker's stubs match only under its prefix, and
   * the per-scenario reset removes only its own stubs and requests. The
   * service under test, or the SPA server, must call WireMock at
   * `workerWiremockUrl(url)`.
   */
  wiremock?: boolean
  /**
   * Give each worker its own database, `<name>_w<n>`, created before the
   * first scenario as a copy of the configured database (or of `template`).
   * The service under test must use `workerDatabaseUrl(url)`, and should
   * await `prepareWorkerDatabase(url)` before it starts.
   */
  database?: boolean | { template?: string }
  /**
   * Give each worker its own Redis database index: the URL's index plus the
   * worker number. The per-scenario flush then empties only the worker's
   * own. The service under test must use `workerRedisUrl(url)`. Pub/sub
   * channels are shared across databases, so workers must not rely on
   * channel names alone being theirs.
   */
  redis?: boolean
  /**
   * The gap between workers' ports for `workerPort`: worker n's port is
   * `base + n * portStride + offset`. Default 1. A larger stride (such as
   * 100) leaves room for several services per worker, told apart by offset.
   */
  portStride?: number
}

/** `cleanupTables` by discovery: every base table in `schema`, minus `keep`. */
export interface DiscoverTablesOptions {
  discover: true
  /** Default `public`. */
  schema?: string
  /** Tables to leave alone, added to the migration tables that are always kept (`schema_migrations`, `goose_db_version`, …). */
  keep?: string[]
  /** Fail the first scenario of each worker naming every discovered table that already has rows. Needs a database per worker when workers share one. Default false. */
  assertEmptyAtStart?: boolean
  /** Reset sequences with `RESTART IDENTITY` after each scenario, so ids start again at 1. The list form never restarts identities. Default true. */
  restartIdentity?: boolean
}
