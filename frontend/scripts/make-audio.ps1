# Makes English audio files with the Windows built-in voice. Run: npm run audio:en
param([string]$Lang = 'en')
Add-Type -AssemblyName System.Speech
$root = Split-Path -Parent $PSScriptRoot
$locale = Get-Content (Join-Path $root "..\content\locales\$Lang.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$keys = 'chat.hello','chat.ai_note','chat.p1','chat.p2','chat.p3','chat.safe_q','unsafe.title','unsafe.body','danger.title','needs.title','needs.sub','plan.intro','contact.intro','done.title','done.hint'
$out = Join-Path $root "public\audio\$Lang"
New-Item -ItemType Directory -Force $out | Out-Null
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.Rate = -1
foreach ($k in $keys) {
  $text = $locale.$k
  if ($text) { $s.SetOutputToWaveFile((Join-Path $out "$k.wav")); $s.Speak($text); $s.SetOutputToNull() }
}
$s.Dispose()
