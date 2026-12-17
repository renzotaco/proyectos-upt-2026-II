. C:\ops\lib.ps1
$u=ConvertTo-SecureString (gc C:\ops\clave_usuarios.txt -Raw) -AsPlainText -Force; function C($n){ New-Object pscredential("MUNI\$n",$u) }
"== P-08 tres areas"
$l=Invoke-Command -VMName SRV-DC -Credential $CD { foreach($g in 'Alcaldia','Gerencia','Rentas','Tramite','Logistica','Contabilidad','RRHH','DesarrolloUrbano','RegistroCivil','TI'){ [pscustomobject]@{G=$g;U=(Get-ADGroupMember "GG-$g" | select -First 1).SamAccountName} } }
$rec=@{Alcaldia='ALCALDIA';Gerencia='GERENCIA';Rentas='RENTAS';Tramite='TRAMITE';Logistica='LOGISTICA';Contabilidad='CONTABILIDAD';RRHH='RRHH';DesarrolloUrbano='URBANO';RegistroCivil='REGISTROCIVIL';TI='TI'}
foreach($x in $l){ try{ Invoke-Command -VMName CLIENTE01 -Credential (C $x.U) -ArgumentList $rec[$x.G],($rec.Values -join ',') -EA Stop { param($mia,$todas)
  $si=@(); foreach($r in ($todas -split ',')){ try{ $f="\\ARCHIVOS\$r\p01_$env:USERNAME.txt"; [IO.File]::WriteAllText($f,'x'); [IO.File]::Delete($f); $si+=$r }catch{} }; $v=(dir \\ARCHIVOS\Areas -EA 0).Name -join ','; "$env:USERNAME area $mia | entra a: $($si -join ',') | ve en Areas: $v | correcto: $($si.Count -eq 1 -and $si[0] -eq $mia)" } }catch{ "$($x.U) $($_.Exception.Message)" } }
"== P-10 segmentacion"
Invoke-Command -VMName CLIENTE01 -Credential $CD { foreach($d in '172.30.30.11','172.30.40.10','172.30.50.5','172.30.50.1','172.30.60.50'){ $p=Test-Connection $d -Count 2 -Quiet; $t=foreach($q in 445,3389,3260,9100){ $c=New-Object Net.Sockets.TcpClient; try{ if($c.ConnectAsync($d,$q).Wait(1500)){"$q"} }catch{}finally{$c.Close()} }; "$d ping=$p puertos abiertos=[$($t -join ',')]" } }
"== P-09 bloqueo"
$mal=New-Object pscredential('MUNI\'+$l[4].U,(ConvertTo-SecureString 'ClaveErrada.1' -AsPlainText -Force))
Invoke-Command -VMName SRV-DC -Credential $CD -ArgumentList $l[4].U { param($n) Add-Type -AssemblyName System.DirectoryServices.AccountManagement; $c=New-Object DirectoryServices.AccountManagement.PrincipalContext 'Domain'; 1..5 | % { [void]$c.ValidateCredentials($n,'ClaveErrada.1') }; sleep 2; "$n bloqueada: $((Get-ADUser $n -Properties LockedOut).LockedOut)"; Get-WinEvent -FilterHashtable @{LogName='Security';Id=4740} -MaxEvents 1 | fl TimeCreated,Id; Unlock-ADAccount $n; "desbloqueada" }
