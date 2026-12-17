-- Datos ficticios para demostracion. Ninguna persona ni documento es real.
USE BD_TRAMITE;
GO
SET NOCOUNT ON;
IF EXISTS (SELECT 1 FROM dbo.Expedientes) RETURN;
DECLARE @d TABLE (i INT, s NVARCHAR(120), doc VARCHAR(11), a NVARCHAR(200), f INT, e NVARCHAR(15), ar INT, dias INT);
INSERT @d VALUES
(1,N'Rosa Condori Apaza','00000001',N'Solicitud de licencia de funcionamiento',12,N'Atendido',8,40),
(2,N'Julio Mamani Ticona','00000002',N'Prescripción de deuda de arbitrios',8,N'En evaluación',3,38),
(3,N'Asociación Vecinal Los Olivos (ficticia)','20000000001',N'Pedido de mantenimiento de parque',5,N'En evaluación',8,36),
(4,N'Elena Choque Vargas','00000003',N'Copia certificada de acta de nacimiento',2,N'Atendido',9,35),
(5,N'Pedro Huanca Rojas','00000004',N'Fraccionamiento de impuesto predial',6,N'Atendido',3,33),
(6,N'Carmen Flores Nina','00000005',N'Rectificación de acta de matrimonio',9,N'Observado',9,31),
(7,N'Comercial Sur Andino (ficticia)','20000000002',N'Pago pendiente de orden de compra',14,N'En evaluación',6,30),
(8,N'Luis Chambilla Ramos','00000006',N'Certificado de parámetros urbanísticos',7,N'Atendido',8,28),
(9,N'Silvia Quispe Torres','00000007',N'Solicitud de prácticas preprofesionales',4,N'Atendido',7,27),
(10,N'Raúl Catacora Lima','00000008',N'Reclamo por cobro duplicado de arbitrios',5,N'En evaluación',3,25),
(11,N'Junta Vecinal Norte (ficticia)','20000000003',N'Audiencia con el alcalde',3,N'Registrado',1,23),
(12,N'Diana Vargas Coaquira','00000009',N'Acceso a la información pública',2,N'Atendido',2,22),
(13,N'Servicios Tacora (ficticia)','20000000004',N'Presentación de cotización de útiles',11,N'Atendido',5,20),
(14,N'Hugo Ramos Cutipa','00000010',N'Licencia de edificación, modalidad A',26,N'Observado',8,18),
(15,N'Maritza Laura Chura','00000011',N'Constancia de no adeudo',2,N'Atendido',3,16),
(16,N'Óscar Mendoza Arias','00000012',N'Constancia de trabajo',1,N'Atendido',7,15),
(17,N'Nelly Poma Calizaya','00000013',N'Autorización para evento en vía pública',6,N'En evaluación',2,13),
(18,N'Iván Ticona Pari','00000014',N'Inscripción de predio por compraventa',18,N'En evaluación',3,11),
(19,N'Distribuidora El Faro (ficticia)','20000000005',N'Conformidad de servicio de limpieza',9,N'En evaluación',5,9),
(20,N'Gladys Copa Yufra','00000015',N'Copia certificada de acta de defunción',2,N'Atendido',9,8),
(21,N'Marcos Aguilar Sosa','00000016',N'Visación de planos',21,N'En evaluación',8,6),
(22,N'Teresa Arocutipa Loza','00000017',N'Queja por demora en trámite',3,N'En evaluación',4,5),
(23,N'Institución Educativa Ejemplo (ficticia)','20000000006',N'Préstamo de local comunal',2,N'Registrado',4,3),
(24,N'Felipe Nina Huarachi','00000018',N'Duplicado de licencia de funcionamiento',4,N'Registrado',4,2),
(25,N'Beatriz Salamanca Cruz','00000019',N'Cambio de domicilio fiscal',3,N'Registrado',4,1);
SET IDENTITY_INSERT dbo.Expedientes ON;
INSERT dbo.Expedientes(IdExpediente,Solicitante,Documento,Asunto,Folios,Estado,IdAreaActual,FechaIngreso)
 SELECT i,s,doc,a,f,e,ar,DATEADD(MINUTE,-i*17,DATEADD(DAY,-dias,SYSDATETIME())) FROM @d;
SET IDENTITY_INSERT dbo.Expedientes OFF;
INSERT dbo.Movimientos(IdExpediente,Tipo,IdAreaOrigen,IdAreaDestino,Estado,Observacion,Fecha)
 SELECT IdExpediente,N'Registro',NULL,4,N'Registrado',N'Ingreso por mesa de partes',FechaIngreso FROM dbo.Expedientes;
INSERT dbo.Movimientos(IdExpediente,Tipo,IdAreaOrigen,IdAreaDestino,Estado,Observacion,Fecha)
 SELECT IdExpediente,N'Derivación',4,IdAreaActual,CASE WHEN Estado=N'Registrado' THEN N'Registrado' ELSE N'En evaluación' END,N'Se deriva al área competente',DATEADD(MINUTE,20,FechaIngreso) FROM dbo.Expedientes WHERE IdAreaActual<>4;
INSERT dbo.Movimientos(IdExpediente,Tipo,IdAreaOrigen,IdAreaDestino,Estado,Observacion,Fecha)
 SELECT IdExpediente,N'Estado',IdAreaActual,IdAreaActual,Estado,CASE Estado WHEN N'Observado' THEN N'Falta adjuntar un requisito' ELSE N'Trámite concluido' END,DATEADD(HOUR,20,FechaIngreso) FROM dbo.Expedientes WHERE Estado IN (N'Observado',N'Atendido');
SELECT COUNT(*) AS Expedientes FROM dbo.Expedientes;
GO
