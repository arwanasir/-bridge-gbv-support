import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createRequest, getServices } from '../api'
import LanguageSwitcher from '../components/LanguageSwitcher'
import LeaveButton from '../components/LeaveButton'
import { pick, useI18n } from '../i18n'
import { NEEDS } from '../types'
import type { ContactMethod, ContactTime, Need, Service, Urgency } from '../types'

type Step = 'intro' | 'safe' | 'unsafe' | 'danger' | 'needs' | 'plan' | 'contact' | 'done'
interface Bubble {
  from: 'bot' | 'me' | 'alert'
  keys: string[]
}

const NEED_ICONS: Record<Need, string> = {
  health: '🏥',
  psychosocial: '💬',
  legal: '⚖️',
  safety: '🏠',
}

const HOTLINES = [
  { key: 'hotline.police', number: '991' },
  { key: 'hotline.ewla', number: '7711' },
  { key: 'hotline.msi', number: '8844' },
  { key: 'hotline.elida', number: '9043' },
  { key: 'hotline.trafficking', number: '8797' },
]

const INITIAL: Bubble[] = ['chat.hello', 'chat.ai_note', 'chat.p1', 'chat.p2', 'chat.p3'].map((k) => ({
  from: 'bot',
  keys: [k],
}))

export default function Compass() {
  const { t, lang } = useI18n()
  const [step, setStep] = useState<Step>('intro')
  const [bubbles, setBubbles] = useState<Bubble[]>(INITIAL)
  const [urgency, setUrgency] = useState<Urgency>('normal')
  const [needs, setNeeds] = useState<Need[]>([])
  const [services, setServices] = useState<Service[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [service, setService] = useState<Service | null>(null)
  const [method, setMethod] = useState<ContactMethod>('sms')
  const [time, setTime] = useState<ContactTime>('morning')
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState(false)
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = t('disguise.title')
  }, [t])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [step, bubbles.length, services, code])

  useEffect(() => {
    if (step !== 'plan') return
    let cancelled = false
    setServices(null)
    setLoadError(false)
    getServices(needs)
      .then((s) => {
        if (!cancelled) setServices(s)
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
    return () => {
      cancelled = true
    }
  }, [step, needs])

  function add(...next: Bubble[]) {
    setBubbles((prev) => [...prev, ...next])
  }

  function understand() {
    add({ from: 'me', keys: ['common.understand'] }, { from: 'bot', keys: ['chat.safe_q'] })
    setStep('safe')
  }

  function answerSafe(safe: boolean) {
    if (!safe) {
      add(
        { from: 'me', keys: ['common.no'] },
        { from: 'bot', keys: ['unsafe.title'] },
        { from: 'bot', keys: ['unsafe.body'] }
      )
      setStep('unsafe')
      return
    }
    add({ from: 'me', keys: ['common.yes'] }, { from: 'bot', keys: ['danger.title'] })
    setStep('danger')
  }

  function answerDanger(inDanger: boolean) {
    setUrgency(inDanger ? 'urgent' : 'normal')
    const next: Bubble[] = [{ from: 'me', keys: [inDanger ? 'common.yes' : 'common.no'] }]
    if (inDanger) next.push({ from: 'alert', keys: ['danger.alert'] })
    next.push({ from: 'bot', keys: ['needs.title', 'needs.sub'] })
    add(...next)
    setStep('needs')
  }

  function toggleNeed(n: Need) {
    setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]))
  }

  function needsDone() {
    // keep the same order as the buttons
    const ordered = NEEDS.filter((n) => needs.includes(n))
    setNeeds(ordered)
    add({ from: 'me', keys: ordered.map((n) => `need.${n}`) }, { from: 'bot', keys: ['plan.intro'] })
    setStep('plan')
  }

  function chooseService(s: Service) {
    setService(s)
    add({ from: 'me', keys: ['plan.request'] }, { from: 'bot', keys: ['contact.intro'] })
    setStep('contact')
  }

  const phoneTooShort = method !== 'none' && phone.trim().length < 7
  const formValid = consent && !phoneTooShort

  async function send() {
    if (!formValid || sending) return
    setSending(true)
    setSendError(false)
    try {
      const result = await createRequest({
        needs,
        urgency,
        serviceId: service ? service.id : null,
        contactMethod: method,
        contactTime: method === 'none' ? null : time,
        phone: method === 'none' ? '' : phone.trim(),
        consent: true,
      })
      setCode(result.code)
      add({ from: 'bot', keys: ['done.title'] })
      setStep('done')
    } catch {
      setSendError(true)
    } finally {
      setSending(false)
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard may be blocked: the code is still visible on screen
    }
  }

  return (
    <div className="page compass-page">
      <header className="compass-top">
        <strong className="compass-name">Compass</strong>
        <LanguageSwitcher />
      </header>
      <LeaveButton />

      <main className="chat">
        {bubbles.map((b, i) =>
          b.from === 'alert' ? (
            <div key={i} className="alert-box">
              <p>{b.keys.map((k) => t(k)).join(' ')}</p>
              <div className="call-row">
                <a className="call-btn danger" href="tel:991">991</a>
                <a className="call-btn danger" href="tel:7711">7711</a>
              </div>
            </div>
          ) : (
            <div key={i} className={b.from === 'bot' ? 'bubble bot' : 'bubble me'}>
              {b.from === 'bot' ? b.keys.map((k) => t(k)).join(' ') : b.keys.map((k) => t(k)).join(', ')}
            </div>
          )
        )}

        <div className="controls">
          {step === 'intro' && (
            <button type="button" className="big-btn primary" onClick={understand}>
              {t('common.understand')}
            </button>
          )}

          {step === 'safe' && (
            <div className="btn-row">
              <button type="button" className="big-btn primary" onClick={() => answerSafe(true)}>{t('common.yes')}</button>
              <button type="button" className="big-btn" onClick={() => answerSafe(false)}>{t('common.no')}</button>
            </div>
          )}

          {step === 'danger' && (
            <div className="btn-row">
              <button type="button" className="big-btn danger" onClick={() => answerDanger(true)}>{t('common.yes')}</button>
              <button type="button" className="big-btn primary" onClick={() => answerDanger(false)}>{t('common.no')}</button>
            </div>
          )}

          {step === 'needs' && (
            <>
              <div className="need-grid">
                {NEEDS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={needs.includes(n) ? 'need-btn on' : 'need-btn'}
                    aria-pressed={needs.includes(n)}
                    onClick={() => toggleNeed(n)}
                  >
                    <span className="need-icon" aria-hidden="true">{NEED_ICONS[n]}</span>
                    {t(`need.${n}`)}
                  </button>
                ))}
              </div>
              <button type="button" className="big-btn primary" disabled={needs.length === 0} onClick={needsDone}>
                {t('common.done')}
              </button>
            </>
          )}

          {step === 'plan' && (
            <>
              {services === null && !loadError && <p className="muted">{t('common.loading')}</p>}
              {loadError && <p className="error">{t('common.error')}</p>}
              {services !== null && services.length === 0 && <p className="muted">{t('plan.none')}</p>}
              {services?.map((s) => (
                <article key={s.id} className="service-card">
                  <h3>{pick(s.name, lang)}</h3>
                  <p>{pick(s.area, lang)}</p>
                  <p>{t('plan.hours')}: {pick(s.hours, lang)}</p>
                  <p><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></p>
                  <small>{t('plan.verified')}: {s.lastVerified}</small>
                  <button type="button" className="big-btn primary" onClick={() => chooseService(s)}>
                    {t('plan.request')}
                  </button>
                </article>
              ))}
              <h3 className="hotline-title">{t('hotline.title')}</h3>
              <div className="hotlines">
                {HOTLINES.map((h) => (
                  <a key={h.key} className="call-btn" href={`tel:${h.number}`}>
                    {t(h.key)} <strong>{h.number}</strong>
                  </a>
                ))}
              </div>
            </>
          )}

          {step === 'contact' && (
            <form
              className="contact-form"
              onSubmit={(e) => {
                e.preventDefault()
                void send()
              }}
            >
              <fieldset>
                <legend>{t('contact.method')}</legend>
                {(['sms', 'call', 'none'] as ContactMethod[]).map((m) => (
                  <label key={m} className="radio-row">
                    <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} />
                    {t(`contact.${m}`)}
                  </label>
                ))}
              </fieldset>

              {method !== 'none' && (
                <>
                  <fieldset>
                    <legend>{t('contact.time')}</legend>
                    {(['morning', 'afternoon', 'evening'] as ContactTime[]).map((x) => (
                      <label key={x} className="radio-row">
                        <input type="radio" name="time" checked={time === x} onChange={() => setTime(x)} />
                        {t(`contact.${x}`)}
                      </label>
                    ))}
                  </fieldset>
                  <label className="field">
                    <span>{t('contact.phone')}</span>
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="off"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>
                  {phoneTooShort && phone.length > 0 && <p className="error">{t('contact.phone_required')}</p>}
                </>
              )}

              <label className="radio-row consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                {t('contact.consent')}
              </label>

              {sendError && <p className="error">{t('common.error')}</p>}
              <button type="submit" className="big-btn primary" disabled={!formValid || sending}>
                {sending ? t('common.loading') : t('common.send')}
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="done-box">
              <p className="muted">{t('done.code')}</p>
              <p className="code-big">{code}</p>
              <button type="button" className="big-btn" onClick={() => void copyCode()}>
                {copied ? t('done.copied') : t('done.copy')}
              </button>
              <p>{t('done.hint')}</p>
              <Link className="big-btn primary link-btn" to={`/status?code=${encodeURIComponent(code)}`}>
                {t('done.status_link')}
              </Link>
              <p className="muted">{t('done.leave_tip')}</p>
            </div>
          )}
        </div>
        <div ref={bottomRef} />
      </main>
    </div>
  )
}
