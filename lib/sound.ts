/** Stadium sound, made on the spot with Web Audio. There are no recordings. Off until asked for. */
import { stage } from './stage'

let stop: (() => void) | null = null

export const playing = () => !!stop

/** Two seconds of soft noise, the raw material of a crowd. */
function hiss(ctx: BaseAudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = buffer.getChannelData(0)
  let low = 0
  for (let i = 0; i < d.length; i++) {
    low = low * 0.96 + (Math.random() * 2 - 1) * 0.04
    d[i] = low * 5
  }
  // Fade the join, so the loop has no click.
  for (let i = 0; i < 2000; i++) d[d.length - 1 - i]! *= i / 2000, (d[i]! *= i / 2000)
  return buffer
}

/** The whole crowd: a murmur that is always there, and one-off noises. */
export function stadium(ctx: BaseAudioContext, out: AudioNode) {
  const noise = hiss(ctx)
  const voice = (freq: number, q: number, rate: number) => {
    const s = ctx.createBufferSource()
    s.buffer = noise
    s.loop = true
    s.playbackRate.value = rate
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = q
    const g = ctx.createGain()
    g.gain.value = 0
    s.connect(f).connect(g).connect(out)
    s.start()
    return { f, g }
  }
  const murmur = voice(420, 0.6, 1)
  const roar = voice(760, 0.5, 1.13)
  const swell = (peak: number, rise: number, fall: number) => {
    const t = ctx.currentTime
    roar.g.gain.cancelScheduledValues(t)
    roar.g.gain.setTargetAtTime(peak, t, rise)
    roar.g.gain.setTargetAtTime(0, t + rise * 5, fall)
    roar.f.frequency.cancelScheduledValues(t)
    roar.f.frequency.setTargetAtTime(1150, t, rise)
    roar.f.frequency.setTargetAtTime(700, t + rise * 5, fall)
  }
  const thump = () => {
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.setValueAtTime(170, t)
    o.frequency.exponentialRampToValueAtTime(48, t + 0.09)
    g.gain.setValueAtTime(0.9, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 0.18)
  }
  return {
    murmur: (level: number) => murmur.g.gain.setTargetAtTime(0.1 + 0.3 * level, ctx.currentTime, 0.4),
    kick: thump,
    goal: () => swell(1.1, 0.09, 1.3),
    save: () => swell(0.45, 0.16, 0.5),
    wave: () => swell(0.6, 0.7, 2),
  }
}

export function sound(on: boolean) {
  if (!on || stop) {
    stop?.()
    stop = null
    return
  }
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0.5
  const limit = ctx.createDynamicsCompressor()
  master.connect(limit).connect(ctx.destination)
  const crowd = stadium(ctx, master)
  const follow = setInterval(() => crowd.murmur(stage.level), 300)
  const hide = () => void (document.hidden ? ctx.suspend() : ctx.resume())
  document.addEventListener('visibilitychange', hide)
  const quiet = stage.heard
  stage.heard = (what) => crowd[what]()
  stop = () => {
    clearInterval(follow)
    document.removeEventListener('visibilitychange', hide)
    stage.heard = quiet
    void ctx.close()
  }
}
