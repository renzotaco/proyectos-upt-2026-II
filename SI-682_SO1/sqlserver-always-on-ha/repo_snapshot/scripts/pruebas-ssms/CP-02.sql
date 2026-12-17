-- CP-02: nodos del cluster, testigo y votos
SELECT member_name AS [Miembro], member_type_desc AS [Tipo], member_state_desc AS [Estado], number_of_quorum_votes AS [Votos]
FROM sys.dm_hadr_cluster_members;
SELECT cluster_name AS [Cluster], quorum_type_desc AS [Tipo de quorum], quorum_state_desc AS [Estado del quorum] FROM sys.dm_hadr_cluster;
