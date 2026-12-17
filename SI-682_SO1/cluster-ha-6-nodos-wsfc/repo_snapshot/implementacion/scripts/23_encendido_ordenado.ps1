# Enciende el laboratorio en orden y deja cada rol en su nodo preferente. Se ejecuta al iniciar el servidor.
. C:\ops\lib.ps1
function L($t){ $x="$(Get-Date -f s) $t"; $x; Add-Content C:\ops\arranque.log $x }
function Puerto($ip,$p,$seg=300){ $f=(Get-Date).AddSeconds($seg); while((Get-Date) -lt $f){ $c=New-Object Net.Sockets.TcpClient; try{ if($c.ConnectAsync($ip,$p).Wait(2000)){ return $true } }catch{}finally{$c.Close()}; Start-Sleep 3 }; $false }
$i=Get-Date; L 'inicio del arranque'
$f=(Get-Date).AddMinutes(20); while(@(Get-VM | ? Status -match 'Stopping|Shutting').Count -and (Get-Date) -lt $f){ Start-Sleep 5 }
'FW-MUNI','SRV-DC' | % { Start-VM $_ -EA 0 }; $null=Esperar-VM SRV-DC -C $CD -Seg 600; L 'SRV-DC responde'
Start-VM SRV-STORAGE -EA 0; $null=Esperar-VM SRV-STORAGE -Seg 400; L "iSCSI: $(Puerto 172.30.50.10 3260)"
foreach($n in 1..6){ Start-VM "NODO$n" -EA 0; Start-Sleep 4 }
$null=Esperar-VM (1..6|%{"NODO$_"}) -C $CD -Seg 900; L 'nodos encendidos'
Start-VM IMPRESORAS,CLIENTE01 -EA 0
Invoke-Command -VMName NODO1 -Credential $CD { $f=(Get-Date).AddMinutes(8); do{ Start-Sleep 5; $u=@(Get-ClusterNode -EA 0 | ? State -eq Up).Count }while($u -lt 6 -and (Get-Date) -lt $f); "nodos activos: $u" } | % { L $_ }
& C:\ops\balancear.ps1 | % { L $_ }
L "fin, $([int]((Get-Date)-$i).TotalSeconds) s"
