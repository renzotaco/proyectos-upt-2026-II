/* =====================================================================
   BD_Operaciones - base transaccional del proyecto (diseno Unidad II)
   Tablas: Clientes (2 000), Productos (500), Pedidos, DetallePedidos y
   BitacoraPruebas. Datos en D:, registro en E:, recuperacion FULL.
   $(TamanoMB) = historico de referencia (aprox. 1 000 MB).
   ===================================================================== */
IF DB_ID(N'BD_Operaciones') IS NULL
    CREATE DATABASE [BD_Operaciones];
GO
ALTER DATABASE [BD_Operaciones] SET RECOVERY FULL;
GO
USE [BD_Operaciones];
GO
IF OBJECT_ID(N'dbo.Clientes') IS NULL
CREATE TABLE dbo.Clientes (
    IdCliente int           NOT NULL PRIMARY KEY,
    Nombre    nvarchar(80)  NOT NULL,
    Ciudad    nvarchar(40)  NOT NULL
);
GO
IF OBJECT_ID(N'dbo.Productos') IS NULL
CREATE TABLE dbo.Productos (
    IdProducto int           NOT NULL PRIMARY KEY,
    Nombre     nvarchar(80)  NOT NULL,
    Precio     decimal(10,2) NOT NULL CHECK (Precio > 0),
    Stock      int           NOT NULL DEFAULT (100)
);
GO
/* Cada pedido lleva un identificador unico (IdOperacion). Si el cliente reintenta
   despues de una conmutacion y el pedido ya estaba confirmado, la restriccion
   UNIQUE impide registrarlo dos veces. */
IF OBJECT_ID(N'dbo.Pedidos') IS NULL
CREATE TABLE dbo.Pedidos (
    IdPedido      bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
    IdOperacion   uniqueidentifier NOT NULL CONSTRAINT UQ_Pedidos_IdOperacion UNIQUE,
    IdCliente     int           NOT NULL REFERENCES dbo.Clientes(IdCliente),
    Total         decimal(12,2) NOT NULL,
    Prueba        varchar(40)   NOT NULL,
    NodoRegistro  sysname       NOT NULL DEFAULT (@@SERVERNAME),
    FechaRegistro datetime2(3)  NOT NULL DEFAULT (SYSDATETIME()),
    Observacion   varchar(4000) NULL
);
GO
IF OBJECT_ID(N'dbo.DetallePedidos') IS NULL
CREATE TABLE dbo.DetallePedidos (
    IdDetalle      bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
    IdPedido       bigint        NOT NULL REFERENCES dbo.Pedidos(IdPedido) ON DELETE CASCADE,
    IdProducto     int           NOT NULL REFERENCES dbo.Productos(IdProducto),
    Cantidad       int           NOT NULL CHECK (Cantidad > 0),
    PrecioUnitario decimal(10,2) NOT NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Pedidos_Cliente')
    CREATE INDEX IX_Pedidos_Cliente ON dbo.Pedidos (IdCliente, FechaRegistro) INCLUDE (Total);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Detalle_Pedido')
    CREATE INDEX IX_Detalle_Pedido ON dbo.DetallePedidos (IdPedido);
GO
IF OBJECT_ID(N'dbo.BitacoraPruebas') IS NULL
CREATE TABLE dbo.BitacoraPruebas (
    IdEvento int IDENTITY(1,1) PRIMARY KEY,
    Prueba   varchar(40)   NOT NULL,
    Evento   nvarchar(200) NOT NULL,
    Nodo     sysname       NOT NULL DEFAULT (@@SERVERNAME),
    Fecha    datetime2(3)  NOT NULL DEFAULT (SYSDATETIME())
);
GO
IF NOT EXISTS (SELECT 1 FROM dbo.Clientes)
WITH n AS (SELECT TOP (2000) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS i FROM sys.all_objects a CROSS JOIN sys.all_objects b)
INSERT dbo.Clientes (IdCliente, Nombre, Ciudad)
SELECT i, CONCAT(N'Cliente ', i), CHOOSE(i % 4 + 1, N'Tacna', N'Arequipa', N'Moquegua', N'Puno') FROM n;
GO
IF NOT EXISTS (SELECT 1 FROM dbo.Productos)
WITH n AS (SELECT TOP (500) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS i FROM sys.all_objects a CROSS JOIN sys.all_objects b)
INSERT dbo.Productos (IdProducto, Nombre, Precio, Stock)
SELECT i, CONCAT(N'Producto ', i), 10 + (i * 7 % 990), 50 + i % 150 FROM n;
GO
/* Historico de referencia en lotes: cada fila ocupa media pagina (unos 4 KB) */
DECLARE @meta int = $(TamanoMB) * 256, @lote int = 10000;
WHILE (SELECT COUNT_BIG(*) FROM dbo.Pedidos WHERE Prueba = 'HISTORICO') < @meta
BEGIN
    WITH n AS (SELECT TOP (@lote) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS i FROM sys.all_objects a CROSS JOIN sys.all_objects b)
    INSERT dbo.Pedidos (IdOperacion, IdCliente, Total, Prueba, Observacion)
    SELECT NEWID(), i % 2000 + 1, 10 + i % 900, 'HISTORICO', REPLICATE('x', 3900) FROM n;
END
GO
INSERT dbo.BitacoraPruebas (Prueba, Evento) VALUES ('P0', N'Base BD_Operaciones creada y cargada');
GO
/* Respaldo completo inicial: obligatorio antes de agregar la base al grupo de disponibilidad */
BACKUP DATABASE [BD_Operaciones] TO DISK = N'BD_Operaciones_inicial.bak' WITH INIT, COMPRESSION, CHECKSUM, NAME = N'BD_Operaciones respaldo inicial';
GO
