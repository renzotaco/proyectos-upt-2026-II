<#
  PASO 4  (en SQL-SRV01 y en SQL-SRV02, sesion AD-HA\Administrador)
  - Instala la caracteristica Failover Clustering.
  - Instala SQL Server 2022 Developer (instancia predeterminada MSSQLSERVER) en modo desatendido,
    con el motor y el agente ejecutandose como AD-HA\sqlsvc.
  - Opcional: -SSMS instala SQL Server Management Studio si el instalador esta en \instaladores.

  Requisito: copiar en el host, dentro de D:\PROYECTO-FINAL\implementacion\instaladores\ ,
  la imagen ISO de SQL Server 2022 Developer (por ejemplo SQLServer2022-x64-ENU-Dev.iso).
#>
param([switch]$SSMS)

Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
Assert-Equipo 'SQL-SRV01','SQL-SRV02'
$c = Get-LabConfig
$sidDom = Get-SidDominio
$inst = Join-Path $c.Compartida 'instaladores'

# 1. Failover Clustering ---------------------------------------------------------
Write-Paso 'Instalando Failover Clustering y herramientas...'
$f = Install-WindowsFeature Failover-Clustering -IncludeManagementTools
Write-Paso ("Failover Clustering: {0}" -f $f.ExitCode) 'Ok'

# 2. SQL Server ------------------------------------------------------------------
if (Get-Service MSSQLSERVER -ErrorAction SilentlyContinue) {
    Write-Paso 'SQL Server (MSSQLSERVER) ya esta instalado; se omite la instalacion.' 'Ok'
} else {
    $iso = Get-ChildItem $inst -Filter 'SQLServer2022*.iso' -ErrorAction SilentlyContinue | Select-Object -First 1
    $setup = $null
    if ($iso) {
        New-Item -ItemType Directory C:\HALab -Force | Out-Null
        $local = Join-Path 'C:\HALab' $iso.Name
        if (-not (Test-Path $local)) { Write-Paso "Copiando $($iso.Name) a C:\HALab (puede tardar)..."; Copy-Item $iso.FullName $local }
        $img = Get-DiskImage -ImagePath $local
        if (-not $img.Attached) { $img = Mount-DiskImage -ImagePath $local -PassThru }
        $letra = ($img | Get-Volume).DriveLetter
        $setup = "$($letra):\setup.exe"
    } elseif (Test-Path (Join-Path $inst 'SQL2022\setup.exe')) {
        $setup = Join-Path $inst 'SQL2022\setup.exe'
    }
    if (-not $setup -or -not (Test-Path $setup)) {
        throw "No se encontro el instalador. Copie la ISO de SQL Server 2022 Developer en $inst"
    }

    $svc = "$($c.DominioNetBIOS)\$($c.CuentaServicio)"
    $sec = Read-Host -AsSecureString "Contrasena de $svc"
    $plano = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
    $admins = @( (Get-NombreCuentaPorSid "$sidDom-512"), [Security.Principal.WindowsIdentity]::GetCurrent().Name ) | Select-Object -Unique
    $sysadmins = ($admins | ForEach-Object { '"{0}"' -f $_ }) -join ' '

    $argumentos = @(
        '/ACTION=Install', '/QUIETSIMPLE', '/IACCEPTSQLSERVERLICENSETERMS', '/UPDATEENABLED=False',
        '/FEATURES=SQLENGINE', '/INSTANCENAME=MSSQLSERVER', '/INSTANCEID=MSSQLSERVER',
        '/PID=22222-00000-00000-00000-00000',
        "/SQLSVCACCOUNT=`"$svc`"", "/SQLSVCPASSWORD=`"$plano`"", '/SQLSVCSTARTUPTYPE=Automatic',
        "/AGTSVCACCOUNT=`"$svc`"", "/AGTSVCPASSWORD=`"$plano`"", '/AGTSVCSTARTUPTYPE=Automatic',
        "/SQLSYSADMINACCOUNTS=$sysadmins",
        '/TCPENABLED=1', '/NPENABLED=0', '/BROWSERSVCSTARTUPTYPE=Disabled',
        '/SQLUSERDBDIR=D:\SQLData', '/SQLTEMPDBDIR=D:\SQLData', '/SQLBACKUPDIR=D:\SQLBackup',
        '/SQLUSERDBLOGDIR=E:\SQLLog', '/SQLTEMPDBLOGDIR=E:\SQLLog',
        '/SQLTEMPDBFILECOUNT=2', "/SQLMAXMEMORY=$($c.MemoriaMaxSQLMB)", '/SQLMINMEMORY=0'
    ) -join ' '

    Write-Paso 'Instalando SQL Server 2022 Developer (10-20 minutos)...' 'Aviso'
    $t0 = Get-Date
    $p = Start-Process -FilePath $setup -ArgumentList $argumentos -Wait -PassThru
    $plano = $null; $argumentos = $null
    $dur = [math]::Round(((Get-Date) - $t0).TotalMinutes, 1)
    if ($p.ExitCode -ne 0 -and $p.ExitCode -ne 3010) {
        $log = 'C:\Program Files\Microsoft SQL Server\160\Setup Bootstrap\Log\Summary.txt'
        if (Test-Path $log) { Get-Content $log -Tail 40 }
        throw "La instalacion termino con codigo $($p.ExitCode). Revise $log"
    }
    Write-Paso "SQL Server instalado en $dur min (codigo $($p.ExitCode))" 'Ok'
    $sum = 'C:\Program Files\Microsoft SQL Server\160\Setup Bootstrap\Log\Summary.txt'
    if (Test-Path $sum) { Copy-Item $sum (Join-Path (Get-CarpetaResultados) "04-sql-summary-$env:COMPUTERNAME.txt") -Force }
}

# 3. SSMS opcional --------------------------------------------------------------------------
if ($SSMS) {
    $ssms = Get-ChildItem $inst -Filter 'SSMS-Setup*.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($ssms) {
        Write-Paso 'Instalando SQL Server Management Studio...'
        Start-Process $ssms.FullName -ArgumentList '/install /quiet /norestart' -Wait
        Write-Paso 'SSMS instalado' 'Ok'
    } else { Write-Paso "No se encontro SSMS-Setup*.exe en $inst (opcional)" 'Aviso' }
}

# 4. Verificacion -----------------------------------------------------------------------------
Start-Service MSSQLSERVER, SQLSERVERAGENT -ErrorAction SilentlyContinue
$v = Invoke-Sql -Servidor $env:COMPUTERNAME -Consulta @"
SELECT @@SERVERNAME AS Servidor, SERVERPROPERTY('ProductVersion') AS Version,
       SERVERPROPERTY('ProductLevel') AS Nivel, SERVERPROPERTY('Edition') AS Edicion,
       (SELECT service_account FROM sys.dm_server_services WHERE servicename LIKE 'SQL Server (%') AS CuentaServicio,
       (SELECT CAST(value_in_use AS int) FROM sys.configurations WHERE name = 'max server memory (MB)') AS MaxMemoriaMB
"@
$v | Format-List
Save-Resultado -Nombre "04-sql-$env:COMPUTERNAME" -Objeto ([ordered]@{
    Paso = '04-instalar-sql'; Equipo = $env:COMPUTERNAME; Clustering = (Get-WindowsFeature Failover-Clustering).InstallState.ToString()
    SQL = $v[0]; Fecha = (Get-Date).ToString('s') }) | Out-Null
Write-Paso "Listo. Cuando SQL-SRV01 y SQL-SRV02 terminen este paso, ejecute 05-crear-cluster.ps1 en SQL-SRV01." 'Ok'
