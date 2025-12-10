# Change PostgreSQL Port to 5433
# This script updates PostgreSQL configuration and all application files

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Changing PostgreSQL Port to 5433" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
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
        Write-Host "Found PostgreSQL data directory: $path" -ForegroundColor Green
        break
    }
}

if (-not $pgDataPath) {
    Write-Host "ERROR: PostgreSQL data directory not found" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 1: Update postgresql.conf
$postgresqlConf = Join-Path $pgDataPath "postgresql.conf"

if (Test-Path $postgresqlConf) {
    Write-Host "Step 1: Updating postgresql.conf..." -ForegroundColor Yellow
    
    try {
        $content = Get-Content $postgresqlConf -Raw -ErrorAction Stop
        
        # Update port
        if ($content -match "port\s*=\s*5432") {
            $content = $content -replace "port\s*=\s*5432", "port = 5433"
            Write-Host "  Changed port from 5432 to 5433" -ForegroundColor Green
        } elseif ($content -match "#port\s*=\s*5432") {
            $content = $content -replace "#port\s*=\s*5432", "port = 5433"
            Write-Host "  Changed port from 5432 to 5433" -ForegroundColor Green
        } else {
            # Add port if not found
            $content = $content + "`nport = 5433`n"
            Write-Host "  Added port = 5433" -ForegroundColor Green
        }
        
        # Ensure listen_addresses is set
        if ($content -notmatch "listen_addresses\s*=\s*'localhost'") {
            if ($content -match "#listen_addresses") {
                $content = $content -replace "#listen_addresses\s*=\s*'localhost'", "listen_addresses = 'localhost'"
            } else {
                $content = $content + "`nlisten_addresses = 'localhost'`n"
            }
            Write-Host "  Configured listen_addresses" -ForegroundColor Green
        }
        
        Set-Content -Path $postgresqlConf -Value $content -Force -ErrorAction Stop
        Write-Host "  postgresql.conf updated successfully" -ForegroundColor Green
    } catch {
        Write-Host "  WARNING: Could not update (may need admin): $($_.Exception.Message)" -ForegroundColor Yellow
        Write-Host "  Please update manually:" -ForegroundColor Yellow
        Write-Host "    File: $postgresqlConf" -ForegroundColor White
        Write-Host "    Change: port = 5433" -ForegroundColor White
    }
} else {
    Write-Host "WARNING: postgresql.conf not found" -ForegroundColor Yellow
}

Write-Host ""

# Step 2: Update pg_hba.conf
$pgHbaConf = Join-Path $pgDataPath "pg_hba.conf"

if (Test-Path $pgHbaConf) {
    Write-Host "Step 2: Updating pg_hba.conf..." -ForegroundColor Yellow
    
    try {
        $hbaContent = Get-Content $pgHbaConf -Raw -ErrorAction Stop
        
        if ($hbaContent -notmatch "host\s+all\s+all\s+127\.0\.0\.1/32\s+md5") {
            $hbaContent = $hbaContent + "`n# Allow localhost connections`nhost    all             all             127.0.0.1/32            md5`n"
            Set-Content -Path $pgHbaConf -Value $hbaContent -Force -ErrorAction Stop
            Write-Host "  Added localhost connection rule" -ForegroundColor Green
        } else {
            Write-Host "  Already configured" -ForegroundColor Gray
        }
    } catch {
        Write-Host "  WARNING: Could not update (may need admin)" -ForegroundColor Yellow
    }
}

Write-Host ""

# Step 3: Update .env files
Write-Host "Step 3: Updating application configuration files..." -ForegroundColor Yellow

$envFiles = @(".env", "env.backend", "env.production")

foreach ($envFile in $envFiles) {
    if (Test-Path $envFile) {
        try {
            $content = Get-Content $envFile -Raw
            if ($content -match 'postgresql://.*:5432/') {
                $content = $content -replace 'postgresql://([^:]+):([^@]+)@([^:]+):5432/', 'postgresql://$1:$2@$3:5433/'
                Set-Content -Path $envFile -Value $content -Force
                Write-Host "  Updated $envFile" -ForegroundColor Green
            } else {
                Write-Host "  $envFile already updated or no DATABASE_URL found" -ForegroundColor Gray
            }
        } catch {
            Write-Host "  Could not update $envFile" -ForegroundColor Yellow
        }
    }
}

Write-Host ""

# Step 4: Restart PostgreSQL service
Write-Host "Step 4: Restarting PostgreSQL service..." -ForegroundColor Yellow
$pgService = Get-Service -Name postgresql* -ErrorAction SilentlyContinue

if ($pgService) {
    try {
        Restart-Service -Name $pgService.Name -Force -ErrorAction Stop
        Write-Host "  Service restarted successfully" -ForegroundColor Green
        Start-Sleep -Seconds 5
    } catch {
        Write-Host "  WARNING: Could not restart (may need admin)" -ForegroundColor Yellow
        Write-Host "  Please restart manually: services.msc" -ForegroundColor Yellow
        Write-Host "  Service name: $($pgService.Name)" -ForegroundColor White
    }
} else {
    Write-Host "  WARNING: PostgreSQL service not found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Port change complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. If service wasn't restarted, restart it manually" -ForegroundColor White
Write-Host "  2. Run: node create-bellapro-db.js" -ForegroundColor White
Write-Host "  3. Or run: npm run db:setup" -ForegroundColor White
Write-Host ""

