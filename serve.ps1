param(
  [int]$Port = 8080,
  [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot

# Автоматически синхронизируем кодовые тесты и file:// бандл при старте
$syncScript = Join-Path $Root 'sync-tests.ps1'
if (Test-Path $syncScript) {
  & $syncScript
}

$MimeTypes = @{
  '.html'        = 'text/html; charset=utf-8'
  '.js'          = 'application/javascript; charset=utf-8'
  '.mjs'         = 'application/javascript; charset=utf-8'
  '.css'         = 'text/css; charset=utf-8'
  '.json'        = 'application/json; charset=utf-8'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.svg'         = 'image/svg+xml'
  '.png'         = 'image/png'
  '.ico'         = 'image/x-icon'
  '.md'          = 'text/markdown; charset=utf-8'
}

$Listener = [System.Net.HttpListener]::new()
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")
$Listener.Start()

Write-Host "PWA сервер запущен (IPv4 + IPv6): http://localhost:$Port и http://127.0.0.1:$Port"

if ($OpenBrowser) {
  Start-Process "http://localhost:$Port"
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response

    try {
      $UrlPath = $Req.Url.AbsolutePath
      $UrlPath = [System.Uri]::UnescapeDataString($UrlPath)
      if ($UrlPath -eq '/' -or [string]::IsNullOrEmpty($UrlPath)) {
        $UrlPath = '/index.html'
      }

      $SafeRel = $UrlPath.TrimStart('/').Replace('/', '\')
      $FilePath = [System.IO.Path]::GetFullPath((Join-Path $Root $SafeRel))

      if ($FilePath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $FilePath -PathType Leaf)) {
        $Ext = [System.IO.Path]::GetExtension($FilePath).ToLowerInvariant()
        $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
        $Res.Headers['Cache-Control'] = 'no-cache'
        $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
        $Res.StatusCode = 200
        $Res.ContentLength64 = $Bytes.Length
        $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
      } else {
        $NotFound = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
        $Res.StatusCode = 404
        $Res.ContentType = 'text/plain; charset=utf-8'
        $Res.ContentLength64 = $NotFound.Length
        $Res.OutputStream.Write($NotFound, 0, $NotFound.Length)
      }
    } catch {
      # Игнорируем обрывы соединения со стороны браузера
    } finally {
      try { $Res.OutputStream.Close() } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
