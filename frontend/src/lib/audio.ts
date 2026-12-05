// Plays pre-recorded audio files. Nothing is recorded, nothing is autoplayed.
// Files live in public/audio/{lang}/ and are listed in public/audio/manifest.json
// (run "npm run audio:manifest" after adding or changing audio files).

export type AudioManifest = Record<string, Record<string, string>>

let manifestPromise: Promise<AudioManifest> | null = null
let current: HTMLAudioElement | null = null
let token = 0

export function loadManifest(): Promise<AudioManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch('/audio/manifest.json')
      .then((r) => (r.ok ? (r.json() as Promise<AudioManifest>) : {}))
      .catch(() => ({}))
  }
  return manifestPromise
}

export function hasAudio(manifest: AudioManifest, lang: string, keys: string[]): boolean {
  return keys.some((k) => Boolean(manifest[lang]?.[k]))
}

export function stopAudio(): void {
  token += 1
  if (current) {
    current.pause()
    current = null
  }
}

// Plays the available files for the given keys, one after the other.
export async function playKeys(manifest: AudioManifest, lang: string, keys: string[]): Promise<void> {
  stopAudio()
  const mine = token
  for (const key of keys) {
    const file = manifest[lang]?.[key]
    if (!file) continue
    if (mine !== token) return
    await new Promise<void>((resolve) => {
      const a = new Audio(`/audio/${lang}/${file}`)
      current = a
      a.onended = () => resolve()
      a.onerror = () => resolve()
      a.play().catch(() => resolve())
    })
  }
  if (mine === token) current = null
}
