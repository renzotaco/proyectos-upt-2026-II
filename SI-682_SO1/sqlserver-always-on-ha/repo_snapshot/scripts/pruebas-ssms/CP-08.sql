SELECT @@SERVERNAME AS [Nodo], COUNT(*) AS [Ventas DEMO], MAX(IdPedido) AS [Ultimo pedido]
FROM BD_Operaciones.dbo.Pedidos WHERE Prueba='DEMO';
