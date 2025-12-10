# Complete Fix: PostgreSQL Configuration + Database Creation
# Run as Administrator for best results

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Fix & Database Creation" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Find PostgreSQL
$psqlPath = $null
$pgDataPath = $null

$pgVersions = @(16, 15, 14, 13, 12)
foreach ($version in $pgVersions) {
    $psql = "C:\Program Files\PostgreSQL\$version\bin\psql.exe"
    $data = "C:\Program Files\PostgreSQL\$version\data"
    if (Test-Path $psql) {
        $psqlPath = $psql
        if (Test-Path $data) {
            $pgDataPath = $data
        }
        Write-Host "Found PostgreSQL $version" -ForegroundColor Green
        break
    }
}

if (-not $psqlPath) {
    Write-Host "ERROR: PostgreSQL not found" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 2: Fix postgresql.conf
if ($pgDataPath) {
    $postgresqlConf = Join-Path $pgDataPath "postgresql.conf"
    
    if (Test-Path $postgresqlConf) {
        Write-Host "Step 1: Fixing postgresql.conf..." -ForegroundColor Yellow
        
        try {
            $content = Get-Content $postgresqlConf -Raw -ErrorAction Stop
            
            # Fix listen_addresses
            if ($content -match "#listen_addresses\s*=") {
                $content = $content -replace "#listen_addresses\s*=\s*'localhost'", "listen_addresses = 'localhost'"
                $content = $content -replace "#listen_addresses\s*=\s*'\*'", "listen_addresses = 'localhost'"
                
                Set-Content -Path $postgresqlConf -Value $content -Force -ErrorAction Stop
                Write-Host "  Updated listen_addresses" -ForegroundColor Green
            } elseif ($content -notmatch "listen_addresses\s*=\s*'localhost'") {
                # Add if missing
                $content = $content + "`nlisten_addresses = 'localhost'`n"
                Set-Content -Path $postgresqlConf -Value $content -Force -ErrorAction Stop
                Write-Host "  Added listen_addresses" -ForegroundColor Green
            } else {
                Write-Host "  Already configured" -ForegroundColor Gray
            }
        } catch {
            Write-Host "  WARNING: Could not update (may need admin): $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
}

# Step 3: Fix pg_hba.conf
if ($pgDataPath) {
    $pgHbaConf = Join-Path $pgDataPath "pg_hba.conf"
    
    if (Test-Path $pgHbaConf) {
        Write-Host "Step 2: Fixing pg_hba.conf..." -ForegroundColor Yellow
        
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
            Write-Host "  WARNING: Could not update (may need admin): $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
}

Write-Host ""

# Step 4: Restart PostgreSQL
Write-Host "Step 3: Restarting PostgreSQL service..." -ForegroundColor Yellow
$pgService = Get-Service -Name postgresql* -ErrorAction SilentlyContinue

if ($pgService) {
    try {
        Restart-Service -Name $pgService.Name -Force -ErrorAction Stop
        Write-Host "  Service restarted" -ForegroundColor Green
        Start-Sleep -Seconds 5
    } catch {
        Write-Host "  WARNING: Could not restart (may need admin)" -ForegroundColor Yellow
        Write-Host "  Please restart manually: services.msc" -ForegroundColor Yellow
    }
} else {
    Write-Host "  WARNING: Service not found" -ForegroundColor Yellow
}

Write-Host ""

# Step 5: Create Database
Write-Host "Step 4: Creating database 'bellapro'..." -ForegroundColor Yellow
$env:PGPASSWORD = "Bella123"

# Wait a bit for service to be ready
Start-Sleep -Seconds 2

# Check if database exists
$checkCmd = "SELECT 1 FROM pg_database WHERE datname = 'bellapro';"
$checkResult = & $psqlPath -U postgres -h localhost -p 5432 -d postgres -t -c $checkCmd 2>&1

if ($checkResult -match "1") {
    Write-Host "  Database already exists" -ForegroundColor Gray
} else {
    # Create database
    $createResult = & $psqlPath -U postgres -h localhost -p 5432 -d postgres -c "CREATE DATABASE bellapro;" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  Database created successfully!" -ForegroundColor Green
    } else {
        Write-Host "  ERROR: Failed to create database" -ForegroundColor Red
        Write-Host "  Output: $createResult" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "If connection still fails, you may need to:" -ForegroundColor Yellow
        Write-Host "  1. Run this script as Administrator" -ForegroundColor White
        Write-Host "  2. Manually edit PostgreSQL config files" -ForegroundColor White
        Write-Host "  3. Restart PostgreSQL service manually" -ForegroundColor White
        exit 1
    }
}

# Step 6: Set password
Write-Host "Step 5: Setting postgres password..." -ForegroundColor Yellow
$pwdResult = & $psqlPath -U postgres -h localhost -p 5432 -d postgres -c "ALTER USER postgres WITH PASSWORD 'Bella123';" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Password configured" -ForegroundColor Green
} else {
    Write-Host "  Password may already be set" -ForegroundColor Gray
}

# Step 7: Verify
Write-Host ""
Write-Host "Step 6: Verifying database..." -ForegroundColor Yellow
$verifyResult = & $psqlPath -U postgres -h localhost -p 5432 -d bellapro -c "SELECT version();" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "SUCCESS! Database is ready!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Run: npm run prisma:migrate" -ForegroundColor White
    Write-Host "  2. Run: npm start" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "  WARNING: Verification failed" -ForegroundColor Yellow
    Write-Host "  Output: $verifyResult" -ForegroundColor Yellow
}

Write-Host ""

