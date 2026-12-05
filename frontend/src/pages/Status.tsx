import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ApiError, getProgress } from '../api'
import LanguageSwitcher from '../components/LanguageSwitcher'
import LeaveButton from '../components/LeaveButton'
import { formatDate, useI18n } from '../i18n'
import { STATUSES } from '../types'
import type { RequestProgress } from '../types'

export default function Status() {
  const { t, locale } = useI18n()
  const [params] = useSearchParams()
  const [code, setCode] = useState(params.get('code') ?? '')
  const [result, setResult] = useState<RequestProgress | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.title = t('disguise.title')
  }, [t])

  const check = useCallback(async (value: string) => {
    if (!value.trim()) return
    setLoading(true)
    setMessage('')
    setResult(null)
    try {
      setResult(await getProgress(value))
    } catch (e) {
      setMessage(e instanceof ApiError && e.status === 404 ? 'status.notfound' : 'common.error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const initial = params.get('code')
    if (initial) void check(initial)
    // only on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const currentIndex = result ? STATUSES.indexOf(result.status) : -1

  return (
    <div className="page status-page">
      <header className="compass-top">
        <strong className="compass-name">Compass</strong>
        <LanguageSwitcher />
      </header>
      <LeaveButton />

      <main className="status-main">
        <h1>{t('status.title')}</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void check(code)
          }}
        >
          <label className="field">
            <span>{t('status.input')}</span>
            <input value={code} autoComplete="off" onChange={(e) => setCode(e.target.value)} />
          </label>
          <button type="submit" className="big-btn primary" disabled={loading || !code.trim()}>
            {loading ? t('common.loading') : t('status.check')}
          </button>
        </form>

        {message && <p className="error">{t(message)}</p>}

        {result && (
          <>
            <ol className="stages">
              {STATUSES.map((s, i) => (
                <li key={s} className={i < currentIndex ? 'done' : i === currentIndex ? 'current' : ''}>
                  <span className="stage-mark">{i <= currentIndex ? '✓' : ''}</span>
                  {t(`status.${s}`)}
                </li>
              ))}
            </ol>
            <h2>{t('status.history')}</h2>
            <ul className="history">
              {result.history.map((h, i) => (
                <li key={i}>
                  <strong>{t(`status.${h.status}`)}</strong>
                  <span>{formatDate(locale, new Date(h.at), { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  )
}
