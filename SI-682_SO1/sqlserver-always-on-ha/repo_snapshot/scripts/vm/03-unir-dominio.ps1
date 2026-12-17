<#
  PASO 3  (en SQL-SRV01 y en SQL-SRV02, sesion de Administrador local)
  Une el nodo al dominio ad-ha.test y reinicia.
  Despues del reinicio inicie sesion como AD-HA\Administrador.
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
Assert-Equipo 'SQL-SRV01','SQL-SRV02'
$c = Get-LabConfig

$cs = Get-CimInstance Win32_ComputerSystem
if ($cs.PartOfDomain -and $cs.Domain -eq $c.Dominio) { Write-Paso "Ya pertenece a $($c.Dominio)." 'Ok'; return }

Write-Paso "Comprobando DNS y conectividad con DC-SRV01..."
if (-not (Test-Connection $c.Nodos['DC-SRV01'].IP -Count 2 -Quiet)) { throw 'No hay respuesta de DC-SRV01 (192.168.20.10). Revise la red interna.' }
try { Resolve-DnsName $c.Dominio -ErrorAction Stop | Out-Null } catch { throw "No se resuelve $($c.Dominio). Revise que el DNS sea 192.168.20.10." }
Write-Paso 'DNS y red correctos' 'Ok'

$cred = Get-Credential -Message "Cuenta con permiso para unir equipos ($($c.DominioNetBIOS)\Administrador)"
Save-Resultado -Nombre "03-unir-dominio-$env:COMPUTERNAME" -Objeto ([ordered]@{ Paso='03-unir-dominio'; Equipo=$env:COMPUTERNAME; Dominio=$c.Dominio; Fecha=(Get-Date).ToString('s') }) | Out-Null
Add-Computer -DomainName $c.Dominio -Credential $cred -Restart -Force
