import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { listenOnce, stopSpeech } from '../lib/speech'

// Press, speak one short phrase, and the words are handed to the screen.
// The sound is never stored. Stops when the screen changes or the page closes.
export default function SpeakButton({ onText, resetKey }: { onText: (text: string) => void; resetKey: string }) {
  const { t, lang } = useI18n()
  const [listening, setListening] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    stopSpeech()
    setListening(false)
    setMsg('')
  }, [resetKey, lang])

  useEffect(() => () => stopSpeech(), [])

  function toggle() {
    if (listening) {
      stopSpeech()
      setListening(false)
      return
    }
    setMsg('')
    setListening(true)
    listenOnce(lang, (r) => {
      setListening(false)
      if (r.text) {
        setMsg(`${t('speak.heard')} ${r.text}`)
        onText(r.text)
      } else if (r.error === 'language-not-supported' || r.error === 'unsupported') {
        setMsg(t('speak.unsupported'))
      } else if (r.error === 'not-allowed' || r.error === 'service-not-allowed') {
        setMsg(t('speak.denied'))
      } else if (r.error !== 'aborted') {
        setMsg(t('speak.nothing'))
      }
    })
  }

  return (
    <div className="speak-box">
      <button type="button" className={listening ? 'speak-btn on' : 'speak-btn'} onClick={toggle}>
        <span aria-hidden="true">🎤</span> {listening ? t('speak.listening') : t('speak.press')}
      </button>
      {msg && <p className="muted" role="status">{msg}</p>}
    </div>
  )
}
