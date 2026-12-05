import { useEffect } from 'react'
import { useI18n } from '../i18n'
import { leaveNow } from '../lib/leave'

interface MotionPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

// Leave quickly: the button, pressing Escape twice within 1 second, or shaking the phone.
export default function LeaveButton() {
  const { t } = useI18n()

  useEffect(() => {
    let last = 0
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      const now = Date.now()
      if (now - last <= 1000) leaveNow()
      last = now
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (typeof DeviceMotionEvent === 'undefined') return

    // Three hard jolts within one second count as a shake.
    let spikes: number[] = []
    function onMotion(e: DeviceMotionEvent) {
      const a = e.accelerationIncludingGravity
      if (!a) return
      const magnitude = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2)
      if (Math.abs(magnitude - 9.8) < 15) return
      const now = Date.now()
      const lastSpike = spikes[spikes.length - 1]
      if (lastSpike !== undefined && now - lastSpike < 120) return
      spikes = [...spikes.filter((x) => now - x < 1000), now]
      if (spikes.length >= 3) leaveNow()
    }

    const dme = DeviceMotionEvent as unknown as MotionPermission
    if (typeof dme.requestPermission === 'function') {
      // iPhones ask for permission, and only after a tap.
      const ask = () => {
        window.removeEventListener('click', ask)
        dme
          .requestPermission?.()
          .then((r) => {
            if (r === 'granted') window.addEventListener('devicemotion', onMotion)
          })
          .catch(() => undefined)
      }
      window.addEventListener('click', ask)
      return () => {
        window.removeEventListener('click', ask)
        window.removeEventListener('devicemotion', onMotion)
      }
    }
    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [])

  return (
    <button type="button" className="leave-btn" onClick={leaveNow}>
      {t('nav.leave')}
    </button>
  )
}
