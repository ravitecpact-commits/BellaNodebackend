# PowerShell script to test EC2 deployment
param(
    [string]$EC2Host = "ec2-98-94-15-239.compute-1.amazonaws.com",
    [int]$Port = 9020
)

$baseUrl = "http://${EC2Host}:${Port}/newbackend/api"

Write-Host "🧪 Testing Bella Backend Deployment" -ForegroundColor Cyan
Write-Host "Base URL: $baseUrl" -ForegroundColor Yellow
Write-Host ""

# Test 1: Health Check (Available Preferences)
Write-Host "Test 1: Health Check - Available Preferences" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/system/preference/available" -Method GET -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ SUCCESS - Server is responding!" -ForegroundColor Green
        Write-Host "Response: $($response.Content)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 2: Create Profile
Write-Host "Test 2: User Registration" -ForegroundColor Yellow
$timestamp = [DateTimeOffset]::Now.ToUnixTimeSeconds()
$testUser = @{
    email = "test${timestamp}@example.com"
    name = "Test User $timestamp"
    dob = "1995-05-15"
    gender = "male"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/create-profile" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $testUser `
        -UseBasicParsing
    
    if ($response.StatusCode -eq 201) {
        Write-Host "✅ SUCCESS - User registered!" -ForegroundColor Green
        $responseData = $response.Content | ConvertFrom-Json
        Write-Host "User ID: $($responseData.user.id)" -ForegroundColor Gray
        Write-Host "Token: $($responseData.token.Substring(0, 50))..." -ForegroundColor Gray
    }
} catch {
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "Response: $responseBody" -ForegroundColor Gray
    } else {
        Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

# Summary
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "📊 Test Summary" -ForegroundColor Cyan
Write-Host "Base URL: $baseUrl" -ForegroundColor Yellow
Write-Host ""
Write-Host "If all tests passed, your deployment is successful! 🎉" -ForegroundColor Green
Write-Host "If tests failed, check:" -ForegroundColor Yellow
Write-Host "  1. EC2 Security Group allows port $Port" -ForegroundColor White
Write-Host "  2. Application is running: ssh into EC2 and run 'pm2 status'" -ForegroundColor White
Write-Host "  3. Check logs: ssh into EC2 and run 'pm2 logs bella-backend'" -ForegroundColor White
Write-Host ""

