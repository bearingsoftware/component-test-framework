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

const imports = (from: string) => `import { x } from '${from}'\nexport const y = x\n`
const leaf = 'export const x = 1\n'

afterEach(() => {
  if (dir) fs.rmSync(dir, { recursive: true, force: true })
  dir = undefined
})

describe('dependency rules', () => {
  it('passes imports that point down the layers, and tests that reach up', () => {
    const { status, output } = cruise({
      'src/utils/leaf.ts': leaf,
      'src/support/lib.ts': imports('../utils/leaf'),
      'src/support/hooks.ts': imports('../adapters/a'),
      'src/adapters/a.ts': imports('../support/lib').replace('y =', 'x ='),
      'src/steps/s.ts': imports('../support/hooks').replace('x', 'y as x'),
      'src/index.ts': imports('./steps/s'),
      'src/utils/leaf.test.ts': imports('../steps/s'),
    })
    expect(output).toContain('no dependency violations found')
    expect(status).toBe(0)
  })

  it.each([
    ['base-points-inward', 'src/utils/bad.ts', 'src/support/target.ts'],
    ['lib-points-inward', 'src/clients/bad.ts', 'src/adapters/target.ts'],
    ['lib-points-inward', 'src/container.ts', 'src/steps/target.ts'],
    ['adapters-point-inward', 'src/adapters/bad.ts', 'src/support/hooks.ts'],
    ['wiring-points-inward', 'src/support/hooks.ts', 'src/steps/target.ts'],
    ['steps-point-inward', 'src/steps/bad.ts', 'src/index.ts'],
  ])('%s fails %s importing %s', (rule, from, to) => {
    const relative = path.posix.relative(path.posix.dirname(from), to.replace(/\.ts$/, ''))
    const { status, output } = cruise({
      [to]: leaf,
      [from]: imports(relative.startsWith('.') ? relative : `./${relative}`),
    })
    expect(output).toContain(`error ${rule}: ${from}`)
    expect(status).not.toBe(0)
  })

  it.each([
    ['value', 'import'],
    ['type-only', 'import type'],
  ])('fails a %s cycle', (_kind, keyword) => {
    const { status, output } = cruise({
      'src/support/a.ts': `${keyword} { B } from './b'\nexport type A = typeof B\nexport const A = 1\n`,
      'src/support/b.ts': `${keyword} { A } from './a'\nexport type B = typeof A\nexport const B = 1\n`,
    })
    expect(output).toContain('error no-circular')
    expect(status).not.toBe(0)
  })
})
