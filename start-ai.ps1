$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js 24 from nodejs.org' }
if (-not $env:FOCUS_AI_KEY) {
  $key=Read-Host 'API key (hidden)' -AsSecureString
  $env:FOCUS_AI_KEY=[System.Net.NetworkCredential]::new('', $key).Password.Trim()
}
if (-not $env:FOCUS_AI_KEY) { throw 'Missing API key' }
try {
  if ($env:FOCUS_AI_MODEL_2 -and -not $env:FOCUS_AI_KEY_2) {
    $secondKey=Read-Host 'Second model API key (hidden, Enter to skip)' -AsSecureString
    $env:FOCUS_AI_KEY_2=[System.Net.NetworkCredential]::new('', $secondKey).Password.Trim()
  }
  node .\launch.mjs --open
} finally { Remove-Item Env:FOCUS_AI_KEY,Env:FOCUS_AI_KEY_2 -ErrorAction SilentlyContinue }

