import type { ReactNode } from 'react'
import { useI18n } from '../i18n'
import LanguageSwitcher from './LanguageSwitcher'

export type NavTarget = 'home' | 'help' | 'chat' | 'status'

// Emergency numbers (Ethiopia). Police 991 and the support lines come from the hackathon
// material; ambulance 907 and fire 939 are the usual public numbers and should be
// confirmed before real use.
export const EMERGENCY = [
  { key: 'emergency.police', number: '991', icon: '🚓' },
  { key: 'emergency.ambulance', number: '907', icon: '🚑' },
  { key: 'emergency.fire', number: '939', icon: '🚒' },
]
export const SUPPORT_LINES = [
  { key: 'hotline.ewla', number: '7711' },
  { key: 'hotline.msi', number: '8844' },
  { key: 'hotline.elida', number: '9043' },
  { key: 'hotline.trafficking', number: '8797' },
]

const ITEMS: { id: NavTarget; icon: string; key: string }[] = [
  { id: 'home', icon: '🏠', key: 'nav.home' },
  { id: 'help', icon: '🧭', key: 'nav.help' },
  { id: 'chat', icon: '💬', key: 'nav.chat' },
  { id: 'status', icon: '🔎', key: 'nav.status' },
]

// Frame for the private screens: sidebar on wide screens, a slide-in menu on phones.
export default function Shell({
  current,
  onNav,
  open,
  setOpen,
  children,
}: {
  current: NavTarget
  onNav: (to: NavTarget) => void
  open: boolean
  setOpen: (v: boolean) => void
  children: ReactNode
}) {
  const { t } = useI18n()

  return (
    <div className="shell">
      <div className="topbar">
        <button type="button" className="menu-btn" aria-label={t('nav.menu')} aria-expanded={open} onClick={() => setOpen(!open)}>
          ☰
        </button>
        <strong className="compass-name">Compass</strong>
      </div>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={open ? 'sidebar open' : 'sidebar'} aria-label={t('nav.menu')}>
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">✿</span>
          <strong>Compass</strong>
          <button type="button" className="side-close" aria-label={t('nav.close')} onClick={() => setOpen(false)}>✕</button>
        </div>

        <nav className="side-nav">
          {ITEMS.map((it) => (
            <button
              key={it.id}
              type="button"
              className={current === it.id ? 'side-item on' : 'side-item'}
              aria-current={current === it.id ? 'page' : undefined}
              onClick={() => {
                setOpen(false)
                onNav(it.id)
              }}
            >
              <span aria-hidden="true">{it.icon}</span> {t(it.key)}
            </button>
          ))}
        </nav>

        <section className="side-emergency" id="emergency">
          <h2>{t('emergency.title')}</h2>
          {EMERGENCY.map((e) => (
            <a key={e.number} className="emg-row" href={`tel:${e.number}`}>
              <span aria-hidden="true">{e.icon}</span>
              <span>{t(e.key)}</span>
              <strong>{e.number}</strong>
            </a>
          ))}
          <h3>{t('emergency.support')}</h3>
          {SUPPORT_LINES.map((e) => (
            <a key={e.number} className="emg-row soft" href={`tel:${e.number}`}>
              <span aria-hidden="true">📞</span>
              <span>{t(e.key)}</span>
              <strong>{e.number}</strong>
            </a>
          ))}
        </section>

        <div className="side-foot">
          <LanguageSwitcher />
          <p className="muted">{t('nav.privacy')}</p>
        </div>
      </aside>

      <div className="shell-main">{children}</div>
    </div>
  )
}
