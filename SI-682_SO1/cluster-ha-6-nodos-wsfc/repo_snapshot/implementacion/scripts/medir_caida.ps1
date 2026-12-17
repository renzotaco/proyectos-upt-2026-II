<#
 medir_caida.ps1 - Mide cuanto tiempo deja de responder cada servicio del cluster CLU-MUNI.
 Consulta cada servicio una vez por segundo y anota la hora de cada respuesta.
 Uso:  .\medir_caida.ps1 -Segundos 240 -Servicios ARCHIVOS,TRAMITE -Salida C:\Pruebas
 Servicios: ARCHIVOS, TRAMITE (web), SQL (trámite con base de datos), INTRANET, IMPRESION, DHCP (desde CLIENTE01)
#>
param([int]$Segundos=240,[string[]]$Servicios=@('ARCHIVOS','TRAMITE','SQL','INTRANET','DHCP','IMPRESION'),[string]$Salida='C:\Pruebas',[int]$Meta=120,[string]$Nombre='prueba')
$Servicios=$Servicios -split ','
Add-Type @"
using System; using System.Runtime.InteropServices;
public class Cola { [DllImport("winspool.drv",CharSet=CharSet.Unicode,SetLastError=true)] static extern bool OpenPrinter(string n,out IntPtr h,IntPtr d); [DllImport("winspool.drv")] static extern bool ClosePrinter(IntPtr h); [DllImport("winspool.drv",CharSet=CharSet.Unicode,SetLastError=true)] static extern bool GetPrinter(IntPtr h,int l,IntPtr b,int c,out int n);
 public static bool Ok(string n){ IntPtr h; if(!OpenPrinter(n,out h,IntPtr.Zero)) return false; int k; GetPrinter(h,6,IntPtr.Zero,0,out k); int e=Marshal.GetLastWin32Error(); ClosePrinter(h); return e==122||e==0; } }
"@ -EA 0
[Net.ServicePointManager]::DnsRefreshTimeout=1000; [Net.ServicePointManager]::DefaultConnectionLimit=50
$codigo={ param($s,$fin,$lista)
 function Web($u){ $r=[Net.HttpWebRequest]::Create($u); $r.Timeout=5000; $r.ReadWriteTimeout=5000; $r.KeepAlive=$false; $r.Proxy=$null; $x=$r.GetResponse(); $c=[int]$x.StatusCode; $x.Close(); $c -eq 200 }
 # Pide una oferta de IP por difusion, igual que un equipo nuevo, a traves del relay de pfSense
 function Dhcp { $u=New-Object Net.Sockets.UdpClient; $u.Client.SetSocketOption('Socket','ReuseAddress',$true); $u.EnableBroadcast=$true; $u.Client.Bind((New-Object Net.IPEndPoint ([Net.IPAddress]::Any),68)); $u.Client.ReceiveTimeout=2500
  try{ $p=New-Object byte[] 300; $p[0]=1;$p[1]=1;$p[2]=6; $p[10]=0x80; $x=[BitConverter]::GetBytes((Get-Random)); [Array]::Copy($x,0,$p,4,4); $i=28; foreach($v in 2,0,0x5D,0xAA,0xBB,0xCC){$p[$i]=$v;$i++}; $i=236; foreach($v in 99,130,83,99,53,1,1,255){$p[$i]=$v;$i++}
   [void]$u.Send($p,300,'255.255.255.255',67); $e=New-Object Net.IPEndPoint ([Net.IPAddress]::Any),0; $f=[DateTime]::Now.AddSeconds(2.5); while([DateTime]::Now -lt $f){ $b=$u.Receive([ref]$e); if($b[0] -eq 2 -and [BitConverter]::ToInt32($b,4) -eq [BitConverter]::ToInt32($p,4)){ return $true } }; return $false } finally{ $u.Close() } }
 while([DateTime]::Now -lt $fin){ $a=[DateTime]::Now; $ok=$false
  try{ $ok=switch($s){ 'ARCHIVOS'{ $n="\\ARCHIVOS\COMPARTIDO\latido_$env:COMPUTERNAME.txt"; [IO.File]::WriteAllText($n,"$a"); [IO.File]::ReadAllText($n) -eq "$a" } 'TRAMITE'{ try{ Web 'https://tramite/estado' }catch [Net.WebException]{ [bool]($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 503 -and $_.Exception.Response.ContentType -like '*json*') } } 'SQL'{ Web 'https://tramite/estado' } 'INTRANET'{ Web 'https://intranet/index.html' } 'IMPRESION'{ [Cola]::Ok('\\IMPRESION\RENTAS') } 'DHCP'{ Dhcp } } }catch{ $ok=$false }
  $b=[DateTime]::Now; [void]$lista.Add([pscustomobject]@{Servicio=$s;Inicio=$a;Fin=$b;Ms=[int]($b-$a).TotalMilliseconds;Responde=[bool]$ok})
  $r=1000-($b-$a).TotalMilliseconds; if($r -gt 0){ Start-Sleep -Milliseconds $r } } }
$lista=[Collections.ArrayList]::Synchronized((New-Object Collections.ArrayList)); $fin=[DateTime]::Now.AddSeconds($Segundos)
$pool=[RunspaceFactory]::CreateRunspacePool(1,10); $pool.Open()
$t=foreach($s in $Servicios){ $p=[PowerShell]::Create(); $p.RunspacePool=$pool; [void]$p.AddScript($codigo).AddArgument($s).AddArgument($fin).AddArgument($lista); @{p=$p;h=$p.BeginInvoke()} }
Write-Host "Midiendo $($Servicios -join ', ') durante $Segundos s. Provoque la falla ahora."
foreach($x in $t){ try{ [void]$x.p.EndInvoke($x.h) }catch{}; $x.p.Dispose() }
New-Item -ItemType Directory $Salida -Force | Out-Null; $m=Get-Date -f yyyyMMdd_HHmmss
$lista | sort Servicio,Inicio | select Servicio,@{n='Inicio';e={$_.Inicio.ToString('HH:mm:ss.fff')}},@{n='Fin';e={$_.Fin.ToString('HH:mm:ss.fff')}},Ms,Responde | Export-Csv "$Salida\${Nombre}_$m.csv" -NoTypeInformation -Encoding UTF8
# Corte: desde la primera consulta fallida o lenta (mas de 3 s) hasta la primera respuesta correcta
$res=foreach($s in $Servicios){ $q=@($lista | ? Servicio -eq $s | sort Inicio); $ini=$null; $max=0; $de=$null; $hasta=$null; $n=0
 foreach($x in $q){ if(!$x.Responde){ $n++; if(!$ini){$ini=$x.Inicio} } else { if($x.Ms -gt 3000 -and !$ini){ $ini=$x.Inicio }; if($ini){ $c=($x.Fin-$ini).TotalSeconds; if($c -gt $max){$max=$c;$de=$ini;$hasta=$x.Fin}; $ini=$null } } }
 [pscustomobject]@{Servicio=$s;Consultas=$q.Count;Fallidas=$n;CorteSeg=[math]::Round($max,1);Desde=if($de){$de.ToString('HH:mm:ss')};Hasta=if($hasta){$hasta.ToString('HH:mm:ss')};Resultado=if($ini){'NO SE RECUPERO'}elseif($max -le $Meta){"CUMPLE (<= $Meta s)"}else{"NO CUMPLE (> $Meta s)"}} }
$res | Export-Csv "$Salida\${Nombre}_${m}_resumen.csv" -NoTypeInformation -Encoding UTF8
$res | Format-Table -AutoSize
