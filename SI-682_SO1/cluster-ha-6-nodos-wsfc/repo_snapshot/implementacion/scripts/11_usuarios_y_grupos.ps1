. C:\ops\lib.ps1
Invoke-Command -VMName SRV-DC -Credential $CD -ArgumentList $pw { param($pw)
 $ProgressPreference='SilentlyContinue'; $b='DC=muni,DC=local'
 function OU($n,$p){ if(!(Get-ADOrganizationalUnit -Filter "Name -eq '$n'" -SearchBase $p -SearchScope OneLevel -EA 0)){ New-ADOrganizationalUnit $n -Path $p -ProtectedFromAccidentalDeletion $false } }
 OU MUNICIPALIDAD $b; $m="OU=MUNICIPALIDAD,$b"; 'Usuarios','Grupos','Equipos','Administradores'|%{ OU $_ $m }
 $areas=[ordered]@{Alcaldia=@('Alcaldía',8);Gerencia=@('Gerencia Municipal',10);Rentas=@('Rentas',24);Tramite=@('Trámite Documentario',16);Logistica=@('Logística',16);Contabilidad=@('Contabilidad',14);RRHH=@('Recursos Humanos',12);DesarrolloUrbano=@('Desarrollo Urbano',22);RegistroCivil=@('Registro Civil',18);TI=@('TI',10)}
 $nom='Ana','Luis','Rosa','Carlos','Maria','Jorge','Elena','Pedro','Lucia','Miguel','Carmen','Raul','Silvia','Hugo','Diana'
 $ape='Quispe','Mamani','Flores','Condori','Vargas','Rojas','Chambi','Torres','Ramos','Huanca'
 $k=0
 foreach($a in $areas.Keys){ $t,$c=$areas[$a]; OU $a "OU=Usuarios,$m"; $g="GRP_$a"
  if(!(Get-ADGroup -Filter "Name -eq '$g'")){ New-ADGroup $g -GroupScope Global -Path "OU=Grupos,$m" -Description "Area $t" }
  $l=@(); 1..$c|%{ $n=$nom[$k%15];$p=$ape[[math]::Floor($k/15)]; $sam=("{0}.{1}" -f $n,$p).ToLower(); $k++
   if(!(Get-ADUser -Filter "SamAccountName -eq '$sam'")){ New-ADUser -Name "$n $p" -GivenName $n -Surname $p -SamAccountName $sam -UserPrincipalName "$sam@muni.local" -Department $t -Company 'Municipalidad X' -Path "OU=$a,OU=Usuarios,$m" -AccountPassword $pw -Enabled $true -PasswordNeverExpires $false }
   $l+=$sam }
  Add-ADGroupMember $g $l }
 if(!(Get-ADUser -Filter "SamAccountName -eq 'adm.clu'")){ New-ADUser 'Administrador del Cluster' -SamAccountName adm.clu -UserPrincipalName adm.clu@muni.local -Path "OU=Administradores,$m" -AccountPassword $pw -Enabled $true; Add-ADGroupMember 'Domain Admins' adm.clu }
 if(!(Get-ADGroup -Filter "Name -eq 'GRP_VPN'")){ New-ADGroup GRP_VPN -GroupScope Global -Path "OU=Grupos,$m" -Description 'Administradores con acceso remoto'; Add-ADGroupMember GRP_VPN adm.clu }
 Set-ADDefaultDomainPasswordPolicy muni.local -MinPasswordLength 12 -ComplexityEnabled $true -LockoutThreshold 5 -LockoutDuration 0:30:00 -LockoutObservationWindow 0:30:00 -MaxPasswordAge 90.0:00:00
 "usuarios: " + @(Get-ADUser -Filter * -SearchBase "OU=Usuarios,$m").Count
 Get-ADGroup -Filter "Name -like 'GRP_*'" | %{ "$($_.Name): $(@(Get-ADGroupMember $_).Count)" }
 Get-ADDefaultDomainPasswordPolicy | fl MinPasswordLength,LockoutThreshold,LockoutDuration }
