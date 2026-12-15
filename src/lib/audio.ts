import { SOUND_IDS, type SoundId } from './types'

type Voice = {
  gain: GainNode
}

type Recording = {
  ogg?: string
  mp3?: string
  pan: number
}

/**
 * Real CC0 recordings, bundled in public/sounds. Six sounds come from the
 * SpritePilot ambient pack (CC0), and the café murmur comes from Mildly
 * Useless (CC0). The warm pad and brown noise are made live with the
 * Web Audio API. Every sound has its own source, so they never blur together.
 * Files load once from the app itself. No third party server is called.
 */
const RECORDINGS: Partial<Record<SoundId, Recording>> = {
  rain: { ogg: 'rain.ogg', mp3: 'rain.mp3', pan: -0.14 },
  stream: { ogg: 'river.ogg', mp3: 'river.mp3', pan: 0.14 },
  forest: { ogg: 'forest.ogg', mp3: 'forest.mp3', pan: 0.24 },
  fire: { ogg: 'campfire.ogg', mp3: 'campfire.mp3', pan: -0.22 },
  cafe: { ogg: 'cafe.ogg', mp3: 'cafe.mp3', pan: 0.26 },
  waves: { ogg: 'ocean.ogg', mp3: 'ocean.mp3', pan: 0 },
}

const BASE = import.meta.env.BASE_URL
/** Every recording is trimmed to the same loudness before the sliders touch it. */
const TARGET_RMS = 0.16

function trimFor(buffer: AudioBuffer): number {
  let sum = 0
  let count = 0
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < data.length; i += 8) {
      sum += data[i] * data[i]
      count += 1
    }
  }
  const rms = count > 0 ? Math.sqrt(sum / count) : 0
  if (!rms) return 1
  return Math.min(4, Math.max(0.25, TARGET_RMS / rms))
}

/**
 * A light compressor keeps the mix clean when many layers play together.
 * Recorded loops are decoded once and looped without a gap. Pad and brown
 * noise are built from oscillators and filtered noise.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private voices = new Map<SoundId, Voice>()
  private levels: Record<SoundId, number> = SOUND_IDS.reduce(
    (acc, id) => ({ ...acc, [id]: 0 }),
    {} as Record<SoundId, number>,
  )
  private trims: Partial<Record<SoundId, number>> = {}
  private buffers = new Map<SoundId, AudioBuffer>()
  private loading = new Map<SoundId, Promise<AudioBuffer | null>>()
  private sources = new Map<SoundId, AudioBufferSourceNode>()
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
      if (ctx.state !== 'running') return false
      this.prefetch()
      return true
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
      this.applyGain(id)
      const value = volumes[id] ?? 0
      if (value > 0.001 && RECORDINGS[id]) void this.activate(id)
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
    for (const source of this.sources.values()) {
      try {
        source.stop()
      } catch {
        // Already stopped.
      }
    }
    this.sources.clear()
    this.buffers.clear()
    this.loading.clear()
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

    for (const id of SOUND_IDS) {
      const rec = RECORDINGS[id]
      if (!rec) continue
      const gain = this.channel(ctx, master, rec.pan)
      gain.gain.value = 0
      this.voices.set(id, { gain })
    }

    this.createPad(ctx, master)
    this.createBrown(ctx, master)
  }

  private prefetch(): void {
    for (const id of Object.keys(RECORDINGS) as SoundId[]) {
      void this.loadBuffer(id)
    }
  }

  private loadBuffer(id: SoundId): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(id)
    if (cached) return Promise.resolve(cached)
    const pending = this.loading.get(id)
    if (pending) return pending
    const rec = RECORDINGS[id]
    const ctx = this.ctx
    if (!rec || !ctx) return Promise.resolve(null)

    const urls = [rec.ogg, rec.mp3]
      .filter((name): name is string => Boolean(name))
      .map((name) => `${BASE}sounds/${name}`)

    const task = (async (): Promise<AudioBuffer | null> => {
      for (const url of urls) {
        try {
          const res = await fetch(url)
          if (!res.ok) continue
          const data = await res.arrayBuffer()
          const buffer = await ctx.decodeAudioData(data)
          this.buffers.set(id, buffer)
          this.trims[id] = trimFor(buffer)
          return buffer
        } catch {
          // Try the next format (Ogg, then MP3).
        }
      }
      return null
    })()

    this.loading.set(id, task)
    void task.then(() => {
      this.loading.delete(id)
    })
    return task
  }

  private async activate(id: SoundId): Promise<void> {
    if (this.sources.has(id) || this.disposed) return
    if (!RECORDINGS[id]) return
    const buffer = await this.loadBuffer(id)
    const ctx = this.ctx
    const voice = this.voices.get(id)
    if (!buffer || !ctx || !voice || this.disposed || this.sources.has(id)) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.connect(voice.gain)
    source.start(0, Math.random() * buffer.duration)
    this.sources.set(id, source)
    this.applyGain(id)
  }

  private applyGain(id: SoundId): void {
    const ctx = this.ctx
    const voice = this.voices.get(id)
    if (!ctx || !voice) return
    const value = this.levels[id] ?? 0
    if (value <= 0.001) {
      voice.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.2)
      return
    }
    const trim = this.trims[id] ?? 1
    const target = Math.pow(value, 1.6) * 0.55 * trim
    voice.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.25)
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

  /** Warm pad: a slow, soft chord, made with oscillators. */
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

  /** Brown noise: deep and still, made with filtered noise. */
  private createBrown(ctx: AudioContext, master: AudioNode): void {
    const gain = this.channel(ctx, master, 0)
    const body = this.gainNode(ctx, 0.9)
    this.source(ctx, true).connect(this.filter(ctx, 'lowpass', 260, 0.8)).connect(body).connect(gain)
    this.lfo(ctx, 0.045, 0.1, body.gain)
    this.voices.set('brown', { gain })
  }
}
