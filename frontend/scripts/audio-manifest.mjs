// Builds public/audio/manifest.json: { lang: { key: "key.wav" } } from the files present.
import { readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const base = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'audio')
const manifest = {}
for (const lang of readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  manifest[lang.name] = {}
  for (const f of readdirSync(join(base, lang.name))) {
    const m = f.match(/^(.+)\.(wav|mp3|ogg|m4a)$/)
    if (m) manifest[lang.name][m[1]] = f
  }
}
writeFileSync(join(base, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log('manifest written', Object.fromEntries(Object.entries(manifest).map(([l, v]) => [l, Object.keys(v).length])))
