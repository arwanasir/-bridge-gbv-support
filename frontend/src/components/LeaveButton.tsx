import { useEffect } from 'react'
import { useI18n } from '../i18n'

// Replaces the page with the calendar, so the Back button cannot return to the app.
function leave() {
  window.location.replace('/')
}

export default function LeaveButton() {
  const { t } = useI18n()

  useEffect(() => {
    let last = 0
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      const now = Date.now()
      if (now - last <= 1000) leave()
      last = now
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <button type="button" className="leave-btn" onClick={leave}>
      {t('nav.leave')}
    </button>
  )
}
