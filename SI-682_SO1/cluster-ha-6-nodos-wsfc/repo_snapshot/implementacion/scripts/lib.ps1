# Funciones comunes: credenciales y ejecucion dentro de las VMs
$script:pw=ConvertTo-SecureString (Get-Content C:\ops\clave.txt -Raw) -AsPlainText -Force
$CL=New-Object pscredential('Administrator',$pw)
$CD=New-Object pscredential('MUNI\Administrator',$pw)
function Esperar-VM([string[]]$N,$C=$CL,$Seg=600){ $t=Get-Date; foreach($x in $N){ while($true){ try{ $r=Invoke-Command -VMName $x -Credential $C {$env:COMPUTERNAME} -EA Stop; "$x responde como $r a los $([int]((Get-Date)-$t).TotalSeconds) s"; break }catch{ if(((Get-Date)-$t).TotalSeconds -gt $Seg){"$x SIN RESPUESTA: $($_.Exception.Message)";break}; Start-Sleep 5 } } } }
# Ejecuta un script dentro de una VM como tarea con la cuenta del dominio (evita el doble salto)
function Tarea-Dom([string]$VM,[string]$Nombre,[string]$Codigo,[int]$Min=90,[switch]$NoEsperar){
 Invoke-Command -VMName $VM -Credential $CD -ArgumentList $Nombre,$Codigo,(Get-Content C:\ops\clave.txt -Raw),$Min,$NoEsperar.IsPresent { param($n,$c,$k,$m,$ne)
  New-Item -ItemType Directory C:\ops -Force | Out-Null
  Set-Content "C:\ops\$n.ps1" ("`$ProgressPreference='SilentlyContinue'`r`n"+$c) -Encoding UTF8
  Remove-Item "C:\ops\$n.out" -EA 0
  $a=New-ScheduledTaskAction -Execute cmd.exe -Argument "/c powershell -NoProfile -ExecutionPolicy Bypass -File C:\ops\$n.ps1 > C:\ops\$n.out 2>&1"
  Register-ScheduledTask -TaskName "t_$n" -Action $a -User MUNI\Administrator -Password $k -RunLevel Highest -Force -Settings (New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -Priority 5 -ExecutionTimeLimit (New-TimeSpan -Hours 4)) | Out-Null
  Start-ScheduledTask "t_$n"; if($ne){ "lanzada $n"; return }
  $f=(Get-Date).AddMinutes($m); do{ Start-Sleep 4 }while((Get-ScheduledTask "t_$n").State -in 'Running','Queued' -and (Get-Date) -lt $f)
  Get-Content "C:\ops\$n.out" } }
