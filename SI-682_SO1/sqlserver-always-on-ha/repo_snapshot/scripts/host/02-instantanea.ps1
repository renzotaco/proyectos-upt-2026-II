<#
  HOST - Toma una instantanea (snapshot) de las 3 VMs con el mismo nombre.
  Uso: .\02-instantanea.ps1 -Nombre '06-ag-operativo'
  Restaurar (con la VM apagada):  VBoxManage snapshot SQL-SRV01 restore '06-ag-operativo'
#>
param([Parameter(Mandatory)][string]$Nombre, [string[]]$VMs = @('DC-SRV01','SQL-SRV01','SQL-SRV02'))
$vb = 'C:\Program Files\Oracle\VirtualBox\VBoxManage.exe'
foreach ($n in $VMs) {
    & $vb snapshot $n take $Nombre --live --description ("Instantanea {0} - {1}" -f $Nombre, (Get-Date -Format 'yyyy-MM-dd HH:mm'))
    if ($LASTEXITCODE -eq 0) { Write-Host "[OK] $n -> $Nombre" -ForegroundColor Green }
}
