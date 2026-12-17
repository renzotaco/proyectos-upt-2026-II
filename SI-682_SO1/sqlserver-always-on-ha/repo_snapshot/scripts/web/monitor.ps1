<#
  Tienda de prueba con monitor de los dos nodos. Ejecutar en DC-SRV01 (sesion del dominio):
     powershell -ExecutionPolicy Bypass -File \\vboxsvr\halab\web\monitor.ps1
  Se conecta al listener LST-SQLHA; no sabe de antemano que nodo responde.
  -Simulado: solo para revisar la pagina sin las maquinas virtuales (lo avisa en pantalla).
#>
param([int]$Puerto = 8080, [switch]$Simulado)
$cadena = 'Server=tcp:LST-SQLHA,1433;Database=BD_Operaciones;Integrated Security=True;Connect Timeout=2;Pooling=False'
$confirmadas = New-Object System.Collections.Generic.List[long]
$inicio = Get-Date

function Invoke-Sql([string]$consulta) {
    $cn = New-Object System.Data.SqlClient.SqlConnection $cadena
    try {
        $cn.Open()
        $cmd = $cn.CreateCommand(); $cmd.CommandText = $consulta; $cmd.CommandTimeout = 3
        $ds = New-Object System.Data.DataSet
        [void](New-Object System.Data.SqlClient.SqlDataAdapter $cmd).Fill($ds)
        return ,$ds
    } finally { $cn.Dispose() }
}

function Get-Estado {
    if ($Simulado) {
        # ciclo de 40 s: normal, corte, el otro nodo toma el mando
        $t = [int]((Get-Date) - $inicio).TotalSeconds % 40
        if ($t -ge 12 -and $t -lt 20) { throw 'simulado: sin conexion' }
        $p, $s = if ($t -lt 12) { 'SQL-SRV01','SQL-SRV02' } else { 'SQL-SRV02','SQL-SRV01' }
        $caido = $t -ge 20
        return @{ ok=$true; atiende=$p; confirmadas=$confirmadas.Count; encontradas=$confirmadas.Count
            nodos=@(@{nombre=$p;rol='PRIMARY';conexion='CONNECTED';salud='HEALTHY'},
                    @{nombre=$s;rol='SECONDARY';conexion=$(if($caido){'DISCONNECTED'}else{'CONNECTED'});salud=$(if($caido){'NOT_HEALTHY'}else{'HEALTHY'})})
            ventas=@($confirmadas | Select-Object -Last 8 | ForEach-Object { @{id=$_;total=150;nodo=$p;hora=(Get-Date -Format HH:mm:ss)} }) }
    }
    $lista = if ($confirmadas.Count) { $confirmadas -join ',' } else { '0' }
    $ds = Invoke-Sql @"
SELECT @@SERVERNAME;
SELECT ar.replica_server_name, s.role_desc, s.connected_state_desc, s.synchronization_health_desc
FROM sys.dm_hadr_availability_replica_states s
JOIN sys.availability_replicas ar ON ar.replica_id = s.replica_id ORDER BY 1;
SELECT TOP 8 IdPedido, Total, NodoRegistro, CONVERT(varchar(8), FechaRegistro, 108) FROM dbo.Pedidos WHERE Prueba = 'WEB' ORDER BY IdPedido DESC;
SELECT COUNT(*) FROM dbo.Pedidos WHERE IdPedido IN ($lista);
"@
    @{ ok = $true
       atiende = [string]$ds.Tables[0].Rows[0][0]
       nodos  = @($ds.Tables[1].Rows | ForEach-Object { @{ nombre=[string]$_[0]; rol=[string]$_[1]; conexion=[string]$_[2]; salud=[string]$_[3] } })
       ventas = @($ds.Tables[2].Rows | ForEach-Object { @{ id=[long]$_[0]; total=[double]$_[1]; nodo=[string]$_[2]; hora=[string]$_[3] } })
       confirmadas = $confirmadas.Count
       encontradas = [int]$ds.Tables[3].Rows[0][0] }
}

function Add-Venta {
    if ($Simulado) { $null = Get-Estado; $confirmadas.Add($confirmadas.Count + 1); return }
    $ds = Invoke-Sql "INSERT dbo.Pedidos (IdOperacion, IdCliente, Total, Prueba) OUTPUT inserted.IdPedido VALUES (NEWID(), 1, 150.00, 'WEB');"
    $confirmadas.Add([long]$ds.Tables[0].Rows[0][0])
}

function Switch-Principal {
    if ($Simulado) { return }
    $destino = (Get-Estado).nodos | Where-Object { $_.rol -eq 'SECONDARY' -and $_.conexion -eq 'CONNECTED' -and $_.salud -eq 'HEALTHY' } | Select-Object -First 1
    if (-not $destino) { throw 'No hay un secundario sincronizado' }
    $cn = New-Object System.Data.SqlClient.SqlConnection "Server=$($destino.nombre);Database=master;Integrated Security=True;Connect Timeout=5;Pooling=False"
    try {
        $cn.Open()
        $cmd = $cn.CreateCommand(); $cmd.CommandText = 'ALTER AVAILABILITY GROUP [AG_OPERACIONES] FAILOVER;'; $cmd.CommandTimeout = 60
        [void]$cmd.ExecuteNonQuery()
    } finally { $cn.Dispose() }
}

$html = @'
<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Ventas - Alta disponibilidad</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;margin:0;background:#f3f5f9;color:#1b2430;padding:20px 28px}
h1{margin:0 0 12px;font-size:24px}
#aviso{display:none;background:#ffd54a;padding:8px 12px;font-weight:700;margin-bottom:12px}
#banner{font-size:30px;font-weight:700;color:#fff;padding:18px;border-radius:10px;text-align:center;background:#777}
.fila{display:flex;gap:18px;margin:18px 0}
.nodo{flex:1;border-radius:10px;padding:18px;background:#fff;border:6px solid #999;text-align:center}
.nodo b{display:block;font-size:26px}.nodo span{font-size:20px}
.principal{border-color:#1a8f4c;background:#e6f6ec}.secundario{border-color:#2563c9;background:#e8f0fc}.caido{border-color:#c62828;background:#fdeaea}
button{font-size:18px;padding:10px 18px;border:0;border-radius:8px;background:#1f3a68;color:#fff;cursor:pointer;margin-right:8px}
.cifras{display:flex;gap:18px;margin:16px 0}.cifras div{flex:1;background:#fff;border-radius:10px;padding:12px;text-align:center}.cifras strong{display:block;font-size:32px}
table{width:100%;border-collapse:collapse;background:#fff}td,th{padding:6px 10px;border-bottom:1px solid #ddd;text-align:left}
.col{display:flex;gap:18px}.col>div{flex:1}
#log{background:#10151f;color:#d7e3f4;font-family:Consolas,monospace;padding:10px;height:240px;overflow:auto;border-radius:8px}
</style></head><body>
<div id="aviso">MODO SIMULADO: estos datos no salen de la base de datos.</div>
<h1>Sistema de ventas &middot; cliente conectado a LST-SQLHA</h1>
<div id="banner">Conectando...</div>
<div class="fila"><div class="nodo" id="SQL-SRV01"><b>SQL-SRV01</b><span>-</span></div><div class="nodo" id="SQL-SRV02"><b>SQL-SRV02</b><span>-</span></div></div>
<button id="uno">Registrar venta</button><button id="auto">Iniciar ventas automáticas</button><button id="cambio">Cambiar de principal (planificado)</button>
<div class="cifras"><div><strong id="conf">0</strong>ventas confirmadas al usuario</div><div><strong id="enc">0</strong>encontradas en la base</div><div><strong id="perd">0</strong>perdidas</div><div><strong id="fall">0</strong>intentos fallidos</div><div><strong id="corte">-</strong>último corte</div></div>
<div class="col"><div><table><thead><tr><th>Pedido</th><th>Total</th><th>Registrado en</th><th>Hora</th></tr></thead><tbody id="ventas"></tbody></table></div><div><div id="log"></div></div></div>
<script>
const $=id=>document.getElementById(id);let principal=null,caida=null,fallos=0,timer=null,ocupado=false,previo={};
function log(t){const d=document.createElement('div');d.textContent=new Date().toLocaleTimeString()+'  '+t;$('log').prepend(d)}
function tarjeta(id,clase,texto){const e=$(id);if(!e)return;e.className='nodo '+clase;e.querySelector('span').textContent=texto;if(previo[id]&&previo[id]!==texto)log(id+': '+texto);previo[id]=texto}
async function estado(){
 try{const r=await (await fetch('/estado',{cache:'no-store'})).json();
  $('aviso').style.display=r.simulado?'block':'none';
  if(!r.ok)throw 0;
  if(caida){const s=((Date.now()-caida)/1000).toFixed(1);$('corte').textContent=s+' s';log('SERVICIO RECUPERADO en '+s+' s');caida=null}
  if(principal&&principal!==r.atiende)log('CAMBIO DE PRINCIPAL: '+principal+' -> '+r.atiende);principal=r.atiende;
  $('banner').textContent='SERVICIO ACTIVO · atiende '+r.atiende;$('banner').style.background='#1a8f4c';
  r.nodos.forEach(n=>{if(n.conexion!=='CONNECTED')tarjeta(n.nombre,'caido','DESCONECTADO');
   else if(n.rol==='PRIMARY')tarjeta(n.nombre,'principal','PRINCIPAL');
   else tarjeta(n.nombre,n.salud==='HEALTHY'?'secundario':'caido',n.salud==='HEALTHY'?'SECUNDARIO · sincronizado':'SECUNDARIO · sincronizando')});
  $('conf').textContent=r.confirmadas;$('enc').textContent=r.encontradas;$('perd').textContent=r.confirmadas-r.encontradas;
  $('ventas').innerHTML=r.ventas.map(v=>'<tr><td>'+v.id+'</td><td>S/ '+v.total.toFixed(2)+'</td><td>'+v.nodo+'</td><td>'+v.hora+'</td></tr>').join('');
 }catch(e){if(!caida){caida=Date.now();log('SERVICIO INTERRUMPIDO: el principal no responde')}
  $('banner').textContent='SIN SERVICIO · esperando al otro nodo ('+Math.round((Date.now()-caida)/1000)+' s)';$('banner').style.background='#c62828';
  ['SQL-SRV01','SQL-SRV02'].forEach(i=>{$(i).className='nodo';$(i).querySelector('span').textContent='sin información'})}
}
async function venta(){try{const r=await (await fetch('/venta',{method:'POST'})).json();if(!r.ok)throw 0}catch(e){$('fall').textContent=++fallos;log('Venta NO registrada (el usuario debe reintentar)')}}
async function ciclo(){if(!ocupado){ocupado=true;if(timer)await venta();await estado();ocupado=false}setTimeout(ciclo,1000)}
$('uno').onclick=async()=>{await venta();await estado()};
$('auto').onclick=()=>{timer=!timer;$('auto').textContent=timer?'Detener ventas automáticas':'Iniciar ventas automáticas'};
$('cambio').onclick=async()=>{log('CAMBIO PLANIFICADO solicitado');try{const r=await (await fetch('/cambio',{method:'POST'})).json();if(!r.ok)throw 0}catch(e){log('No se pudo cambiar: el secundario no está listo')}};
ciclo();
</script></body></html>
'@

$web = New-Object System.Net.HttpListener
$web.Prefixes.Add("http://localhost:$Puerto/")
$web.Start()
Write-Host "Pagina lista en http://localhost:$Puerto/  (Ctrl+C para cerrar)"
if (-not $Simulado) { Start-Process "http://localhost:$Puerto/" }
try {
    while ($web.IsListening) {
        $espera = $web.GetContextAsync()
        while (-not $espera.Wait(300)) { }
        $ctx = $espera.Result
        $tipo = 'application/json; charset=utf-8'
        try {
            switch ($ctx.Request.Url.AbsolutePath) {
                '/'       { $cuerpo = $html; $tipo = 'text/html; charset=utf-8' }
                '/estado' { try { $e = Get-Estado } catch { $e = @{ ok = $false } }
                            $e.simulado = [bool]$Simulado; $cuerpo = $e | ConvertTo-Json -Depth 4 -Compress }
                '/venta'  { if ($ctx.Request.HttpMethod -ne 'POST') { $ctx.Response.StatusCode = 405; $cuerpo = '{}' }
                            else { try { Add-Venta; $cuerpo = '{"ok":true}' } catch { $cuerpo = '{"ok":false}' } } }
                '/cambio' { if ($ctx.Request.HttpMethod -ne 'POST') { $ctx.Response.StatusCode = 405; $cuerpo = '{}' }
                            else { try { Switch-Principal; $cuerpo = '{"ok":true}' } catch { Write-Host $_.Exception.Message; $cuerpo = '{"ok":false}' } } }
                default   { $ctx.Response.StatusCode = 404; $cuerpo = '{}' }
            }
            $b = [Text.Encoding]::UTF8.GetBytes($cuerpo)
            $ctx.Response.ContentType = $tipo
            $ctx.Response.OutputStream.Write($b, 0, $b.Length)
            $ctx.Response.Close()
        } catch { Write-Host "Peticion fallida: $($_.Exception.Message)" }
    }
} finally { $web.Stop() }
