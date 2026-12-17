<#
  HOST - Ajusta las VMs del laboratorio al diseno de la Unidad II:
    nombres DC-SRV01, SQL-SRV01, SQL-SRV02; red de servidores (192.168.20.0/24),
    red de replicacion (192.168.40.0/24) en los nodos SQL y discos D: (25 GB) y E: (15 GB).
  Se ejecuta con las VMs apagadas (01-crear-vms.ps1 ya lo llama al final).
#>
$ErrorActionPreference = 'Stop'
$vb = 'C:\Program Files\Oracle\VirtualBox\VBoxManage.exe'
function VBox { & $vb @args; if ($LASTEXITCODE -ne 0) { throw "VBoxManage $($args -join ' ') fallo ($LASTEXITCODE)" } }

$plan = @(
    @{ Antes = 'DC-SRV01'; Nombre = 'DC-SRV01';  Mac1 = '080027200010'; Mac2 = $null;          Discos = $false }
    @{ Antes = 'SQL-SRV01'; Nombre = 'SQL-SRV01'; Mac1 = '080027200021'; Mac2 = '080027400021'; Discos = $true }
    @{ Antes = 'SQL-SRV02'; Nombre = 'SQL-SRV02'; Mac1 = '080027200022'; Mac2 = '080027400022'; Discos = $true }
)
foreach ($p in $plan) {
    $lista = (& $vb list vms) -join "`n"
    if ($lista -match "`"$($p.Antes)`"") { VBox modifyvm $p.Antes --name $p.Nombre }
    $n = $p.Nombre
    if (((& $vb showvminfo $n --machinereadable) -join "`n") -notmatch 'VMState="poweroff"') { throw "Apague $n antes de ajustar." }

    VBox modifyvm $n --nic1 intnet --intnet1 HA_SQL_NET --macaddress1 $p.Mac1
    if ($p.Mac2) { VBox modifyvm $n --nic2 intnet --intnet2 HA_SQL_REPL --nictype2 82540EM --cableconnected2 on --macaddress2 $p.Mac2 }

    # Los discos extra heredados de la VM base (laboratorio anterior) se separan del clon
    foreach ($puerto in 2, 3) {
        $info = (& $vb showvminfo $n --machinereadable) -join "`n"
        if ($info -match "`"SATA-$puerto-0`"=`"([^`"]+)`"" -and $Matches[1] -notin 'none', 'emptydrive' -and $Matches[1] -notmatch '_datos|_log') {
            VBox storageattach $n --storagectl SATA --port $puerto --device 0 --medium none
        }
    }
    if ($p.Discos) {
        $dir = Split-Path ((& $vb showvminfo $n --machinereadable | Select-String '^CfgFile=').ToString().Split('"')[1] -replace '\\\\', '\')
        $puerto = 2
        foreach ($d in @(@{ Suf = 'datos'; MB = 25600 }, @{ Suf = 'log'; MB = 15360 })) {
            $vdi = Join-Path $dir "$($n)_$($d.Suf).vdi"
            if (-not (Test-Path $vdi)) { VBox createmedium disk --filename $vdi --size $d.MB --format VDI }
            VBox storageattach $n --storagectl SATA --port $puerto --device 0 --type hdd --medium $vdi
            $puerto++
        }
    }
    if (((& $vb snapshot $n list 2>$null) -join ' ') -notmatch '01-hardware-ud2') {
        VBox snapshot $n take '01-hardware-ud2' --description 'Hardware segun diseno Unidad II, antes de configurar el sistema'
    }
    Write-Host "[OK] $n ajustada" -ForegroundColor Green
}
