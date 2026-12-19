$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js 24 from nodejs.org' }
$originalKey=$env:FOCUS_PROXYAPI_KEY
try {
  if (-not $originalKey) {
    $key=Read-Host 'ProxyAPI key (hidden)' -AsSecureString
    $env:FOCUS_PROXYAPI_KEY=[System.Net.NetworkCredential]::new('', $key).Password.Trim()
  }
  if (-not $env:FOCUS_PROXYAPI_KEY) { throw 'Missing ProxyAPI key' }
  node .\launch.mjs --open
} finally {
  $env:FOCUS_PROXYAPI_KEY=$originalKey
}
