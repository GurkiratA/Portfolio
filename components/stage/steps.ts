/** Long work that stops for breath: every `yield` is a place where the page may draw a frame. */
export type Steps<T> = Generator<void, T, void>

export const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

/** Do the work a few milliseconds a frame, so nothing on the page stutters meanwhile. Null if it is no longer wanted. */
export async function inSteps<T>(work: Steps<T>, wanted: () => boolean): Promise<T | null> {
  for (;;) {
    await frame()
    if (!wanted()) return null
    const until = performance.now() + 5
    do {
      const step = work.next()
      if (step.done) return step.value
    } while (performance.now() < until)
  }
}
