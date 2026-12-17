-- Ejecutar conectado al LISTENER
BACKUP DATABASE BD_Operaciones TO DISK='\\DC-SRV01\Backups\demo.bak' WITH COPY_ONLY, INIT, CHECKSUM, COMPRESSION;
DELETE BD_Operaciones.dbo.Pedidos WHERE Prueba='DEMO';   -- borrado "accidental"
SELECT COUNT(*) AS [Ventas tras el borrado] FROM BD_Operaciones.dbo.Pedidos WHERE Prueba='DEMO';
RESTORE DATABASE BD_Restaurada FROM DISK='\\DC-SRV01\Backups\demo.bak'
 WITH MOVE 'BD_Operaciones' TO 'D:\SQLData\BD_Restaurada.mdf', MOVE 'BD_Operaciones_log' TO 'E:\SQLLog\BD_Restaurada.ldf', REPLACE;
SELECT COUNT(*) AS [Ventas recuperadas] FROM BD_Restaurada.dbo.Pedidos WHERE Prueba='DEMO';
DBCC CHECKDB (BD_Restaurada) WITH NO_INFOMSGS;
