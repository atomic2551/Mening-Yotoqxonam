# USB orqali ulangan telefonni shu kompyuterdagi lokal bazaga ulaydi (adb reverse).
# Tarmoq va firewall ochilmaydi. Kabel uzilsa, buyruqni qayta bajaring.
# Matnlar ASCII: Windows PowerShell 5.1 BOM'siz UTF-8 faylni noto'g'ri o'qiydi.
$root = Split-Path $PSScriptRoot -Parent
$apk = Join-Path $root 'app\build\outputs\apk\debug\app-debug.apk'
$app = 'com.talabalar.turarjoy'
function Fail($text) { Write-Host "`nXATO: $text" -ForegroundColor Red; exit 1 }

$sdk = @($env:ANDROID_HOME, 'C:\Android\Sdk', "$env:LOCALAPPDATA\Android\Sdk") | Where-Object { $_ -and (Test-Path "$_\platform-tools\adb.exe") } | Select-Object -First 1
if (-not $sdk) { Fail 'adb topilmadi. Android SDK Platform-Tools kerak.' }
$adb = "$sdk\platform-tools\adb.exe"
if (-not (Test-Path $apk)) { Fail 'Ilova yig''ilmagan. Android Studio''da Build > Build APK ni bajaring.' }
if (-not (Get-NetTCPConnection -LocalPort 54321 -State Listen -ErrorAction SilentlyContinue)) { Fail 'Lokal baza ishlamayapti. Avval ishga-tushir.cmd ni oching.' }

$lines = & $adb devices | Select-Object -Skip 1 | Where-Object { $_ -match '\S' }
if ($lines -match 'unauthorized') { Fail 'Telefon ekranida "Allow USB debugging" ga ruxsat bering va qayta urining.' }
$devices = @($lines | Where-Object { $_ -match '\tdevice$' } | ForEach-Object { ($_ -split '\t')[0] })
if ($devices.Count -eq 0) { Fail 'Telefon topilmadi. USB kabelni ulang va telefonda USB debugging ni yoqing.' }
if ($devices.Count -gt 1) { Fail 'Bir nechta qurilma ulangan. Faqat bitta telefonni qoldiring.' }
$id = $devices[0]

Write-Host '> Telefon lokal bazaga ulanmoqda'
& $adb -s $id reverse tcp:54321 tcp:54321 | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'Telefonni bazaga ulab bo''lmadi.' }
Write-Host "> Ilova o'rnatilmoqda"
& $adb -s $id install -r $apk
if ($LASTEXITCODE -ne 0) { Fail 'Ilova o''rnatilmadi. Telefondagi so''rovga ruxsat bering.' }
& $adb -s $id shell am start -n "$app/.MainActivity" | Out-Null
Write-Host "`nTayyor. Telefonda ilova ochildi. Kabelni uzmang: ilova bazaga shu kabel orqali ulangan."
