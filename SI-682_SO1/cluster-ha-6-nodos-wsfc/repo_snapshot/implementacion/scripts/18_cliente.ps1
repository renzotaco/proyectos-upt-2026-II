. C:\ops\lib.ps1
if(Get-VM CLIENTE01 -EA 0){ Stop-VM CLIENTE01 -TurnOff -Force; Remove-VM CLIENTE01 -Force; Remove-Item V:\VM\CLIENTE01\CLIENTE01.vhdx -Force }
C:\ops\nuevavm.ps1 -N CLIENTE01 -Vlans 20 -Base V:\BASE\win10.vhdx -Ini 2GB -Min 1GB -Max 3GB -Cliente
$CS=New-Object pscredential('soporte',$pw)
Esperar-VM CLIENTE01 -C $CS -Seg 900
