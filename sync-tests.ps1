param([switch]$Pages)
# Автогенерация content/tests/manifest.js + сборка dist/app.file-bundle.js (для прямого открытия index.html через file://)
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$testsDir = Join-Path $Root 'content\tests'
function Get-ProjectFilesOrdinal {
  param([System.IO.FileInfo[]]$Items)
  $byPath = [System.Collections.Generic.Dictionary[string,System.IO.FileInfo]]::new([StringComparer]::Ordinal)
  foreach ($item in $Items) {
    $relative = $item.FullName.Substring($Root.Length + 1).Replace('\', '/')
    $byPath.Add($relative, $item)
  }
  [string[]]$paths = @($byPath.Keys)
  [Array]::Sort($paths, [StringComparer]::Ordinal)
  foreach ($path in $paths) { $byPath[$path] }
}

$files = Get-ProjectFilesOrdinal @(Get-ChildItem -Path $testsDir -Recurse -Filter '*.test.js' -File)

$imports = New-Object System.Collections.Generic.List[string]
$vars = New-Object System.Collections.Generic.List[string]
$inlineTests = New-Object System.Collections.Generic.List[string]

$idx = 1
foreach ($f in $files) {
  $rel = $f.FullName.Substring($testsDir.Length + 1).Replace('\', '/')
  $varName = "testModule$idx"
  $imports.Add("import $varName from './$rel';")
  $vars.Add("  $varName")

  $rawTest = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
  $cleanedTest = $rawTest -replace '(?m)^\s*export\s+default\s+', "const $varName = "
  $inlineTests.Add($cleanedTest)
  $idx++
}

$manifestContent = @(
  '// Автоматически сгенерированный реестр кодовых тестов (sync-tests.ps1)',
  ($imports -join "`n"),
  '',
  'export const CODE_TESTS = [',
  ($vars -join ",`n"),
  '];',
  ''
) -join "`n"

$manifestPath = Join-Path $testsDir 'manifest.js'
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($manifestPath, $manifestContent, $utf8NoBom)

# Собираем fallback-бандл dist/app.file-bundle.js для работы при открытии index.html напрямую из проводника Windows
$moduleOrder = @(
  'src\utils\helpers.js',
  'src\utils\familyTree.js',
  'src\utils\chronology.js',
  'src\utils\noteBlocks.js',
  'src\utils\aiJsonParser.js',
  'src\utils\studyPlan.js',
  'src\utils\math.js',
  'src\utils\trainerCatalog.js',
  'src\utils\promptGuidance.js',
  'src\utils\oge.js',
  'src\utils\egeScale.js',
  'src\utils\fipiBlueprint.js',
  'src\store\idb.js',
  'src\store\seed.js',
  'src\utils\practice.js',
  'src\store\db.js',
  'src\store\merge.js',
  'src\store\supabase.js',
  'src\utils\generate.js',
  'src\views\studySets.js',
  'src\views\noteViewport.js',
  'src\views\noteSearch.js',
  'src\views\noteAssistant.js',
  'src\views\noteImage.js',
  'src\views\noteTools.js',
  'src\views\familyTree.js',
  'src\views\chronology.js',
  'src\views\noteChooser.js',
  'src\views\editor.js',
  'src\views\tests.js',
  'src\views\review.js',
  'src\views\home.js',
  'src\views\planOrder.js',
  'src\utils\trainerWarmups.js',
  'src\utils\historyTasks.js',
  'src\views\historyLab.js',
  'src\views\subject.js',
  'src\views\mocks.js',
  'src\views\schedule.js',
  'src\views\settings.js',
  'src\views\welcome.js',
  'src\app.js'
)

$bundleParts = New-Object System.Collections.Generic.List[string]
$bundleParts.Add('(function () {')
$bundleParts.Add('"use strict";')
foreach ($t in $inlineTests) {
  $bundleParts.Add($t)
}
$bundleParts.Add("const CODE_TESTS = [`n" + ($vars -join ",`n") + "`n];")

foreach ($relMod in $moduleOrder) {
  $modPath = Join-Path $Root $relMod
  $code = [System.IO.File]::ReadAllText($modPath, [System.Text.Encoding]::UTF8)
  # Strip multi-line and single-line ES module import statements
  $code = [regex]::Replace($code, '(?ms)^\s*import\s+.*?\s+from\s+[''"][^''"]+[''"];?\s*$', '')
  # Strip export keywords on declarations
  $code = [regex]::Replace($code, '(?m)^\s*export\s+(const|let|var|function|class)\s+', '$1 ')
  $bundleParts.Add("// --- $relMod ---")
  $bundleParts.Add($code)
}

$bundleParts.Add('})();')
$distDir = Join-Path $Root 'dist'
if (-not (Test-Path $distDir)) {
  New-Item -ItemType Directory -Path $distDir | Out-Null
}
$bundlePath = Join-Path $distDir 'app.file-bundle.js'
[System.IO.File]::WriteAllText($bundlePath, ($bundleParts -join "`n`n"), $utf8NoBom)

Write-Host "Синхронизировано кодовых тестов: $($files.Count) -> manifest.js и dist/app.file-bundle.js"

# The local server and Pages share the same service worker manifest.
$publicPaths = @('index.html', 'manifest.webmanifest', 'assets', 'styles', 'src', 'content')
$siteFiles = foreach ($publicPath in $publicPaths) {
  Get-ChildItem -LiteralPath (Join-Path $Root $publicPath) -Recurse -File
}
$workerPath = Join-Path $Root 'sw.js'
$worker = [System.IO.File]::ReadAllText($workerPath)
$template = [regex]::Replace($worker, '(?s)// assets:start.*?// assets:end', '// manifest-placeholder')
$hashInput = New-Object System.Text.StringBuilder
[void]$hashInput.Append($template)
$urls = foreach ($item in (Get-ProjectFilesOrdinal @($siteFiles))) {
  $relative = $item.FullName.Substring($Root.Length + 1).Replace('\','/')
  [void]$hashInput.Append($relative)
  [void]$hashInput.Append((Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256).Hash)
  "./$relative"
}
$sha = [System.Security.Cryptography.SHA256]::Create()
$version = [BitConverter]::ToString($sha.ComputeHash($utf8NoBom.GetBytes($hashInput.ToString()))).Replace('-','').Substring(0,20)
$sha.Dispose()
$assets = ConvertTo-Json -InputObject @($urls) -Compress
$block = @(
  '// assets:start'
  "const VERSION = '$version';"
  "const CORE_ASSETS = $assets;"
  '// assets:end'
) -join [Environment]::NewLine
[System.IO.File]::WriteAllText($workerPath, $template.Replace('// manifest-placeholder', $block), $utf8NoBom)

$destination = Join-Path $Root 'Phone-PWA'
if ($Pages) { $destination = Join-Path $Root 'pages-build' }
[void](New-Item -ItemType Directory -Force -Path $destination)
foreach ($item in @($siteFiles) + @(Get-Item -LiteralPath $workerPath)) {
  $target = Join-Path $destination $item.FullName.Substring($Root.Length + 1)
  [void](New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target))
  Copy-Item -LiteralPath $item.FullName -Destination $target -Force
}
