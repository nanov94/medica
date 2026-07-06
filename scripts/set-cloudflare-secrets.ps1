param(
  [Parameter(Mandatory = $true)]
  [ValidateSet("backend-api", "docs-service", "telegram-bot")]
  [string]$Service,

  [Parameter(Mandatory = $false)]
  [string]$VarsFile
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Get-RequiredKeys {
  param([string]$Name)

  switch ($Name) {
    "backend-api" { return @("SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY") }
    "docs-service" { return @("SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY") }
    "telegram-bot" { return @("TELEGRAM_BOT_TOKEN", "BACKEND_API_BASE_URL") }
    default { throw "Unsupported service: $Name" }
  }
}

$appDir = Join-Path "apps" $Service
$configPath = Join-Path $appDir "wrangler.toml"

if (-not $VarsFile) {
  $VarsFile = Join-Path $appDir ".dev.vars"
}

if (-not (Test-Path -LiteralPath $configPath)) {
  throw "Wrangler config not found: $configPath"
}

if (-not (Test-Path -LiteralPath $VarsFile)) {
  throw "Vars file not found: $VarsFile"
}

$kv = @{}
foreach ($line in Get-Content -LiteralPath $VarsFile) {
  $trimmed = $line.Trim()
  if (-not $trimmed -or $trimmed.StartsWith("#")) {
    continue
  }

  $parts = $trimmed -split "=", 2
  if ($parts.Count -ne 2) {
    continue
  }

  $key = $parts[0].Trim()
  $value = $parts[1]
  if ($key) {
    $kv[$key] = $value
  }
}

$requiredKeys = Get-RequiredKeys -Name $Service

Write-Host "Uploading secrets for $Service from $VarsFile..."
foreach ($key in $requiredKeys) {
  if (-not $kv.ContainsKey($key) -or [string]::IsNullOrWhiteSpace($kv[$key])) {
    throw "Missing value for '$key' in $VarsFile"
  }

  $value = $kv[$key]
  $value | npx wrangler secret put $key --config $configPath
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to upload secret '$key' for service '$Service'"
  }
}

Write-Host "Done."
