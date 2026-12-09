# Run on Windows PowerShell with Flutter stable, Visual Studio C++ and Node 22+ installed.
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
function Run-Checked([string]$Exe, [string[]]$Arguments) {
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe failed with exit code $LASTEXITCODE" }
}
if ($env:OS -ne 'Windows_NT') { throw 'Windows build requires Windows.' }
$flutter = (Get-Command flutter -ErrorAction Stop).Source
$node = (Get-Command node.exe -ErrorAction Stop).Source
$npm = (Get-Command npm.cmd -ErrorAction Stop).Source
Write-Host 'FRESHPLATE BUILD FIX V3' -ForegroundColor Green
$nodeVersion = (& $node --version).Trim()
$nodeMajor = [int](($nodeVersion.TrimStart('v') -split '\.')[0])
Write-Host "Detected Node.js: $nodeVersion"
if ($nodeMajor -lt 22) { throw 'Node.js 22 LTS or newer is required for SQLite.' }
Run-Checked $node @('-e', "require('node:sqlite')")
Write-Host 'Node.js and SQLite checks passed.' -ForegroundColor Green
if (!(Test-Path 'windows\CMakeLists.txt')) {
    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('freshplate-build-' + [guid]::NewGuid())
    try {
        Run-Checked $flutter @('create','--platforms=windows','--project-name','freshplate_desktop','--org','com.freshplate',$tmp)
        Copy-Item (Join-Path $tmp 'windows') (Join-Path $Root 'windows') -Recurse
    } finally { if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force } }
}
Push-Location (Join-Path $Root 'gateway\server')
try {
    Run-Checked $npm @('install','--omit=dev','--no-audit','--no-fund')
    Run-Checked $node @('--test','gateway.test.cjs','desktop.test.cjs','http-desktop.test.cjs')
} finally { Pop-Location }
Run-Checked $flutter @('pub','get')
Run-Checked $flutter @('analyze','--no-fatal-infos','--no-fatal-warnings')
Run-Checked $flutter @('test')
Run-Checked $flutter @('build','windows','--release')
$release = Join-Path $Root 'build\windows\x64\runner\Release'
if (!(Test-Path (Join-Path $release 'freshplate_desktop.exe'))) { throw 'Expected x64 release executable was not found.' }
$stage = Join-Path $Root 'dist\app'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item $stage -ItemType Directory -Force | Out-Null
Copy-Item "$release\*" $stage -Recurse -Force
$dest = Join-Path $stage 'gateway'
New-Item $dest -ItemType Directory -Force | Out-Null
# Copy the trusted engine and complete v3 web fallback; exclude developer test fixtures and secrets.
foreach ($d in @('js','css','libs','assets')) { Copy-Item (Join-Path $Root "gateway\$d") $dest -Recurse }
Get-ChildItem (Join-Path $Root 'gateway') -File | Where-Object {$_.Extension -in @('.html','.json','.js','.rules')} | Copy-Item -Destination $dest
New-Item (Join-Path $dest 'server') -ItemType Directory -Force | Out-Null
foreach ($f in @('server.cjs','engine.cjs','service.cjs','store.cjs','desktop-store.cjs','desktop-api.cjs','package.json','backup.cjs')) { Copy-Item (Join-Path $Root "gateway\server\$f") (Join-Path $dest 'server') }
Copy-Item (Join-Path $Root 'gateway\server\node_modules') (Join-Path $dest 'server') -Recurse
Copy-Item $node (Join-Path $dest 'node.exe')
Copy-Item (Join-Path $Root 'README.md') $stage
Copy-Item (Join-Path $Root 'scripts\stop-gateway.ps1') $stage
Copy-Item (Join-Path $Root 'scripts\backup.ps1') $stage
# Bundle the official Node license when installed alongside node.exe.
$nodeLicense = Join-Path (Split-Path -Parent $node) 'LICENSE'
if (Test-Path $nodeLicense) { Copy-Item $nodeLicense (Join-Path $dest 'NODE-LICENSE.txt') }
$distZip = Join-Path $Root 'dist\FreshPlate-portable.zip'
if (Test-Path $distZip) {Remove-Item $distZip -Force}
Compress-Archive -Path "$stage\*" -DestinationPath $distZip
$iscc = Get-Command ISCC.exe -ErrorAction SilentlyContinue
if ($iscc) { Run-Checked $iscc.Source @((Join-Path $Root 'installer\FreshPlate.iss')) }
else {
    $candidates = @("${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe", "$env:ProgramFiles\Inno Setup 6\ISCC.exe")
    $compiler = $candidates | Where-Object {Test-Path $_} | Select-Object -First 1
    if ($compiler) { Run-Checked $compiler @((Join-Path $Root 'installer\FreshPlate.iss')) }
    else { Write-Warning 'Inno Setup not installed. Portable ZIP is ready; install Inno Setup 6 and run ISCC installer\FreshPlate.iss to build setup.exe.' }
}
Write-Host "Build output: $Root\dist" -ForegroundColor Green
