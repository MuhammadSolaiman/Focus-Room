import { useCallback, useEffect, useRef, useState } from 'react'
import { AmbientEngine } from '../lib/audio'
import { BALANCED_MIX } from '../lib/storage'
import type { Preferences, SoundId } from '../lib/types'

export function useAmbientAudio(
  preferences: Preferences,
  setPreference: (patch: Partial<Preferences>) => void,
) {
  const engineRef = useRef<AmbientEngine | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  const ensure = useCallback(() => {
    if (engineRef.current) return engineRef.current
    try {
      const engine = new AmbientEngine()
      engineRef.current = engine
      return engine
    } catch {
      setError('This browser could not start the audio engine.')
      return null
    }
  }, [])

  const startAudio = useCallback(async (): Promise<boolean> => {
    const engine = ensure()
    if (!engine) return false
    const ok = await engine.resume()
    if (!ok) {
      setError('Your browser needs a click before sound can start.')
      return false
    }
    setError(null)
    setReady(true)
    return true
  }, [ensure])

  useEffect(() => {
    if (!preferences.soundOn) {
      engineRef.current?.setMaster(0)
      return
    }
    let cancelled = false
    void startAudio().then((ok) => {
      if (!ok || cancelled) return
      const engine = engineRef.current
      if (!engine) return
      engine.setVolumes(preferences.volumes)
      engine.setMaster(preferences.masterVolume)
    })
    return () => {
      cancelled = true
    }
  }, [preferences.soundOn, startAudio])

  // Some browsers block audio until the first gesture; retry quietly on it.
  useEffect(() => {
    if (!preferences.soundOn) return
    const retry = () => {
      void startAudio()
    }
    window.addEventListener('pointerdown', retry, { once: true })
    return () => window.removeEventListener('pointerdown', retry)
  }, [preferences.soundOn, startAudio])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine || !ready) return
    engine.setVolumes(preferences.volumes)
    engine.setMaster(preferences.soundOn ? preferences.masterVolume : 0)
  }, [ready, preferences.soundOn, preferences.masterVolume, preferences.volumes])

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  const toggleSound = useCallback(() => {
    const next = !preferences.soundOn
    setPreference({ soundOn: next })
    if (next) {
      void startAudio()
    } else {
      engineRef.current?.setMaster(0)
    }
  }, [preferences.soundOn, setPreference, startAudio])

  const toggleChannel = useCallback(
    (id: SoundId) => {
      const current = preferences.volumes[id]
      if (current > 0) {
        setPreference({ volumes: { ...preferences.volumes, [id]: 0 } })
        return
      }
      setPreference({
        volumes: { ...preferences.volumes, [id]: 0.35 },
        soundOn: true,
      })
      void startAudio()
    },
    [preferences.volumes, setPreference, startAudio],
  )

  const setChannelVolume = useCallback(
    (id: SoundId, volume: number) => {
      const next = Math.min(1, Math.max(0, volume))
      setPreference({
        volumes: { ...preferences.volumes, [id]: next },
        soundOn: next > 0 ? true : preferences.soundOn,
      })
      if (next > 0) void startAudio()
    },
    [preferences.soundOn, preferences.volumes, setPreference, startAudio],
  )

  const applyMix = useCallback(() => {
    setPreference({
      volumes: { ...BALANCED_MIX },
      masterVolume: 0.72,
      soundOn: true,
    })
    void startAudio()
  }, [setPreference, startAudio])

  const chime = useCallback(() => {
    const engine = engineRef.current ?? ensure()
    if (!engine) return
    void engine.resume().then((ok) => {
      if (ok) engine.chime()
    })
  }, [ensure])

  return {
    audioError: error,
    audioReady: ready,
    chime,
    toggleSound,
    toggleChannel,
    setChannelVolume,
    applyMix,
  }
}
