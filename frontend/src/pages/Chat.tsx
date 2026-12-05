import { useEffect, useRef, useState } from 'react'
import { chatStatus, sendChat } from '../api'
import type { ChatMessage } from '../api'
import BackButton from '../components/BackButton'
import LeaveButton from '../components/LeaveButton'
import { useI18n } from '../i18n'
import { canSpeakAloud, speakText, stopTts } from '../lib/tts'

interface Msg extends ChatMessage {
  danger?: boolean
  contacts?: { kind: string; number: string }[]
}

// Private chat. The conversation exists only in this component's memory. It is never
// written to localStorage, sessionStorage, the address bar or our server. It disappears
// when she goes back, leaves quickly, reloads or closes the page.
export default function Chat({ onBack, onFind }: { onBack: () => void; onFind: () => void }) {
  const { t, lang } = useI18n()
  const [ai, setAi] = useState<boolean | null>(null)
  const [messages, setMessages] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [canSpeak, setCanSpeak] = useState(false)
  const [warnVoice, setWarnVoice] = useState(false)
  const [autoRead, setAutoRead] = useState(false)
  const [speaking, setSpeaking] = useState<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatStatus().then(setAi)
  }, [])

  useEffect(() => {
    let alive = true
    stopTts()
    setSpeaking(null)
    canSpeakAloud(lang).then((ok) => alive && setCanSpeak(ok))
    // Browsers load their voice list a moment after the page opens.
    const refresh = () => canSpeakAloud(lang).then((ok) => alive && setCanSpeak(ok))
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener('voiceschanged', refresh)
    return () => {
      alive = false
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.removeEventListener('voiceschanged', refresh)
    }
  }, [lang])

  // Wipe on every way out: unmount (Back), and pagehide (closing, reloading, page cache).
  useEffect(() => {
    const wipe = () => {
      abortRef.current?.abort()
      stopTts()
      setMessages([])
      setText('')
    }
    window.addEventListener('pagehide', wipe)
    return () => {
      window.removeEventListener('pagehide', wipe)
      wipe()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  function speak(i: number, content: string) {
    if (speaking === i) {
      stopTts()
      setSpeaking(null)
      return
    }
    setSpeaking(i)
    void speakText(lang, content, () => setSpeaking((cur) => (cur === i ? null : cur)))
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault()
    const content = text.trim()
    if (!content || busy) return
    const next: Msg[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setText('')
    setBusy(true)
    setError(false)
    const ctl = new AbortController()
    abortRef.current = ctl
    try {
      const r = await sendChat(lang, next.map(({ role, content: c }) => ({ role, content: c })), ctl.signal)
      if (ctl.signal.aborted) return
      setMessages((cur) => {
        const out = [...cur, { role: 'assistant' as const, content: r.reply, danger: r.danger, contacts: r.contacts }]
        if (autoRead && canSpeak) {
          setSpeaking(out.length - 1)
          void speakText(lang, r.reply, () => setSpeaking((c) => (c === out.length - 1 ? null : c)))
        }
        return out
      })
    } catch {
      if (!ctl.signal.aborted) setError(true)
    } finally {
      if (!ctl.signal.aborted) setBusy(false)
    }
  }

  function clearChat() {
    abortRef.current?.abort()
    stopTts()
    setSpeaking(null)
    setMessages([])
    setText('')
    setBusy(false)
    setError(false)
  }

  return (
    <div className="page chat-page">
      <LeaveButton />
      <div className="chat-head">
        <BackButton onClick={onBack} />
        <strong>{t('home.chat')}</strong>
      </div>

      <div className="chat-scroll">
        <div className="chat-thread">
          <div className="bubble bot">{t('chatai.hello')}</div>
          <div className="chat-warning" role="note">
            <p>🔒 {ai ? t('chatai.notice_ai') : t('chatai.notice_basic')}</p>
            <p>{t('chatai.notice_wipe')}</p>
            <p>{t('chatai.notice_name')}</p>
          </div>
          <div className="bubble bot">{t('chatai.welcome')}</div>

          {messages.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="bubble me">{m.content}</div>
            ) : (
              <div key={i} className="chat-reply">
                <div className="bubble bot">{m.content}</div>
                {canSpeak && (
                  <button type="button" className="speak-btn small-speak" onClick={() => speak(i, m.content)}>
                    {speaking === i ? `⏹ ${t('chatai.stop')}` : `🔊 ${t('chatai.read')}`}
                  </button>
                )}
                {m.contacts && m.contacts.length > 0 && (
                  <div className="contact-card">
                    {m.contacts.map((c) => (
                      <a key={c.number} className="contact-call" href={`tel:${c.number}`}>
                        <span aria-hidden="true">{c.kind === 'ambulance' ? '🚑' : c.kind === 'fire' ? '🚒' : '🚓'}</span>
                        <span>{t(`emergency.${c.kind}`)}</span>
                        <strong>{c.number}</strong>
                      </a>
                    ))}
                  </div>
                )}
                {m.danger && !(m.contacts && m.contacts.length > 0) && (
                  <div className="alert-box">
                    <p>{t('chatai.danger')}</p>
                    <div className="call-row">
                      <a className="call-btn danger" href="tel:991">991</a>
                      <a className="call-btn danger" href="tel:7711">7711</a>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
          {busy && <div className="bubble bot typing" role="status" aria-label={t('chatai.thinking')}><i /><i /><i /></div>}
          {error && <p className="error" role="alert">{t('chatai.error')}</p>}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="chat-dock">
        {warnVoice && !autoRead && (
          <div className="alert-box listen-warn">
            <p>🎧 {t('listen.warning')}</p>
            <button
              type="button"
              className="big-btn primary"
              onClick={() => {
                setAutoRead(true)
                setWarnVoice(false)
              }}
            >
              {t('listen.continue')}
            </button>
          </div>
        )}
        <div className="chip-row chat-tools">
          {canSpeak && !autoRead && !warnVoice && (
            <button type="button" className="chip-btn" onClick={() => setWarnVoice(true)}>🎧 {t('chatai.autoread')}</button>
          )}
          {autoRead && <span className="muted">🎧 {t('chatai.autoread_on')}</span>}
          {messages.length > 0 && (
            <button type="button" className="chip-btn" onClick={clearChat}>{t('chatai.clear')}</button>
          )}
          <button type="button" className="chip-btn" onClick={onFind}>{t('chatai.find')}</button>
        </div>
        <form className="composer" onSubmit={send}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void send()
              }
            }}
            placeholder={t('chatai.placeholder')}
            aria-label={t('chatai.placeholder')}
            rows={1}
            maxLength={1500}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            disabled={busy}
          />
          <button type="submit" className="send-btn" aria-label={t('chatai.send')} disabled={busy || !text.trim()}>↑</button>
        </form>
        <p className="muted chat-foot">{t('chatai.footer')}</p>
      </div>
    </div>
  )
}
