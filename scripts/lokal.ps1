# Lokal ishga tushirish: Docker, Supabase, paketlar, build va sayt.
# Matnlar ASCII: Windows PowerShell 5.1 BOM'siz UTF-8 faylni noto'g'ri o'qiydi.
param([switch]$Toxtat, [switch]$BrauzerSiz)

$root = Split-Path $PSScriptRoot -Parent
$web = Join-Path $root 'web'
$cli = 'supabase@3.8.0'
$url = 'http://localhost:3000'

function Step($text) { Write-Host "`n> $text" -ForegroundColor Cyan }
function Fail($text) { Write-Host "`nXATO: $text" -ForegroundColor Red; exit 1 }
function Test-Docker { cmd /c 'docker info >nul 2>&1'; return $LASTEXITCODE -eq 0 }

foreach ($tool in 'node', 'npx', 'docker') {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { Fail "$tool topilmadi. Node.js 22+ va Docker Desktop kerak." }
}
Set-Location $root

if ($Toxtat) {
    if (-not (Test-Docker)) { Write-Host "Docker o'chiq, baza ham ishlamayapti."; exit 0 }
    Step "Lokal baza to'xtatilmoqda (ma'lumot saqlanadi)"
    cmd /c "npx --yes $cli stop"
    exit $LASTEXITCODE
}

if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) {
    Fail "3000-port band. Sayt allaqachon ishlayotgan bo'lsa, $url ni oching."
}

if (-not (Test-Docker)) {
    Step 'Docker Desktop ochilmoqda'
    $docker = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
    if (-not (Test-Path $docker)) { Fail "Docker Desktop topilmadi. Uni qo'lda oching." }
    Start-Process $docker
    $deadline = (Get-Date).AddMinutes(3)
    while (-not (Test-Docker)) {
        if ((Get-Date) -gt $deadline) { Fail 'Docker 3 daqiqada tayyor bo''lmadi. Uni tekshirib, qayta urining.' }
        Start-Sleep 3
    }
}

Step 'Lokal baza ishga tushmoqda (birinchi marta bir necha daqiqa)'
cmd /c "npx --yes $cli start -x studio,postgres-meta,imgproxy,vector,logflare,realtime,storage-api,edge-runtime,supavisor >nul"
if ($LASTEXITCODE -ne 0) { Fail 'Baza ishga tushmadi. Yuqoridagi xabarni o''qing.' }
cmd /c "npx --yes $cli migration up >nul"
if ($LASTEXITCODE -ne 0) { Fail 'Migratsiyalar qo''llanmadi.' }

$status = cmd /c "npx --yes $cli status -o env 2>nul"
$key = ($status | Select-String '^ANON_KEY="?([^"]+)"?$').Matches | ForEach-Object { $_.Groups[1].Value }
if (-not $key) { Fail 'Lokal bazaning ochiq kaliti topilmadi.' }
$envFile = Join-Path $web '.env.local'
$envText = "NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`nNEXT_PUBLIC_SUPABASE_ANON_KEY=$key`n"
if (-not (Test-Path $envFile)) { [IO.File]::WriteAllText($envFile, $envText) }
elseif ([IO.File]::ReadAllText($envFile) -notmatch '127\.0\.0\.1:54321') { Fail 'web\.env.local boshqa bazaga ulangan. Bu buyruq faqat lokal baza uchun.' }
elseif ([IO.File]::ReadAllText($envFile) -ne $envText) { [IO.File]::WriteAllText($envFile, $envText) }

Set-Location $web
$installed = Join-Path $web 'node_modules\.package-lock.json'
$lock = Join-Path $web 'package-lock.json'
if (-not (Test-Path $installed) -or (Get-Item $lock).LastWriteTime -gt (Get-Item -Force $installed).LastWriteTime) {
    Step "Paketlar o'rnatilmoqda"
    cmd /c 'npm ci --no-fund --no-audit'
    if ($LASTEXITCODE -ne 0) { Fail 'Paketlar o''rnatilmadi. Internetni tekshiring.' }
}

# Kod, paketlar yoki sozlama oxirgi builddan keyin o'zgargan bo'lsagina qayta yig'iladi.
$buildId = Join-Path $web '.next\BUILD_ID'
$inputs = @(Get-ChildItem (Join-Path $web 'src') -Recurse -File) + @(Get-ChildItem $web -File -Force | Where-Object { $_.Name -match '\.(mjs|ts|json|local)$' -and $_.Name -ne 'next-env.d.ts' })
$newest = ($inputs | Measure-Object LastWriteTime -Maximum).Maximum
if (-not (Test-Path $buildId) -or $newest -gt (Get-Item $buildId).LastWriteTime) {
    Step "Sayt yig'ilmoqda"
    cmd /c 'npm run build'
    if ($LASTEXITCODE -ne 0) { Fail 'Build xato berdi.' }
}

Step "Sayt: $url   (xatlar: http://127.0.0.1:54324)"
Write-Host "Saytni to'xtatish: Ctrl+C. Bazani to'xtatish: .\ishga-tushir.cmd -Toxtat"
if (-not $BrauzerSiz) {
    Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoProfile', '-Command', "for (`$i=0; `$i -lt 60; `$i++) { try { Invoke-WebRequest -UseBasicParsing $url/privacy -TimeoutSec 3 | Out-Null; Start-Process $url; break } catch { Start-Sleep 1 } }"
}
cmd /c 'npx next start --port 3000 --hostname localhost'
