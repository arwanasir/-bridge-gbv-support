import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { hasAudio, playKeys, stopAudio } from '../lib/audio'
import type { AudioManifest } from '../lib/audio'
import { canSpeakAloud, speakText, stopTts } from '../lib/tts'

// A speaker button for one screen. Plays a recording when there is one for the
// language; otherwise reads the screen aloud in that language (a voice on the phone,
// or our local Amharic / Afaan Oromoo speech service). Hidden when neither exists.
// Never plays by itself.
export default function ListenButton({ keys, manifest }: { keys: string[]; manifest: AudioManifest }) {
  const { t, lang } = useI18n()
  const [playing, setPlaying] = useState(false)
  const [canSpeak, setCanSpeak] = useState(false)
  const keyId = keys.join('|')
  const recorded = hasAudio(manifest, lang, keys)

  useEffect(() => {
    // New screen or new language: stop whatever was playing.
    stopAudio()
    stopTts()
    setPlaying(false)
  }, [keyId, lang])

  useEffect(
    () => () => {
      stopAudio()
      stopTts()
    },
    []
  )

  useEffect(() => {
    let alive = true
    const check = () => canSpeakAloud(lang).then((ok) => alive && setCanSpeak(ok))
    void check()
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener('voiceschanged', check)
    return () => {
      alive = false
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.removeEventListener('voiceschanged', check)
    }
  }, [lang])

  if (!recorded && !canSpeak) return null

  async function toggle() {
    if (playing) {
      stopAudio()
      stopTts()
      setPlaying(false)
      return
    }
    setPlaying(true)
    if (recorded) {
      await playKeys(manifest, lang, keys)
      setPlaying(false)
    } else {
      await speakText(lang, keys.map((k) => t(k)).join(' '), () => setPlaying(false))
    }
  }

  return (
    <button type="button" className="listen-btn" onClick={() => void toggle()}>
      <span aria-hidden="true">{playing ? '⏹' : '🔊'}</span> {playing ? t('listen.stop') : t('listen.play')}
    </button>
  )
}
