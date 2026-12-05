import { useEffect } from 'react'
import { useI18n } from '../i18n'
import LeaveButton from '../components/LeaveButton'

// The first private screen: a short welcome and the three things she can do.
// Each choice opens its own page.
export default function Home({ onFind, onChat, onStatus }: { onFind: () => void; onChat: () => void; onStatus: () => void }) {
  const { t } = useI18n()

  useEffect(() => {
    document.title = t('disguise.title')
  }, [t])

  return (
    <div className="page compass-page">
      <LeaveButton />
      <section className="hero">
        <span className="hero-mark" aria-hidden="true">✿</span>
        <h1>{t('home.title')}</h1>
        <p>{t('home.lead')}</p>
      </section>

      <div className="tiles">
        <button type="button" className="tile primary" onClick={onFind}>
          <span className="tile-icon" aria-hidden="true">🧭</span>
          <strong>{t('home.find')}</strong>
          <span>{t('home.find_sub')}</span>
        </button>
        <button type="button" className="tile" onClick={onChat}>
          <span className="tile-icon" aria-hidden="true">💬</span>
          <strong>{t('home.chat')}</strong>
          <span>{t('home.chat_sub')}</span>
        </button>
        <button type="button" className="tile" onClick={onStatus}>
          <span className="tile-icon" aria-hidden="true">🔎</span>
          <strong>{t('home.status')}</strong>
          <span>{t('home.status_sub')}</span>
        </button>
      </div>
      <p className="muted hero-note">🔒 {t('home.privacy')}</p>
    </div>
  )
}
