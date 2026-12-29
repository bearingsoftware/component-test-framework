import { World } from '@cucumber/cucumber'
import type { IWorldOptions, ITestCaseHookParameter } from '@cucumber/cucumber'
import type { Page, Browser, BrowserContext } from '@playwright/test'
import type { FrameworkConfig, CallRecord, OperationMap, UIStateSnapshot } from '../types'
import type { DbClient } from '../clients/db-client'
import type { RedisClient, PubSubSubscription } from '../clients/redis-client'
import type { BasePage } from '../pages/base.page'
import { WireMockClient } from '../clients/wiremock-client'
import { adapterState } from './adapter-states'
import type { WorkerInfo } from './worker'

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
