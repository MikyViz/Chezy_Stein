# Download Fonts Script
# Run this script to automatically download all required fonts

Write-Host "📥 Downloading fonts for WhatsApp Transcription System..." -ForegroundColor Cyan
Write-Host ""

$fontsDir = ".\fonts"

# Create fonts directory if it doesn't exist
if (-not (Test-Path $fontsDir)) {
    New-Item -ItemType Directory -Path $fontsDir | Out-Null
    Write-Host "✅ Created fonts directory" -ForegroundColor Green
}

Set-Location $fontsDir

# Font URLs (from Google Fonts CDN)
$fonts = @{
    "NotoSansHebrew-Regular.ttf" = "https://github.com/google/fonts/raw/main/ofl/notosanshebrew/NotoSansHebrew%5Bwdth%2Cwght%5D.ttf"
    "NotoSansThai-Regular.ttf" = "https://github.com/google/fonts/raw/main/ofl/notosansthai/NotoSansThai%5Bwdth%2Cwght%5D.ttf"
    "NotoSans-Regular.ttf" = "https://github.com/google/fonts/raw/main/ofl/notosans/NotoSans%5Bwdth%2Cwght%5D.ttf"
}

$downloaded = 0
$failed = 0

foreach ($font in $fonts.GetEnumerator()) {
    $fileName = $font.Key
    $url = $font.Value
    
    Write-Host "⬇️  Downloading $fileName..." -ForegroundColor Yellow
    
    try {
        Invoke-WebRequest -Uri $url -OutFile $fileName -ErrorAction Stop
        Write-Host "   ✅ $fileName downloaded successfully" -ForegroundColor Green
        $downloaded++
    }
    catch {
        Write-Host "   ❌ Failed to download $fileName" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
    }
}

Set-Location ..

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "📊 Download Summary:" -ForegroundColor Cyan
Write-Host "   ✅ Successful: $downloaded/3" -ForegroundColor Green

if ($failed -gt 0) {
    Write-Host "   ❌ Failed: $failed/3" -ForegroundColor Red
    Write-Host ""
    Write-Host "⚠️  Some fonts failed to download. Please download them manually." -ForegroundColor Yellow
    Write-Host "   See fonts/DOWNLOAD_FONTS.txt for instructions." -ForegroundColor Yellow
}
else {
    Write-Host ""
    Write-Host "🎉 All fonts downloaded successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "✅ Next steps:" -ForegroundColor Cyan
    Write-Host "   1. Run: npm install" -ForegroundColor White
    Write-Host "   2. Configure .env file" -ForegroundColor White
    Write-Host "   3. Run: npm start" -ForegroundColor White
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
