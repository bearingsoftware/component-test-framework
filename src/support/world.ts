import { World } from '@cucumber/cucumber'
import type { IWorldOptions, ITestCaseHookParameter } from '@cucumber/cucumber'
import type { Page, Browser, BrowserContext } from '@playwright/test'
import type {
  AuthOptions,
  CallRecord,
  DiscoverTablesOptions,
  OperationMap,
  PageClass,
  UIStateSnapshot,
  WorkerIsolationOptions,
} from '../types'
import type { MigrationsOptions } from './migrations'
import type { DbClient } from '../clients/db-client'
import type { RedisClient, PubSubSubscription } from '../clients/redis-client'
import type { BasePage } from '../pages/base.page'
import { WireMockClient } from '../clients/wiremock-client'
import { adapterState } from './adapter-states'
import type { WorkerInfo } from './worker'

/**
 * Points in the framework's per-scenario lifecycle where suite code runs in
 * a known order, rather than depending on the order hooks were registered.
 * Each receives the scenario's world.
 */
export interface LifecycleHooks {
  /**
   * After the framework's per-scenario reset (world state, WireMock reset and
   * baseline stubs, Redis flush). It runs before the framework's @ui hook, so
   * there's no page yet, and before Before hooks registered after
   * registerHooks.
   */
  afterReset?: (world: ComponentTestWorld) => unknown | Promise<unknown>
  /**
   * When a scenario has failed (including an undefined, ambiguous or pending
   * step), before anything is torn down: the page is still open, so this is
   * the place to save a screenshot or the HTML. If it throws, cleanup still
   * runs and the error is reported after it.
   */
  onScenarioFailed?: (
    world: ComponentTestWorld,
    scenario: ITestCaseHookParameter,
  ) => unknown | Promise<unknown>
  /**
   * In @ui scenarios, just before the framework closes the page: for
   * example to collect browser-side coverage. The page is closed even if this
   * throws.
   */
  beforePageClose?: (world: ComponentTestWorld) => unknown | Promise<unknown>
}

/** Framework configuration — consumers provide their project-specific values. */
export interface FrameworkConfig {
  /** Base URL of the API service under test. */
  apiBaseUrl: string
  /** Base URL of the web UI under test. */
  webBaseUrl?: string
  /** WireMock admin base URL. */
  wiremockUrl: string
  /** PostgreSQL connection string for direct DB access. */
  databaseUrl?: string
  /** Redis connection string for cache access. */
  redisUrl?: string
  /** Path to the consumer's fixtures directory. */
  fixturesDir: string
  /**
   * Root directory for WireMock stub mapping files registered at runtime via
   * {@link WireMockClient.addStubFromFile}. Defaults to `{fixturesDir}/wiremock`.
   */
  wiremockStubsDir?: string
  /** Consumer-provided OpenAPI operation map. */
  operationMap?: OperationMap
  /** How the API issues tokens. See {@link AuthOptions}. */
  auth?: AuthOptions
  /** Suite code to run at fixed points in each scenario. See {@link LifecycleHooks}. */
  hooks?: LifecycleHooks
  /**
   * Page objects by name, created for every @ui scenario with its page and
   * `webBaseUrl` and put in `world.pageRegistry`, so a suite needn't register
   * them in a hook of its own.
   */
  pages?: Record<string, PageClass>
  /**
   * WireMock stub directories, relative to `fixturesDir`, each laid out as
   * `<dir>/mappings/*.json`, loaded after every reset: stubs most scenarios need, such as a login, so each scenario's
   * own stubs are only what's particular to it. A scenario's stubs are
   * added later, so they win where both match at the same priority.
   */
  wiremockBaseline?: string[]
  /**
   * How to clean up after each scenario, for state `cleanupTables` doesn't
   * cover (another database, a queue, files). Runs after the `cleanupTables`
   * cleanup when both are set.
   */
  cleanup?: (world: ComponentTestWorld) => unknown | Promise<unknown>
  /**
   * Tables to clear between scenarios. A list is emptied with DELETE (falling
   * back to TRUNCATE … CASCADE); `{ discover: true }` reads the schema's tables
   * instead. See {@link DiscoverTablesOptions}.
   */
  cleanupTables?: string[] | DiscoverTablesOptions
  /**
   * Keep Cucumber `--parallel` workers apart: WireMock by path prefix,
   * Postgres by database, Redis by database index. Opt-in, and only used in
   * a parallel run. See {@link WorkerIsolationOptions}.
   */
  workerIsolation?: WorkerIsolationOptions
  /**
   * Default timeout in milliseconds for every step and hook, applied through
   * Cucumber's `setDefaultTimeout`. Cucumber's own default is 5s. Leave unset
   * to keep whatever the suite configures itself.
   */
  defaultStepTimeout?: number
  /**
   * Cap in ms for each of the three @ui launch calls (browser, context, page);
   * also limited by the time left in `uiSetupTimeoutMs`. Positive integer.
   * Default 15000.
   */
  launchTimeoutMs?: number
  /**
   * Total budget in ms for the @ui Before hook's launch work. The hook's own
   * Cucumber timeout is this plus 5s, independent of `setDefaultTimeout`.
   * Positive integer. Default 45000.
   */
  uiSetupTimeoutMs?: number
  /**
   * How long waiting steps poll before failing, in ms. Defaults to 1s less
   * than `defaultStepTimeout`, so a failed wait reports what it was waiting
   * for before Cucumber's timeout fires. Without either, steps that used to
   * check once wait up to 4s, and steps that always waited keep their 30s.
   */
  waitTimeout?: number
  /**
   * How long waits for background work poll before failing, in ms: the DB
   * record waits and the opt-in WireMock and database waiting steps. Default
   * 30s, which the record waits have always used.
   */
  serviceWaitTimeout?: number
  /**
   * Adapters for other technologies, run after the built-in WireMock,
   * Postgres and Redis ones, in this order. See {@link Adapter}.
   */
  adapters?: AnyAdapter[]
  /**
   * A command that migrates the database before the suite, once per worker
   * under a Postgres advisory lock, against `databaseUrl` or, under
   * `workerIsolation.database`, the template the workers copy. It must be
   * idempotent. See {@link MigrationsOptions}.
   */
  migrations?: MigrationsOptions
  /** GraphQL mocking for the GraphQL steps. */
  graphql?: {
    /** Each service's GraphQL endpoint path. A service with no entry uses `/graphql`. */
    endpoints?: Record<string, string>
  }
}

/**
 * Options accepted by `registerHooks`. The same as {@link FrameworkConfig},
 * except the API and WireMock URLs are optional, so a suite that doesn't
 * call an API or use WireMock can leave them out. A missing URL is stored on
 * `world.config` as an empty string, and anything that needs it throws a
 * clear error.
 */
export type FrameworkOptions = Omit<FrameworkConfig, 'apiBaseUrl' | 'wiremockUrl'> & {
  apiBaseUrl?: string
  wiremockUrl?: string
}

export interface AdapterContext {
  config: FrameworkConfig
  worker: WorkerInfo
}

type Hook<Args extends unknown[]> = (...args: Args) => unknown | Promise<unknown>

/**
 * One technology's lifecycle, so it can be added without changing the core.
 * `State` is whatever `setup` returns, handed to every later hook and to
 * `world.adapter(thisAdapter)`.
 */
export interface Adapter<State = undefined> {
  /** Unique within a run. A duplicate throws at registration. */
  readonly name: string
  /** At registration. Throw for config mistakes. */
  validate?(ctx: AdapterContext): void
  /** Once, at registration. Its return value is the adapter's state. */
  setup?(ctx: AdapterContext): State
  beforeAll?: Hook<[AdapterContext, State]>
  beforeScenario?: Hook<[ComponentTestWorld, State]>
  onScenarioFailed?: Hook<[ComponentTestWorld, ITestCaseHookParameter, State]>
  afterScenario?: Hook<[ComponentTestWorld, ITestCaseHookParameter, State]>
  afterAll?: Hook<[AdapterContext, State]>
  /** Called once, at registration, after every adapter's `setup`. */
  registerSteps?(state: State): void
  /** Milliseconds. Default 30_000. */
  beforeAllTimeout?: number
  /** Milliseconds. Default is Cucumber's default timeout. */
  afterAllTimeout?: number
}

// Adapters with different states share one list, so the list's element type can't name a state.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyAdapter = Adapter<any>

/**
 * Base Cucumber World for component tests. Consumers can extend this
 * or use it directly. Tracks auth state, API call counts, and UI snapshots.
 */
export class ComponentTestWorld extends World {
  // --- Configuration ---
  config!: FrameworkConfig
  operationMap: OperationMap = {}

  // --- Shared clients (initialised by hooks) ---
  private _wiremock?: WireMockClient
  /** Not configured (no `wiremockUrl`): a client whose every call explains how to configure it. */
  get wiremock(): WireMockClient {
    return (this._wiremock ??= new WireMockClient(''))
  }
  set wiremock(client: WireMockClient) {
    this._wiremock = client
  }
  db?: DbClient
  redis?: RedisClient

  // --- Auth state ---
  accessToken: string | null = null
  refreshToken: string | null = null

  // --- Named values, kept for the scenario (see remember / recall) ---
  values: Map<string, unknown> = new Map()
  private uniqueIds: Map<string, string> = new Map()

  // --- Last API response ---
  lastResponse: {
    status: number
    body: unknown
    headers: Record<string, string>
  } | null = null

  // --- Valkey / Redis assertion state ---
  lastRedisValue?: string
  lastRedisMessage?: string
  /** The subscription the last "I subscribe to Valkey …" step opened. */
  activeSubscription?: PubSubSubscription
  /** Every subscription steps opened this scenario, closed after it. */
  subscriptions: PubSubSubscription[] = []

  // --- Call tracking ---
  callCounts: Map<string, number> = new Map()
  callHistory: CallRecord[] = []

  // --- UI state (Playwright) ---
  browser: Browser | null = null
  browserContext: BrowserContext | null = null
  page: Page | null = null
  pageRegistry: Map<string, BasePage> = new Map()
  uiStateSnapshots: UIStateSnapshot[] = []

  constructor(options: IWorldOptions) {
    super(options)
  }

  /**
   * Record a service call for count tracking and history, and make it the
   * last response. Pass the response headers through: anything omitted is
   * recorded as no headers, and header assertions read from here.
   */
  trackCall(
    service: string,
    requestFile: string,
    response: { status: number; body: unknown; headers?: Record<string, string> },
  ): void {
    const key = `${service}:${requestFile}`
    this.callCounts.set(key, (this.callCounts.get(key) ?? 0) + 1)
    this.callHistory.push({
      service,
      requestFile,
      response,
      timestamp: new Date(),
    })
    this.lastResponse = {
      status: response.status,
      body: response.body,
      headers: response.headers ?? {},
    }
  }

  /** Get the number of times a specific service+request combination was called. */
  getCallCount(service: string, requestFile: string): number {
    return this.callCounts.get(`${service}:${requestFile}`) ?? 0
  }

  /** Save a UI element value snapshot for later assertion. */
  saveUIValue(step: string, testId: string, value: string): void {
    const existing = this.uiStateSnapshots.find((s) => s.step === step)
    if (existing) {
      existing.values[testId] = value
    } else {
      this.uiStateSnapshots.push({ step, values: { [testId]: value } })
    }
  }

  /** Get the most recently saved value for a given testId. */
  getSavedValue(testId: string): string | undefined {
    for (let i = this.uiStateSnapshots.length - 1; i >= 0; i--) {
      const val = this.uiStateSnapshots[i].values[testId]
      if (val !== undefined) return val
    }
    return undefined
  }

  /**
   * Keep a value under a name for later steps in the scenario, such as an id
   * from one response that a later request needs. Cleared between scenarios.
   */
  remember(name: string, value: unknown): void {
    this.values.set(name, value)
  }

  /** A value kept with {@link remember}. Throws if there's none under `name`. */
  recall<T = unknown>(name: string): T {
    if (!this.values.has(name)) {
      const known = [...this.values.keys()].join(', ') || 'none'
      throw new Error(`Nothing remembered as "${name}". Remembered: ${known}`)
    }
    return this.values.get(name) as T
  }

  /**
   * A value unique to this scenario, the same each time it's asked for under
   * the same name, e.g. `uniqueId('owner')` → `owner-k3x9q2`. Use it for
   * emails, names and ids that must not collide across scenarios.
   */
  uniqueId(name: string): string {
    let id = this.uniqueIds.get(name)
    if (!id) {
      id = `${name}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`
      this.uniqueIds.set(name, id)
    }
    return id
  }

  /** The state of an adapter registered with `registerHooks` or `registerAdapter`. */
  adapter<State>(adapter: Adapter<State>): State {
    return adapterState(adapter)
  }

  /** Reset all per-scenario state. Called by Before hook. */
  resetScenario(): void {
    this.accessToken = null
    this.refreshToken = null
    this.values.clear()
    this.uniqueIds.clear()
    this.lastResponse = null
    this.lastRedisValue = undefined
    this.lastRedisMessage = undefined
    this.activeSubscription = undefined
    this.subscriptions = []
    this.callCounts.clear()
    this.callHistory = []
    this.uiStateSnapshots = []
  }
}
