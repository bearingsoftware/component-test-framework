// Apart from adapter.ts so world.ts can read it without importing back.
// Per worker: Cucumber gives each parallel worker its own module instances.
export const states = new Map<{ readonly name: string }, unknown>()

/** The state of a registered adapter. Throws if it isn't registered. */
export function adapterState<State>(adapter: { readonly name: string }): State {
  if (!states.has(adapter)) {
    throw new Error(
      `Adapter "${adapter.name}" isn't registered: pass it in registerHooks({ adapters: [...] }) or to registerAdapter().`,
    )
  }
  return states.get(adapter) as State
}
