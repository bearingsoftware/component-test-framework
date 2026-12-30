# Changelog

## [0.3.32](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.31...v0.3.32) (2026-12-30)


### Bug Fixes

* **deps:** move minimatch to 11.0.31 for GHSA-p9q2-3w37-w9wr ([ebd66a5](https://github.com/bearingsoftware/component-test-framework/commit/ebd66a5f8cc6c4f789199fa6b7455fafbdf8c9d3))
* **deps:** move minimatch to 11.0.31 for GHSA-p9q2-3w37-w9wr ([aa48745](https://github.com/bearingsoftware/component-test-framework/commit/aa48745926d3b145cbfb2c7623d42c446b8f16ef))

## [0.3.31](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.30...v0.3.31) (2026-12-29)


### Features

* **cli:** ctf init scaffolds TypeScript 6 projects (COMPONENT-60) ([b823336](https://github.com/bearingsoftware/component-test-framework/commit/b823336a7b537a5b0a156ca910fec3e8e5e621a9))
* **cli:** scaffold TypeScript 6 projects from ctf init ([9f26ab6](https://github.com/bearingsoftware/component-test-framework/commit/9f26ab6e85b595d6bc7d96af385c9169553d9be4))


### Bug Fixes

* **build:** load optional packages with require, ready for node16 modules ([a3d1e10](https://github.com/bearingsoftware/component-test-framework/commit/a3d1e1097da9046cc5500c083c862d91c98f5fb4))
* **build:** use commonjs modules with bundler resolution ([8245711](https://github.com/bearingsoftware/component-test-framework/commit/8245711756ab8177b2eb61cd6c1713497029ae06))
* **cli:** set rootDir in the scaffolded tsconfig ([1b16bd1](https://github.com/bearingsoftware/component-test-framework/commit/1b16bd13b67f98c03f264aa9ef094ec663c12fe2))
* **playwright-test:** keep the published d.ts and js identical to main ([f706454](https://github.com/bearingsoftware/component-test-framework/commit/f70645486863e4b17b094aa29fde5400abffd26e))
* **playwright-test:** name @playwright/test in defineFixtures' return type ([e53ed90](https://github.com/bearingsoftware/component-test-framework/commit/e53ed901cf0777d3840c7debf31769ac9f8007ed))


### Reverts

* drop the require-based lazy loads added for node16 ([3e3c52c](https://github.com/bearingsoftware/component-test-framework/commit/3e3c52cb85ed05264aa485eb5a0d783f047d4647))

## [0.3.30](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.29...v0.3.30) (2026-12-15)


### Bug Fixes

* **wiremock:** retry idempotent admin calls once on a dropped connection ([200e38a](https://github.com/bearingsoftware/component-test-framework/commit/200e38a03e5cfc370556885fa038295253873960))
* **wiremock:** retry idempotent admin calls once on a dropped connection ([ad70822](https://github.com/bearingsoftware/component-test-framework/commit/ad70822728b0ccea0d79971249f97637284dd6f2))

## [0.3.29](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.28...v0.3.29) (2026-12-13)


### Bug Fixes

* **coverage:** serialise __coverage__ to one string in the page ([5f053be](https://github.com/bearingsoftware/component-test-framework/commit/5f053be02a9d0c592db69ad620371202e5e167c3))
* **coverage:** serialise __coverage__ to one string in the page ([12a2e45](https://github.com/bearingsoftware/component-test-framework/commit/12a2e456bd7cf5f6faa981a2245f86649193d821))

## [0.3.28](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.27...v0.3.28) (2026-12-09)


### Bug Fixes

* **hooks:** relaunch once when the first browser launch hangs ([bb71cd4](https://github.com/bearingsoftware/component-test-framework/commit/bb71cd49bce950d75fb570ea61708a0b97c51c15))
* **hooks:** relaunch once when the first browser launch hangs ([d65528f](https://github.com/bearingsoftware/component-test-framework/commit/d65528f34e0a41a34408766fe5456e22868e06de))

## [0.3.27](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.26...v0.3.27) (2026-12-04)


### Bug Fixes

* **deps:** update ioredis to v6 ([5ebf90f](https://github.com/bearingsoftware/component-test-framework/commit/5ebf90fb6e257a821f7a90aa809bd54c45fafe89))

## [0.3.26](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.25...v0.3.26) (2026-11-30)


### Features

* **stubs:** optional mTLS for https and tls capture servers ([7e63e2f](https://github.com/bearingsoftware/component-test-framework/commit/7e63e2fc5dc089acdd4ad54bf82905c86d6d0ad9))

## [0.3.25](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.24...v0.3.25) (2026-11-30)


### Features

* **cli:** add gate --max-skipped ([7f4e260](https://github.com/bearingsoftware/component-test-framework/commit/7f4e2607884cf6fc911ca12e6d4a15378e38df3c))
* **cli:** gate --max-skipped ([a9edf7b](https://github.com/bearingsoftware/component-test-framework/commit/a9edf7b50f2eab9a0238c81d29fd4b725e0b3390))
* **oidc:** nextUser, nextNonce and publicUrl on the issuer ([c64b2cd](https://github.com/bearingsoftware/component-test-framework/commit/c64b2cd2599f790a8fe6f7c483bed3bcb390cdbc))
* **oidc:** nextUser, nextNonce and publicUrl on the issuer ([9cd168b](https://github.com/bearingsoftware/component-test-framework/commit/9cd168b9f97267728728b0abba10ece6b3af80e2))
* **openapi:** export responseSchemaFor and the spec loader ([f6dd617](https://github.com/bearingsoftware/component-test-framework/commit/f6dd6178e62e7706c8206c40d16417460bc79cfd))
* **openapi:** export the response-schema helpers from the openapi entry ([a213cd8](https://github.com/bearingsoftware/component-test-framework/commit/a213cd837e3e00b9fec2f2d608d4468855bdb32b))
* **postgres:** add cleanupTables restartIdentity option ([7b7ac26](https://github.com/bearingsoftware/component-test-framework/commit/7b7ac26f616f51ac95ea6a59b484e6a07f052cdb))
* **postgres:** cleanupTables restartIdentity option ([4302610](https://github.com/bearingsoftware/component-test-framework/commit/4302610538ea21c9f9440e5ca7415be287945d3a))
* **stubs:** record the status each captured http request was answered with ([257c652](https://github.com/bearingsoftware/component-test-framework/commit/257c65257dc93ddc038ca6aa32c48ba269b294db))
* **stubs:** record the status each http request was answered with ([32ec575](https://github.com/bearingsoftware/component-test-framework/commit/32ec5759d72546ead55f50ba3de524878c0d23b3))
* **stubs:** tls capture kind and octet-counting framing ([35ce217](https://github.com/bearingsoftware/component-test-framework/commit/35ce217ff46182e854aa38066c2381a0bf8c38cc))
* **stubs:** tls capture kind and octet-counting framing ([f459474](https://github.com/bearingsoftware/component-test-framework/commit/f45947480442eab7aaa2f7110d2e8ba27204f708))


### Bug Fixes

* **openapi:** validate templated stub bodies against the schema ([0db4bba](https://github.com/bearingsoftware/component-test-framework/commit/0db4bbaa3840842af40c0e9858e05cfd8def7b2a))
* **openapi:** validate templated stub bodies in ctf stubs --check ([c55c708](https://github.com/bearingsoftware/component-test-framework/commit/c55c708ab024cb31125abbfa2de5fe67bdd96ca4))

## [0.3.24](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.23...v0.3.24) (2026-11-24)


### Bug Fixes

* **coverage:** write coverage files atomically and own the merge lock ([6b5cb98](https://github.com/bearingsoftware/component-test-framework/commit/6b5cb980131e0eb57007503280546b8e6edc5880))
* **coverage:** write worker and merged coverage atomically ([f9173a1](https://github.com/bearingsoftware/component-test-framework/commit/f9173a152fd955dc20eb0975402862087df997d5))

## [0.3.23](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.22...v0.3.23) (2026-11-24)


### Features

* **mocking:** add JSONPath, contains, strict and templated to the stub builder ([cf747de](https://github.com/bearingsoftware/component-test-framework/commit/cf747de431b673541da6893b2e828ee3f1a36c9c))
* **mocking:** JSONPath, contains, strict and templated in the stub builder ([247790f](https://github.com/bearingsoftware/component-test-framework/commit/247790f4b2030f471660c5375a884b74869fd3c2))

## [0.3.22](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.21...v0.3.22) (2026-11-21)


### Bug Fixes

* **ui:** bound the `@ui` Before hook's browser launch, context and page, inside its own hook timeout ([d6426d0](https://github.com/bearingsoftware/component-test-framework/commit/d6426d002bd881c9c8514606b3f6244fb79eb95a))

## [0.3.21](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.20...v0.3.21) (2026-11-21)


### Features

* **containers:** restart, stop and start Docker containers from a suite ([eb052be](https://github.com/bearingsoftware/component-test-framework/commit/eb052bee22c3131a432621c3111d56cb2e6a157e))
* **containers:** restart, stop and start Docker containers from a suite ([df06267](https://github.com/bearingsoftware/component-test-framework/commit/df06267c173ca223454df9ad074fb74e3ca2fd94))
* **gate:** add ctf gate for Cucumber summary floors ([84f44ab](https://github.com/bearingsoftware/component-test-framework/commit/84f44abddc78ef89c7e73465a1fcdc324747c1e2))
* **gate:** add ctf gate for Cucumber summary floors ([6ed8778](https://github.com/bearingsoftware/component-test-framework/commit/6ed8778d14c61a38799bd66cfabee50c68e91a1c))
* **oidc:** stub OIDC issuer with code, PKCE and refresh flows ([b8cfbdc](https://github.com/bearingsoftware/component-test-framework/commit/b8cfbdc6cd58af511cf28f700e11d01748cf84d8))
* **oidc:** stub OIDC issuer with code, PKCE and refresh flows ([67ec71e](https://github.com/bearingsoftware/component-test-framework/commit/67ec71e83c1dd5a0e7ba0cbfa1324f0cdd710f2f))
* **parallel:** workerPort stride, offset and WORKER_PORT interpolation ([ed169ea](https://github.com/bearingsoftware/component-test-framework/commit/ed169ea75416466813c3241b2fc38e92929d6c43))
* **parallel:** workerPort stride, offset and WORKER_PORT placeholders ([e5d69e4](https://github.com/bearingsoftware/component-test-framework/commit/e5d69e43e1fa71dc4fbb1bf1b9531514b05fa8af))
* **postgres:** discover cleanupTables from the schema ([231ed3b](https://github.com/bearingsoftware/component-test-framework/commit/231ed3bb03bfc451c5f6b06fb80397cc99caaa4e))
* **postgres:** discover tables for cleanup and guard that they start empty ([481d876](https://github.com/bearingsoftware/component-test-framework/commit/481d8766bd8ea0faa0cf8175886bcd06c7cd2bc7))
* **process:** restartForTag can restore before the next scenario ([375496b](https://github.com/bearingsoftware/component-test-framework/commit/375496b770d5e3ab1d285f1ae2a0383c54839990))
* **process:** restartForTag restore: 'before-next' ([b690b02](https://github.com/bearingsoftware/component-test-framework/commit/b690b02dd8c20d7d7e07cdf8a94f2376be0c3ef6))
* **stubs:** capture servers for http, https, tcp and udp ([7a091e8](https://github.com/bearingsoftware/component-test-framework/commit/7a091e8e4715109cb3970555dc51255e36c06a42))
* **stubs:** capture servers for http, https, tcp and udp ([96c4c4d](https://github.com/bearingsoftware/component-test-framework/commit/96c4c4d1f277b268615a101bc8d8aff57e88723a))


### Bug Fixes

* **containers:** time out docker calls and probes, 2xx-only HTTP readiness ([e3463ca](https://github.com/bearingsoftware/component-test-framework/commit/e3463ca84546739ce2b040c35727323363fbe011))
* **gate:** reject blank --min, refuse 0-scenario runs ([ecfce79](https://github.com/bearingsoftware/component-test-framework/commit/ecfce7949749ef83fbbf755f0e1f55733d5fca80))
* **oidc:** reject colon-less Basic auth, add azp and nbf ([6cea2d4](https://github.com/bearingsoftware/component-test-framework/commit/6cea2d4220b4d2dfc780244d69af0be584c7b26a))
* **parallel:** stricter worker port stride and placeholders ([af964bf](https://github.com/bearingsoftware/component-test-framework/commit/af964bf037e58459150d6a2e20239a9db0a25dd1))
* **postgres:** never touch tables outside the discovered schema ([e8c5b89](https://github.com/bearingsoftware/component-test-framework/commit/e8c5b8949b519fb12c23d807e068a7b7b716d390))
* **postgres:** refuse discovered tables with descendants in another schema ([18dbe56](https://github.com/bearingsoftware/component-test-framework/commit/18dbe56f1ce4481e3a57476f2bb45371e9502fa1))
* **postgres:** refuse kept tables that reference discovered ones ([881fdf5](https://github.com/bearingsoftware/component-test-framework/commit/881fdf51fdd4882d142b58be0bff672f0006197b))
* **process:** afterRestart hook, ordering and state guards for before-next ([d068e24](https://github.com/bearingsoftware/component-test-framework/commit/d068e24af4bd7883b0f409b34694b95eac1c2761))
* **stubs:** review fixes for capture servers ([55923e0](https://github.com/bearingsoftware/component-test-framework/commit/55923e053af398845374c236bee57face48d763c))

## [0.3.20](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.19...v0.3.20) (2026-11-20)


### Bug Fixes

* **package:** declare the MIT licence ([16ada58](https://github.com/bearingsoftware/component-test-framework/commit/16ada58ceb4499498d2af26610a75820080a1f1b))
* **package:** declare the MIT licence ([ee489d4](https://github.com/bearingsoftware/component-test-framework/commit/ee489d4b09bce57c8dd25c8cd83bd2b7facc6a65))

## [0.3.19](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.18...v0.3.19) (2026-11-13)


### Bug Fixes

* **package:** stop declaring opt-in packages as peer dependencies ([c35e011](https://github.com/bearingsoftware/component-test-framework/commit/c35e011d4fda0614a89d48064c17c21252644943))
* **package:** stop declaring opt-in packages as peer dependencies (COMPONENT-31) ([86e9e83](https://github.com/bearingsoftware/component-test-framework/commit/86e9e838b6b39decff126e6f15a0bcb6fc5b87d8))

## [0.3.18](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.17...v0.3.18) (2026-11-12)


### Features

* **cli:** ctf faults runs the suite with a fault in each stub it hit ([96456f3](https://github.com/bearingsoftware/component-test-framework/commit/96456f3ff0ca114ecb1fad1f8d5f2f8883c8f958))
* **cli:** ctf faults, an advisory fault-injection test-strength check (COMPONENT-30) ([eef940a](https://github.com/bearingsoftware/component-test-framework/commit/eef940a589eadb8b2c2eb62ed5960d73f76cddf7))
* **wiremock:** inject a fault into a stub chosen by CTF_FAULT ([a0dd604](https://github.com/bearingsoftware/component-test-framework/commit/a0dd604234770907cf12b88e0e0806c9365a0c8a))


### Bug Fixes

* **cli:** ctf faults reports inconclusive runs and refuses a useless baseline ([4548ef7](https://github.com/bearingsoftware/component-test-framework/commit/4548ef70890f04b50d0937f9c33ab2f9f34f6ef2))
* **cli:** warn when no baseline scenario hit a WireMock stub ([1010c28](https://github.com/bearingsoftware/component-test-framework/commit/1010c28a66f42741fabbec2bb62a94fdd3d010e3))

## [0.3.17](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.16...v0.3.17) (2026-11-12)


### Features

* **cli:** ctf evidence, static test evidence for risk-gate (COMPONENT-27 part C) ([1932477](https://github.com/bearingsoftware/component-test-framework/commit/193247700b1d7bbc05aaa2cd21737e3c4a28c37a))


### Bug Fixes

* **cli:** honour Examples tags, make exclusions additive, report missing objects ([b89479c](https://github.com/bearingsoftware/component-test-framework/commit/b89479ce71926ff381a170c89eb47b1798691b34))
* **process:** count only ESRCH as gone, treat zombie-only groups as gone, bound the waits ([1b3c52c](https://github.com/bearingsoftware/component-test-framework/commit/1b3c52c0c2b2f7c64fd535c61f8b38ab35c994fd))
* **process:** stop() waits for the whole process group (COMPONENT-29) ([464eddb](https://github.com/bearingsoftware/component-test-framework/commit/464eddb8e63ddd2d970c791a737a8ab1e34d34a6))

## [0.3.16](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.15...v0.3.16) (2026-11-12)


### Features

* **cli:** add ctf api-diff to classify breaking OpenAPI changes ([3dc2aa1](https://github.com/bearingsoftware/component-test-framework/commit/3dc2aa138b335f2642244063e588c8dc9a27b443))
* **cli:** add ctf steps, audit-coverage --statuses and --status-pattern ([f712003](https://github.com/bearingsoftware/component-test-framework/commit/f712003dc182d8bb884ca5c55b56cd2f01a05d2b))
* **cli:** add ctf stubs to generate and check WireMock stubs from a spec ([d80c397](https://github.com/bearingsoftware/component-test-framework/commit/d80c397d062361fa5f0dd2a1ca425add0b32dc1a))
* **cli:** ctf api-diff, a breaking-change classifier for OpenAPI (COMPONENT-27 part B) ([1578b5d](https://github.com/bearingsoftware/component-test-framework/commit/1578b5d18583d4e3617f5b2679a9c77217679c0d))
* **cli:** ctf steps and response-status coverage in audit-coverage (COMPONENT-27 part A) ([2fbe619](https://github.com/bearingsoftware/component-test-framework/commit/2fbe619f68900deea55bc70475383fd0044b3b62))
* **cli:** ctf stubs — WireMock stubs from OpenAPI, with a drift check (COMPONENT-26) ([28196a5](https://github.com/bearingsoftware/component-test-framework/commit/28196a5a183d43b48d37cbb55d769bd0f3c719b7))
* **openapi:** audit response statuses per scenario ([83b4e80](https://github.com/bearingsoftware/component-test-framework/commit/83b4e802293367aacff0eed629d11c8cf5b88a35))
* **openapi:** load response details and validate JSON schemas ([3832f6f](https://github.com/bearingsoftware/component-test-framework/commit/3832f6fe9865a34b9292de1f2266ba88fcd625f0))
* **testcontainers:** opt-in startContainers() for cucumber.mjs (COMPONENT-25) ([5f33ba2](https://github.com/bearingsoftware/component-test-framework/commit/5f33ba2dc6bf92b5ab3c3f3a265bfcc64e493cac))
* **testcontainers:** startContainers entry point and ctf init --containers ([bb97ce0](https://github.com/bearingsoftware/component-test-framework/commit/bb97ce0bcc42fa79033ee18939ac0f347a3826ff))


### Bug Fixes

* **cli:** keep generated priorities above 5, check ANY bodies against every operation, add --templated ([9071c27](https://github.com/bearingsoftware/component-test-framework/commit/9071c270206af0b9e9c9c0abd2658a604876fe1d))
* **cli:** order overlapping stubs, serve null examples, resolve ANY and urlPattern queries ([755e199](https://github.com/bearingsoftware/component-test-framework/commit/755e199e6009991f355a13d2335803858295f17d))
* **cli:** restore globals on a failed capture, skip non-English features, narrow the missing-cucumber check ([f23d429](https://github.com/bearingsoftware/component-test-framework/commit/f23d42958d8c68cf6e72ca60031b19f60216caf1))
* **openapi:** match media types without parameters, split request property removal ([e360b1c](https://github.com/bearingsoftware/component-test-framework/commit/e360b1ca71cb40535d0713d98a4b4e6138b5a32e))
* **testcontainers:** narrow missing-package detection, bound the exit-time docker rm ([bd9e8dc](https://github.com/bearingsoftware/component-test-framework/commit/bd9e8dcfe9294940aa26a4f5a1d2cf884a721792))

## [0.3.15](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.14...v0.3.15) (2026-11-12)


### Features

* **postgres:** migrations hook, seed steps and Valkey parity (COMPONENT-24) ([7913a3e](https://github.com/bearingsoftware/component-test-framework/commit/7913a3e8177e51f4667b411c4493fd1fb514fc3c))
* **postgres:** run migrations before the suite under an advisory lock ([d40a3ac](https://github.com/bearingsoftware/component-test-framework/commit/d40a3aca10cd85a60e264cc4a9a57a80f622773a))
* **postgres:** seed steps for data tables and JSON or SQL fixtures ([8f774db](https://github.com/bearingsoftware/component-test-framework/commit/8f774db52109b4674179b4f08a4718b3e6794f6f))
* **wiremock:** add a typed REST stub builder and GraphQL mocking ([d44414c](https://github.com/bearingsoftware/component-test-framework/commit/d44414cb723b160a037f7f8018d17516e0f24979))
* **wiremock:** typed REST stub builder and GraphQL mocking (COMPONENT-23) ([ead3f5f](https://github.com/bearingsoftware/component-test-framework/commit/ead3f5f9c2e45d8e02ea61a848339dd2f8b9cf65))


### Bug Fixes

* **postgres:** hold the migrations lock through the worker copy ([4fccc48](https://github.com/bearingsoftware/component-test-framework/commit/4fccc488dd4e2d5bc901798027c2dc2269d622ce))
* **wiremock:** let operationName pick the operation in GraphQL matching ([a8a4311](https://github.com/bearingsoftware/component-test-framework/commit/a8a43117a32c75d9a5f6a631890b8160a9ce594e))

## [0.3.14](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.13...v0.3.14) (2026-11-12)


### Features

* **adapters:** adapter interface, with built-ins expressed through it (COMPONENT-21) ([bf77aca](https://github.com/bearingsoftware/component-test-framework/commit/bf77acabf84f7ef59092505ea63436cf1d45a3bc))
* **adapters:** add the adapter interface and express built-ins through it ([ee96cd7](https://github.com/bearingsoftware/component-test-framework/commit/ee96cd73098558df9124a1e0c23ee5efab8cf4e3))
* **cli:** add ctf init to scaffold a starter suite ([0d2f33c](https://github.com/bearingsoftware/component-test-framework/commit/0d2f33c9fc0d599187437f716e5a0208174c7836))
* **cli:** ctf init, docs/ split, runnable examples (COMPONENT-22) ([ba17fe3](https://github.com/bearingsoftware/component-test-framework/commit/ba17fe36a3e18de6eee9fe648487ff852151c9c8))


### Bug Fixes

* **adapters:** let registerAdapter be called twice with the same name, type Redis state honestly ([89a7c46](https://github.com/bearingsoftware/component-test-framework/commit/89a7c46db2d16355b58ddfa8cbfa9da3afad3b4a))
* **cli:** keep an existing tsconfig.json and wait for Postgres on TCP ([591e319](https://github.com/bearingsoftware/component-test-framework/commit/591e319c8d84d14f650bd9fc9fcfd686ffafd001))
* **cli:** make ctf init work on a first run in a real project ([8043c21](https://github.com/bearingsoftware/component-test-framework/commit/8043c2186dd92ae1fedcd1c1a196ed7720521dc3))

## [0.3.13](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.12...v0.3.13) (2026-10-11)


### Bug Fixes

* **spa:** answer a missing asset with a 404, not index.html ([8314a40](https://github.com/bearingsoftware/component-test-framework/commit/8314a408698b36798c8930bd5d702f17b3fb6534))
* **spa:** answer a missing asset with a 404, not index.html ([344c83a](https://github.com/bearingsoftware/component-test-framework/commit/344c83af6b45a61bd111195f0d2b02e3f5fee3a8))

## [0.3.12](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.11...v0.3.12) (2026-10-11)


### Features

* **COMPONENT-14:** move and check WireMock scenario state ([2ec0420](https://github.com/bearingsoftware/component-test-framework/commit/2ec04202fdc18352f6e8a6041ebdf6749e1d7b39))
* **COMPONENT-14:** move and check WireMock scenario state ([dd83160](https://github.com/bearingsoftware/component-test-framework/commit/dd831609cc6c05193a9634d3720b0946c0cffa5e))
* **COMPONENT-15:** Redis pattern subscriptions, publish, and eventually-matching JSON ([0c31a84](https://github.com/bearingsoftware/component-test-framework/commit/0c31a84b0cbf360b39b4cde2618a690f1b1f0e64))
* **COMPONENT-15:** Redis pattern subscriptions, publish, and eventually-matching JSON ([ef4b99e](https://github.com/bearingsoftware/component-test-framework/commit/ef4b99e2b6eab33e6336e0749d059b77dfa5c343))
* **COMPONENT-16:** Mailpit client and email steps ([1822738](https://github.com/bearingsoftware/component-test-framework/commit/1822738258229f32aab82ba0f9d73514c7989d88))
* **COMPONENT-16:** Mailpit client and email steps ([5820f3d](https://github.com/bearingsoftware/component-test-framework/commit/5820f3dcd3e4b2609462f8fe5171692802ca570d))
* **COMPONENT-17:** Playwright Test fixtures for the SPA server, WireMock, logins and coverage ([5f58cdb](https://github.com/bearingsoftware/component-test-framework/commit/5f58cdb6f8efd2730d9c84cc4404461d17fbe06c))
* **COMPONENT-17:** Playwright Test fixtures for the SPA server, WireMock, logins and coverage ([5e4aa44](https://github.com/bearingsoftware/component-test-framework/commit/5e4aa44837f808c29c3ee9170c0e46883ecda8c7))


### Bug Fixes

* **COMPONENT-15:** give the Redis waiting steps a Cucumber timeout ([a7d4b60](https://github.com/bearingsoftware/component-test-framework/commit/a7d4b60023b365510c62ac8351c22d26bae53848))
* **COMPONENT-16:** read block tags as breaks in an email's visible text ([3800262](https://github.com/bearingsoftware/component-test-framework/commit/3800262098eb905f121b7e09e5d05d8d9a1aa258))
* **COMPONENT-17:** reset WireMock before every test by default ([acce54c](https://github.com/bearingsoftware/component-test-framework/commit/acce54c22e002adb1a51dd1d51341854aa803e98))

## [0.3.11](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.10...v0.3.11) (2026-10-11)


### Features

* **COMPONENT-12:** ctf command to generate, check and audit operation maps ([a1aeb13](https://github.com/bearingsoftware/component-test-framework/commit/a1aeb13d5a4b90fb00207c8b2825884abc057eb6))
* **COMPONENT-12:** ctf command to generate, check and audit operation maps ([4c14757](https://github.com/bearingsoftware/component-test-framework/commit/4c14757cf48681980b65b084b3111d18bc9763e3))


### Bug Fixes

* **COMPONENT-12:** address review of the ctf OpenAPI tooling ([7fa3fd4](https://github.com/bearingsoftware/component-test-framework/commit/7fa3fd41a1114347b3b6190a737dce9bb8152c57))

## [0.3.10](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.9...v0.3.10) (2026-10-11)


### Features

* **COMPONENT-11:** parallel-safe mode, isolating WireMock, Postgres and Redis per worker ([55aeb45](https://github.com/bearingsoftware/component-test-framework/commit/55aeb45d45981c8009ff82acf985b679edf6f95a))
* **COMPONENT-11:** parallel-safe mode, isolating WireMock, Postgres and Redis per worker ([ca18333](https://github.com/bearingsoftware/component-test-framework/commit/ca1833334fa33b1a5f33f8b40d775494e19f037b))


### Bug Fixes

* **COMPONENT-11:** address review of parallel-safe mode ([db0e734](https://github.com/bearingsoftware/component-test-framework/commit/db0e7343c630f17a5147574653023241de807ef1))

## [0.3.9](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.8...v0.3.9) (2026-10-11)


### Bug Fixes

* **COMPONENT-10:** address second review of the SPA server ([da0503d](https://github.com/bearingsoftware/component-test-framework/commit/da0503d42efebed6893a1ff9161c768648155a84))
* **COMPONENT-10:** address second review of the SPA server ([173d03f](https://github.com/bearingsoftware/component-test-framework/commit/173d03f24fddbc977081ca405c1e70dc702f5ef0))

## [0.3.8](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.7...v0.3.8) (2026-10-11)


### Features

* **COMPONENT-10:** SPA support: static server, coverage, failure artefacts ([ba45744](https://github.com/bearingsoftware/component-test-framework/commit/ba45744a5526daf838a4dfc5f3a2c10aa88576ad))
* **COMPONENT-10:** SPA support: static server, coverage, failure artefacts ([17052aa](https://github.com/bearingsoftware/component-test-framework/commit/17052aa68edf36982dd94f0652ad46fdd6a7a8f1))


### Bug Fixes

* **COMPONENT-10:** address review findings on the SPA server ([ad20b80](https://github.com/bearingsoftware/component-test-framework/commit/ad20b801eb3112d3b8e636de38bc862a823e84cf))

## [0.3.7](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.6...v0.3.7) (2026-10-11)


### Features

* **COMPONENT-9:** core entry point, adapters and lifecycle hooks ([6641b8b](https://github.com/bearingsoftware/component-test-framework/commit/6641b8b7b16d8448e695ef843b5c093e313cdf6a))
* **COMPONENT-9:** core entry point, adapters and lifecycle hooks ([f052062](https://github.com/bearingsoftware/component-test-framework/commit/f052062c3aa24ac74fd80882e6f1f1c5e9e482a2))


### Bug Fixes

* **COMPONENT-9:** address review findings ([e793ad1](https://github.com/bearingsoftware/component-test-framework/commit/e793ad104b2c35f548b4baa624ffba27a1c6eb4e))

## [0.3.6](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.5...v0.3.6) (2026-10-10)


### Features

* **COMPONENT-8:** service lifecycle for hand-written harnesses ([eebbab0](https://github.com/bearingsoftware/component-test-framework/commit/eebbab02ce655bb4fa3153f86bfa9b170d4590db))
* **COMPONENT-8:** service lifecycle for hand-written harnesses ([7dd993d](https://github.com/bearingsoftware/component-test-framework/commit/7dd993de3766fc6fffc9d1815a22aba349dc0c66))


### Bug Fixes

* **COMPONENT-8:** address review findings ([cc64ba2](https://github.com/bearingsoftware/component-test-framework/commit/cc64ba237fdc5c5bd893cfd2bf6a608df1687c4a))

## [0.3.5](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.4...v0.3.5) (2026-10-10)


### Features

* **COMPONENT-7:** requests, saved values and pluggable login ([7449d62](https://github.com/bearingsoftware/component-test-framework/commit/7449d6225dbd0962ea67941d76c3b27895e50504))
* **COMPONENT-7:** requests, saved values and pluggable login ([b17e633](https://github.com/bearingsoftware/component-test-framework/commit/b17e633c96407bd06fc2fc7ca0b5416b4bf4796d))


### Bug Fixes

* **COMPONENT-7:** address review findings ([b1f377e](https://github.com/bearingsoftware/component-test-framework/commit/b1f377e37334c45a117fecdc62a953790e694f72))

## [0.3.4](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.3...v0.3.4) (2026-10-10)


### Features

* **COMPONENT-6:** waiting assertions and opt-in waiting steps ([587fe89](https://github.com/bearingsoftware/component-test-framework/commit/587fe8919e003928ddd2adf973395fe61dc15c31))
* **COMPONENT-6:** waiting assertions and opt-in waiting steps ([e188bb0](https://github.com/bearingsoftware/component-test-framework/commit/e188bb00f4ef996b3487a5071d62a31ce515d8a9))


### Bug Fixes

* **COMPONENT-6:** address review findings ([92ba704](https://github.com/bearingsoftware/component-test-framework/commit/92ba704c6e7b2e833450acb556d60fa5c6bc1bea))
* **COMPONENT-6:** address second review ([65ff291](https://github.com/bearingsoftware/component-test-framework/commit/65ff29193e708301ad275cfb576b5e8aedbb1608))

## [0.3.3](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.2...v0.3.3) (2026-10-10)


### Features

* **COMPONENT-5:** optional config, default timeout, lazy Playwright, WireMock client gaps ([172b028](https://github.com/bearingsoftware/component-test-framework/commit/172b028e877f6dda86a90d7fdae6477619a743f1))
* **COMPONENT-5:** optional config, default timeout, lazy Playwright, WireMock client gaps ([ef56271](https://github.com/bearingsoftware/component-test-framework/commit/ef5627174115262cbb4d86bbc00c6e72d110a4ea))


### Bug Fixes

* **COMPONENT-4:** keep response headers after operation steps ([0ff2925](https://github.com/bearingsoftware/component-test-framework/commit/0ff2925ecc1c256075d7512ec69241c0983a7075))
* **COMPONENT-4:** keep response headers after operation steps ([4e3bae0](https://github.com/bearingsoftware/component-test-framework/commit/4e3bae0e8e0fccc82ec28fbb69ca450b40a0988f))
* **COMPONENT-5:** address review findings on the WireMock client ([ae50b5b](https://github.com/bearingsoftware/component-test-framework/commit/ae50b5b3ac41c1d7f8b10359fcea8a72d6e6ab7e))

## [0.3.2](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.1...v0.3.2) (2026-10-10)


### Bug Fixes

* **COMPONENT-1:** point lockfile at public npm registry ([2fcfad3](https://github.com/bearingsoftware/component-test-framework/commit/2fcfad3f1ec365810068b2cb456671252c95b58a))
* **COMPONENT-1:** resolve high and critical npm audit vulnerabilities ([fba9aa4](https://github.com/bearingsoftware/component-test-framework/commit/fba9aa44716f03b6231b74becd2b12f57c55e297))
* **COMPONENT-1:** resolve high and critical npm audit vulnerabilities ([55d2604](https://github.com/bearingsoftware/component-test-framework/commit/55d2604c871648624a9e39ea5e336a2f2de070a0))
* **COMPONENT-2:** upgrade @cucumber/cucumber dev dependency to 13 ([bb26c2a](https://github.com/bearingsoftware/component-test-framework/commit/bb26c2a3e561122be36b3d062a00e2c859026cad))
* **COMPONENT-2:** upgrade @cucumber/cucumber dev dependency to 13 ([4f3389b](https://github.com/bearingsoftware/component-test-framework/commit/4f3389b4d5aaba53ff5186bfb6db761653c9a8cd))

## [0.3.1](https://github.com/bearingsoftware/component-test-framework/compare/v0.3.0...v0.3.1) (2026-09-25)


### Features

* **SECREPO-602:** reuse one browser per worker instead of one per scenario ([fa2194e](https://github.com/bearingsoftware/component-test-framework/commit/fa2194e0bcc7336e0beae3c78c043ed66c29243a))
* **SECREPO-602:** reuse one browser per worker instead of one per scenario ([f5035ab](https://github.com/bearingsoftware/component-test-framework/commit/f5035abfffc87bbf9489e763a6d4111157dff4e3))

## [0.3.0](https://github.com/bearingsoftware/component-test-framework/compare/v0.2.0...v0.3.0) (2026-09-20)


### ⚠ BREAKING CHANGES

* the package is now @bearingsoftware/component-test-framework. Consumers must update the dependency name, their imports and their .npmrc scope registry line.

### Bug Fixes

* publish under the [@bearingsoftware](https://github.com/bearingsoftware) scope ([617e2c7](https://github.com/bearingsoftware/component-test-framework/commit/617e2c715ddd6480a809d5d00ec3c04599cc6935))

## [0.2.0](https://github.com/bearingsoftware/component-test-framework/compare/v0.1.5...v0.2.0) (2026-09-20)


### ⚠ BREAKING CHANGES

* DbClient.truncateTables is now cleanTables, because it no longer truncates. Nothing outside this package called it.

### Bug Fixes

* empty cleanup tables with DELETE instead of TRUNCATE ([15a9cb9](https://github.com/bearingsoftware/component-test-framework/commit/15a9cb98d3825051e499d80cc2e2a935f732bb38))

## [0.1.5](https://github.com/chattersley/component-test-framework/compare/v0.1.4...v0.1.5) (2026-06-05)


### Bug Fixes

* retry truncateTables on Postgres deadlock (40P01) ([98708f5](https://github.com/chattersley/component-test-framework/commit/98708f54661be7e93bfec1e9b8c73895456d4f84))
* retry truncateTables on Postgres deadlock (40P01) ([6d1df08](https://github.com/chattersley/component-test-framework/commit/6d1df083a5b2d2c748c80dac88efadefe3d40742))

## [0.1.4](https://github.com/chattersley/component-test-framework/compare/v0.1.3...v0.1.4) (2026-04-24)


### Features

* Valkey wait/pubsub primitives and spawn helper ([f44424c](https://github.com/chattersley/component-test-framework/commit/f44424cce593f24b1bcf097202a2fefad843c494))
* Valkey wait/pubsub primitives and spawn helper ([76f5f69](https://github.com/chattersley/component-test-framework/commit/76f5f698abb5eaeba644bed0b70a39adab6e7782))

## [0.1.3](https://github.com/chattersley/component-test-framework/compare/v0.1.2...v0.1.3) (2026-04-24)


### Features

* **api:** op-map step for id-from-last-response path substitution ([bcc9112](https://github.com/chattersley/component-test-framework/commit/bcc911222a178f78b72e636da3d2560ecc5e3820))
* **api:** op-map step with id from last response ([72f682b](https://github.com/chattersley/component-test-framework/commit/72f682b391cdb3704681f7c87273554aa08d0d9f))
* **api:** raw HTTP step suite + HS256 JWT signer ([b85a342](https://github.com/chattersley/component-test-framework/commit/b85a3427e370a49cef54985316285ff18ddc29be))
* **api:** raw HTTP steps + HS256 JWT signer ([01b3770](https://github.com/chattersley/component-test-framework/commit/01b37704d537d8c2465cf81c3f4075906304a52d))
* **api:** SSE step suite and readSSE helper ([65184fd](https://github.com/chattersley/component-test-framework/commit/65184fdb8f798b0b7c6b37f3c251589e7c088450))
* **api:** SSE steps + readSSE helper ([043e56b](https://github.com/chattersley/component-test-framework/commit/043e56b4a8513e70db6183ed80e6f6e10c3202ec))
* **db:** generic row-count assertion step ([670728b](https://github.com/chattersley/component-test-framework/commit/670728b941415370a3663a3be3136c9429acf7b8))
* **db:** generic row-count assertion step ([bfefb04](https://github.com/chattersley/component-test-framework/commit/bfefb04e80a8f8c592ddb222275bb75f18aec8f3))
* **wiremock:** add stub-from-file support and BeforeAll health check ([616333d](https://github.com/chattersley/component-test-framework/commit/616333d144ae2cd0a88c79a4889bb41a4cf2e71c))

## [0.1.2](https://github.com/chattersley/component-test-framework/compare/v0.1.1...v0.1.2) (2026-04-24)


### Features

* add `npm run pub` for local Verdaccio snapshot publishes ([07101f6](https://github.com/chattersley/component-test-framework/commit/07101f66b741f1af0f75c22039dc24c1e4bdfdec))

## [0.1.1](https://github.com/chattersley/component-test-framework/compare/v0.1.0...v0.1.1) (2026-04-21)


### Features

* publish to GitHub Packages as @chattersley/component-test-framework ([ff8229b](https://github.com/chattersley/component-test-framework/commit/ff8229ba6f8dd62153c5f835a81c7a3c935d83f5))
