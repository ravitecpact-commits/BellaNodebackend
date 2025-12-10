# Fix PostgreSQL Configuration to Accept Connections
# Run this script as Administrator

Write-Host "🔧 Fixing PostgreSQL Configuration..." -ForegroundColor Cyan
Write-Host ""

# Find PostgreSQL data directory
$pgDataPaths = @(
    "C:\Program Files\PostgreSQL\16\data",
    "C:\Program Files\PostgreSQL\15\data",
    "C:\Program Files\PostgreSQL\14\data"
)

$pgDataPath = $null
foreach ($path in $pgDataPaths) {
    if (Test-Path $path) {
        $pgDataPath = $path
        break
    }
}

if (-not $pgDataPath) {
    Write-Host "❌ Could not find PostgreSQL data directory" -ForegroundColor Red
    Write-Host "   Please locate it manually and update this script" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Found PostgreSQL data directory: $pgDataPath" -ForegroundColor Green
Write-Host ""

$postgresqlConf = Join-Path $pgDataPath "postgresql.conf"
$pgHbaConf = Join-Path $pgDataPath "pg_hba.conf"

# Fix postgresql.conf
if (Test-Path $postgresqlConf) {
    Write-Host "Step 1: Fixing postgresql.conf..." -ForegroundColor Yellow
    
    $content = Get-Content $postgresqlConf -Raw
    $content = $content -replace "#listen_addresses = 'localhost'", "listen_addresses = 'localhost'"
    $content = $content -replace "#listen_addresses = '\*'", "listen_addresses = 'localhost'"
    
    if ($content -notmatch "listen_addresses = 'localhost'") {
        $content = $content + "`nlisten_addresses = 'localhost'`n"
    }
    
    Set-Content -Path $postgresqlConf -Value $content -Force
    Write-Host "✅ postgresql.conf updated" -ForegroundColor Green
} else {
    Write-Host "⚠️  postgresql.conf not found at: $postgresqlConf" -ForegroundColor Yellow
}

Write-Host ""

# Fix pg_hba.conf
if (Test-Path $pgHbaConf) {
    Write-Host "Step 2: Fixing pg_hba.conf..." -ForegroundColor Yellow
    
    $hbaContent = Get-Content $pgHbaConf -Raw
    
    if ($hbaContent -notmatch "host\s+all\s+all\s+127\.0\.0\.1/32\s+md5") {
        $hbaContent = $hbaContent + "`nhost    all             all             127.0.0.1/32            md5`n"
        Set-Content -Path $pgHbaConf -Value $hbaContent -Force
        Write-Host "✅ pg_hba.conf updated" -ForegroundColor Green
    } else {
        Write-Host "✅ pg_hba.conf already configured" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  pg_hba.conf not found at: $pgHbaConf" -ForegroundColor Yellow
}

Write-Host ""

# Restart PostgreSQL service
Write-Host "Step 3: Restarting PostgreSQL service..." -ForegroundColor Yellow
$pgService = Get-Service -Name postgresql* -ErrorAction SilentlyContinue

if ($pgService) {
    try {
        Restart-Service -Name $pgService.Name -Force
        Write-Host "✅ PostgreSQL service restarted" -ForegroundColor Green
        Start-Sleep -Seconds 3
    } catch {
        Write-Host "❌ Failed to restart service: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "   Please restart manually from Services (services.msc)" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  PostgreSQL service not found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Configuration fix complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next step: Run 'npm run db:setup' to create the database" -ForegroundColor Cyan
Write-Host ""

