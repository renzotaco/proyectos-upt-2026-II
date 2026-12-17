# Apaga el laboratorio en orden y libera el servidor de Azure (deja de cobrar)
param([switch]$SoloVMs)
$ErrorActionPreference='Continue'
Start-Transcript C:\ops\apagar.log -Append | Out-Null
$orden='CLIENTE01','IMPRESORAS','NODO6','NODO5','NODO4','NODO2','NODO1','NODO3','SRV-STORAGE','FW-MUNI','SRV-DC'
foreach($n in $orden){
  $vm=Get-VM -Name $n -EA SilentlyContinue
  if($vm -and $vm.State -eq 'Running'){
    "$(Get-Date -f s) apagando $n"
    $j=Stop-VM -Name $n -Force -AsJob
    $null=Wait-Job $j -Timeout 240
    # si Windows esta terminando una actualizacion el apagado tarda mas: se espera hasta 20 minutos antes de cortar
    $f=(Get-Date).AddMinutes(20); while((Get-VM $n).State -ne 'Off' -and (Get-Date) -lt $f){ Start-Sleep 5; Set-Content C:\ops\latido.txt x }
    if((Get-VM $n).State -ne 'Off'){ "forzado $n"; Stop-VM -Name $n -TurnOff -Force }
  }
}
Get-VM | ? State -eq 'Running' | Stop-VM -Force
if(!$SoloVMs){
  $h=@{Metadata='true'}
  $t=(Invoke-RestMethod -Headers $h -Uri 'http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&resource=https://management.azure.com/').access_token
  $c=(Invoke-RestMethod -Headers $h -Uri 'http://169.254.169.254/metadata/instance/compute?api-version=2021-02-01')
  "$(Get-Date -f s) liberando $($c.name)"
  Invoke-RestMethod -Method Post -Headers @{Authorization="Bearer $t"} -Uri "https://management.azure.com$($c.resourceId)/deallocate?api-version=2023-09-01"
}
Stop-Transcript | Out-Null
