. C:\ops\lib.ps1
Invoke-Command -VMName NODO1 -Credential $CD { if((Get-ClusterGroup ARCHIVOS).OwnerNode.Name -ne 'NODO1'){ Move-ClusterGroup ARCHIVOS -Node NODO1 | Out-Null }
 $r=(Get-Volume | ? FileSystemLabel -eq Archivos).DriveLetter + ':'
 Get-SmbShare -Name Prueba -EA 0 | Remove-SmbShare -Force; ri "$r\Prueba" -Recurse -Force -EA 0
 $b="$r\Areas"; New-Item -ItemType Directory $b -Force | Out-Null
 icacls $b /inheritance:r /grant 'SYSTEM:(OI)(CI)F' /grant 'MUNI\Domain Admins:(OI)(CI)F' /grant 'Administrators:(OI)(CI)F' /grant 'Authenticated Users:(RX)' | Out-Null
 $a=[ordered]@{'Alcaldia'='Alcaldia';'Gerencia Municipal'='Gerencia';'Rentas'='Rentas';'Tramite Documentario'='Tramite';'Logistica'='Logistica';'Contabilidad'='Contabilidad';'Recursos Humanos'='RRHH';'Desarrollo Urbano'='DesarrolloUrbano';'Registro Civil'='RegistroCivil';'TI'='TI'}
 foreach($k in $a.Keys){ $d="$b\$k"; New-Item -ItemType Directory $d -Force | Out-Null
  icacls $d /grant "MUNI\GG-$($a[$k]):(OI)(CI)M" | Out-Null
  if(!(Test-Path "$d\LEEME.txt")){ Set-Content "$d\LEEME.txt" "Carpeta del area $k - Municipalidad X. Solo el grupo GG-$($a[$k]) puede modificarla." } }
 # auditoria de Rentas y Contabilidad
 auditpol /set /subcategory:"{0CCE921D-69AE-11D9-BED3-505054503030}" /success:enable /failure:enable | Out-Null
 foreach($k in 'Rentas','Contabilidad'){ $acl=Get-Acl "$b\$k" -Audit; $acl.AddAuditRule((New-Object Security.AccessControl.FileSystemAuditRule('Everyone','Write,Delete','ContainerInherit,ObjectInherit','None','Success,Failure'))); Set-Acl "$b\$k" $acl }
 if(!(Get-SmbShare -Name Areas -ScopeName ARCHIVOS -EA 0)){ New-SmbShare -Name Areas -Path $b -ScopeName ARCHIVOS -FullAccess 'MUNI\Domain Admins' -ChangeAccess 'Authenticated Users' -FolderEnumerationMode AccessBased -ContinuouslyAvailable $true -CachingMode None | Out-Null }
 Get-SmbShare -ScopeName ARCHIVOS | ft Name,Path,FolderEnumerationMode,ContinuouslyAvailable -auto
 fsutil file createnew "$b\Rentas\prueba_10MB.bin" 10485760 | Out-Null }
$u=ConvertTo-SecureString (Get-Content C:\ops\clave_usuarios.txt -Raw) -AsPlainText -Force
Invoke-Command -VMName NODO2,NODO3 -Credential $CD { auditpol /set /subcategory:"{0CCE921D-69AE-11D9-BED3-505054503030}" /success:enable /failure:enable | Out-Null }
foreach($s in 'carlos.mamani','diana.vargas'){ $c=New-Object pscredential("MUNI\$s",$u)
 Invoke-Command -VMName SRV-DC -Credential $CD -ArgumentList $c,$s { param($c,$s) New-PSDrive X FileSystem \\ARCHIVOS\Areas -Credential $c -EA Stop | Out-Null; "$s ve: " + ((dir X:\).Name -join ','); foreach($k in 'Rentas','Contabilidad'){ try{ Set-Content "X:\$k\t.txt" hola -EA Stop; del "X:\$k\t.txt"; "  escribe en $k : SI" }catch{ "  escribe en $k : NO" } }; Remove-PSDrive X } }
