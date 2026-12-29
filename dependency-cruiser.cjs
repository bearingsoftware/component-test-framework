// Layer rules, run by `npm run lint:deps`. Vendored from code-standards v1.5.0
// (configs/dependency-cruiser.cjs), with its layers replaced by this library's.
// Standard: standards/architecture.md + standards/typescript.md.
//
// Layers, bottom to top; each may import itself and those below it:
//   base     types, utils, pages
//   lib      clients, faults, mocking, openapi, support, container.ts
//   adapters adapters, spa, stubs
//   wiring   support/hooks.ts, which registers the built-in adapters
//   steps    steps, playwright-test
//   entry    src/*.ts (the package's exports), cli

const base = '^src/(types|utils|pages)/'
const lib =
  '^src/(clients|faults|mocking|openapi)/|^src/support/(?!hooks\\.ts$)|^src/container\\.ts$'
const adapters = '^src/(adapters|spa|stubs)/'
const wiring = '^src/support/hooks\\.ts$'
const steps = '^src/(steps|playwright-test)/'
const entry = '^src/cli/|^src/(?!container\\.ts$)[^/]+\\.ts$'

// The template's no-orphans is left out: preset.ts is an entry that imports and
// is imported by nothing.

// A new folder under src/ must be added to a layer above, or unknown-layer fails:
// outside every layer it could carry an import upwards.

// Tests may reach across layers; no-circular still covers them.
const tests = '\\.test\\.ts$'

const layerRule = (name, from, to) => ({
  name,
  severity: 'error',
  from: { path: from, pathNot: tests },
  to: { path: to },
})

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'A -> B -> A is always a defect; extract the shared piece to a lower layer.',
      from: {},
      to: { circular: true },
    },
    layerRule('base-points-inward', base, [lib, adapters, wiring, steps, entry]),
    layerRule('lib-points-inward', lib, [adapters, wiring, steps, entry]),
    layerRule('adapters-point-inward', adapters, [wiring, steps, entry]),
    layerRule('wiring-points-inward', wiring, [steps, entry]),
    layerRule('steps-point-inward', steps, [entry]),
  ],
  // A required dependency that nothing can match, so it fails every module it names.
  required: [
    {
      name: 'unknown-layer',
      severity: 'error',
      comment: 'Add the folder to a layer in dependency-cruiser.cjs.',
      module: { path: '^src/', pathNot: [base, lib, adapters, wiring, steps, entry, tests] },
      to: { path: '(?!)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
  },
}
