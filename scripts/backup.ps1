$ErrorActionPreference='Stop'
$config=Get-Content "$env:LOCALAPPDATA\FreshPlate\Config\desktop.json" -Raw | ConvertFrom-Json
$base=$config.dataPath
$root=Split-Path -Parent $PSScriptRoot
$gateway=Join-Path $PSScriptRoot 'gateway'
if (!(Test-Path $gateway)) {$gateway=Join-Path $root 'gateway'}
$node=Join-Path $gateway 'node.exe'
if (!(Test-Path $node)) {$node=(Get-Command node.exe).Source}
$target=Join-Path $base ('Backups\freshplate-'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'.db')
& $node (Join-Path $gateway 'server\backup.cjs') (Join-Path $base 'Database\freshplate.db') $target
if ($LASTEXITCODE -ne 0) {throw 'Backup failed'}
