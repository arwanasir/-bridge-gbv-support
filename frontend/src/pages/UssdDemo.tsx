import { useState } from 'react'
import { createRequest, getServices } from '../api'
import { pick, useI18n } from '../i18n'
import { NEEDS } from '../types'
import type { ContactMethod, Need, Service } from '../types'

type Stage = 'danger' | 'needs' | 'service' | 'contact' | 'phone' | 'consent' | 'done' | 'cancel'

// A phone-menu (USSD/SMS style) version of the guide, for phones without internet.
export default function UssdDemo() {
  const { t, lang } = useI18n()
  const [stage, setStage] = useState<Stage>('danger')
  const [input, setInput] = useState('')
  const [needs, setNeeds] = useState<Need[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [service, setService] = useState<Service | null>(null)
  const [method, setMethod] = useState<ContactMethod>('none')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [warn, setWarn] = useState<'' | 'ussd.invalid' | 'ussd.error'>('')
  const [busy, setBusy] = useState(false)

  const needLines = NEEDS.map((n, i) => `${i + 1} ${t(`need.${n}`)}`).join('\n')

  function screen(): string {
    switch (stage) {
      case 'danger': return t('ussd.danger')
      case 'needs': return `${t('ussd.needs')}\n${needLines}`
      case 'service':
        return `${t('ussd.service')}\n${services.map((s, i) => `${i + 1} ${pick(s.name, lang)}`).join('\n')}\n0 -`
      case 'contact': return t('ussd.contact')
      case 'phone': return t('ussd.phone')
      case 'consent': return t('ussd.consent')
      case 'done': return `${t('ussd.done')} ${code}\n${t('done.hint')}`
      case 'cancel': return t('ussd.cancel')
    }
  }

  function restart() {
    setStage('danger'); setInput(''); setNeeds([]); setServices([]); setService(null)
    setMethod('none'); setPhone(''); setCode(''); setWarn('')
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const v = input.trim()
    setInput('')
    setWarn('')
    if (stage === 'danger') {
      if (v === '1') setStage('needs'); else setWarn('ussd.invalid')
    } else if (stage === 'needs') {
      const picked = [...new Set(v.split(/[ ,]+/).map((x) => NEEDS[Number(x) - 1]).filter(Boolean))] as Need[]
      if (picked.length === 0) return setWarn('ussd.invalid')
      setNeeds(picked)
      setServices(await getServices(picked))
      setStage('service')
    } else if (stage === 'service') {
      const n = Number(v)
      if (v === '0') setService(null)
      else if (n >= 1 && n <= services.length) setService(services[n - 1]!)
      else return setWarn('ussd.invalid')
      setStage('contact')
    } else if (stage === 'contact') {
      if (v === '1') { setMethod('sms'); setStage('phone') }
      else if (v === '2') { setMethod('call'); setStage('phone') }
      else if (v === '3') { setMethod('none'); setStage('consent') }
      else setWarn('ussd.invalid')
    } else if (stage === 'phone') {
      if (v.replace(/\D/g, '').length < 7) return setWarn('ussd.invalid')
      setPhone(v)
      setStage('consent')
    } else if (stage === 'consent') {
      if (v === '2') return setStage('cancel')
      if (v !== '1') return setWarn('ussd.invalid')
      setBusy(true)
      try {
        const r = await createRequest({
          needs, urgency: 'normal', serviceId: service?.id ?? null,
          contactMethod: method, contactTime: null, phone, consent: true,
        })
        setCode(r.code)
        setStage('done')
      } catch {
        setWarn('ussd.error')
      } finally {
        setBusy(false)
      }
    }
  }

  const finished = stage === 'done' || stage === 'cancel'

  return (
    <main className="page ussd-page">
      <h1>{t('ussd.title')}</h1>
      <p className="muted">{t('ussd.note')}</p>
      <div className="phone-frame">
        <pre className="phone-screen">{screen()}</pre>
        {warn && <p className="error">{t(warn)}</p>}
        {finished ? (
          <button type="button" className="big-btn" onClick={restart}>{t('ussd.restart')}</button>
        ) : (
          <form onSubmit={(e) => void submit(e)}>
            <input value={input} onChange={(e) => setInput(e.target.value)} inputMode="numeric" autoComplete="off" aria-label={t('ussd.send')} />
            <button type="submit" className="big-btn primary" disabled={busy || !input.trim()}>{t('ussd.send')}</button>
          </form>
        )}
      </div>
    </main>
  )
}
