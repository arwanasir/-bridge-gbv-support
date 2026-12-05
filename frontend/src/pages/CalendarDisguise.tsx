import { useEffect, useMemo, useRef, useState } from 'react'
import { formatDate, useI18n } from '../i18n'

// Fixed fake cycle data (nothing here is saved or real).
const DAY_MS = 86_400_000
const CYCLE_LENGTH = 28
const PERIOD_LENGTH = 5
const FERTILE_FROM = 11
const FERTILE_TO = 16
const DAYS_SINCE_PERIOD_START = 9

const SYMPTOMS = ['cramps', 'headache', 'tired', 'mood', 'fine'] as const
type Symptom = (typeof SYMPTOMS)[number]

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function dayDiff(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)
}

function cycleDayOf(lastStart: Date, d: Date): number {
  const diff = dayDiff(lastStart, d)
  return ((diff % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH + 1
}

export default function CalendarDisguise({ onUnlock }: { onUnlock: () => void }) {
  const { t, locale } = useI18n()
  const [monthOffset, setMonthOffset] = useState(0)
  const [chosen, setChosen] = useState<Symptom[]>([])
  const [savedVisible, setSavedVisible] = useState(false)
  const taps = useRef<number[]>([])
  const savedTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    document.title = t('disguise.title')
  }, [t])

  useEffect(() => () => window.clearTimeout(savedTimer.current), [])

  const today = useMemo(() => startOfDay(new Date()), [])
  const lastStart = useMemo(() => new Date(today.getTime() - DAYS_SINCE_PERIOD_START * DAY_MS), [today])
  const todayCycleDay = cycleDayOf(lastStart, today)
  const nextPeriod = useMemo(() => {
    const d = new Date(lastStart.getTime())
    while (dayDiff(today, d) < 0) d.setDate(d.getDate() + CYCLE_LENGTH)
    return d
  }, [lastStart, today])

  const shown = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)

  const cells = useMemo(() => {
    const lead = shown.getDay()
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(shown.getFullYear(), shown.getMonth(), 1 - lead + i)
      const cd = cycleDayOf(lastStart, date)
      return {
        date,
        otherMonth: date.getMonth() !== shown.getMonth(),
        isToday: dayDiff(today, date) === 0,
        isPeriod: cd <= PERIOD_LENGTH,
        isFertile: cd >= FERTILE_FROM && cd <= FERTILE_TO,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthOffset, lastStart, today])

  // Sunday 7 Jan 2024 is a Sunday: used only to get weekday letters.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    formatDate(locale, new Date(2024, 0, 7 + i), { weekday: 'narrow' })
  )

  function onTitleTap() {
    const now = Date.now()
    taps.current = [...taps.current.filter((x) => now - x <= 3000), now]
    if (taps.current.length >= 5) {
      taps.current = []
      onUnlock()
    }
  }

  function toggleSymptom(s: Symptom) {
    setChosen((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
    setSavedVisible(true)
    window.clearTimeout(savedTimer.current)
    savedTimer.current = window.setTimeout(() => setSavedVisible(false), 2000)
  }

  const R = 52
  const CIRC = 2 * Math.PI * R
  const phase = todayCycleDay <= PERIOD_LENGTH ? 'period' : todayCycleDay >= FERTILE_FROM && todayCycleDay <= FERTILE_TO ? 'fertile' : 'normal'
  const daysToNext = dayDiff(today, nextPeriod)

  return (
    <div className="page cal-page">
      <header className="cal-header">
        <span className="cal-logo" aria-hidden="true">🌸</span>
        <div>
          <h1>{t('disguise.title')}</h1>
          <small>{t('disguise.hello')}</small>
        </div>
      </header>

      <section className="cal-hero">
        <div className="ring" role="img" aria-label={`${t('disguise.cycle_day')} ${todayCycleDay}`}>
          <svg viewBox="0 0 120 120" width="150" height="150" aria-hidden="true">
            <circle cx="60" cy="60" r={R} className="ring-bg" />
            <circle
              cx="60"
              cy="60"
              r={R}
              className={`ring-fg ${phase}`}
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - todayCycleDay / CYCLE_LENGTH)}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="ring-text">
            <small>{t('disguise.cycle_day')}</small>
            <strong>{todayCycleDay}</strong>
          </div>
        </div>
        <div className="hero-info">
          <small>{t('disguise.next_period')}</small>
          <strong>{formatDate(locale, nextPeriod, { month: 'long', day: 'numeric' })}</strong>
          <span className="pill">{daysToNext === 0 ? '•' : `${daysToNext} ›`}</span>
        </div>
      </section>

      <div className="cal-layout">
        <section className="card cal-card">
          <div className="cal-nav">
            <button type="button" className="cal-arrow" aria-label="Previous month" onClick={() => setMonthOffset((m) => m - 1)}>
              ‹
            </button>
            <h2 className="cal-month" onClick={onTitleTap}>
              {formatDate(locale, shown, { month: 'long', year: 'numeric' })}
            </h2>
            <button type="button" className="cal-arrow" aria-label="Next month" onClick={() => setMonthOffset((m) => m + 1)}>
              ›
            </button>
          </div>

          <div className="cal-grid cal-weekdays">
            {weekdays.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </div>
          <div className="cal-grid">
            {cells.map((c) => {
              const cls = ['cal-day']
              if (c.otherMonth) cls.push('other')
              if (c.isPeriod) cls.push('period')
              else if (c.isFertile) cls.push('fertile')
              if (c.isToday) cls.push('today')
              return (
                <span key={c.date.getTime()} className={cls.join(' ')}>
                  {c.date.getDate()}
                </span>
              )
            })}
          </div>

          <div className="cal-legend">
            <span><i className="dot period" /> {t('disguise.legend_period')}</span>
            <span><i className="dot fertile" /> {t('disguise.legend_fertile')}</span>
          </div>
        </section>

        <div className="cal-side">
          <section className="card">
            <h3>{t('disguise.log_title')}</h3>
            <div className="chips">
              {SYMPTOMS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={chosen.includes(s) ? 'chip on' : 'chip'}
                  onClick={() => toggleSymptom(s)}
                >
                  {t(`disguise.sym_${s}`)}
                </button>
              ))}
            </div>
            <p className="saved-note">{savedVisible ? `✓ ${t('disguise.saved')}` : ' '}</p>
          </section>

          <section className="card tip">
            <h3>{t('disguise.tip_title')}</h3>
            <p>{t('disguise.tip_body')}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
