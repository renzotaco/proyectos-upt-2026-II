# Modulo comun del laboratorio HA SQL Server (PowerShell 5.1, sin dependencias externas)
# Todas las funciones usan System.Data.SqlClient (incluido en .NET Framework de Windows Server).

$script:Cfg = Import-PowerShellDataFile (Join-Path $PSScriptRoot 'lab.psd1')

function Get-LabConfig { return $script:Cfg }

function Write-Paso {
    param([string]$Mensaje, [ValidateSet('Info','Ok','Aviso','Error')][string]$Tipo = 'Info')
    $color = @{ Info = 'Cyan'; Ok = 'Green'; Aviso = 'Yellow'; Error = 'Red' }[$Tipo]
    Write-Host ("[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $Mensaje) -ForegroundColor $color
}

function Assert-Administrador {
    $p = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    if (-not $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw 'Ejecute PowerShell como Administrador.'
    }
}

function Assert-Equipo {
    param([string[]]$Nombres)
    if ($Nombres -notcontains $env:COMPUTERNAME) {
        throw ("Este script se ejecuta en {0}; este equipo es {1}." -f ($Nombres -join ' o '), $env:COMPUTERNAME)
    }
}

function Get-NombreCuentaPorSid {
    # Devuelve DOMINIO\Nombre para un SID (evita problemas con Windows en espanol: "Admins. del dominio", etc.)
    param([string]$Sid)
    $obj = New-Object System.Security.Principal.SecurityIdentifier($Sid)
    return $obj.Translate([System.Security.Principal.NTAccount]).Value
}

function Get-SidDominio {
    $u = [System.Security.Principal.WindowsIdentity]::GetCurrent()
    if ($u.User.AccountDomainSid) { return $u.User.AccountDomainSid.Value }
    throw 'Inicie sesion con una cuenta del dominio (AD-HA\...).'
}

function Get-CarpetaResultados {
    $dest = Join-Path $script:Cfg.Compartida 'resultados'
    try {
        if (-not (Test-Path $dest)) { New-Item -ItemType Directory -Path $dest -Force | Out-Null }
        return $dest
    } catch {
        $local = 'C:\HALab\resultados'
        New-Item -ItemType Directory -Path $local -Force | Out-Null
        Write-Paso "No se pudo escribir en $dest; se usara $local" 'Aviso'
        return $local
    }
}

function Save-Captura {
    # Captura de pantalla del escritorio de la VM (evidencia de cada paso)
    param([string]$Nombre)
    try {
        Add-Type -AssemblyName System.Windows.Forms, System.Drawing
        $dir = Join-Path (Get-CarpetaResultados) 'capturas'
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Start-Sleep -Milliseconds 700
        $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
        $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
        $ruta = Join-Path $dir ("{0}-{1}-{2}.png" -f $Nombre, $env:COMPUTERNAME, (Get-Date -Format 'HHmmss'))
        $bmp.Save($ruta, [System.Drawing.Imaging.ImageFormat]::Png)
        $g.Dispose(); $bmp.Dispose()
        Write-Paso "Captura guardada: $ruta" 'Ok'
    } catch { Write-Paso "No se pudo capturar la pantalla: $($_.Exception.Message)" 'Aviso' }
}

function Save-Resultado {
    param([string]$Nombre, $Objeto)
    $ruta = Join-Path (Get-CarpetaResultados) ("{0}.json" -f $Nombre)
    $Objeto | ConvertTo-Json -Depth 8 | Set-Content -Path $ruta -Encoding UTF8
    Write-Paso "Resultado guardado: $ruta" 'Ok'
    Save-Captura -Nombre $Nombre
    return $ruta
}

function New-CadenaConexion {
    param([string]$Servidor, [string]$BaseDatos = 'master', [int]$TimeoutConexion = 15)
    return "Server=tcp:$Servidor;Database=$BaseDatos;Integrated Security=SSPI;Connect Timeout=$TimeoutConexion;MultiSubnetFailover=True;Pooling=false;Application Name=HALab"
}

function Invoke-Sql {
    <#
      Ejecuta T-SQL (admite lotes separados por GO) y devuelve las filas como objetos.
    #>
    param(
        [Parameter(Mandatory)][string]$Servidor,
        [Parameter(Mandatory)][string]$Consulta,
        [string]$BaseDatos = 'master',
        [int]$Timeout = 300
    )
    $cn = New-Object System.Data.SqlClient.SqlConnection (New-CadenaConexion -Servidor $Servidor -BaseDatos $BaseDatos)
    $cn.Open()
    try {
        $filas = New-Object System.Collections.ArrayList
        $lotes = [regex]::Split($Consulta, '(?im)^\s*GO\s*$') | Where-Object { $_.Trim() }
        foreach ($lote in $lotes) {
            $cmd = $cn.CreateCommand()
            $cmd.CommandText = $lote
            $cmd.CommandTimeout = $Timeout
            $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
            $ds = New-Object System.Data.DataSet
            [void]$da.Fill($ds)
            foreach ($t in $ds.Tables) {
                foreach ($r in $t.Rows) {
                    $o = [ordered]@{}
                    foreach ($c in $t.Columns) {
                        $v = $r[$c.ColumnName]
                        if ($v -is [System.DBNull]) { $v = $null }
                        $o[$c.ColumnName] = $v
                    }
                    [void]$filas.Add([pscustomobject]$o)
                }
            }
        }
        return ,$filas.ToArray()
    } finally { $cn.Close() }
}

function Invoke-SqlArchivo {
    param([string]$Servidor, [string]$Archivo, [string]$BaseDatos = 'master', [hashtable]$Variables = @{}, [int]$Timeout = 300)
    $texto = Get-Content -Path $Archivo -Raw
    foreach ($k in $Variables.Keys) { $texto = $texto.Replace("`$($k)", [string]$Variables[$k]) }
    return Invoke-Sql -Servidor $Servidor -Consulta $texto -BaseDatos $BaseDatos -Timeout $Timeout
}

function Get-EstadoAG {
    # Estado de las replicas consultado desde el servidor indicado (normalmente el listener o el primario)
    param([string]$Servidor)
    $q = @"
SELECT ag.name AS AG, ar.replica_server_name AS Replica, ars.role_desc AS Rol,
       ar.availability_mode_desc AS Modo, ar.failover_mode_desc AS Failover,
       ars.connected_state_desc AS Conexion, ars.synchronization_health_desc AS Salud,
       drs.synchronization_state_desc AS Sincronizacion,
       drs.log_send_queue_size AS ColaEnvioKB, drs.redo_queue_size AS ColaRedoKB,
       CONVERT(varchar(23), drs.last_commit_time, 121) AS UltimoCommit
FROM sys.availability_groups ag
JOIN sys.availability_replicas ar ON ar.group_id = ag.group_id
LEFT JOIN sys.dm_hadr_availability_replica_states ars ON ars.replica_id = ar.replica_id
LEFT JOIN sys.dm_hadr_database_replica_states drs ON drs.replica_id = ar.replica_id
ORDER BY ars.role_desc;
"@
    return Invoke-Sql -Servidor $Servidor -Consulta $q
}

function Get-PrimarioActual {
    $c = $script:Cfg
    $r = Invoke-Sql -Servidor $c.Listener -Consulta 'SELECT @@SERVERNAME AS Servidor'
    return [string]$r[0].Servidor
}

Export-ModuleMember -Function *
