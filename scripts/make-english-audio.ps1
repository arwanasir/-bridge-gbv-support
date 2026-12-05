# Regenerates the English recordings in frontend/public/audio/en with a FEMALE voice
# (Microsoft Zira, built into Windows). Run from the repo root:  powershell -File scripts/make-english-audio.ps1
Add-Type -AssemblyName System.Speech
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'frontend/public/audio/en'
$texts = Get-Content (Join-Path $root 'content/locales/en.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$manifest = Get-Content (Join-Path $root 'frontend/public/audio/manifest.json') -Raw | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice('Microsoft Zira Desktop')
$s.Rate = -1
foreach ($p in $manifest.en.PSObject.Properties) {
  $s.SetOutputToWaveFile((Join-Path $out $p.Value))
  $s.Speak($texts.($p.Name))
  $s.SetOutputToNull()
  Write-Host "ok $($p.Name)"
}
