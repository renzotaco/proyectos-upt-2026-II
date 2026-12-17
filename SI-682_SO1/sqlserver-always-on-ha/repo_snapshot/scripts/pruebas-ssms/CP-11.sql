-- Cada consulta tarda menos que la precision del reloj de la VM, por eso se miden 10 000 juntas.
USE BD_Operaciones;
SET NOCOUNT ON;
DECLARE @i int = 0, @n int, @inicio datetime2 = SYSDATETIME();
WHILE @i < 10000 BEGIN
  SELECT @n = COUNT(*) FROM (SELECT TOP 20 IdPedido FROM dbo.Pedidos WHERE IdCliente = @i*17 % 2000 + 1 ORDER BY FechaRegistro DESC) x;
  SET @i += 1;
END
DECLARE @total float = DATEDIFF(millisecond, @inicio, SYSDATETIME());
SELECT 10000 AS [Consultas], @total AS [Tiempo total ms], CAST(@total/10000 AS decimal(10,3)) AS [Promedio por consulta ms], 500 AS [Objetivo ms (menor que)];
