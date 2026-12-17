SELECT @@SERVERNAME AS [Nodo que atiende];
INSERT BD_Operaciones.dbo.Pedidos (IdOperacion, IdCliente, Total, Prueba) VALUES (NEWID(), 1, 150, 'DEMO');
SELECT TOP 5 IdPedido, NodoRegistro, FechaRegistro FROM BD_Operaciones.dbo.Pedidos WHERE Prueba='DEMO' ORDER BY IdPedido DESC;
