import { spawnSync } from 'child_process'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import { afterEach, describe, expect, it } from 'vitest'

const repo = path.resolve(__dirname, '..')
const depcruise = path.join(repo, 'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs')
const config = path.join(repo, 'dependency-cruiser.cjs')
let dir: string | undefined

/** Run the repo's rules over a throwaway `src/` tree. */
function cruise(files: Record<string, string>): { status: number | null; output: string } {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ctf-deps-'))
  for (const [file, content] of Object.entries({ 'tsconfig.json': '{}', ...files })) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
    fs.writeFileSync(path.join(dir, file), content)
  }
  const run = spawnSync(process.execPath, [depcruise, 'src', '--config', config], {
    cwd: dir,
    encoding: 'utf8',
  })
  return { status: run.status, output: run.stdout + run.stderr }
}

const leaf = 'export const x = 1\n'

// Bottom to top. Written out here rather than read from the config, so that a
// folder dropped from a layer there fails a case instead of dropping one.
const layers = [
  { name: 'base', rule: 'base-points-inward', members: ['types/', 'utils/', 'pages/'] },
  {
    name: 'lib',
    rule: 'lib-points-inward',
    members: ['clients/', 'faults/', 'mocking/', 'openapi/', 'support/', 'container.ts'],
  },
  { name: 'adapters', rule: 'adapters-point-inward', members: ['adapters/', 'spa/', 'stubs/'] },
  { name: 'wiring', rule: 'wiring-points-inward', members: ['support/hooks.ts'] },
  { name: 'steps', rule: 'steps-point-inward', members: ['steps/', 'playwright-test/'] },
  { name: 'entry', rule: '', members: ['index.ts', 'cli/'] },
]

const source = (member: string) => `src/${member.endsWith('/') ? `${member}from.ts` : member}`
const target = (member: string) => `src/${member.endsWith('/') ? `${member}leaf.ts` : member}`

/** A tree in which every member of each layer imports every target it's given. */
function tree(edges: [from: string, to: string][]): Record<string, string> {
  const files: Record<string, string> = {}
  for (const [, to] of edges) files[to] = leaf
  const imported = new Map<string, string[]>()
  for (const [from, to] of edges) imported.set(from, [...(imported.get(from) ?? []), to])
  for (const [from, targets] of imported) {
    const lines = targets.map((to, i) => {
      const relative = path.posix.relative(path.posix.dirname(from), to.replace(/\.ts$/, ''))
      const specifier = relative.startsWith('.') ? relative : `./${relative}`
      return `import { x as x${i} } from '${specifier}'\nexport const y${i} = x${i}\n`
    })
    files[from] = leaf + lines.join('')
  }
  return files
}

const edgesBetween = (from: string[], to: string[]): [string, string][] =>
  from.flatMap((f) =>
    to.map((t): [string, string] => [source(f), target(t)]).filter(([a, b]) => a !== b),
  )

const upward = layers.flatMap((low, i) =>
  layers.slice(i + 1).map((high) => ({
    rule: low.rule,
    low: low.name,
    high: high.name,
    edges: edgesBetween(low.members, high.members),
  })),
)

afterEach(() => {
  if (dir) fs.rmSync(dir, { recursive: true, force: true })
  dir = undefined
})

describe('dependency rules', () => {
  it('passes every import within a layer or down, and tests that reach up', () => {
    const allowed = layers.flatMap((layer, i) =>
      edgesBetween(
        layer.members,
        layers.slice(0, i + 1).flatMap((l) => l.members),
      ),
    )
    const { status, output } = cruise(
      tree([...allowed, ['src/utils/leaf.test.ts', 'src/steps/leaf.ts']]),
    )
    expect(output).toContain('no dependency violations found')
    expect(status).toBe(0)
  })

  it.each(upward)('$rule fails $low importing $high', ({ rule, edges }) => {
    const { status, output } = cruise(tree(edges))
    for (const [from, to] of edges) expect(output).toContain(`error ${rule}: ${from} → ${to}`)
    expect(status).not.toBe(0)
  })

  it.each([
    ['imported by a layer', { 'src/support/a.ts': "export { x } from '../newdir/b'\n" }, leaf],
    ['importing a layer', {}, "export { x } from '../steps/s'\n"],
    ['on its own', {}, leaf],
  ])('fails a module in no layer, %s', (_case, others, content) => {
    const { status, output } = cruise({
      'src/steps/s.ts': leaf,
      'src/newdir/b.ts': content,
      ...others,
    })
    expect(output).toContain('error unknown-layer: src/newdir/b.ts')
    expect(status).not.toBe(0)
  })

  it.each([
    ['a value', 'a.ts', 'b.ts', 'import', 'const'],
    ['a type-only', 'a.ts', 'b.ts', 'import type', 'type'],
    ['a test-file', 'a.test.ts', 'b.test.ts', 'import', 'const'],
  ])('fails %s cycle', (_kind, first, second, keyword, declare) => {
    const specifier = (file: string) => `./${path.posix.basename(file, '.ts')}`
    const module = (name: string, from: string, dependency: string) =>
      `${keyword} { ${dependency} } from '${from}'\nexport ${declare} ${name} = ` +
      (declare === 'const' ? `() => ${dependency}\n` : `${dependency} | null\n`)
    const { status, output } = cruise({
      [`src/support/${first}`]: module('A', specifier(second), 'B'),
      [`src/support/${second}`]: module('B', specifier(first), 'A'),
    })
    expect(output).toContain('error no-circular')
    expect(status).not.toBe(0)
  })
})
