import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import CalendarDisguise from './pages/CalendarDisguise'
import Chat from './pages/Chat'
import Compass from './pages/Compass'
import Shell from './components/Shell'
import type { NavTarget } from './components/Shell'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import Status from './pages/Status'
import UssdDemo from './pages/UssdDemo'

type View = { name: 'calendar' } | { name: 'home' } | { name: 'guide' } | { name: 'chat' } | { name: 'status'; code: string }

// The private screens live inside the "/" route, driven by React state, so the
// browser address (and history) only ever shows the calendar disguise.
function Home_() {
  const [view, setView] = useState<View>({ name: 'calendar' })
  const [trail, setTrail] = useState<View[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [round, setRound] = useState(0) // changes to restart the guide from its first question
  const [guideOpened, setGuideOpened] = useState(false)

  function open(next: View) {
    setTrail((t) => [...t, view])
    setView(next)
  }
  function back() {
    const prev = trail[trail.length - 1]
    if (!prev || prev.name === 'calendar') return // the only way out is Leave quickly
    setTrail((t) => t.slice(0, -1))
    setView(prev)
  }
  function startGuide() {
    setRound((r) => r + 1)
    setGuideOpened(true)
    open({ name: 'guide' })
  }

  if (view.name === 'calendar') {
    return <CalendarDisguise onUnlock={() => setView({ name: 'home' })} />
  }

  const current: NavTarget = view.name === 'guide' ? 'help' : view.name === 'chat' ? 'chat' : view.name === 'status' ? 'status' : 'home'

  function go(to: NavTarget) {
    if (to === 'help') return startGuide()
    if (to === 'chat') return open({ name: 'chat' })
    if (to === 'status') return open({ name: 'status', code: '' })
    open({ name: 'home' })
  }

  return (
    <Shell current={current} onNav={go} open={menuOpen} setOpen={setMenuOpen}>
      {view.name === 'home' && <Home onFind={startGuide} onChat={() => open({ name: 'chat' })} onStatus={() => open({ name: 'status', code: '' })} />}
      {view.name === 'chat' && <Chat onBack={back} onFind={startGuide} />}
      {view.name === 'status' && <Status key={round + view.code} initialCode={view.code} onBack={back} />}
      {/* The guide stays mounted while she visits chat or status, so Back returns to the same question. */}
      {guideOpened && (
        <div hidden={view.name !== 'guide'}>
          <Compass
            key={round}
            onExit={back}
            onOpenStatus={(code) => open({ name: 'status', code })}
          />
        </div>
      )}
    </Shell>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home_ />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/ussd" element={<UssdDemo />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
