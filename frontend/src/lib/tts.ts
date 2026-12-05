import type { Lang } from '../i18n'

// Spoken replies. Order of preference:
// 1. a voice already on the phone/browser for that language (nothing leaves the phone),
// 2. for Amharic and Afaan Oromoo, our own speech service (runs with the API, see tts/README.md),
// 3. otherwise no speaker button is shown.

const LOCALES: Record<Lang, string> = { en: 'en', am: 'am', om: 'om' }

// Browsers do not say whether a voice is female, so judge by the voice's name.
// This is a help line for women: a female voice is always preferred when one exists.
const FEMALE = /female|woman|zira|aria|jenny|samantha|hazel|susan|karen|moira|tessa|victoria|natasha|libby|sonia|emma|michelle|ava|allison|fiona|catherine|linda|heather|jessa|mekdes|aria|sara|salli|joanna|kendra|kimberly|ivy|amy|olivia|nova|serena|veena|zoe|elsa|ana|eva/i
const MALE = /male|man|david|mark|guy|alex|daniel|george|ryan|james|richard|ameha|thomas|fred|oliver|rishi|aaron|arthur|gordon|liam|brian|eric|roger|steffan/i

function voiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name
  if (/male/i.test(n) && !/female/i.test(n)) return -2
  if (FEMALE.test(n)) return 2
  if (MALE.test(n)) return -1
  return 0
}

function browserVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null
  const code = LOCALES[lang]
  const matches = speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().replace('_', '-').split('-')[0] === code)
  if (matches.length === 0) return null
  return matches.reduce((best, v) => (voiceScore(v) > voiceScore(best) ? v : best))
}

let serverLangs: Promise<string[]> | null = null
function serverVoices(): Promise<string[]> {
  serverLangs ??= fetch('/api/tts/status')
    .then((r) => (r.ok ? (r.json() as Promise<{ langs?: string[] }>) : { langs: [] }))
    .then((j) => j.langs ?? [])
    .catch(() => [])
  return serverLangs
}

export async function canSpeakAloud(lang: Lang): Promise<boolean> {
  if (browserVoice(lang)) return true
  if (lang === 'en') return typeof speechSynthesis !== 'undefined'
  return (await serverVoices()).includes(lang)
}

let audio: HTMLAudioElement | null = null
let audioUrl: string | null = null
let token = 0

export function stopTts(): void {
  token += 1
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  if (audio) {
    audio.pause()
    audio = null
  }
  if (audioUrl) {
    URL.revokeObjectURL(audioUrl)
    audioUrl = null
  }
}

// Speaks the text. onEnd is called once when it finishes, fails, or is stopped.
export async function speakText(lang: Lang, text: string, onEnd: () => void): Promise<void> {
  stopTts()
  const mine = token
  let done = false
  const finish = () => {
    if (done) return
    done = true
    if (mine === token) onEnd()
  }

  const voice = browserVoice(lang)
  if (voice || lang === 'en') {
    const u = new SpeechSynthesisUtterance(text)
    if (voice) {
      u.voice = voice
      u.lang = voice.lang
    }
    u.onend = finish
    u.onerror = finish
    speechSynthesis.speak(u)
    return
  }

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang, text: text.slice(0, 700) }),
    })
    if (!res.ok || mine !== token) return finish()
    const url = URL.createObjectURL(await res.blob())
    if (mine !== token) {
      URL.revokeObjectURL(url)
      return finish()
    }
    audioUrl = url
    audio = new Audio(url)
    audio.onended = finish
    audio.onerror = finish
    await audio.play()
  } catch {
    finish()
  }
}
