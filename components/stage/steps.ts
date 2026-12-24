/** Long work that stops for breath: every `yield` is a place where the page may draw a frame. */
export type Steps<T> = Generator<void, T, void>

export const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

/** Milliseconds of each frame that loading may use. The rest is for the page. */
export const SHARE = 9

/** Do the work a few milliseconds a frame, so nothing on the page stutters meanwhile. Null if it is no longer wanted. */
export async function inSteps<T>(work: Steps<T>, wanted: () => boolean, onStep: () => void): Promise<T | null> {
  for (;;) {
    await frame()
    if (!wanted()) return null
    const until = performance.now() + SHARE
    do {
      const step = work.next()
      if (step.done) return step.value
      onStep()
    } while (performance.now() < until)
  }
}
