# Máquinas virtuales y configuraciones

Las máquinas no se publican como archivos: sus discos son muy grandes y usan licencias de evaluación. Se vuelven a crear con los scripts `01` a `10`, `17` y `18` de [scripts](../scripts).

| Máquina | Función |
|---|---|
| NODO1 | Archivos |
| NODO2 | Trámite documentario |
| NODO3 | Base de datos SQL Server |
| NODO4 | Intranet |
| NODO5 | DHCP |
| NODO6 | Impresión |
| SRV-DC | Active Directory y DNS |
| SRV-STORAGE | Discos compartidos por iSCSI y respaldos |
| FW-MUNI | Cortafuegos pfSense y VPN |
| IMPRESORAS | Impresoras de red simuladas |
| CLIENTE01 | Equipo de usuario con Windows 10 |

| Archivo | Contenido |
|---|---|
| [cluster.txt](cluster.txt) | Registro de la creación del clúster |
| [reglas_pfsense.txt](reglas_pfsense.txt) | Reglas del cortafuegos |
| [https.txt](https.txt) | Certificado y enlaces de los sitios web |
| [Comandos_SW-CORE.txt](Comandos_SW-CORE.txt) | Conmutador del prototipo de Packet Tracer |
