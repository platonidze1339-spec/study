$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js 24 from nodejs.org' }
if (-not $env:FOCUS_AI_KEY) {
  $key=Read-Host 'api-key.shop key (hidden)' -AsSecureString
  $env:FOCUS_AI_KEY=[System.Net.NetworkCredential]::new('', $key).Password.Trim()
}
if (-not $env:FOCUS_AI_KEY) { throw 'Missing API key' }
try {
  if (-not $env:FOCUS_PROXYAPI_KEY) {
    $secondKey=Read-Host 'ProxyAPI key (hidden, Enter to skip)' -AsSecureString
    $env:FOCUS_PROXYAPI_KEY=[System.Net.NetworkCredential]::new('', $secondKey).Password.Trim()
  }
  node .\launch.mjs --open
} finally { Remove-Item Env:FOCUS_AI_KEY,Env:FOCUS_AI_KEY_2,Env:FOCUS_PROXYAPI_KEY -ErrorAction SilentlyContinue }

