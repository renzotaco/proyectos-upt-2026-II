# 15b. HTTPS en las webs: autoridad certificadora propia, certificado, redireccion desde HTTP y solo TLS 1.2 o superior
. C:\ops\lib.ps1
"== certificado"
$b=Invoke-Command -VMName SRV-DC -Credential $CD {
 $ca=Get-ChildItem Cert:\LocalMachine\My | ? Subject -like 'CN=CA Municipalidad X*' | select -First 1
 if(!$ca){ $ca=New-SelfSignedCertificate -Subject 'CN=CA Municipalidad X, O=Municipalidad X, C=PE' -KeyUsage CertSign,CRLSign,DigitalSignature -KeyUsageProperty Sign -KeyLength 4096 -HashAlgorithm SHA256 -CertStoreLocation Cert:\LocalMachine\My -NotAfter (Get-Date).AddYears(5) -KeyExportPolicy NonExportable -TextExtension '2.5.29.19={critical}{text}ca=1&pathlength=0' }
 $w=Get-ChildItem Cert:\LocalMachine\My | ? FriendlyName -eq 'Webs internas' | select -First 1
 if(!$w){ $w=New-SelfSignedCertificate -Subject 'CN=tramite.muni.local, O=Municipalidad X, C=PE' -DnsName 'tramite.muni.local','tramite','intranet.muni.local','intranet' -Signer $ca -KeyLength 2048 -HashAlgorithm SHA256 -CertStoreLocation Cert:\LocalMachine\My -NotAfter (Get-Date).AddDays(397) -KeyExportPolicy Exportable -FriendlyName 'Webs internas' -TextExtension '2.5.29.37={text}1.3.6.1.5.5.7.3.1' }
 md C:\Operacion -Force|out-null; Export-Certificate -Cert $ca -FilePath C:\Operacion\ca_muni.cer | Out-Null
 certutil -dspublish -f C:\Operacion\ca_muni.cer RootCA | Out-Null
 $p=[Convert]::ToBase64String((1..24|%{Get-Random -Max 256}))
 $x=$w.Export([Security.Cryptography.X509Certificates.X509ContentType]::Pfx,$p)
 [pscustomobject]@{x=$x;p=$p;h=$w.Thumbprint;ca=[IO.File]::ReadAllBytes('C:\Operacion\ca_muni.cer');t="$($w.Subject) | emisor $($w.Issuer) | vence $($w.NotAfter) | nombres $($w.DnsNameList.Unicode -join ', ')"} }
$b.t
Invoke-Command -VMName NODO2,NODO3,NODO4,NODO5,NODO6 -Credential $CD -ArgumentList $b.x,$b.p,$b.h,$b.ca { param($x,$p,$h,$ca)
  $s=New-Object Security.Cryptography.X509Certificates.X509Store('Root','LocalMachine'); $s.Open('ReadWrite'); $s.Add((New-Object Security.Cryptography.X509Certificates.X509Certificate2(,[byte[]]$ca))); $s.Close()
 $c=New-Object Security.Cryptography.X509Certificates.X509Certificate2([byte[]]$x,$p,'MachineKeySet,PersistKeySet'); $s=New-Object Security.Cryptography.X509Certificates.X509Store('My','LocalMachine'); $s.Open('ReadWrite'); $s.Add($c); $s.Close()
 $r=Install-WindowsFeature Web-Http-Redirect; "$env:COMPUTERNAME redireccion=$($r.Success) reinicio=$($r.RestartNeeded) cert=$([bool](Get-Item Cert:\LocalMachine\My\$h).HasPrivateKey) firewall443=$((Get-NetFirewallRule -Name IIS-WebServerRole-HTTPS-In-TCP -EA 0).Enabled)" }
$b.h | Set-Content C:\ops\huella_web.txt

# --- enlace del certificado a cada sitio ---
$h=(gc C:\ops\huella_web.txt).Trim()
Invoke-Command -VMName NODO4 -Credential $CD { 'tramite','intranet' | % { Stop-ClusterGroup $_ } | ft Name,State }
Invoke-Command -VMName NODO2,NODO3,NODO4,NODO5,NODO6 -Credential $CD -ArgumentList $h { param($h)
 Import-Module WebAdministration; $e=$env:COMPUTERNAME
 md C:\inetpub\redir_tramite,C:\inetpub\redir_intranet -Force | Out-Null
 # solo TLS 1.2 o superior
 foreach($v in 'TLS 1.0','TLS 1.1'){ $k="HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\$v\Server"; md $k -Force|out-null; New-ItemProperty $k Enabled -Value 0 -PropertyType DWord -Force|out-null; New-ItemProperty $k DisabledByDefault -Value 1 -PropertyType DWord -Force|out-null }
 $l=@(); if($e -in 'NODO2','NODO3','NODO4'){$l+=,@('Tramite','172.30.10.22','tramite')}; if($e -in 'NODO4','NODO5','NODO6'){$l+=,@('Intranet','172.30.10.24','intranet')}
 foreach($x in $l){ $n,$ip,$dns=$x; $r="$n-redireccion"
  if(!(Get-WebBinding $n -Protocol https)){ New-WebBinding -Name $n -Protocol https -IPAddress $ip -Port 443 }
  netsh http delete sslcert ipport=${ip}:443 | Out-Null
  netsh http add sslcert ipport=${ip}:443 certhash=$h appid='{4dc3e181-e14b-4a21-b022-59fc669b0914}' certstorename=MY | Out-Null
  Get-WebBinding $n -Protocol http | Remove-WebBinding
  $f="C:\Windows\Cluster\Sitios\$dns.vbs"; $s=gc $f
  if(!($s -match '13056')){ copy $f "C:\ops\$dns.http.vbs" -Force
   $o=foreach($a in $s){ if($a -match 'h\.SetTimeouts'){ "    h.Option(4)=13056 ' se consulta por IP, que no figura en el certificado" }; $a -replace 'Const URL="http://','Const URL="https://' }
   Set-Content $f $o -Encoding ASCII }
  if(!(Get-Website $r)){ New-WebAppPool $r -EA 0 | Out-Null; New-Website $r -PhysicalPath "C:\inetpub\redir_$dns" -ApplicationPool $r -IPAddress $ip -Port 80 | Out-Null }
  Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $r -Filter system.webServer/httpRedirect -Name enabled -Value $true
  Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $r -Filter system.webServer/httpRedirect -Name destination -Value "https://$dns"
  Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $r -Filter system.webServer/httpRedirect -Name httpResponseStatus -Value Found
  Set-ItemProperty "IIS:\Sites\$r" serverAutoStart $true; Start-Website $r
  "$e $n $((Get-WebBinding $n).bindingInformation -join ',') | $r $((Get-Website $r).State) | $((netsh http show sslcert ipport=${ip}:443 | sls 'Hash') -replace '\s+',' ')" } }
Invoke-Command -VMName NODO4 -Credential $CD { Start-ClusterGroup tramite | Out-Null; Start-ClusterGroup intranet | Out-Null; sleep 8; Move-ClusterGroup tramite -Node NODO2|out-null; Move-ClusterGroup intranet -Node NODO4|out-null; Get-ClusterGroup | ft Name,OwnerNode,State }
