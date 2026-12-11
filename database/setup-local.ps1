# Local dev database setup (Windows / MySQL 8).
#   powershell -ExecutionPolicy Bypass -File database\setup-local.ps1
#
# - Creates database `stratascend` and a local app user `stratascend`@`localhost`
#   with a random password (you are asked for the MySQL ROOT password once, by mysql itself).
# - Imports database/schema.sql + database/seed.sql  (WARNING: resets all tables in that DB).
# - Writes DB_USER / DB_PASSWORD / DB_NAME into the repo-root .env (backup: .env.bak),
#   and generates JWT_SECRET there if it is missing, too short or still a placeholder.
# Nothing secret is printed.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $root '.env'
$schema = (Join-Path $PSScriptRoot 'schema.sql') -replace '\\', '/'
$seed = (Join-Path $PSScriptRoot 'seed.sql') -replace '\\', '/'

$mysql = (Get-Command mysql -ErrorAction SilentlyContinue).Source
if (-not $mysql) { $mysql = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe' }
if (-not (Test-Path $mysql)) { throw "mysql.exe not found. Add MySQL's bin folder to PATH." }

function New-Secret([int]$len) {
  $chars = [char[]]'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  $bytes = [byte[]]::new($len)
  [System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
  -join ($bytes | ForEach-Object { $chars[$_ % $chars.Length] })
}

$dbName = 'stratascend'
$appUser = 'stratascend'
$appPass = New-Secret 24

$sql = @"
CREATE DATABASE IF NOT EXISTS $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$appUser'@'localhost' IDENTIFIED BY '$appPass';
ALTER USER '$appUser'@'localhost' IDENTIFIED BY '$appPass';
GRANT ALL PRIVILEGES ON $dbName.* TO '$appUser'@'localhost';
FLUSH PRIVILEGES;
USE $dbName;
SOURCE $schema;
SOURCE $seed;
SELECT CONCAT('Tables: ', COUNT(*)) AS result FROM information_schema.tables WHERE table_schema = '$dbName';
"@

Write-Host "Creating database '$dbName' and importing schema + seed..." -ForegroundColor Cyan
Write-Host "Enter your MySQL ROOT password when prompted." -ForegroundColor Yellow
$sql | & $mysql -u root -p -h localhost --default-character-set=utf8mb4
if ($LASTEXITCODE -ne 0) { throw "mysql failed (exit $LASTEXITCODE). Nothing was written to .env." }

# ---- update .env ----
if (Test-Path $envPath) { Copy-Item $envPath "$envPath.bak" -Force } else { New-Item $envPath -ItemType File | Out-Null }
$lines = [System.Collections.Generic.List[string]](Get-Content $envPath)

function Set-EnvLine([string]$key, [string]$value) {
  $i = $lines.FindIndex({ param($l) $l -match "^\s*$key\s*=" })
  if ($i -ge 0) { $lines[$i] = "$key=$value" } else { $lines.Add("$key=$value") }
}

Set-EnvLine 'DB_HOST' '127.0.0.1'
Set-EnvLine 'DB_USER' $appUser
Set-EnvLine 'DB_PASSWORD' $appPass
Set-EnvLine 'DB_NAME' $dbName

$jwtLine = $lines | Where-Object { $_ -match '^\s*JWT_SECRET\s*=' } | Select-Object -First 1
$jwt = if ($jwtLine) { ($jwtLine -split '=', 2)[1].Trim() } else { '' }
if ($jwt.Length -lt 32 -or $jwt -match 'change|replace|example|secret') {
  Set-EnvLine 'JWT_SECRET' (New-Secret 48)
  Write-Host "Generated a new JWT_SECRET in .env." -ForegroundColor Cyan
}

Set-Content -Path $envPath -Value $lines -Encoding utf8
Write-Host "Done. .env updated (previous version saved as .env.bak)." -ForegroundColor Green
Write-Host "Next: cd backend; npm run create-admin -- --email you@example.com --name `"Your Name`"" -ForegroundColor Green
