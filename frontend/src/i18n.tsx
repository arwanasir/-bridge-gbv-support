import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import en from '../../content/locales/en.json'
import am from '../../content/locales/am.json'
import om from '../../content/locales/om.json'

export type Lang = 'en' | 'am' | 'om'
export const DEFAULT_LANG: Lang = 'am' // change to 'en' to make English the default

const dictionaries: Record<Lang, Record<string, string>> = { en, am, om }

function readSavedLang(): Lang {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'am' || saved === 'om') return saved
  } catch {
    // storage may be blocked: use the default
  }
  return DEFAULT_LANG
}

interface I18n {
  t: (key: string) => string
  lang: Lang
  setLang: (lang: Lang) => void
  locale: string
}

const I18nContext = createContext<I18n | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readSavedLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem('lang', next)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback(
    (key: string) => dictionaries[lang][key] || dictionaries.en[key] || key,
    [lang]
  )

  const value = useMemo<I18n>(() => ({ t, lang, setLang, locale: lang }), [t, lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside LanguageProvider')
  return ctx
}

// Picks the text in the current language, falling back to English.
export function pick(text: { en: string; am?: string; om?: string } | null | undefined, lang: Lang): string {
  if (!text) return ''
  return text[lang] || text.en
}

// Intl formatting that never crashes: falls back to English if the locale is not supported.
export function formatDate(locale: string, date: Date, options: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(locale, options).format(date)
  } catch {
    return new Intl.DateTimeFormat('en', options).format(date)
  }
}
