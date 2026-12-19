$ErrorActionPreference = 'Stop'
$projectRef = 'ozqjetdcpgzoeprgsjvg'
$required = @('FOCUS_USER_ID', 'FOCUS_PROXYAPI_KEY')
$obsolete = @('FOCUS_AI_KEY', 'FOCUS_AI_MODEL', 'FOCUS_AI_KEY_2', 'FOCUS_AI_MODEL_2')

function Get-FocusSecretNames {
    $json = & npx.cmd --yes supabase@2 secrets list --project-ref $projectRef --output json
    if ($LASTEXITCODE -ne 0) { throw 'Supabase access failed. Run: npx.cmd supabase@2 login' }
    $entries = ($json -join [Environment]::NewLine) | ConvertFrom-Json
    $names = @($entries | ForEach-Object { $_.name })
    foreach ($name in $required) {
        if ($name -cnotin $names) { throw "Check $name in Supabase Secrets before deploying." }
    }
    return $names
}

Push-Location (Join-Path $PSScriptRoot '..\..')
try {
    foreach ($file in @('supabase\functions\generate\index.ts','supabase\functions\generate\provider.mjs')) {
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file" }
    }
    $packaged = Join-Path $PSScriptRoot 'files\supabase\functions\generate\provider.mjs'
    if ((Get-FileHash -LiteralPath $packaged).Hash -ne (Get-FileHash -LiteralPath 'supabase\functions\generate\provider.mjs').Hash) {
        throw 'Project has changed since v0010. Use the current deployment instructions.'
    }
    $names = Get-FocusSecretNames
    $remove = @($obsolete | Where-Object { $_ -cin $names })
    Write-Host "Deploying generate to $projectRef"
    & npx.cmd --yes supabase@2 functions deploy generate --project-ref $projectRef --no-verify-jwt --use-api
    if ($LASTEXITCODE -ne 0) { throw 'Deployment failed. Secrets were left unchanged.' }
    if ($remove.Count) {
        Write-Host "Removing old AI secrets only: $($remove -join ', ')"
        & npx.cmd --yes supabase@2 secrets unset @remove --project-ref $projectRef
        if ($LASTEXITCODE -ne 0) { throw 'Check obsolete secrets in the dashboard.' }
    }
    $after = Get-FocusSecretNames
    if ($obsolete | Where-Object { $_ -cin $after }) { throw 'Some old AI secrets are still present.' }
    Write-Host 'ProxyAPI deployment complete. Refresh the model list in Focus.'
} finally {
    Pop-Location
}

