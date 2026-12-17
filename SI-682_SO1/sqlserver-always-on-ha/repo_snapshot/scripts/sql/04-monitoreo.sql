/* =====================================================================
   Consultas de monitoreo del grupo de disponibilidad (usar en SSMS o sqlcmd)
   ===================================================================== */

-- 1. Rol, conexion y salud de cada replica
SELECT ar.replica_server_name, ars.role_desc, ars.connected_state_desc,
       ars.operational_state_desc, ars.synchronization_health_desc
FROM sys.dm_hadr_availability_replica_states ars
JOIN sys.availability_replicas ar ON ar.replica_id = ars.replica_id;

-- 2. Estado de sincronizacion de la base y colas (RPO/RTO estimados)
SELECT ar.replica_server_name, DB_NAME(drs.database_id) AS base,
       drs.synchronization_state_desc, drs.synchronization_health_desc,
       drs.log_send_queue_size AS cola_envio_KB, drs.log_send_rate AS envio_KBs,
       drs.redo_queue_size AS cola_redo_KB, drs.redo_rate AS redo_KBs,
       drs.last_hardened_time, drs.last_commit_time
FROM sys.dm_hadr_database_replica_states drs
JOIN sys.availability_replicas ar ON ar.replica_id = drs.replica_id;

-- 3. Listener
SELECT l.dns_name, l.port, ip.ip_address, ip.state_desc
FROM sys.availability_group_listeners l
JOIN sys.availability_group_listener_ip_addresses ip ON ip.listener_id = l.listener_id;

-- 4. Cluster visto desde SQL Server (quorum y miembros)
SELECT member_name, member_type_desc, member_state_desc, number_of_quorum_votes
FROM sys.dm_hadr_cluster_members;

-- 5. Ultimos eventos de cambio de rol (sesion AlwaysOn_health)
SELECT TOP (20)
       CAST(event_data AS xml).value('(event/@timestamp)[1]', 'datetime2') AS fecha_utc,
       CAST(event_data AS xml).value('(event/data[@name="previous_state"]/text)[1]', 'varchar(60)') AS estado_anterior,
       CAST(event_data AS xml).value('(event/data[@name="current_state"]/text)[1]', 'varchar(60)') AS estado_actual,
       CAST(event_data AS xml).value('(event/data[@name="availability_replica_name"]/value)[1]', 'varchar(60)') AS replica
FROM sys.fn_xe_file_target_read_file('AlwaysOn_health*.xel', NULL, NULL, NULL)
WHERE object_name = 'availability_replica_state_change'
ORDER BY fecha_utc DESC;

-- 6. Conteo de ventas por nodo que las registro (evidencia de cambio de rol)
SELECT NodoRegistro, Prueba, COUNT(*) AS pedidos, MIN(FechaRegistro) AS desde, MAX(FechaRegistro) AS hasta
FROM BD_Operaciones.dbo.Pedidos GROUP BY NodoRegistro, Prueba ORDER BY desde;
