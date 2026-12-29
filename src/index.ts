// Types
export type {
  OperationEntry,
  OperationMap,
  CallRecord,
  UIStateSnapshot,
  AuthOptions,
  PageClass,
  WorkerIsolationOptions,
} from './types'

// Support
export { ComponentTestWorld } from './support/world'
export type { FrameworkConfig, FrameworkOptions, LifecycleHooks } from './support/world'
export { loadConfig, requireApiBaseUrl } from './support/config'
export { loadFixture, listFixtures } from './support/fixtures'
export { registerHooks } from './support/hooks'
export { defineAdapter, registerAdapter } from './support/adapter'
export type { Adapter, AdapterContext } from './support/world'
export {
  spawnServiceUnderTest,
  startService,
  stopServices,
  registerServiceUnderTest,
} from './support/process'
export {
  eventually,
  holdsFor,
  StopRetrying,
  isStopRetrying,
  waitTimeout,
  serviceWaitTimeout,
} from './support/eventually'
export type { EventuallyOptions, HoldsForOptions } from './support/eventually'
export {
  currentWorker,
  workerPort,
  setWorkerPortStride,
  workerFile,
  wiremockNamespace,
  workerWiremockUrl,
  workerDatabaseUrl,
  workerRedisUrl,
} from './support/worker'
export type { WorkerInfo } from './support/worker'
export { prepareWorkerDatabase } from './support/worker-database'
export type { WorkerDatabaseOptions } from './support/worker-database'
export { runMigrations } from './support/migrations'
export type { MigrationsOptions } from './support/migrations'
export { countRows, assertSafeTableName, requireDb, queryOnce } from './support/db'
export { sendOperation, fillPath, EMPTY_REQUEST } from './support/requests'
export type { SendOperationOptions } from './support/requests'
export {
  adoptTokens,
  login,
  requestLogin,
  jwtClaims,
  registerLoginTag,
  clearLoginCache,
} from './support/auth'
export type { AdoptTokensOptions, LoginResponse, LoginTagOptions } from './support/auth'
export type {
  SpawnServiceOptions,
  SpawnServiceHandle,
  ServiceOptions,
  ServiceHandle,
  RegisteredService,
} from './support/process'

// Clients
export { WireMockClient } from './clients/wiremock-client'
export { requestPattern, describeRequests } from './clients/wiremock-client'
export type {
  RequestFilter,
  WireMockClientOptions,
  WireMockScenario,
} from './clients/wiremock-client'
export {
  namespaceStub,
  namespaceUrlMatcher,
  namespaceId,
  namespaceScenarioName,
} from './clients/wiremock-client'
export { DbClient } from './clients/db-client'
export { RedisClient } from './clients/redis-client'
export type {
  PubSubSubscription,
  PubSubMessage,
  MessagePredicate,
  ValueMatcher,
} from './clients/redis-client'

// Pages
export { BasePage } from './pages/base.page'

// Utilities
export { signHS256, base64UrlEncode } from './utils/jwt'
export { assertPartialMatch } from './utils/match'
export { valueAt } from './utils/json-path'
export type { PartialMatchOptions } from './utils/match'

// Step definitions — importing these modules registers them with Cucumber.
// Consumers should import the ones they need in their support setup.
/** @deprecated Use registerApiSteps() from /core. */
export * as apiSteps from './steps/api/generic-api.steps'
/** @deprecated Use registerRawApiSteps() from /core. */
export * as rawApiSteps from './steps/api/raw-api.steps'
/** @deprecated Use registerSseSteps() from /core. */
export * as sseSteps from './steps/api/sse.steps'
/** @deprecated Use registerResponseSteps() from /core. */
export * as responseSteps from './steps/common/response-assertion.steps'
/** @deprecated Use registerDbSteps() from /core. */
export * as dbAssertionSteps from './steps/common/db-assertion.steps'
export * as dbSeedSteps from './steps/common/db-seed.steps'
/** @deprecated Use registerWiremockSteps() from /core. */
export * as wiremockSteps from './steps/common/wiremock.steps'
/** @deprecated Use registerRedisSteps() from /core. */
export * as redisSteps from './steps/common/redis.steps'
import { registerRedisSteps as registerRedisStepsOnImport } from './steps/register'
/** @deprecated Use registerServiceSteps() from /core. */
export * as serviceSteps from './steps/worker/generic-service.steps'
/** @deprecated Use registerUiSteps() from /core. */
export * as uiSteps from './steps/ui/generic-ui.steps'

// Opt-in steps: registered only when called, so they can't clash with a
// suite's own copies (see registerWaitingSteps).
export { registerWaitingSteps } from './steps/waiting.steps'
export type { WaitingStepOptions } from './steps/waiting.steps'
export { registerRequestSteps } from './steps/request.steps'
export {
  registerApiSteps,
  registerRawApiSteps,
  registerSseSteps,
  registerResponseSteps,
  registerWiremockSteps,
  registerDbSteps,
  registerRedisSteps,
  registerServiceSteps,
  registerUiSteps,
} from './steps/register'
export type { RedisStepOptions } from './steps/common/redis.steps'

// The Redis steps are defined by a function, so they can take options; the
// root registers them on import, as it does the other groups.
registerRedisStepsOnImport()

// Helpers exposed so consumers can compose their own raw-request step defs.
export { rawRequest } from './support/raw-request'
export { readSSE } from './support/sse'
export { wiremockAdapter } from './adapters/wiremock'
export { postgresAdapter } from './adapters/postgres'
export { redisAdapter } from './adapters/redis'
