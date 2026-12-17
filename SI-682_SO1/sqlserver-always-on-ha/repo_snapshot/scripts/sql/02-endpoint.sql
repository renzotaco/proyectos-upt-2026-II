/* =====================================================================
   Endpoint de replicacion (puerto 5022) y permisos.  Se ejecuta en SQL-SRV01 y SQL-SRV02.
   $(Cuenta) = AD-HA\sqlsvc  (cuenta de servicio de ambas instancias)
   ===================================================================== */
IF NOT EXISTS (SELECT 1 FROM sys.database_mirroring_endpoints)
    CREATE ENDPOINT [Hadr_endpoint]
        STATE = STARTED
        AS TCP (LISTENER_PORT = $(Puerto), LISTENER_IP = ALL)
        FOR DATA_MIRRORING (ROLE = ALL, AUTHENTICATION = WINDOWS NEGOTIATE, ENCRYPTION = REQUIRED ALGORITHM AES);
GO
IF (SELECT state_desc FROM sys.database_mirroring_endpoints) <> 'STARTED'
    ALTER ENDPOINT [Hadr_endpoint] STATE = STARTED;
GO
IF SUSER_ID(N'$(Cuenta)') IS NULL
    CREATE LOGIN [$(Cuenta)] FROM WINDOWS;
GO
GRANT CONNECT ON ENDPOINT::[Hadr_endpoint] TO [$(Cuenta)];
GO
/* Permisos que usa el recurso de cluster de SQL Server para vigilar el estado del AG */
GRANT ALTER ANY AVAILABILITY GROUP TO [NT AUTHORITY\SYSTEM];
GRANT CONNECT SQL TO [NT AUTHORITY\SYSTEM];
GRANT VIEW SERVER STATE TO [NT AUTHORITY\SYSTEM];
GO
/* Sesion de eventos extendidos para diagnostico del AG */
IF EXISTS (SELECT 1 FROM sys.server_event_sessions WHERE name = 'AlwaysOn_health')
BEGIN
    ALTER EVENT SESSION [AlwaysOn_health] ON SERVER WITH (STARTUP_STATE = ON);
    IF NOT EXISTS (SELECT 1 FROM sys.dm_xe_sessions WHERE name = 'AlwaysOn_health')
        ALTER EVENT SESSION [AlwaysOn_health] ON SERVER STATE = START;
END
GO
SELECT @@SERVERNAME AS Servidor, e.name AS Endpoint, e.state_desc AS Estado, t.port AS Puerto,
       e.role_desc AS Rol, e.encryption_algorithm_desc AS Cifrado
FROM sys.database_mirroring_endpoints e JOIN sys.tcp_endpoints t ON t.endpoint_id = e.endpoint_id;
