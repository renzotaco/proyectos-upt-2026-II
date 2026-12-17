/* =====================================================================
   Grupo de disponibilidad AG_OPERACIONES  (ejecutar en SQL-SRV01)
   - 2 replicas, confirmacion SINCRONA y failover AUTOMATICO.
   - Siembra automatica (SEEDING_MODE = AUTOMATIC): SQL-SRV02 recibe la base por la red,
     sin copiar respaldos manualmente.
   - Secundaria sin lecturas (ALLOW_CONNECTIONS = NO): el diseno no depende de
     lecturas en SQL-SRV02, igual que un Basic AG de la edicion Standard.
   ===================================================================== */
IF NOT EXISTS (SELECT 1 FROM sys.availability_groups WHERE name = N'$(AG)')
CREATE AVAILABILITY GROUP [$(AG)]
WITH (
    AUTOMATED_BACKUP_PREFERENCE = PRIMARY,
    DB_FAILOVER = ON,                 -- tambien conmuta si la base deja de estar en linea
    FAILURE_CONDITION_LEVEL = 3,
    HEALTH_CHECK_TIMEOUT = 30000
)
FOR DATABASE [$(BaseDatos)]
REPLICA ON
    N'SQL-SRV01' WITH (
        ENDPOINT_URL      = N'TCP://$(IPReplica1):$(Puerto)',
        AVAILABILITY_MODE = SYNCHRONOUS_COMMIT,
        FAILOVER_MODE     = AUTOMATIC,
        SEEDING_MODE      = AUTOMATIC,
        BACKUP_PRIORITY   = 50,
        SECONDARY_ROLE (ALLOW_CONNECTIONS = NO),
        PRIMARY_ROLE   (ALLOW_CONNECTIONS = ALL)
    ),
    N'SQL-SRV02' WITH (
        ENDPOINT_URL      = N'TCP://$(IPReplica2):$(Puerto)',
        AVAILABILITY_MODE = SYNCHRONOUS_COMMIT,
        FAILOVER_MODE     = AUTOMATIC,
        SEEDING_MODE      = AUTOMATIC,
        BACKUP_PRIORITY   = 50,
        SECONDARY_ROLE (ALLOW_CONNECTIONS = NO),
        PRIMARY_ROLE   (ALLOW_CONNECTIONS = ALL)
    );
GO

/* ---- En SQL-SRV02 (lo ejecuta 06-crear-ag.ps1) ----
ALTER AVAILABILITY GROUP [AG_OPERACIONES] JOIN;
ALTER AVAILABILITY GROUP [AG_OPERACIONES] GRANT CREATE ANY DATABASE;

---- Listener (en el primario) ----
ALTER AVAILABILITY GROUP [AG_OPERACIONES]
  ADD LISTENER N'LST-SQLHA' (WITH IP ((N'192.168.20.40', N'255.255.255.0')), PORT = 1433);
*/
