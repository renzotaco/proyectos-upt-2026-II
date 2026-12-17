USE BD_Operaciones;
IF USER_ID('usr_consulta') IS NULL BEGIN CREATE USER usr_consulta WITHOUT LOGIN; ALTER ROLE db_datareader ADD MEMBER usr_consulta; END
EXECUTE AS USER='usr_consulta';
SELECT COUNT(*) AS [Puede leer] FROM dbo.Productos;
INSERT dbo.BitacoraPruebas (Prueba, Evento) VALUES ('CP-10','no debe entrar');  -- debe salir ERROR de permiso
GO
REVERT;
