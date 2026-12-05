import { stopAudio } from './audio'
import { stopSpeech } from './speech'
import { stopTts } from './tts'

// Stops any sound and the microphone, then replaces the page with the calendar
// so the Back button cannot return to the app.
export function leaveNow(): void {
  stopAudio()
  stopSpeech()
  stopTts()
  window.location.replace('/')
}
