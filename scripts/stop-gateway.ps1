# Stop only a local FreshPlate gateway owned by this Windows user. Use during maintenance.
$ErrorActionPreference='Stop'
$config=Get-Content "$env:LOCALAPPDATA\FreshPlate\Config\desktop.json" -Raw | ConvertFrom-Json
$gateway=Join-Path $PSScriptRoot 'gateway\server\server.cjs'
if (!(Test-Path $gateway)) {$gateway=Join-Path (Split-Path -Parent $PSScriptRoot) 'gateway\server\server.cjs'}
$server=[IO.Path]::GetFullPath($gateway)
$processes=Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($server)}
foreach($p in $processes){Stop-Process -Id $p.ProcessId; Write-Host "Stopped FreshPlate gateway $($p.ProcessId)"}
if (!$processes) { Write-Host 'No matching local gateway found.' }
