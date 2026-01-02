# Script para gerar JWT Secrets seguros
# Execute no PowerShell: .\generate-secrets.ps1

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  GERADOR DE SECRETS JWT PARA PRODUÇÃO" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Gerar JWT_SECRET
Write-Host "Gerando JWT_SECRET..." -ForegroundColor Yellow
$jwtSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
Write-Host "JWT_SECRET=" -NoNewline -ForegroundColor Green
Write-Host $jwtSecret -ForegroundColor White
Write-Host ""

# Gerar JWT_REFRESH_SECRET
Write-Host "Gerando JWT_REFRESH_SECRET..." -ForegroundColor Yellow
$jwtRefreshSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
Write-Host "JWT_REFRESH_SECRET=" -NoNewline -ForegroundColor Green
Write-Host $jwtRefreshSecret -ForegroundColor White
Write-Host ""

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  COPIE OS VALORES ACIMA E CONFIGURE NA VERCEL" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "PRÓXIMOS PASSOS:" -ForegroundColor Yellow
Write-Host "1. Acesse: https://vercel.com/dashboard" -ForegroundColor White
Write-Host "2. Vá em: Settings → Environment Variables" -ForegroundColor White
Write-Host "3. Adicione JWT_SECRET com o valor acima" -ForegroundColor White
Write-Host "4. Adicione JWT_REFRESH_SECRET com o valor acima" -ForegroundColor White
Write-Host "5. Selecione: Production, Preview, Development" -ForegroundColor White
Write-Host "6. Clique em Save" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  IMPORTANTE: Guarde esses valores em um local seguro!" -ForegroundColor Red
Write-Host ""
