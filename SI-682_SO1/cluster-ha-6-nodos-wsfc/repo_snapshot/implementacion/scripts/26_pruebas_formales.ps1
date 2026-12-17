# Bateria de pruebas formales. Cada prueba deja su archivo en C:\Pruebas\formal
param([string]$Solo='P01,P02,P03,P04,P07,P11,P14,P05')
. C:\ops\lib.ps1
$D='C:\Pruebas\formal'; md $D -Force|out-null; $Lista=$Solo -split ','
$u=ConvertTo-SecureString (gc C:\ops\clave_usuarios.txt -Raw) -AsPlainText -Force; $cu=New-Object pscredential('MUNI\carlos.mamani',$u)
function Prueba($id,$b){ if($id -notin $Lista){return}; "== $id $(Get-Date -f 'HH:mm:ss')"; Set-Content C:\ops\prueba_actual.txt $id; @("$id  inicio $(Get-Date -f 'dd/MM/yyyy HH:mm:ss')") + @(try{ & $b 2>&1 | Out-String -Width 190 }catch{ "ERROR $_" }) + "fin $(Get-Date -f 'HH:mm:ss')" | Tee-Object "$D\$id.txt"; Set-Content C:\ops\latido.txt x }
function Medir($nom,$seg,$serv){ Invoke-Command -VMName CLIENTE01 -Credential $CD -AsJob -ArgumentList $nom,$seg,$serv { param($n,$s,$v) powershell -ExecutionPolicy Bypass -File C:\Pruebas\medir_caida.ps1 -Segundos $s -Nombre $n -Servicios $v } }
$todos='ARCHIVOS,TRAMITE,SQL,INTRANET,DHCP,IMPRESION'
C:\ops\balancear.ps1
Prueba P01 { C:\ops\p08.ps1; '== registro de bloqueos en pfSense'; Invoke-Command -VMName SRV-DC -Credential $CD { gc "C:\Registros\syslog\$(Get-Date -f yyyy-MM-dd).log" | sls ',block,' | sls '172.30.20.5\d+,172.30.(30|40|50|60)\.' | select -Last 12 | % { $_.Line.Substring(0,[math]::Min(200,$_.Line.Length)) } } }
Prueba P02 { $as="Prueba P-02 $(Get-Date -f 'yyyyMMdd HHmmss')"
 Invoke-Command -VMName CLIENTE01 -Credential $cu -ArgumentList $as { param($as) "usuario: $(whoami)"; $i=iwr https://intranet/ -UseBasicParsing; "intranet: $($i.StatusCode)"; $r=iwr https://tramite/Nuevo -UseBasicParsing -SessionVariable s; "formulario: $($r.StatusCode)"
  $tk=[regex]::Match($r.Content,'__RequestVerificationToken" type="hidden" value="([^"]+)').Groups[1].Value
  $p=iwr https://tramite/Nuevo -Method Post -WebSession $s -UseBasicParsing -Body @{'D.Solicitante'='Usuario de Prueba';'D.Documento'='12345678';'D.Asunto'=$as;'D.Folios'='3';'__RequestVerificationToken'=$tk}; "registro: $($p.StatusCode) $($p.BaseResponse.ResponseUri)"; "se muestra en la web: $($p.Content -match [regex]::Escape($as))"; (iwr https://tramite/estado -UseBasicParsing).Content }
 Tarea-Dom NODO4 p02 "`$c=New-Object Data.SqlClient.SqlConnection 'Server=SQLMUNI;Database=BD_TRAMITE;Integrated Security=true'; `$c.Open(); `$q=`$c.CreateCommand(); `$q.CommandText=`"SELECT Numero,Solicitante,Asunto,Estado,FechaIngreso FROM Expedientes WHERE Asunto='$as'`"; `$a=New-Object Data.SqlClient.SqlDataAdapter `$q; `$d=New-Object Data.DataTable; [void]`$a.Fill(`$d); 'filas en la base: '+`$d.Rows.Count; `$d|fl" }
Prueba P03 { Invoke-Command -VMName CLIENTE01 -Credential $CD { $n=(Get-NetAdapter|? Status -eq Up|select -First 1).Name; ipconfig /release "$n"|out-null; sleep 2; ipconfig /renew "$n"|out-null; sleep 3; ipconfig /all | sls 'DHCP|IPv4|Gateway|DNS Servers|Lease' | % Line; $ip=[version]((Get-NetIPAddress -InterfaceAlias $n -AddressFamily IPv4).IPAddress|select -First 1); "dentro de 172.30.20.50-172.30.21.250: $($ip -ge [version]'172.30.20.50' -and $ip -le [version]'172.30.21.250')" }
 Invoke-Command -VMName NODO5 -Credential $CD { Get-DhcpServerv4Lease -ComputerName dhcpmuni.muni.local -ScopeId 172.30.20.0 | ft IPAddress,HostName,AddressState,LeaseExpiryTime -auto; Get-DhcpServerv4Lease -ComputerName dhcpmuni.muni.local -ScopeId 172.30.60.0 | ft IPAddress,HostName,AddressState -auto } }
Prueba P04 { Invoke-Command -VMName NODO1,NODO2,NODO6 -Credential $CD { wevtutil sl Microsoft-Windows-PrintService/Operational /e:true }
 Invoke-Command -VMName CLIENTE01 -Credential $cu { whoami; if(!(Get-Printer '\\IMPRESION\RENTAS' -EA 0)){ Add-Printer -ConnectionName \\IMPRESION\RENTAS }; "Municipalidad X - Area de Rentas`r`nPrueba P-04 de impresion`r`nUsuario: $(whoami)`r`nFecha: $(Get-Date)" | Out-Printer '\\IMPRESION\RENTAS'; sleep 20 }
 "trabajos recibidos en la impresora:"; Invoke-Command -VMName IMPRESORAS -Credential $CL { gc C:\Impresos\registro.csv -tail 3 }
 "registro de \\IMPRESION (evento 307):"; Invoke-Command -VMName NODO6 -Credential $CD { Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PrintService/Operational';Id=307} -MaxEvents 2 -EA 0 | fl TimeCreated,Message } }
Prueba P07 { $p=@(@('ARCHIVOS','ARCHIVOS','NODO1','NODO2'),@('tramite','TRAMITE','NODO2','NODO3'),@('SQLMUNI','SQL','NODO3','NODO4'),@('intranet','INTRANET','NODO4','NODO5'),@('DHCPMUNI','DHCP','NODO5','NODO6'),@('IMPRESION','IMPRESION','NODO6','NODO1'))
 foreach($x in $p){ foreach($dst in $x[3],$x[2]){ $j=Medir "P07_$($x[1])_a_$dst" 90 $x[1]; sleep 20; $t=Get-Date; Invoke-Command -VMName SRV-DC -Credential $CD {$null}; Tarea-Dom NODO1 mv "Move-ClusterGroup $($x[0]) -Node $dst | % { `$_.Name+' en '+`$_.OwnerNode.Name+': '+`$_.State }"; $j|Wait-Job -Timeout 160|Receive-Job|out-string|% Trim } } }
Prueba P11 { C:\ops\p11.ps1 }
Prueba P14 { C:\ops\p14.ps1 }
if('P05' -in $Lista){ foreach($ronda in 1..3){ foreach($i in 1..6){ $n="NODO$i"; C:\ops\balancear.ps1|out-null
 "== P05 ronda $ronda $n $(Get-Date -f T)"; Set-Content C:\ops\prueba_actual.txt "P05_R${ronda}_$n"
 $(  "Ronda $ronda, $n, $(Get-Date -f 'dd/MM/yyyy HH:mm:ss')"
  $j=Medir "P06_R${ronda}_$n" 150 $todos
  if($i -eq 1){ $a=Invoke-Command -VMName CLIENTE01 -Credential $CD -AsJob { $f="\\ARCHIVOS\COMPARTIDO\abierto_$(Get-Date -f HHmmss).txt"; $w=New-Object IO.StreamWriter $f; $w.AutoFlush=$true; $k=0; $e=0; 1..110|%{ try{ $w.WriteLine("linea $_ $(Get-Date -f HH:mm:ss)"); $k++ }catch{ $e++ }; sleep 1 }; try{$w.Close()}catch{}; "archivo abierto durante la caida: $k lineas escritas, $e errores, $((gc $f).Count) lineas guardadas" } }
  Start-Sleep 25; $t=Get-Date; Stop-VM $n -TurnOff -Force; "sin energia a las $($t.ToString('HH:mm:ss'))"
  $j|Wait-Job -Timeout 260|Receive-Job; if($i -eq 1){ $a|Wait-Job -Timeout 120|Receive-Job }
  $o=if($i -eq 1){'NODO2'}else{'NODO1'}
  Invoke-Command -VMName $o -Credential $CD { Get-ClusterGroup | ? Name -in ARCHIVOS,tramite,SQLMUNI,intranet,DHCPMUNI,IMPRESION | % { "$($_.Name) en $($_.OwnerNode.Name): $($_.State)" } }
  "CPU: " + ((Get-VM NODO* | ? State -eq Running | % { "$($_.Name) $($_.CPUUsage)%" }) -join ', ')
  $t=Get-Date; Start-VM $n; $null=Esperar-VM $n -C $CD
  Invoke-Command -VMName $o -Credential $CD -ArgumentList $n { param($n) $f=(Get-Date).AddMinutes(8); while((Get-ClusterNode $n).State -ne 'Up' -and (Get-Date) -lt $f){ sleep 3 }; "$n de regreso: $((Get-ClusterNode $n).State)" }; "reingreso en $([int]((Get-Date)-$t).TotalSeconds) s"; Start-Sleep 20
 ) 2>&1 | Out-String -Width 190 | Tee-Object "$D\P06_R${ronda}_$n.txt"; Set-Content C:\ops\latido.txt x } } }
C:\ops\balancear.ps1
Invoke-Command -VMName SRV-DC -Credential $CD { gc C:\Registros\alertas.log } | Set-Content "$D\alertas.txt"
$s=New-PSSession -VMName CLIENTE01 -Credential $CD; md "$D\csv" -Force|out-null; Copy-Item C:\Pruebas\P0*.csv "$D\csv" -FromSession $s; Remove-PSSession $s
'TERMINADO'
