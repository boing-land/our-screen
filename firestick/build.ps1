# Our Screen: builds the Fire Stick app (no Android Studio, no Gradle). Output: out\ourscreen.apk
#
#   .\build.ps1                               build only
#   .\build.ps1 -Install -Stick 192.168.1.50  build, then install on the Fire Stick (ADB debugging on, same Wi-Fi)
#
# Needs, next to this script:
#   server.txt        your Worker's address, e.g. https://our-screen.yourname.workers.dev   (one line)
#   relay-token.txt   the same secret you saved as STICK_TOKEN in Cloudflare                  (one line)
#   tools\            jdk\ , android-sdk\ (platform 28, build-tools 34.0.0) and platform-tools\   (see README)
# Optional (LG TV volume and power from the phone): lg-key.txt and lg-pairing.json, made by the pairing step in the README.
param([switch]$Install, [string]$Stick = "", [string]$AppId = "land.boing.ourscreen.open", [string]$Tools = "")
# About the app id and the fresh install (Fire OS 7.6.8.8):
#   * The Fire Stick home screen draws the tile correctly only after a FRESH install, so -Install removes the app first.
#   * It remembers an app's picture by app id, even after removal: a changed icon only shows under a new app id.
#   * A fresh install puts the tile at the END of the app list. Move it to the front (Menu button on the tile, "Move to front").
$here = $PSScriptRoot
if ($Tools -eq "") { $Tools = Join-Path $here "tools" }
function Need([string]$f, [string]$why) { if (-not (Test-Path (Join-Path $here $f))) { "MISSING: $f ($why). See README."; exit 1 } }
Need "server.txt" "your Worker's address"
Need "relay-token.txt" "the STICK_TOKEN secret"
$server = (Get-Content (Join-Path $here "server.txt") -Raw).Trim().TrimEnd('/')
if ($server -notmatch '^https://') { "server.txt must start with https://"; exit 1 }

$env:JAVA_HOME = (Get-ChildItem (Join-Path $Tools "jdk") -Directory | Select-Object -First 1).FullName
$env:Path = (Join-Path $env:JAVA_HOME "bin") + ";" + $env:Path
$sdk = Join-Path $Tools "android-sdk"
$bt = Join-Path $sdk "build-tools\34.0.0"
$androidJar = Join-Path $sdk "platforms\android-28\android.jar"
$out = Join-Path $here "out"
function Check([string]$what) { if ($LASTEXITCODE -ne 0) { "BUILD FAILED at: " + $what; exit 1 } }

# Your own signing key, made once. Its password is kept in keystore-password.txt (never share either file).
$ks = Join-Path $here "ourscreen.keystore"
$kp = Join-Path $here "keystore-password.txt"
if (-not (Test-Path $ks)) {
  $pw = -join ((48..57) + (97..122) | Get-Random -Count 24 | ForEach-Object { [char]$_ })
  Set-Content -Path $kp -Value $pw -NoNewline
  & keytool -genkeypair -keystore $ks -alias ourscreen -keyalg RSA -keysize 2048 -validity 10000 -storepass $pw -keypass $pw -dname "CN=Our Screen" | Out-Null; Check "keytool"
}
$pw = (Get-Content $kp -Raw).Trim()

if (Test-Path $out) { Remove-Item $out -Recurse -Force }
$gen = Join-Path $out "gen"
New-Item -ItemType Directory -Force -Path $out, (Join-Path $out "classes"), $gen, (Join-Path $gen "land\boing\ourscreen") | Out-Null

# The server address goes into the app as Config.SERVER.
[IO.File]::WriteAllText((Join-Path $gen "land\boing\ourscreen\Config.java"), ("package land.boing.ourscreen;`nfinal class Config { static final String SERVER = `"" + $server + "`"; }"))

# Secrets travel inside the app as assets (never in the source).
$assets = Join-Path $out "assets"
New-Item -ItemType Directory -Force -Path $assets | Out-Null
Copy-Item (Join-Path $here "relay-token.txt") (Join-Path $assets "relay-token.txt") -Force
foreach ($f in "lg-key.txt", "lg-pairing.json", "lg-host.txt") { if (Test-Path (Join-Path $here $f)) { Copy-Item (Join-Path $here $f) (Join-Path $assets $f) -Force } }

& (Join-Path $bt "aapt2.exe") compile --dir (Join-Path $here "res") -o (Join-Path $out "res.zip"); Check "aapt2 compile"
$linkArgs = @("link", "-o", (Join-Path $out "base.apk"), "-I", $androidJar, "--manifest", (Join-Path $here "AndroidManifest.xml"), "--java", $gen, "--custom-package", "land.boing.ourscreen", "-A", $assets)
if ($AppId -ne "") { $linkArgs += @("--rename-manifest-package", $AppId) }
$linkArgs += (Join-Path $out "res.zip")
& (Join-Path $bt "aapt2.exe") @linkArgs; Check "aapt2 link"

$sources = @(Get-ChildItem (Join-Path $here "src"), $gen -Recurse -Filter *.java | ForEach-Object { $_.FullName })
& javac -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 -classpath $androidJar -d (Join-Path $out "classes") @sources; Check "javac"

$classes = @(Get-ChildItem (Join-Path $out "classes") -Recurse -Filter *.class | ForEach-Object { $_.FullName })
& (Join-Path $bt "d8.bat") --lib $androidJar --min-api 25 --output $out @classes; Check "d8"

Push-Location $out
# aapt (not "jar uf"): jar squeezes the pictures again, and the Fire Stick home screen cannot read a squeezed icon.
& (Join-Path $bt "aapt.exe") add base.apk classes.dex | Out-Null; Check "add dex"
Pop-Location
& (Join-Path $bt "zipalign.exe") -f 4 (Join-Path $out "base.apk") (Join-Path $out "aligned.apk"); Check "zipalign"
& (Join-Path $bt "apksigner.bat") sign --ks $ks --ks-key-alias ourscreen --ks-pass ("pass:" + $pw) --key-pass ("pass:" + $pw) --out (Join-Path $out "ourscreen.apk") (Join-Path $out "aligned.apk"); Check "sign"
"BUILT: " + (Join-Path $out "ourscreen.apk") + " (" + [math]::Round((Get-Item (Join-Path $out "ourscreen.apk")).Length / 1KB) + " KB)"

if ($Install) {
  if ($Stick -eq "") { "Add -Stick <Fire Stick address>, found under Settings > My Fire TV > About > Network."; exit 1 }
  if ($Stick -notmatch ':') { $Stick = $Stick + ":5555" }
  $adb = Join-Path $Tools "platform-tools\adb.exe"
  & $adb connect $Stick | Out-Null
  & $adb -s $Stick uninstall $AppId | Out-Null
  Start-Sleep -Seconds 3
  & $adb -s $Stick install (Join-Path $out "ourscreen.apk"); Check "install"
  Start-Sleep -Seconds 4
  # Fresh start helper: Amazon shows no switch for it, so it is switched on here (added to any helpers already on).
  $mine = $AppId + "/land.boing.ourscreen.FreshService"
  $cur = (& $adb -s $Stick shell settings get secure enabled_accessibility_services).Trim()
  $list = @($cur -split ':' | Where-Object { $_ -ne "" -and $_ -ne "null" -and $_ -ne $mine })
  & $adb -s $Stick shell settings put secure enabled_accessibility_services ((@($list) + $mine) -join ':') | Out-Null
  & $adb -s $Stick shell settings put secure accessibility_enabled 1 | Out-Null
  # Lets the app see what is playing and jump 15 seconds (see MediaListener).
  & $adb -s $Stick shell cmd notification allow_listener ($AppId + "/land.boing.ourscreen.MediaListener") | Out-Null
  & $adb -s $Stick shell am start -n ($AppId + "/land.boing.ourscreen.MainActivity") | Out-Null
  "INSTALLED as " + $AppId + ". The tile is at the end of the app list: move it to the front (Menu button, Move to front)."
}
