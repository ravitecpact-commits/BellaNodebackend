# Direct Database Creation Script
# This script attempts to create the database using multiple methods

Write-Host "Creating PostgreSQL database..." -ForegroundColor Cyan
Write-Host ""

# Find psql
$psqlPath = $null
$pgVersions = @(16, 15, 14, 13, 12)

foreach ($version in $pgVersions) {
    $path = "C:\Program Files\PostgreSQL\$version\bin\psql.exe"
    if (Test-Path $path) {
        $psqlPath = $path
        Write-Host "Found PostgreSQL at: $path" -ForegroundColor Green
        break
    }
}

if (-not $psqlPath) {
    # Try PATH
    $psqlCmd = Get-Command psql -ErrorAction SilentlyContinue
    if ($psqlCmd) {
        $psqlPath = $psqlCmd.Source
        Write-Host "Found psql in PATH: $psqlPath" -ForegroundColor Green
    }
}

if (-not $psqlPath) {
    Write-Host "ERROR: Could not find psql.exe" -ForegroundColor Red
    Write-Host "Please ensure PostgreSQL is installed" -ForegroundColor Yellow
    exit 1
}

# Set password
$env:PGPASSWORD = "Bella123"

Write-Host ""
Write-Host "Attempting to create database 'bellapro'..." -ForegroundColor Yellow
Write-Host ""

# Try to connect and create database
$createDb = & $psqlPath -U postgres -h localhost -p 5432 -c "CREATE DATABASE bellapro;" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: Database 'bellapro' created!" -ForegroundColor Green
} else {
    Write-Host "ERROR: Failed to create database" -ForegroundColor Red
    Write-Host "Output: $createDb" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "This usually means PostgreSQL is not accepting connections." -ForegroundColor Yellow
    Write-Host "You need to fix PostgreSQL configuration first:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Open: C:\Program Files\PostgreSQL\16\data\postgresql.conf" -ForegroundColor White
    Write-Host "2. Find: #listen_addresses = 'localhost'" -ForegroundColor White
    Write-Host "3. Change to: listen_addresses = 'localhost' (remove #)" -ForegroundColor White
    Write-Host "4. Save" -ForegroundColor White
    Write-Host ""
    Write-Host "5. Open: C:\Program Files\PostgreSQL\16\data\pg_hba.conf" -ForegroundColor White
    Write-Host "6. Add: host    all    all    127.0.0.1/32    md5" -ForegroundColor White
    Write-Host "7. Save" -ForegroundColor White
    Write-Host ""
    Write-Host "8. Restart PostgreSQL service (services.msc)" -ForegroundColor White
    Write-Host "9. Run this script again" -ForegroundColor White
    exit 1
}

# Verify database exists
Write-Host ""
Write-Host "Verifying database..." -ForegroundColor Yellow
$checkDb = & $psqlPath -U postgres -h localhost -p 5432 -lqt 2>&1 | Select-String "bellapro"

if ($checkDb) {
    Write-Host "SUCCESS: Database 'bellapro' exists and is ready!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Run: npm run prisma:migrate" -ForegroundColor White
    Write-Host "  2. Run: npm start" -ForegroundColor White
} else {
    Write-Host "WARNING: Database may not have been created properly" -ForegroundColor Yellow
}

Write-Host ""

