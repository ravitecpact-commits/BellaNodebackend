# PowerShell Script to Setup PostgreSQL Database Locally
# This script will check, install (if needed), and create the bellapro database

Write-Host "🐘 PostgreSQL Local Setup Script" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
$pgService = Get-Service -Name postgresql* -ErrorAction SilentlyContinue

if (-not $pgService) {
    Write-Host "❌ PostgreSQL is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 Please install PostgreSQL:" -ForegroundColor Yellow
    Write-Host "   1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor White
    Write-Host "   2. Install with password: Bella123" -ForegroundColor White
    Write-Host "   3. Keep default port: 5432" -ForegroundColor White
    Write-Host "   4. Run this script again after installation" -ForegroundColor White
    Write-Host ""
    Write-Host "📖 See: INSTALL_POSTGRESQL_WINDOWS.md for detailed guide" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ PostgreSQL is installed" -ForegroundColor Green
Write-Host "   Service: $($pgService.Name)" -ForegroundColor Gray
Write-Host ""

# Check if PostgreSQL service is running
if ($pgService.Status -ne 'Running') {
    Write-Host "⚠️  PostgreSQL service is not running" -ForegroundColor Yellow
    Write-Host "   Attempting to start PostgreSQL service..." -ForegroundColor Yellow
    
    try {
        Start-Service -Name $pgService.Name -ErrorAction Stop
        Write-Host "✅ PostgreSQL service started!" -ForegroundColor Green
        Start-Sleep -Seconds 2
    } catch {
        Write-Host "❌ Failed to start PostgreSQL service" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host ""
        Write-Host "💡 Try starting manually:" -ForegroundColor Yellow
        Write-Host "   1. Press Win + R, type: services.msc" -ForegroundColor White
        Write-Host "   2. Find PostgreSQL service" -ForegroundColor White
        Write-Host "   3. Right-click → Start" -ForegroundColor White
        exit 1
    }
} else {
    Write-Host "✅ PostgreSQL service is running" -ForegroundColor Green
}

Write-Host ""

# Find PostgreSQL installation path
$pgPaths = @(
    "C:\Program Files\PostgreSQL\14\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe",
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\14\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\15\bin\psql.exe"
)

$psqlPath = $null
foreach ($path in $pgPaths) {
    if (Test-Path $path) {
        $psqlPath = $path
        break
    }
}

if (-not $psqlPath) {
    # Try to find psql in PATH
    $psqlPath = Get-Command psql -ErrorAction SilentlyContinue
    if ($psqlPath) {
        $psqlPath = $psqlPath.Source
    }
}

if (-not $psqlPath) {
    Write-Host "❌ Could not find psql.exe" -ForegroundColor Red
    Write-Host "   Please add PostgreSQL bin directory to PATH" -ForegroundColor Yellow
    Write-Host "   Or use full path to psql.exe" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Found PostgreSQL: $psqlPath" -ForegroundColor Green
Write-Host ""

# Set PostgreSQL password environment variable
$env:PGPASSWORD = "Bella123"

# Step 1: Check if database exists
Write-Host "Step 1: Checking if 'bellapro' database exists..." -ForegroundColor Yellow
$dbCheck = & $psqlPath -U postgres -h localhost -p 5432 -lqt 2>&1 | Select-String "bellapro"

if ($dbCheck) {
    Write-Host "✅ Database 'bellapro' already exists" -ForegroundColor Green
} else {
    Write-Host "📦 Database 'bellapro' does not exist" -ForegroundColor Yellow
    Write-Host "   Creating database..." -ForegroundColor Yellow
    
    # Create database
    $createDb = & $psqlPath -U postgres -h localhost -p 5432 -c "CREATE DATABASE bellapro;" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database 'bellapro' created successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to create database" -ForegroundColor Red
        Write-Host "   Error: $createDb" -ForegroundColor Red
        
        # Try to set password first
        Write-Host "   Attempting to set postgres password..." -ForegroundColor Yellow
        & $psqlPath -U postgres -h localhost -p 5432 -c "ALTER USER postgres WITH PASSWORD 'Bella123';" 2>&1 | Out-Null
        
        # Try creating database again
        $createDb2 = & $psqlPath -U postgres -h localhost -p 5432 -c "CREATE DATABASE bellapro;" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Database 'bellapro' created successfully!" -ForegroundColor Green
        } else {
            Write-Host "❌ Still failed. Error: $createDb2" -ForegroundColor Red
            exit 1
        }
    }
}

Write-Host ""

# Step 2: Set postgres user password
Write-Host "Step 2: Setting postgres user password..." -ForegroundColor Yellow
$setPassword = & $psqlPath -U postgres -h localhost -p 5432 -c "ALTER USER postgres WITH PASSWORD 'Bella123';" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Password configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Password may already be set (non-critical)" -ForegroundColor Yellow
}

Write-Host ""

# Step 3: Test connection
Write-Host "Step 3: Testing database connection..." -ForegroundColor Yellow
$testConnection = & $psqlPath -U postgres -h localhost -p 5432 -d bellapro -c "SELECT version();" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Successfully connected to 'bellapro' database!" -ForegroundColor Green
    $version = ($testConnection | Select-String "PostgreSQL").ToString()
    Write-Host "   $version" -ForegroundColor Gray
} else {
    Write-Host "❌ Connection test failed" -ForegroundColor Red
    Write-Host "   Error: $testConnection" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🎉 Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Run: npm run prisma:generate" -ForegroundColor White
Write-Host "   2. Run: npm run prisma:migrate" -ForegroundColor White
Write-Host "   3. Run: npm start" -ForegroundColor White
Write-Host ""
Write-Host "🔗 Connection String:" -ForegroundColor Cyan
Write-Host "   postgresql://postgres:Bella123@localhost:5432/bellapro?schema=public" -ForegroundColor Gray
Write-Host ""

