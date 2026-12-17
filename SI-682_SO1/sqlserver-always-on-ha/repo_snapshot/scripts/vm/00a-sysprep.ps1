<#
  PASO 0a  (solo en las VMs que seran SQL-SRV01 y SQL-SRV02)
  Las 3 VMs son clones del mismo Windows Server 2022, por lo que comparten el mismo SID de maquina.
  Windows no permite unir al dominio un equipo cuyo SID coincide con el del dominio, y el cluster
  necesita nodos con identidad propia. Sysprep /generalize genera un SID nuevo.

  Al terminar la VM se apaga. Enciendala, complete el asistente (idioma, teclado y contrasena
  del Administrador local) y continue con 00-preparar-nodo.ps1.
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador

$cs = Get-CimInstance Win32_ComputerSystem
if ($cs.DomainRole -ge 4) { throw 'Este equipo es controlador de dominio: no ejecute sysprep aqui.' }
if ($cs.PartOfDomain) { Write-Paso "El equipo pertenece al dominio $($cs.Domain). Sysprep lo sacara del dominio." 'Aviso' }

# La VM base traia roles del laboratorio anterior que un nodo SQL no usa y que pueden hacer fallar Sysprep
$sobran = Get-WindowsFeature DHCP, WDS, DNS, AD-Domain-Services | Where-Object Installed
if ($sobran) {
    Write-Paso "Quitando roles heredados: $(($sobran.Name) -join ', ')" 'Aviso'
    $q = $sobran | Uninstall-WindowsFeature
    if ($q.RestartNeeded -ne 'No') {
        Write-Paso 'Reinicie la VM y vuelva a ejecutar este script.' 'Aviso'
        if ((Read-Host 'Escriba SI para reiniciar ahora') -eq 'SI') { Restart-Computer -Force }
        return
    }
}

Write-Paso 'Se ejecutara Sysprep /generalize /oobe /shutdown. La VM se apagara al terminar.' 'Aviso'
$r = Read-Host 'Escriba SI para continuar'
if ($r -ne 'SI') { Write-Paso 'Cancelado.'; return }

# El paquete de Edge registrado solo para un usuario hace fallar Sysprep (error 0x80073cf2)
Get-AppxPackage -AllUsers '*MicrosoftEdge.Stable*' | ForEach-Object {
    Write-Paso "Quitando paquete $($_.PackageFullName)" 'Aviso'
    Remove-AppxPackage -Package $_.PackageFullName -AllUsers -ErrorAction SilentlyContinue
}

# Sysprep falla si quedo un proceso de sysprep anterior abierto
Get-Process sysprep -ErrorAction SilentlyContinue | Stop-Process -Force
& "$env:WINDIR\System32\Sysprep\sysprep.exe" /generalize /oobe /shutdown
