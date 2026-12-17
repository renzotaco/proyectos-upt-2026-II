IF DB_ID('BD_TRAMITE') IS NULL CREATE DATABASE BD_TRAMITE;
GO
USE BD_TRAMITE;
GO
IF OBJECT_ID('dbo.Areas') IS NULL
CREATE TABLE dbo.Areas (
  IdArea  INT IDENTITY PRIMARY KEY,
  Nombre  NVARCHAR(60) NOT NULL UNIQUE,
  Activa  BIT NOT NULL DEFAULT 1);
IF OBJECT_ID('dbo.Expedientes') IS NULL
CREATE TABLE dbo.Expedientes (
  IdExpediente  INT IDENTITY PRIMARY KEY,
  Numero        AS ('EXP-' + CAST(YEAR(FechaIngreso) AS CHAR(4)) + '-' + RIGHT('00000' + CAST(IdExpediente AS VARCHAR(10)), 5)),
  Solicitante   NVARCHAR(120) NOT NULL,
  Documento     VARCHAR(11)   NOT NULL,
  Asunto        NVARCHAR(200) NOT NULL,
  Folios        INT NOT NULL DEFAULT 1 CHECK (Folios BETWEEN 1 AND 9999),
  Estado        NVARCHAR(15) NOT NULL DEFAULT N'Registrado' CHECK (Estado IN (N'Registrado',N'Derivado',N'En evaluación',N'Observado',N'Atendido',N'Archivado')),
  IdAreaActual  INT NOT NULL REFERENCES dbo.Areas(IdArea),
  FechaIngreso  DATETIME2(0) NOT NULL DEFAULT SYSDATETIME());
IF OBJECT_ID('dbo.Movimientos') IS NULL
CREATE TABLE dbo.Movimientos (
  IdMovimiento  INT IDENTITY PRIMARY KEY,
  IdExpediente  INT NOT NULL REFERENCES dbo.Expedientes(IdExpediente),
  Tipo          NVARCHAR(15) NOT NULL CHECK (Tipo IN (N'Registro',N'Derivación',N'Estado')),
  IdAreaOrigen  INT NULL REFERENCES dbo.Areas(IdArea),
  IdAreaDestino INT NULL REFERENCES dbo.Areas(IdArea),
  Estado        NVARCHAR(15) NOT NULL,
  Observacion   NVARCHAR(300) NULL,
  Fecha         DATETIME2(0) NOT NULL DEFAULT SYSDATETIME());
IF OBJECT_ID('dbo.Adjuntos') IS NULL
CREATE TABLE dbo.Adjuntos (
  IdExpediente  INT PRIMARY KEY REFERENCES dbo.Expedientes(IdExpediente),
  Nombre        NVARCHAR(150) NOT NULL,
  Tamano        INT NOT NULL,
  Contenido     VARBINARY(MAX) NOT NULL);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='IX_Mov_Exp') CREATE INDEX IX_Mov_Exp ON dbo.Movimientos(IdExpediente, Fecha DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='IX_Exp_Area') CREATE INDEX IX_Exp_Area ON dbo.Expedientes(IdAreaActual, Estado) INCLUDE (Solicitante, Asunto, FechaIngreso);
GO
INSERT dbo.Areas(Nombre) SELECT v.n FROM (VALUES (1,N'Alcaldía'),(2,N'Gerencia Municipal'),(3,N'Rentas'),(4,N'Trámite Documentario'),(5,N'Logística'),(6,N'Contabilidad'),(7,N'Recursos Humanos'),(8,N'Desarrollo Urbano'),(9,N'Registro Civil'),(10,N'TI')) v(o,n)
WHERE NOT EXISTS (SELECT 1 FROM dbo.Areas) ORDER BY v.o;
GO
