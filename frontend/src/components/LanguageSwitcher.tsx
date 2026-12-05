import { useI18n } from '../i18n'
import type { Lang } from '../i18n'

const LANGS: { code: Lang; labelKey: string; fallback: string }[] = [
  { code: 'am', labelKey: 'lang.am', fallback: 'አማርኛ' },
  { code: 'en', labelKey: 'lang.en', fallback: 'English' },
  { code: 'om', labelKey: 'lang.om', fallback: 'Afaan Oromoo' },
]

export default function LanguageSwitcher() {
  const { t, lang, setLang } = useI18n()
  return (
    <div className="lang-switcher" role="group" aria-label={t('lang.label')}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          className={lang === l.code ? 'lang-btn active' : 'lang-btn'}
          onClick={() => setLang(l.code)}
        >
          {t(l.labelKey) === l.labelKey ? l.fallback : t(l.labelKey)}
        </button>
      ))}
    </div>
  )
}
