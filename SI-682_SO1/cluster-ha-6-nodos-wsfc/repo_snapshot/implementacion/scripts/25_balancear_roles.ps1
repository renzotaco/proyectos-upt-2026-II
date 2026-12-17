# Devuelve cada rol a su nodo preferente (Tabla 8)
. C:\ops\lib.ps1
Invoke-Command -VMName NODO1 -Credential $CD { $p=[ordered]@{ARCHIVOS='NODO1';tramite='NODO2';SQLMUNI='NODO3';intranet='NODO4';DHCPMUNI='NODO5';IMPRESION='NODO6'}
 foreach($g in $p.Keys){ $x=Get-ClusterGroup $g; if($x.OwnerNode.Name -ne $p[$g]){ Move-ClusterGroup $g -Node $p[$g] | Out-Null }; if((Get-ClusterGroup $g).State -ne 'Online'){ Start-ClusterGroup $g -EA 0 | Out-Null }; $x=Get-ClusterGroup $g; "$g en $($x.OwnerNode.Name): $($x.State)" } }
