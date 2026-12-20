param(
  [Parameter(Mandatory)][ValidatePattern('^v[0-9]{4}$')][string[]]$Version,
  [switch]$Publish
)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Invoke-StudyGit {
  $result = & git @args
  if ($LASTEXITCODE -ne 0) { throw "Git failed: $($args[0])" }
  $result
}

$url = 'https://github.com/platonidze1339-spec/study.git'
if ((Invoke-StudyGit remote get-url origin) -ne $url -or
    (Invoke-StudyGit remote get-url --push origin) -ne $url -or
    (Invoke-StudyGit branch --show-current) -ne 'main') { throw 'Check origin and main' }
if (Invoke-StudyGit diff --cached --name-only) { throw 'Index is not empty' }
if ($Publish) { Invoke-StudyGit fetch --no-tags origin main }
if ((Invoke-StudyGit rev-parse HEAD) -ne (Invoke-StudyGit rev-parse origin/main)) {
  throw 'Local and remote history differ. Review before publishing.'
}

# Later packages supersede earlier copies of the same file.
$copies = @{}
$versions = @($Version | Sort-Object -Unique)
foreach ($number in $versions) {
  $folder = Get-Item -LiteralPath "update/$number/files"
  foreach ($file in Get-ChildItem -LiteralPath $folder.FullName -Recurse -File -Force) {
    $path = $file.FullName.Substring($folder.FullName.Length+1).Replace('\','/')
    if ($path -match '(^|/)(\.git|\.env[^/]*|\.temp|update|Phone-PWA|pages-build|dist|node_modules)(/|$)|\.(pem|key|pfx)$') {
      throw "Excluded path: $path"
    }
    $copies[$path] = $file.FullName
  }
}
$paths = @($copies.Keys | Sort-Object)
if (!$paths.Count) { throw 'No files to publish' }
foreach ($path in $paths) {
  if ((Get-FileHash -LiteralPath $path).Hash -ne (Get-FileHash -LiteralPath $copies[$path]).Hash) {
    throw "Package differs from working file: $path"
  }
}
$paths
if (!$Publish) { return }
Invoke-StudyGit --literal-pathspecs add -- @paths
Invoke-StudyGit -c 'user.name=Focus Automation' -c 'user.email=focus@users.noreply.invalid' --literal-pathspecs commit -m "Focus $($versions -join ', ')" -- @paths
Invoke-StudyGit push origin HEAD:refs/heads/main
Invoke-StudyGit log -1 --oneline
