# Alta disponibilidad en Microsoft SQL Server con Always On sobre Windows Server 2022

**Proyecto final de Sistemas Operativos I** · Universidad Privada de Tacna · Escuela Profesional de Ingeniería de Sistemas · 2026<br>
Docente: Dr. Renzo Alberto Taco Coayla

### [Ver el sitio del proyecto](https://nayeedann.github.io/proyecto-alta-disponibilidad-sqlserver/)

[Informe final](documentos/Informe_Final_HA_SQLServer.pdf) · [Artículo IMRD](documentos/Articulo_IMRD_HA_SQLServer.pdf) · [Plan de pruebas](documentos/Plan_de_Pruebas.pdf) · [Manual de despliegue](documentos/Manual_de_Despliegue.pdf) · [Manual de usuario](documentos/Manual_de_Usuario.pdf) · [Presentación](documentos/Presentacion_Final_HA_SQLServer.pdf)

---

## El problema y la solución
Una base de datos en un solo servidor deja de atender cuando ese servidor falla. Este laboratorio mantiene **dos copias de la base** en dos servidores SQL Server 2022, dentro de un grupo de disponibilidad Always On con confirmación síncrona. Si el servidor principal cae, el otro toma su lugar automáticamente y las aplicaciones siguen conectándose al mismo nombre.

## Arquitectura
![Arquitectura lógica](img/arquitectura-logica.png)

| Máquina / recurso | IP | Función |
|---|---|---|
| DC-SRV01 | 192.168.20.10 | Dominio `ad-ha.test`, DNS, testigo de quórum y respaldos |
| SQL-SRV01 | 192.168.20.21 | Réplica de SQL Server |
| SQL-SRV02 | 192.168.20.22 | Réplica de SQL Server |
| CL-SQLHA | 192.168.20.30 | Clúster de Windows (WSFC) |
| LST-SQLHA | 192.168.20.40 | Listener: nombre al que se conectan las aplicaciones |

La replicación usa una red aparte (`192.168.40.x`). La base es `BD_Operaciones` y el grupo, `AG_OPERACIONES`.

## La prueba principal: apagar un servidor
| Sin servicio | Recuperado en el otro nodo |
|---|---|
| ![Sin servicio](evidencias/capturas-ssms/CP-05-durante.png) | ![Recuperado](evidencias/capturas-ssms/CP-05-despues.png) |

El servicio volvió en **38 segundos** (objetivo: 120) y no se perdió ninguna venta confirmada.

## Resultados de las 13 pruebas
| Caso | Qué se comprobó | Resultado |
|---|---|---|
| CP-01 | Direccionamiento y DNS | Aprobado |
| CP-02 | Clúster y quórum (3 votos) | Aprobado |
| CP-03 | Estado del grupo de disponibilidad | Aprobado |
| CP-04 | Conexión por el listener | Aprobado |
| CP-05 | Caída del nodo principal | Aprobado · 38 s |
| CP-06 | Cambio manual planificado | Aprobado · sin pérdida |
| CP-07 | Interrupción de la replicación | Aprobado |
| CP-08 | Consistencia de los datos | Aprobado |
| CP-09 | Respaldo y restauración | Aprobado |
| CP-10 | Acceso no autorizado | Aprobado (escritura denegada) |
| CP-11 | Rendimiento de consultas | Aprobado |
| CP-12 | Reintegración del nodo | Aprobado |
| CP-13 | Descargas del sitio web | Aprobado |

Cifras de la segunda verificación (14/12/2026). Capturas en [evidencias/capturas-ssms](evidencias/capturas-ssms).

## Contenido del repositorio
| Carpeta | Contenido |
|---|---|
| [documentos/](documentos) | Informe, artículo, manuales, plan de pruebas y presentación |
| [scripts/host/](scripts/host) | Máquinas virtuales y simulación de fallas (equipo anfitrión) |
| [scripts/vm/](scripts/vm) | Dominio, clúster, SQL Server, grupo de disponibilidad y pruebas (PowerShell) |
| [scripts/sql/](scripts/sql) | Base de datos, endpoint, grupo, monitoreo y respaldos (T-SQL) |
| [scripts/pruebas-ssms/](scripts/pruebas-ssms) | Consultas para demostrar las pruebas en Management Studio |
| [scripts/web/](scripts/web) | Página de ventas que muestra qué nodo atiende |
| [evidencias/](evidencias) | Capturas y datos de las ejecuciones |
| [referencias/](referencias) | Lecturas en PDF |
| [unidad1/](unidad1) | Entregables de la primera unidad |

## Cómo reproducirlo
**Requisitos:** VirtualBox, instaladores de Windows Server 2022 y SQL Server 2022 Developer, y un equipo con 16 GB de RAM.

1. Crear las tres máquinas virtuales (`scripts/host`).
2. Configurar dominio, DNS y unir los servidores (`scripts/vm`, pasos 00 a 03).
3. Instalar SQL Server, crear el clúster y el grupo de disponibilidad (pasos 04 a 06).
4. Ejecutar las pruebas (paso 12).

El detalle está en el [Manual de despliegue](documentos/Manual_de_Despliegue.pdf). Las contraseñas no están en el repositorio: se escriben al ejecutar.

## Alcance
Es un laboratorio académico: las tres máquinas virtuales están en un mismo equipo físico, así que no protege contra la falla de ese equipo.

## Equipo
| Integrante | Código |
|---|---|
| Quispe Cancapa, Nayeli Daniela |  |
| Mendoza Valdivia, Milagros del Rosario |  |
| Concori Calizaya, Diego Anthony |  |
| Estela Orellana, Vania Yesenia |  |
| Contreras Vargas, Eva Milen |  |
