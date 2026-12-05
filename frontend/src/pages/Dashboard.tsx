import { useCallback, useEffect, useState } from 'react'
import { ApiError, getDashboardRequests, getDashboardStats, updateStatus } from '../api'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { formatDate, pick, useI18n } from '../i18n'
import { NEEDS, STATUSES } from '../types'
import type { DashboardRequest, DashboardStats, Status } from '../types'

export default function Dashboard() {
  const { t, lang, locale } = useI18n()
  const [pinInput, setPinInput] = useState('')
  const [pin, setPin] = useState('') // kept only in memory
  const [wrongPin, setWrongPin] = useState(false)
  const [need, setNeed] = useState('')
  const [rows, setRows] = useState<DashboardRequest[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    document.title = t('dash.title')
  }, [t])

  const load = useCallback(async () => {
    if (!pin) return
    try {
      const [r, s] = await Promise.all([getDashboardRequests(pin, need), getDashboardStats(pin)])
      setRows(r)
      setStats(s)
      setError(false)
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setPin('')
        setWrongPin(true)
      } else {
        setError(true)
      }
    }
  }, [pin, need])

  useEffect(() => {
    if (!pin) return
    void load()
    const id = window.setInterval(() => void load(), 5000)
    return () => window.clearInterval(id)
  }, [pin, load])

  async function openDashboard(e: React.FormEvent) {
    e.preventDefault()
    setWrongPin(false)
    try {
      await getDashboardStats(pinInput)
      setPin(pinInput)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setWrongPin(true)
      else setError(true)
    }
  }

  async function changeStatus(code: string, status: Status) {
    try {
      await updateStatus(pin, code, status)
      await load()
    } catch {
      setError(true)
    }
  }

  if (!pin) {
    return (
      <div className="page dash-page">
        <header className="compass-top">
          <strong className="compass-name">{t('dash.title')}</strong>
          <LanguageSwitcher />
        </header>
        <main className="pin-box">
          <form onSubmit={(e) => void openDashboard(e)}>
            <label className="field">
              <span>{t('dash.pin')}</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
              />
            </label>
            {wrongPin && <p className="error">{t('dash.wrongpin')}</p>}
            {error && <p className="error">{t('common.error')}</p>}
            <button type="submit" className="big-btn primary" disabled={!pinInput}>
              {t('dash.open')}
            </button>
          </form>
        </main>
      </div>
    )
  }

  return (
    <div className="page dash-page wide">
      <header className="compass-top">
        <strong className="compass-name">{t('dash.title')}</strong>
        <LanguageSwitcher />
      </header>

      <main>
        {stats && (
          <section className="stat-cards">
            <div className="card stat">
              <small>{t('dash.total')}</small>
              <strong>{stats.total}</strong>
            </div>
            <div className="card stat">
              <small>{t('dash.by_status')}</small>
              <ul>
                {STATUSES.map((s) => (
                  <li key={s}>{t(`status.${s}`)}: <b>{stats.byStatus[s]}</b></li>
                ))}
              </ul>
            </div>
            <div className="card stat">
              <small>{t('dash.by_need')}</small>
              <ul>
                {NEEDS.map((n) => (
                  <li key={n}>{t(`need.${n}`)}: <b>{stats.byNeed[n]}</b></li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <div className="dash-tools">
          <select value={need} onChange={(e) => setNeed(e.target.value)} aria-label={t('dash.need')}>
            <option value="">{t('dash.filter_all')}</option>
            {NEEDS.map((n) => (
              <option key={n} value={n}>{t(`need.${n}`)}</option>
            ))}
          </select>
          <button type="button" className="big-btn small" onClick={() => void load()}>
            {t('dash.refresh')}
          </button>
        </div>
        {error && <p className="error">{t('common.error')}</p>}

        {rows.length === 0 ? (
          <p className="muted">{t('dash.no_requests')}</p>
        ) : (
          <div className="table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>{t('dash.code')}</th>
                  <th>{t('dash.need')}</th>
                  <th>{t('dash.service')}</th>
                  <th>{t('dash.urgency')}</th>
                  <th>{t('dash.contact')}</th>
                  <th>{t('dash.status')}</th>
                  <th>{t('dash.time')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code} className={r.urgency === 'urgent' ? 'urgent' : ''}>
                    <td data-label={t('dash.code')}><b>{r.code}</b></td>
                    <td data-label={t('dash.need')}>{r.needs.map((n) => t(`need.${n}`)).join(', ')}</td>
                    <td data-label={t('dash.service')}>{pick(r.serviceName, lang)}</td>
                    <td data-label={t('dash.urgency')}>
                      {r.urgency === 'urgent' ? `⚠ ${t('dash.urgent')}` : t('dash.normal')}
                    </td>
                    <td data-label={t('dash.contact')}>
                      {t(`contact.${r.contactMethod}`)}
                      {r.contactTime ? `, ${t(`contact.${r.contactTime}`)}` : ''}
                      {r.phone ? ` · ${r.phone}` : ''}
                    </td>
                    <td data-label={t('dash.status')}>
                      <select
                        value={r.status}
                        onChange={(e) => void changeStatus(r.code, e.target.value as Status)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{t(`status.${s}`)}</option>
                        ))}
                      </select>
                    </td>
                    <td data-label={t('dash.time')}>
                      {formatDate(locale, new Date(r.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
