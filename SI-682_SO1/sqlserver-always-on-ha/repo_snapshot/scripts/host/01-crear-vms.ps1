<#
  HOST (Windows 10, PowerShell normal) - Crea las 3 VMs del laboratorio en VirtualBox
  clonando la VM de Windows Server 2022 existente. No modifica la VM de origen.

     DC-SRV01  2 vCPU  2 GB   AD DS + DNS + testigo de quorum + cliente de pruebas
     SQL-SRV01  2 vCPU  4 GB   SQL Server 2022 - replica principal inicial
     SQL-SRV02  2 vCPU  4 GB   SQL Server 2022 - replica secundaria inicial
     Total: 10 GB de RAM del host (equipo con 16 GB)

  Red: "Red interna" HA_SQL_NET (192.168.20.0/24) - aislada del host y de Internet.
  Carpeta compartida: D:\PROYECTO-FINAL\implementacion  ->  \\VBOXSVR\HALAB  en cada VM.
#>
param(
    [string]$VMOrigen   = 'WServer_QUISPE_NAYELI clonar',
    [string]$Instantanea = 'antes-lab-correo',
    [string]$Carpeta    = 'D:\VMs\HA-SQL',
    [string]$Compartida = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
)
$ErrorActionPreference = 'Stop'
$vb = 'C:\Program Files\Oracle\VirtualBox\VBoxManage.exe'
$ga = 'C:\Program Files\Oracle\VirtualBox\VBoxGuestAdditions.iso'
$red = 'HA_SQL_NET'
$vms = [ordered]@{
    'DC-SRV01' = @{ RAM = 2048; CPU = 2; Desc = 'DC-SRV01 192.168.20.10 - AD DS, DNS, testigo \\DC-SRV01\Witness, cliente de pruebas' }
    'SQL-SRV01' = @{ RAM = 4096; CPU = 2; Desc = 'SQL-SRV01 192.168.20.21 - SQL Server 2022, replica principal inicial de AG_OPERACIONES' }
    'SQL-SRV02' = @{ RAM = 4096; CPU = 2; Desc = 'SQL-SRV02 192.168.20.22 - SQL Server 2022, replica secundaria inicial de AG_OPERACIONES' }
}
function VBox { & $vb @args; if ($LASTEXITCODE -ne 0) { throw "VBoxManage $($args -join ' ') fallo ($LASTEXITCODE)" } }

New-Item -ItemType Directory -Path $Carpeta -Force | Out-Null
$existentes = (& $vb list vms) -join "`n"

foreach ($n in $vms.Keys) {
    $cfg = $vms[$n]
    if ($existentes -match "`"$n`"") {
        if (((& $vb snapshot $n list 2>$null) -join ' ') -match '00-clon-base') { Write-Host "[=] $n ya esta listo, se omite" -ForegroundColor Yellow; continue }
        Write-Host "[~] $n existe sin terminar de configurar; se completa" -ForegroundColor Yellow
    } else {
        Write-Host "[+] Clonando $n desde '$VMOrigen' ($Instantanea)..." -ForegroundColor Cyan
        VBox clonevm $VMOrigen --snapshot $Instantanea --mode machine --name $n --basefolder $Carpeta --groups '/HA-SQL' --register
    }
    # Si la instantanea de origen se tomo en caliente, el clon queda en estado "guardado"
    if (((& $vb showvminfo $n --machinereadable) -join "`n") -match 'VMState="(a?saved|aborted-saved)"') { VBox discardstate $n }

    VBox modifyvm $n --memory $cfg.RAM --cpus $cfg.CPU --description $cfg.Desc `
        --nic1 intnet --intnet1 $red --nictype1 82540EM --cableconnected1 on --macaddress1 auto `
        --nic2 none --nic3 none --nic4 none `
        --clipboard-mode bidirectional --drag-and-drop hosttoguest --recording off --audio-enabled off

    # Carpeta compartida con los scripts (lectura y escritura para guardar resultados)
    VBox sharedfolder add $n --name HALAB --hostpath $Compartida --automount --auto-mount-point 'Z:'

    # Lector de DVD con Guest Additions (por si la VM no las tiene instaladas)
    $info = (& $vb showvminfo $n --machinereadable) -join "`n"
    $ctl = if ($info -match 'storagecontrollername0="([^"]+)"') { $Matches[1] } else { 'SATA' }
    & $vb storageattach $n --storagectl $ctl --port 5 --device 0 --type dvddrive --medium $ga 2>$null
    if ($LASTEXITCODE -ne 0) { Write-Host "    (no se pudo montar Guest Additions; montelo desde el menu Dispositivos)" -ForegroundColor Yellow }

    VBox snapshot $n take '00-clon-base' --description 'Clon recien creado, antes de sysprep y configuracion'
    Write-Host "[OK] $n creado: $($cfg.CPU) vCPU, $($cfg.RAM) MB, red $red" -ForegroundColor Green
}

& (Join-Path $PSScriptRoot '01b-ajustar-vms.ps1')

Write-Host "`nVMs del laboratorio:" -ForegroundColor Cyan
foreach ($n in $vms.Keys) {
    $i = & $vb showvminfo $n --machinereadable
    $mem = ($i | Select-String '^memory=').ToString().Split('=')[1]
    $cpu = ($i | Select-String '^cpus=').ToString().Split('=')[1]
    $net = ($i | Select-String '^intnet1=').ToString().Split('=')[1]
    Write-Host ("  {0,-5} RAM {1,5} MB  vCPU {2}  red {3}" -f $n, $mem, $cpu, $net)
}
Write-Host "`nSiguiente: encienda DC-SRV01, SQL-SRV01 y SQL-SRV02 y siga el Manual de despliegue (paso 0)." -ForegroundColor Green
