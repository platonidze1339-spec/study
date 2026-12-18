$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js 24 from nodejs.org' }
if (-not $env:FOCUS_AI_KEY) {
  $key=Read-Host 'API key (hidden)' -AsSecureString
  $env:FOCUS_AI_KEY=[System.Net.NetworkCredential]::new('', $key).Password.Trim()
}
if (-not $env:FOCUS_AI_KEY) { throw 'Missing API key' }
try { node .\launch.mjs --open } finally { Remove-Item Env:FOCUS_AI_KEY -ErrorAction SilentlyContinue }

