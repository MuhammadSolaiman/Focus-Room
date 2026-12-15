import { SOUND_IDS, type SoundId } from './types'

type Voice = {
  gain: GainNode
}

const RATES = {
  drizzle: [90, 260] as const,
  bubble: [600, 1600] as const,
  bird: [2600, 6500] as const,
  crackle: [110, 400] as const,
  clink: [4500, 10000] as const,
}

/**
 * Builds every ambience from filtered noise and small oscillator events.
 * Each layer has its own spectrum, motion and events, so the layers sound
 * different from each other. There are no audio files and no network calls.
 * A light compressor keeps the mix clean when many layers play together.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private voices = new Map<SoundId, Voice>()
  private timers = new Set<number>()
  private levels: Record<SoundId, number> = SOUND_IDS.reduce(
    (acc, id) => ({ ...acc, [id]: 0 }),
    {} as Record<SoundId, number>,
  )
  private white: AudioBuffer | null = null
  private brown: AudioBuffer | null = null
  private disposed = false

  available = true

  async resume(): Promise<boolean> {
    try {
      if (!this.ctx) this.build()
      const ctx = this.ctx
      if (!ctx) return false
      if (ctx.state === 'suspended') await ctx.resume()
      return ctx.state === 'running'
    } catch {
      this.available = false
      return false
    }
  }

  setMaster(volume: number): void {
    if (!this.ctx || !this.master) return
    const target = volume <= 0.001 ? 0 : Math.pow(volume, 1.3) * 0.72
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25)
  }

  setVolumes(volumes: Record<SoundId, number>): void {
    this.levels = { ...volumes }
    if (!this.ctx) return
    for (const id of SOUND_IDS) {
      const voice = this.voices.get(id)
      if (!voice) continue
      const value = volumes[id] ?? 0
      const target = value <= 0.001 ? 0 : Math.pow(value, 1.6) * 0.55
      voice.gain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25)
    }
  }

  chime(volume = 1): void {
    if (!this.ctx) return
    const ctx = this.ctx
    const start = ctx.currentTime + 0.05
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((frequency, index) => {
      const at = start + index * 0.135
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.1 * volume, at + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.5)
      osc.connect(gain).connect(ctx.destination)
      osc.start(at)
      osc.stop(at + 1.6)
    })
  }

  dispose(): void {
    this.disposed = true
    for (const timer of this.timers) window.clearTimeout(timer)
    this.timers.clear()
    this.voices.clear()
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
    }
    this.master = null
  }

  private build(): void {
    const ctx = new AudioContext()
    this.ctx = ctx
    const master = ctx.createGain()
    master.gain.value = 0
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -18
    limiter.knee.value = 24
    limiter.ratio.value = 2.5
    limiter.attack.value = 0.014
    limiter.release.value = 0.32
    master.connect(limiter).connect(ctx.destination)
    this.master = master

    this.white = this.makeNoise(ctx, 3, false)
    this.brown = this.makeNoise(ctx, 3, true)

    this.createRain(ctx, master)
    this.createStream(ctx, master)
    this.createForest(ctx, master)
    this.createFire(ctx, master)
    this.createCafe(ctx, master)
    this.createWaves(ctx, master)
    this.createPad(ctx, master)
    this.createBrown(ctx, master)

    this.schedule('rain', RATES.drizzle, () => this.drizzle())
    this.schedule('stream', RATES.bubble, () => this.bubble())
    this.schedule('forest', RATES.bird, () => this.chirp())
    this.schedule('fire', RATES.crackle, () => this.crackle())
    this.schedule('cafe', RATES.clink, () => this.clink())
  }

  private makeNoise(ctx: AudioContext, seconds: number, brown: boolean): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      if (brown) {
        last = (last + 0.02 * white) / 1.02
        data[i] = last * 3.2
      } else {
        data[i] = white
      }
    }
    return buffer
  }

  private source(ctx: AudioContext, brown = false): AudioBufferSourceNode {
    const node = ctx.createBufferSource()
    node.buffer = brown ? this.brown : this.white
    node.loop = true
    node.start()
    return node
  }

  private filter(
    ctx: AudioContext,
    type: BiquadFilterType,
    frequency: number,
    q = 0.8,
  ): BiquadFilterNode {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = q
    return node
  }

  private gainNode(ctx: AudioContext, value = 0): GainNode {
    const node = ctx.createGain()
    node.gain.value = value
    return node
  }

  private channel(ctx: AudioContext, output: AudioNode, pan = 0): GainNode {
    const gain = this.gainNode(ctx)
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    gain.connect(panner).connect(output)
    return gain
  }

  private lfo(
    ctx: AudioContext,
    frequency: number,
    depth: number,
    target: AudioParam,
    type: OscillatorType = 'sine',
  ): void {
    const osc = ctx.createOscillator()
    const gain = this.gainNode(ctx, depth)
    osc.type = type
    osc.frequency.value = frequency
    osc.connect(gain).connect(target)
    osc.start()
  }

  private isOn(id: SoundId, floor = 0.03): boolean {
    return !this.disposed && (this.levels[id] ?? 0) > floor
  }

  /** Rain: bright, steady hiss with small patter ticks. */
  private createRain(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, -0.16)
    const body = this.gainNode(ctx, 0.5)

    this.source(ctx)
      .connect(this.filter(ctx, 'highpass', 1500, 0.7))
      .connect(this.filter(ctx, 'lowpass', 9500, 0.7))
      .connect(this.gainNode(ctx, 0.5))
      .connect(body)

    this.source(ctx)
      .connect(this.filter(ctx, 'bandpass', 3200, 0.9))
      .connect(this.gainNode(ctx, 0.28))
      .connect(body)

    body.connect(gain)
    this.lfo(ctx, 0.09, 0.12, body.gain)
    this.voices.set('rain', { gain })
  }

  /** Stream: low gurgle that wobbles fast, with bubble blips. */
  private createStream(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, 0.14)
    const gurgle = this.gainNode(ctx, 0.55)
    const band = this.filter(ctx, 'bandpass', 620, 3.4)
    const high = this.filter(ctx, 'bandpass', 1500, 2.2)

    this.source(ctx).connect(band).connect(this.gainNode(ctx, 0.7)).connect(gurgle)
    this.source(ctx).connect(high).connect(this.gainNode(ctx, 0.35)).connect(gurgle)
    gurgle.connect(this.filter(ctx, 'lowpass', 4200)).connect(gain)

    this.lfo(ctx, 3.2, 0.28, gurgle.gain, 'triangle')
    this.lfo(ctx, 1.7, 220, band.frequency)
    this.lfo(ctx, 0.13, 0.1, gurgle.gain)
    this.voices.set('stream', { gain })
  }

  /** Forest: deep wind plus leaf rustle and frequent birds. */
  private createForest(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, 0.26)
    const wind = this.filter(ctx, 'lowpass', 360, 1.4)
    this.source(ctx, true).connect(wind).connect(this.gainNode(ctx, 1.1)).connect(gain)
    this.lfo(ctx, 0.035, 140, wind.frequency)

    const leaves = this.gainNode(ctx, 0.05)
    this.source(ctx)
      .connect(this.filter(ctx, 'bandpass', 3400, 0.8))
      .connect(leaves)
      .connect(gain)
    this.lfo(ctx, 0.07, 0.035, leaves.gain)
    this.voices.set('forest', { gain })
  }

  /** Fire: soft low rumble, then many small crackles. */
  private createFire(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, -0.24)
    const rumble = this.gainNode(ctx, 0.85)
    this.source(ctx, true).connect(this.filter(ctx, 'lowpass', 300, 1.1)).connect(rumble).connect(gain)
    this.source(ctx)
      .connect(this.filter(ctx, 'lowpass', 1200, 0.6))
      .connect(this.gainNode(ctx, 0.16))
      .connect(gain)
    this.lfo(ctx, 0.11, 0.16, rumble.gain)
    this.voices.set('fire', { gain })
  }

  /** Café: mid murmur with a slow room hum and far away cups. */
  private createCafe(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, 0.3)
    const murmur = this.gainNode(ctx, 0.5)
    this.source(ctx, true)
      .connect(this.filter(ctx, 'bandpass', 340, 1.3))
      .connect(murmur)
      .connect(gain)
    this.source(ctx)
      .connect(this.filter(ctx, 'bandpass', 950, 0.8))
      .connect(this.gainNode(ctx, 0.14))
      .connect(gain)
    this.source(ctx, true)
      .connect(this.filter(ctx, 'lowpass', 220, 0.9))
      .connect(this.gainNode(ctx, 0.4))
      .connect(gain)
    this.lfo(ctx, 0.07, 0.18, murmur.gain)
    this.voices.set('cafe', { gain })
  }

  /** Waves: one clear swell every ~11 seconds. */
  private createWaves(ctx: AudioContext, master: AudioNode): void {
    const gain = this.gainNode(ctx)
    const panner = ctx.createStereoPanner()
    panner.pan.value = 0
    gain.connect(panner).connect(master)

    const swell = this.gainNode(ctx, 0.42)
    const lowpass = this.filter(ctx, 'lowpass', 480, 1.3)
    this.source(ctx).connect(lowpass).connect(swell).connect(gain)

    const wash = this.gainNode(ctx, 0.05)
    this.source(ctx)
      .connect(this.filter(ctx, 'highpass', 1400, 0.6))
      .connect(wash)
      .connect(gain)

    this.lfo(ctx, 0.088, 0.34, swell.gain)
    this.lfo(ctx, 0.088, 170, lowpass.frequency)
    this.lfo(ctx, 0.088, 0.05, wash.gain)
    this.lfo(ctx, 0.021, 0.45, panner.pan)
    this.voices.set('waves', { gain })
  }

  /** Warm pad: pure tone, no noise at all. */
  private createPad(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, 0)
    const tone = this.gainNode(ctx, 0.6)
    const filter = this.filter(ctx, 'lowpass', 900, 0.4)
    filter.connect(tone).connect(gain)

    const notes = [110, 164.81, 261.63, 329.63]
    notes.forEach((frequency, index) => {
      const osc = ctx.createOscillator()
      const voiceGain = this.gainNode(ctx, index === 0 ? 0.14 : 0.085)
      osc.type = index === 0 ? 'triangle' : 'sine'
      osc.frequency.value = frequency
      osc.detune.value = (index - 1.5) * 3.5
      osc.connect(voiceGain).connect(filter)
      osc.start()
      this.lfo(ctx, 0.05 + index * 0.013, 0.03, voiceGain.gain)
    })

    this.lfo(ctx, 0.031, 160, filter.frequency)
    this.lfo(ctx, 0.043, 0.12, tone.gain)
    this.voices.set('pad', { gain })
  }

  /** Brown noise: deep and still. */
  private createBrown(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, 0)
    const body = this.gainNode(ctx, 0.9)
    this.source(ctx, true).connect(this.filter(ctx, 'lowpass', 260, 0.8)).connect(body).connect(gain)
    this.lfo(ctx, 0.045, 0.1, body.gain)
    this.voices.set('brown', { gain })
  }

  private schedule(
    id: SoundId,
    [min, range]: readonly [number, number],
    run: () => void,
  ): void {
    if (this.disposed) return
    const delay = min + Math.random() * range
    const timer = window.setTimeout(() => {
      this.timers.delete(timer)
      this.schedule(id, [min, range], run)
      if (this.isOn(id)) run()
    }, delay)
    this.timers.add(timer)
  }

  private drizzle(): void {
    const ctx = this.ctx
    const voice = this.voices.get('rain')
    if (!ctx || !voice || !this.white || !this.isOn('rain', 0.02)) return
    const at = ctx.currentTime + 0.01
    const tap = ctx.createBufferSource()
    tap.buffer = this.white
    tap.playbackRate.value = 0.9 + Math.random() * 0.8
    const env = ctx.createGain()
    const level = 0.012 + Math.random() * 0.022
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(level, at + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.03 + Math.random() * 0.04)
    tap
      .connect(this.filter(ctx, 'bandpass', 2600 + Math.random() * 3400, 1.6))
      .connect(env)
      .connect(voice.gain)
    tap.start(at)
    tap.stop(at + 0.12)
  }

  private bubble(): void {
    const ctx = this.ctx
    const voice = this.voices.get('stream')
    if (!ctx || !voice || !this.isOn('stream', 0.02)) return
    const at = ctx.currentTime + 0.02
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    const from = 420 + Math.random() * 320
    osc.type = 'sine'
    osc.frequency.setValueAtTime(from, at)
    osc.frequency.exponentialRampToValueAtTime(from * 1.9, at + 0.06)
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(0.04, at + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.1)
    osc.connect(env).connect(voice.gain)
    osc.start(at)
    osc.stop(at + 0.14)
  }

  private chirp(): void {
    const ctx = this.ctx
    const voice = this.voices.get('forest')
    if (!ctx || !voice || !this.isOn('forest', 0.02)) return
    const start = ctx.currentTime + 0.02
    const notes = 2 + Math.floor(Math.random() * 3)
    const base = 1750 + Math.random() * 850
    const falling = Math.random() > 0.5
    const pan = ctx.createStereoPanner()
    pan.pan.value = Math.random() * 0.9 - 0.45
    pan.connect(voice.gain)
    for (let i = 0; i < notes; i += 1) {
      const at = start + i * 0.12
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'sine'
      const from = base + i * 90
      osc.frequency.setValueAtTime(from, at)
      osc.frequency.exponentialRampToValueAtTime(falling ? from - 260 : from + 360, at + 0.07)
      env.gain.setValueAtTime(0.0001, at)
      env.gain.exponentialRampToValueAtTime(0.07, at + 0.014)
      env.gain.exponentialRampToValueAtTime(0.0001, at + 0.1)
      osc.connect(env).connect(pan)
      osc.start(at)
      osc.stop(at + 0.14)
    }
  }

  private crackle(): void {
    const ctx = this.ctx
    const voice = this.voices.get('fire')
    if (!ctx || !voice || !this.isOn('fire', 0.02) || !this.white) return
    const at = ctx.currentTime + 0.01
    const burst = ctx.createBufferSource()
    burst.buffer = this.white
    burst.playbackRate.value = 0.6 + Math.random() * 0.9
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.07, at + 0.008)
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.045 + Math.random() * 0.06)
    burst
      .connect(this.filter(ctx, 'bandpass', 900 + Math.random() * 2200, 1.3))
      .connect(env)
      .connect(voice.gain)
    burst.start(at)
    burst.stop(at + 0.2)
  }

  private clink(): void {
    const ctx = this.ctx
    const voice = this.voices.get('cafe')
    if (!ctx || !voice || !this.isOn('cafe', 0.03)) return
    const at = ctx.currentTime + 0.02
    const pan = ctx.createStereoPanner()
    pan.pan.value = Math.random() * 1.1 - 0.55
    pan.connect(voice.gain)
    const partials = [1860, 2480]
    partials.forEach((frequency, index) => {
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      env.gain.setValueAtTime(0.0001, at)
      env.gain.exponentialRampToValueAtTime(index === 0 ? 0.04 : 0.02, at + 0.005)
      env.gain.exponentialRampToValueAtTime(0.0001, at + 0.09)
      osc.connect(env).connect(pan)
      osc.start(at)
      osc.stop(at + 0.12)
    })
  }
}
