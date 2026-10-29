// A tiny window-event bridge so any component (the terminal, skill tags) can
// open a project's detail modal without sharing React state.
const OPEN_PROJECT = 'portfolio:open-project'

export function openProject(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(OPEN_PROJECT, { detail: slug }))
}

export function onOpenProject(handler: (slug: string) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail)
  window.addEventListener(OPEN_PROJECT, listener)
  return () => window.removeEventListener(OPEN_PROJECT, listener)
}
