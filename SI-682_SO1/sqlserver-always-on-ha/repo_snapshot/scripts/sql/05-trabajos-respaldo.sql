/* =====================================================================
   Respaldos programados (diseno Unidad II, 8.5). Se crean en ambas replicas;
   cada trabajo solo actua en la replica que es principal en ese momento.
   Completo diario 01:00, diferencial cada 6 horas y registro cada 15 minutos.
   ===================================================================== */
USE msdb;
GO
DECLARE @t TABLE (nombre sysname, sentencia nvarchar(400), tipo int, intervalo int, subtipo int, subintervalo int, inicio int);
INSERT @t VALUES
 (N'BD_Operaciones - completo',    N'BACKUP DATABASE [BD_Operaciones] TO DISK = @f WITH COMPRESSION, CHECKSUM',               4, 1, 1, 0,  10000),
 (N'BD_Operaciones - diferencial', N'BACKUP DATABASE [BD_Operaciones] TO DISK = @f WITH DIFFERENTIAL, COMPRESSION, CHECKSUM', 4, 1, 8, 6,  30000),
 (N'BD_Operaciones - registro',    N'BACKUP LOG [BD_Operaciones] TO DISK = @f WITH COMPRESSION, CHECKSUM',                    4, 1, 4, 15, 0);
DECLARE @nombre sysname, @sentencia nvarchar(400), @tipo int, @intervalo int, @subtipo int, @sub int, @inicio int, @cmd nvarchar(max), @ext nvarchar(10), @horario sysname;
DECLARE c CURSOR LOCAL FAST_FORWARD FOR SELECT * FROM @t;
OPEN c;
FETCH NEXT FROM c INTO @nombre, @sentencia, @tipo, @intervalo, @subtipo, @sub, @inicio;
WHILE @@FETCH_STATUS = 0
BEGIN
    IF NOT EXISTS (SELECT 1 FROM dbo.sysjobs WHERE name = @nombre)
    BEGIN
        SET @ext = CASE WHEN @nombre LIKE N'%registro' THEN N'.trn' ELSE N'.bak' END;
        SET @cmd = N'IF sys.fn_hadr_is_primary_replica(N''BD_Operaciones'') = 1
BEGIN
    DECLARE @f nvarchar(300) = N''\\DC-SRV01\Backups\' + REPLACE(@nombre, N' ', N'') + N'-'' + FORMAT(SYSDATETIME(), ''yyyyMMdd-HHmm'') + N''' + @ext + N''';
    ' + @sentencia + N';
END';
        SET @horario = @nombre + N' (horario)';
        EXEC dbo.sp_add_job @job_name = @nombre;
        EXEC dbo.sp_add_jobstep @job_name = @nombre, @step_name = N'respaldo', @subsystem = N'TSQL', @database_name = N'master', @command = @cmd;
        EXEC dbo.sp_add_jobschedule @job_name = @nombre, @name = @horario, @freq_type = @tipo, @freq_interval = @intervalo,
             @freq_subday_type = @subtipo, @freq_subday_interval = @sub, @active_start_time = @inicio;
        EXEC dbo.sp_add_jobserver @job_name = @nombre;
    END
    FETCH NEXT FROM c INTO @nombre, @sentencia, @tipo, @intervalo, @subtipo, @sub, @inicio;
END
CLOSE c; DEALLOCATE c;
GO
SELECT @@SERVERNAME AS Servidor, j.name AS Trabajo, j.enabled AS Activo FROM msdb.dbo.sysjobs j WHERE j.name LIKE N'BD_Operaciones%';
