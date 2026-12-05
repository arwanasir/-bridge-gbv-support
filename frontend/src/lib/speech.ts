import type { Lang } from '../i18n'

// Voice input through the browser's built-in speech recognition. We never record
// or store audio. In some browsers (Chrome) the browser sends the sound to its
// own speech service, which is why the app asks first.
interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}
interface Recognition {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: RecognitionResultEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition

const LOCALES: Record<Lang, string> = { en: 'en-US', am: 'am-ET', om: 'om-ET' }

function ctor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function speechSupported(): boolean {
  return ctor() !== null
}

let current: Recognition | null = null

export function stopSpeech(): void {
  current?.abort()
  current = null
}

// Listens for one phrase. onDone is always called once, with text or an error code.
export function listenOnce(lang: Lang, onDone: (r: { text?: string; error?: string }) => void): void {
  const Ctor = ctor()
  if (!Ctor) return onDone({ error: 'unsupported' })
  stopSpeech()
  const rec = new Ctor()
  rec.lang = LOCALES[lang]
  rec.interimResults = false
  rec.maxAlternatives = 1
  rec.continuous = false
  let finished = false
  const finish = (r: { text?: string; error?: string }) => {
    if (finished) return
    finished = true
    if (current === rec) current = null
    onDone(r)
  }
  rec.onresult = (e) => finish({ text: e.results[0]?.[0]?.transcript ?? '' })
  rec.onerror = (e) => finish({ error: e.error })
  rec.onend = () => finish({ error: 'no-speech' })
  current = rec
  try {
    rec.start()
  } catch {
    finish({ error: 'unsupported' })
  }
}
