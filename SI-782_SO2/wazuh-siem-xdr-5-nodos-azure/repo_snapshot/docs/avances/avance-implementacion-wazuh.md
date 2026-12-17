# Implementación de una plataforma SIEM/XDR con Wazuh en cinco nodos

## 1. Portada académica

**Universidad Privada de Tacna**
Facultad de Ingeniería · Escuela Profesional de Ingeniería de Sistemas
Sistemas Operativos II · Avance del 12 de diciembre de 2026

**Integrantes**

Edinson Oscar Luna Peña; Diego Fabrizio Andia Navarro; María José Coaguila Cáceres; Victoria Lavarello Vidaurre; Oscar Salas Cordero; Gustavo Vargas Calizaya.

Docente: Dr. Renzo Taco Coayla.

## 2. Introducción

El laboratorio estudió cómo distinguir eventos de cinco equipos Windows y Linux distribuidos en Azure. Para evaluar cada resultado se separaron tres observaciones distintas: la comunicación TCP, el estado comunicado por el Manager y la existencia de una alerta atribuible a un equipo. El caso del nodo 04 ilustra por qué se necesitan las tres. El equipo había enviado un evento de conexión y después apareció desconectado ([Figura 49](../../evidencias/pruebas/PR-01/49-desconexion-transitoria-del-nodo-04.png) · [Figura 50](../../evidencias/agentes/nodo04-windows11/50-sesion-tcp-del-agente-de-windows.png) · [Figura 51](../../evidencias/pruebas/PR-01/51-verificacion-de-cuatro-agentes.png)).

El corte reconstruye una sesión documentada. Las consultas de la central se presentan en UTC cuando consta esa referencia. Se conserva la hora local de las vistas del Dashboard sin usarla para calcular latencias. Los comandos reproducidos son fragmentos históricos y omiten credenciales.

## 3. Objetivos

**General.** Evaluar la capacidad de la instalación para centralizar y atribuir eventos de seguridad de cinco máquinas virtuales.

**Específicos.** Comprobar los dos canales privados desde cada región, relacionar los nombres con los identificadores de agente, contrastar alertas con cambios de archivos y medir la variación de un control de configuración tras su corrección.

**Requisitos previos.** Laboratorio autorizado, cuota de cómputo y saldo en las tres regiones, acceso administrativo a las VM, consola Azure, cliente SSH y acceso al Dashboard. Para repetir las comprobaciones, registrar el agente y la zona horaria antes de comparar eventos.

## 4. Arquitectura y distribución

El plan de los manuales definía un servidor y cinco endpoints. En el despliegue se distribuyeron en tres regiones. El Agent recoge registros y cambios de archivos. El Manager analiza los eventos y aplica reglas. Filebeat transporta las alertas hacia el Indexer, que las almacena y permite consultarlas. El Dashboard permite filtrar y examinar cada resultado.

WAZUH-CENTRAL reúne los componentes de análisis, indexación y visualización. Los agentes se comunican con el Manager por la dirección privada 10.60.10.4. El identificador local 000 se excluye del total. El diagrama representa la conectividad documentada ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 44](../../evidencias/configuracion-redes/44-emparejamiento-con-central-us.png) · [Figura 55](../../evidencias/configuracion-redes/55-emparejamiento-con-mexico-central.png) · [Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)).

```text
East US · VNET-WAZUH-UPT
  NODO01 ── WAZUH-CENTRAL
                ├── Emparejamiento con Central US ── NODO02, NODO03, NODO04
                └── Emparejamiento con Mexico Central ── NODO05
```

## 5. Recursos de Azure

1. En Máquinas virtuales se identificaron las seis VM de RG-WAZUH-UPT en Azure for Students. Se contrastaron los inventarios anterior y posterior al alta del quinto nodo ([Figura 40](../../evidencias/infraestructura-azure/40-inventario-anterior-al-quinto-nodo.png) · [Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)).
2. En Propiedades se revisaron el tamaño D4s v4, los cuatro procesadores virtuales y los 16 GiB de la central. El apagado programado aparece habilitado en las propiedades documentadas de la central y del primer nodo ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 2](../../evidencias/infraestructura-azure/02-capacidad-y-apagado-programado.png) · [Figura 14](../../evidencias/agentes/nodo01-windows-server/14-edicion-de-windows-server.png)).
3. Se utilizaron interfaces de red, discos de sistema, redes virtuales y la función Ejecutar comando. La evidencia no cuantifica el coste de operación.

El grupo RG-WAZUH-UPT ya figura en las fichas. No se documentó la pantalla de alta del grupo ni su región administrativa. Para controlar el gasto, revisar cuotas antes de aprovisionar, programar el apagado, comprobar la desasignación al terminar y revisar discos, IP y tráfico interregional facturables. El presupuesto académico no acredita el gasto real.

## 6. Creación de máquinas virtuales

La secuencia se reconstruye desde las fichas resultantes. No se conserva cada página del asistente de creación.

1. Se identificó el grupo del proyecto y se comprobó la central Ubuntu en East US. La ficha de Azure muestra el recurso en ejecución ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 7](../../evidencias/instalacion-wazuh-central/07-recursos-del-servidor-y-respuesta-http.png)).
2. Se incorporó el primer servidor Windows en la misma región. La imagen de origen acredita Windows Server 2022. La advertencia inicial del agente de VM de Azure es independiente del estado de WazuhSvc ([Figura 13](../../evidencias/agentes/nodo01-windows-server/13-recurso-de-azure-del-nodo-01.png) · [Figura 14](../../evidencias/agentes/nodo01-windows-server/14-edicion-de-windows-server.png) · [Figura 21](../../evidencias/agentes/nodo01-windows-server/21-servicio-del-primer-nodo-en-ejecucion.png)).
3. Se incorporaron dos VM Linux y una Windows en Central US. La identificación dentro de los sistemas permitió distinguir Ubuntu de AlmaLinux ([Figura 40](../../evidencias/infraestructura-azure/40-inventario-anterior-al-quinto-nodo.png) · [Figura 41](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Figura 42](../../evidencias/agentes/nodo03-almalinux/42-diagnostico-de-almalinux.png) · [Figura 47](../../evidencias/agentes/nodo04-windows11/47-instalacion-msi-en-windows.png)).
4. El último inventario incluye una VM Linux adicional en Mexico Central. La terminal identifica Debian 12 ([Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png) · [Figura 54](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)). Se omiten opciones de autenticación, cuotas y parámetros de disco no demostrados.

En el inventario final ([Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)) se adoptaron tamaños distintos para la central y los endpoints. La central concentra cuatro servicios. Los tamaños reflejan la selección observada, sin pruebas comparativas de rendimiento.

| VM | Tamaño |
|---|---|
| CENTRAL | Standard_D4s_v4 |
| 01 | Standard_D2as_v4 |
| 02 y 03 | Standard_D2s_v4 |
| 04 | Standard_D2_v4 |
| 05 | Standard_B2ats_v2 |

En la revisión de 004 se eligió un SSD estándar de 128 GiB y subnet-nodos sin NSG propio de NIC ([Figura 75](../../evidencias/infraestructura-azure/75-disco-y-red-del-nodo-04.png)). En 005 se seleccionó 10.63.20.0/24 con NSG básico y sin puertos públicos entrantes en el formulario ([Figura 76](../../evidencias/infraestructura-azure/76-subred-de-mexico-central.png)). Verificar las reglas efectivas antes de reproducir estas opciones. No se extrapolan los discos a las demás VM.

## 7. Redes, subredes y grupos de seguridad

1. Se contrastaron la red VNET-WAZUH-UPT (10.60.0.0/16), la subred de la central y subnet-nodos. El primer nodo usó 10.60.20.4. La prueba de PowerShell mostró comunicación con 10.60.10.4 ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 13](../../evidencias/agentes/nodo01-windows-server/13-recurso-de-azure-del-nodo-01.png) · [Figura 16](../../evidencias/agentes/nodo01-windows-server/16-comprobacion-privada-desde-powershell.png)).
2. En VNET-WAZUH-CENTRALUS (10.62.0.0/16), los nodos 02 a 04 usaron 10.62.20.4, .5 y .6. En vnet-mexicocentral-3 (10.63.0.0/16), el nodo 05 usó 10.63.20.4. Se comprobaron los extremos desde cada máquina ([Figura 41](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Figura 42](../../evidencias/agentes/nodo03-almalinux/42-diagnostico-de-almalinux.png) · [Figura 43](../../evidencias/agentes/nodo04-windows11/43-diagnostico-tcp-del-nodo-04.png) · [Figura 54](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)).
3. Para valorar los grupos de seguridad de red (NSG) se distinguió la prueba de alcance de la auditoría de reglas. Los resultados TCP no revelan la prioridad, origen ni asociación de cada regla. No existe exportación suficiente para certificar las reglas efectivas o el aislamiento público.

## 8. Conectividad interregional

1. Se registraron los fallos en ambos puertos antes de intervenir. La respuesta HTTP del repositorio en Ubuntu y Debian permitió separar la descarga del acceso al Manager ([Figura 41](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Figura 54](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)).
2. En Azure → Redes virtuales → Emparejamientos se eligió la red de la central como destino de cada enlace regional. Se autorizó acceso bidireccional. Central US muestra Connected. La vista de México aún está vacía. Su conectividad posterior se comprueba en la figura 56 ([Figura 44](../../evidencias/configuracion-redes/44-emparejamiento-con-central-us.png) · [Figura 55](../../evidencias/configuracion-redes/55-emparejamiento-con-mexico-central.png)).
3. Se repitió la prueba desde los cuatro equipos. El puerto 1515 correspondió al registro y el 1514 a la comunicación. Ambos respondieron en las salidas posteriores ([Figura 45](../../evidencias/agentes/nodo02-ubuntu/45-instalacion-deb-en-ubuntu.png) · [Figura 46](../../evidencias/agentes/nodo03-almalinux/46-instalacion-rpm-en-almalinux.png) · [Figura 47](../../evidencias/agentes/nodo04-windows11/47-instalacion-msi-en-windows.png) · [Figura 56](../../evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png)).

## 9. Instalación central

1. Se comprobó el acceso SSH y se abrió una sesión de Ubuntu tras el fallo TCP y el cierre inicial. No se dispone de evidencia que identifique la causa exacta ([Figura 3](../../evidencias/configuracion-redes/03-fallo-inicial-de-tcp-22.png) · [Figura 4](../../evidencias/configuracion-redes/04-verificacion-de-confianza-ssh.png) · [Figura 5](../../evidencias/configuracion-redes/05-cierre-de-la-conexion-ssh.png) · [Figura 6](../../evidencias/instalacion-wazuh-central/06-bienvenida-de-ubuntu.png)).
2. Se revisaron recursos y dependencias. Frente a la respuesta 403 inicial se consultó la ruta específica del asistente con `curl -IL --connect-timeout 10 https://packages.wazuh.com/4.14/wazuh-install.sh`. Se obtuvo HTTP 200 ([Figura 7](../../evidencias/instalacion-wazuh-central/07-recursos-del-servidor-y-respuesta-http.png) · [Figura 8](../../evidencias/instalacion-wazuh-central/08-dependencias-y-disponibilidad-del-asistente.png)).
3. El registro del asistente muestra la generación de certificados, la preparación del indexador y después la instalación del Manager, Filebeat y Dashboard. Se excluyeron las credenciales emitidas. No se reconstruyen opciones de invocación que no aparecen en el registro ([Figura 9](../../evidencias/instalacion-wazuh-central/09-instalacion-de-los-componentes-centrales.png)).
4. Se contrastaron las cuatro respuestas de servicio con los nombres de procesos y la redirección de acceso web ([Figura 10](../../evidencias/instalacion-wazuh-central/10-consulta-inicial-de-cuatro-servicios.png) · [Figura 11](../../evidencias/instalacion-wazuh-central/11-servicios-identificados-y-escucha-tcp.png)).

## 10. Instalación y registro de agentes

1. En Endpoints se revisó la lista inicial, se corrigieron las entradas rechazadas por el formulario y se obtuvieron instrucciones de PowerShell para el nodo 01 ([Figura 17](../../evidencias/dashboard/17-lista-inicial-de-endpoints.png) · [Figura 18](../../evidencias/agentes/nodo01-windows-server/18-validacion-del-formulario-de-despliegue.png) · [Figura 19](../../evidencias/agentes/nodo01-windows-server/19-instrucciones-de-instalacion-para-windows.png)).
2. Se ajustó la lista de argumentos del MSI y se verificó `Get-Service WazuhSvc`. En la central se consultó `/var/ossec/bin/agent_control -l`. El agente 001 también apareció en el Dashboard ([Figura 20](../../evidencias/agentes/nodo01-windows-server/20-error-de-argumentos-del-instalador.png) · [Figura 21](../../evidencias/agentes/nodo01-windows-server/21-servicio-del-primer-nodo-en-ejecucion.png) · [Figura 22](../../evidencias/agentes/nodo01-windows-server/22-consulta-del-manager-en-el-entorno-incorrecto.png) · [Figura 23](../../evidencias/pruebas/PR-01/23-registro-del-agente-001.png) · [Figura 24](../../evidencias/dashboard/24-primer-agente-visible-en-el-dashboard.png)).
3. En Azure → Ejecutar comando → RunShellScript se utilizaron paquetes del fabricante. En Ubuntu y Debian se empleó `dpkg -i ./agent.deb` y en AlmaLinux `rpm -i ./agent.rpm`, con la dirección privada en WAZUH_MANAGER y el nombre único en WAZUH_AGENT_NAME. Se inició el servicio con `systemctl enable --now wazuh-agent` ([Figura 45](../../evidencias/agentes/nodo02-ubuntu/45-instalacion-deb-en-ubuntu.png) · [Figura 46](../../evidencias/agentes/nodo03-almalinux/46-instalacion-rpm-en-almalinux.png) · [Figura 56](../../evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png)).
4. La advertencia NOKEY del RPM motivó comparar su SHA-512 con la suma publicada. Debian validó el archivo antes de instalarlo. En Windows 04 se verificó la firma del MSI, se ejecutó msiexec y se obtuvo el código 0 ([Figura 48](../../evidencias/agentes/nodo03-almalinux/48-comprobacion-sha-512-del-rpm.png) · [Figura 56](../../evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png) · [Figura 47](../../evidencias/agentes/nodo04-windows11/47-instalacion-msi-en-windows.png)).

## 11. Servicios y conectividad

1. En Windows se usaron `Test-NetConnection 10.60.10.4 -Port 1514` y la comprobación equivalente para 1515. La ejecución previa en Bash produjo un error de intérprete ([Figura 15](../../evidencias/configuracion-redes/15-incompatibilidad-del-interprete-bash.png) · [Figura 16](../../evidencias/agentes/nodo01-windows-server/16-comprobacion-privada-desde-powershell.png)).
2. Se contrastaron el servicio local, la conexión establecida y el recuento central después de la desconexión de 004 ([Figura 49](../../evidencias/pruebas/PR-01/49-desconexion-transitoria-del-nodo-04.png) · [Figura 50](../../evidencias/agentes/nodo04-windows11/50-sesion-tcp-del-agente-de-windows.png) · [Figura 51](../../evidencias/pruebas/PR-01/51-verificacion-de-cuatro-agentes.png)).
3. Se repitió la lectura cuando 005 figuraba Pending. La consulta final distinguió cinco agentes Active, con cinco registros 501 en `/var/ossec/logs/alerts/alerts.json`. Se cumplió el criterio numérico de PR-01 desde el Manager. Falta la captura simultánea del panel de agentes ([Figura 57](../../evidencias/pruebas/PR-01/57-registro-pendiente-del-quinto-agente.png) · [Figura 58](../../evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png)).

## 12. Acceso al Dashboard

Un túnel SSH permite reenviar un puerto local a la interfaz web remota a través de una sesión autenticada. Ante el rechazo en 8443 ([Figura 77](../../evidencias/acceso-seguro-dashboard/77-rechazo-local-del-dashboard.png)), comprobar la sesión y el puerto local. No se recuperó la línea de apertura del túnel ni la correspondencia exacta de extremos.

1. Se comprobó la respuesta 302 de la aplicación y se consultó el Dashboard por el extremo local `https://127.0.0.1:8443` de la sesión del laboratorio ([Figura 11](../../evidencias/instalacion-wazuh-central/11-servicios-identificados-y-escucha-tcp.png) · [Figura 12](../../evidencias/dashboard/12-vista-general-del-dashboard.png)).
2. En Endpoints se identificó el equipo 001 y en Threat Hunting se filtraron sus eventos. Overview muestra un agente en el corte individual ([Figura 24](../../evidencias/dashboard/24-primer-agente-visible-en-el-dashboard.png) · [Figura 25](../../evidencias/dashboard/25-consulta-de-eventos-del-agente-001.png) · [Figura 52](../../evidencias/dashboard/52-resumen-con-un-agente-activo.png)).
3. El navegador mostraba una advertencia de confianza. Queda por verificar la cadena TLS y la identidad del destino. La ruta local por sí sola no acredita cómo se estableció el túnel. Se recomienda documentar el mecanismo de acceso y validar el certificado antes de una nueva sesión.

## 13. Matriz final y prácticas guiadas

[Protocolo inicial](../pdf/05_Matriz_Pruebas_y_Evidencias.pdf) · [Bitácora](../../evidencias/bitacora.csv)

| Prueba | Equipo | Estado | Resultado | Evidencia |
|---|---|---|---|---|
| PR-01 | 001–005 | Ejecutada y validada | Cinco activos, cero desconectados y cinco eventos 501. Agentes v4.14.11. | [Figura 58](../../evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Figura 78](../../evidencias/pruebas/PR-01/78-resumen-de-agentes-activos.png) · [Figura 79](../../evidencias/pruebas/PR-01/79-identidades-y-versiones-del-grupo.png) |
| PR-02 | 002 | Ejecutada con observaciones | Usuario inexistente desde 127.0.0.1 y regla 5710, nivel 5. | [Figura 80](../../evidencias/pruebas/PR-02/80-rechazo-ssh-en-ubuntu.png) · [Figura 81](../../evidencias/pruebas/PR-02/81-clasificacion-ssh-en-threat-hunting.png) |
| PR-03 | 001 | Ejecutada y validada | Dos filas 4625, regla 60122 de nivel 5 y tipo 3. | [Figura 82](../../evidencias/pruebas/PR-03/82-credenciales-ficticias-rechazadas.png) · [Figura 83](../../evidencias/pruebas/PR-03/83-eventos-de-red-en-windows.png) · [Figura 84](../../evidencias/pruebas/PR-03/84-tipo-de-inicio-de-sesion-y-canal.png) |
| PR-04 | 002 | Ejecutada y validada | Evento modified sobre /opt/wazuh-pr04/control-pr04.txt, regla 550 de nivel 7. | [Figura 85](../../evidencias/pruebas/PR-04/85-configuracion-de-syscheck-en-ubuntu.png) · [Figura 86](../../evidencias/pruebas/PR-04/86-cambio-del-archivo-de-control.png) · [Figura 87](../../evidencias/pruebas/PR-04/87-cambio-de-integridad-en-tiempo-real.png) |
| PR-05 | 002 | Ejecutada y validada | 279 controles, 114 aprobados, 123 fallidos y 42 no aplicables. Panel del 48 %. De 4824 registros, 30 críticos, 895 altos, 1332 medios, 300 bajos y 2267 pendientes de evaluación. | [Figura 88](../../evidencias/pruebas/PR-05/88-evaluacion-cis-de-ubuntu.png) · [Figura 89](../../evidencias/pruebas/PR-05/89-distribucion-por-severidad.png) · [Figura 90](../../evidencias/pruebas/PR-05/90-inventario-de-ubuntu.png) · [Figura 91](../../evidencias/pruebas/PR-05/91-identificador-y-paquete-del-kernel.png) · [Figura 92](../../evidencias/pruebas/PR-05/92-puntuacion-del-registro-seleccionado.png) |

### PR-01 · Registro de agentes

**Objetivo.** Vincular cada alta con su identidad central.
**Equipo.** 001–005 del inventario 5+1.
**Requisitos.** Servicios iniciados y conexión privada.

1. Consultar `/var/ossec/bin/agent_control -l` en la central.
2. Abrir Overview y contrastar los ID en Endpoints.

**Resultado esperado.** Cinco agentes activos.
**Resultado real.** Cinco activos, cero desconectados y cinco eventos 501. Agentes v4.14.11.
**Evidencia.** [Figura 58](../../evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Figura 78](../../evidencias/pruebas/PR-01/78-resumen-de-agentes-activos.png) · [Figura 79](../../evidencias/pruebas/PR-01/79-identidades-y-versiones-del-grupo.png)

**Interpretación y conclusión.** El servidor 000 queda fuera del total. El corte valida el registro de los cinco equipos.


### PR-02 · Detección SSH

**Objetivo.** Identificar el rechazo de una cuenta inexistente.
**Equipo.** 002 del inventario 5+1.
**Requisitos.** Socket SSH activo y agente conectado.

1. Verificar el registro de la prueba local con pr02_usuario_inexistente en Ubuntu.
2. Contrastar la salida de `journalctl` con la fila de sshd en Threat Hunting.

**Resultado esperado.** Alerta SSH en menos de 5 s.
**Resultado real.** Usuario inexistente desde 127.0.0.1 y regla 5710, nivel 5.
**Evidencia.** [Figura 80](../../evidencias/pruebas/PR-02/80-rechazo-ssh-en-ubuntu.png) · [Figura 81](../../evidencias/pruebas/PR-02/81-clasificacion-ssh-en-threat-hunting.png)

**Interpretación y conclusión.** El registro del sistema distingue el intento real de la simulación con logger. La detección queda documentada. Faltan marcas sincronizadas para validar el umbral de cinco segundos.


### PR-03 · Rechazo RDP

**Objetivo.** Correlacionar el rechazo del cliente con Security.
**Equipo.** 001 del inventario 5+1.
**Requisitos.** Cliente de Escritorio remoto y registro de seguridad de Windows.

1. Observar el intento autorizado de la cuenta ficticia pr03_usuario_inexistente en el cliente RDP.
2. En Threat Hunting → Events seleccionar agente 001 y evento 4625. Abrir el documento y revisar usuario y logonType.

**Resultado esperado.** Evento RDP visible.
**Resultado real.** Dos filas 4625, regla 60122 de nivel 5 y tipo 3.
**Evidencia.** [Figura 82](../../evidencias/pruebas/PR-03/82-credenciales-ficticias-rechazadas.png) · [Figura 83](../../evidencias/pruebas/PR-03/83-eventos-de-red-en-windows.png) · [Figura 84](../../evidencias/pruebas/PR-03/84-tipo-de-inicio-de-sesion-y-canal.png)

**Interpretación y conclusión.** El tipo 3 indica autenticación de red compatible con la fase previa a la sesión RDP. La atribución se apoya en el cliente y la cuenta de ensayo. El tipo por sí solo no identifica el protocolo. Se verificó el rechazo sin acreditar una sesión interactiva.


### PR-04 · Integridad de archivos

**Objetivo.** Atribuir un cambio de contenido al archivo vigilado.
**Equipo.** 002 del inventario 5+1.
**Requisitos.** Agente activo y directorio de control.

1. Revisar la configuración de syscheck en tiempo real para `/opt/wazuh-pr04` y el estado del agente tras reiniciarlo.
2. Añadir contenido a `control-pr04.txt` y contrastar la ruta en File Integrity Monitoring → Events.

**Resultado esperado.** Cambio FIM con ruta y fecha.
**Resultado real.** Evento modified sobre /opt/wazuh-pr04/control-pr04.txt, regla 550 de nivel 7.
**Evidencia.** [Figura 85](../../evidencias/pruebas/PR-04/85-configuracion-de-syscheck-en-ubuntu.png) · [Figura 86](../../evidencias/pruebas/PR-04/86-cambio-del-archivo-de-control.png) · [Figura 87](../../evidencias/pruebas/PR-04/87-cambio-de-integridad-en-tiempo-real.png)

**Interpretación y conclusión.** La coincidencia de ruta y acción valida la detección del cambio. No identifica por sí sola al autor ni su intención.


### PR-05 · SCA e inventario de vulnerabilidades

**Objetivo.** Distinguir configuración y exposición potencial.
**Equipo.** 002 del inventario 5+1.
**Requisitos.** Política CIS de Ubuntu 24.04 e inventario del agente.

1. En Configuration Assessment seleccionar 002 y leer controles por resultado.
2. En Vulnerability Detection consultar el mismo agente y abrir Inventory, paquete y puntuación.

**Resultado esperado.** Hallazgos SCA y vulnerabilidades visibles.
**Resultado real.** 279 controles, 114 aprobados, 123 fallidos y 42 no aplicables. Panel del 48 %. De 4824 registros, 30 críticos, 895 altos, 1332 medios, 300 bajos y 2267 pendientes de evaluación.
**Evidencia.** [Figura 88](../../evidencias/pruebas/PR-05/88-evaluacion-cis-de-ubuntu.png) · [Figura 89](../../evidencias/pruebas/PR-05/89-distribucion-por-severidad.png) · [Figura 90](../../evidencias/pruebas/PR-05/90-inventario-de-ubuntu.png) · [Figura 91](../../evidencias/pruebas/PR-05/91-identificador-y-paquete-del-kernel.png) · [Figura 92](../../evidencias/pruebas/PR-05/92-puntuacion-del-registro-seleccionado.png)

**Interpretación y conclusión.** 114 de 237 controles aplicables explican el 48 %. El índice asocia CVE-2026-99990 con linux-image-7.0.0-1020-azure, severidad alta y CVSS 7.8. Se verificó la visibilidad del hallazgo. La identificación requiere contraste con el proveedor. Los registros pueden repetir CVE y no prueban explotación ni corrección.

### Controles complementarios de SSH

1. En la central se usó `/var/ossec/bin/wazuh-logtest` para comprobar la clasificación de un mensaje SSH ([Figura 59](../../evidencias/pruebas/PR-02/59-clasificacion-simulada-de-ssh.png)).
2. En el nodo 02 se emitieron con `logger` dos mensajes de laboratorio identificados por upt_sim_1220. Se localizaron las reglas 5710 (nivel 5) y 5902 (nivel 8) a las 12:20:49 UTC. No se crearon cuentas ni se ensayaron contraseñas ([Figura 60](../../evidencias/pruebas/PR-02/60-emision-de-registros-sinteticos-en-ubuntu.png) · [Figura 61](../../evidencias/pruebas/PR-02/61-alertas-recibidas-en-la-central.png)).
### Integridad de archivos

1. En el nodo 01 se preparó `C:\PruebaWazuh`, se respaldó ossec.conf y se configuraron realtime y check_all. El log confirmó la ruta ([Figura 26](../../evidencias/pruebas/PR-04/26-preparacion-de-la-carpeta-de-windows.png) · [Figura 27](../../evidencias/pruebas/PR-04/27-supervision-en-tiempo-real-de-windows.png)).
2. Se creó prueba_UPT.txt y se consultó `Get-FileHash`. En File Integrity Monitoring → Events se observaron 554, 550 y 553 a las 06:10:23, 06:18:38 y 06:21:39 del Dashboard ([Figura 28](../../evidencias/pruebas/PR-04/28-creacion-del-archivo-de-windows.png) · [Figura 29](../../evidencias/pruebas/PR-04/29-distribucion-de-la-alerta-de-creacion.png) · [Figura 30](../../evidencias/pruebas/PR-04/30-alta-de-archivo-en-el-agente-001.png) · [Figura 31](../../evidencias/pruebas/PR-04/31-variacion-de-integridad-en-windows.png) · [Figura 32](../../evidencias/pruebas/PR-04/32-eliminacion-de-archivo-en-windows.png) · [Figura 33](../../evidencias/pruebas/PR-04/33-secuencia-de-tres-eventos-en-windows.png)).
3. En el nodo 02 se comprobó que /etc estaba supervisado y se creó /etc/upt-fim-1230.txt. Se solicitó el análisis con `/var/ossec/bin/agent_control -r -u 002` desde la central ([Figura 67](../../evidencias/pruebas/PR-04/67-politica-de-integridad-en-ubuntu.png) · [Figura 68](../../evidencias/pruebas/PR-04/68-huella-inicial-del-archivo-de-linux.png) · [Figura 69](../../evidencias/pruebas/PR-04/69-registro-de-creacion-en-linux.png)).
4. Se validó la huella previa, se añadió una línea y se compararon ambas salidas de `sha256sum`. La regla 550 apareció a las 12:32:35 UTC ([Figura 70](../../evidencias/pruebas/PR-04/70-comparacion-de-huellas-en-linux.png) · [Figura 71](../../evidencias/pruebas/PR-04/71-alerta-de-modificacion-en-linux.png)).
5. Se trasladó el archivo fuera de /etc conservando una copia recuperable. Las alertas 554 y 553 delimitan la presencia en esa ruta entre las 12:31:19 y las 12:33:40 UTC. La prueba Linux usó análisis solicitados, por lo que no se infiere detección instantánea ([Figura 72](../../evidencias/pruebas/PR-04/72-traslado-recuperable-del-archivo.png) · [Figura 73](../../evidencias/pruebas/PR-04/73-correlacion-de-integridad-en-ubuntu.png)).

### Evaluación SCA e inventario

1. En Configuration Assessment se seleccionó CIS Microsoft Windows Server 2022 Benchmark v2.0.0. Se cotejó el control 27003 con `net accounts` en 001 ([Figura 34](../../evidencias/pruebas/PR-05/34-evaluacion-inicial-de-windows-server.png) · [Figura 35](../../evidencias/pruebas/PR-05/35-consulta-de-directivas-locales.png) · [Figura 36](../../evidencias/pruebas/PR-05/36-criterio-del-control-27003.png)).
2. Se ejecutó `net accounts /minpwlen:14` y se reinició el agente con `Restart-Service WazuhSvc`. El control pasó a Passed. El total pasó de 110 a 111 aprobados sobre 359, con 248 pendientes de corrección y 30 % mostrado ([Figura 37](../../evidencias/pruebas/PR-05/37-aplicacion-de-la-longitud-minima.png) · [Figura 38](../../evidencias/pruebas/PR-05/38-reinicio-del-servicio-del-agente.png) · [Figura 39](../../evidencias/pruebas/PR-05/39-reevaluacion-del-control-27003.png)).
3. Se revisó el módulo y se agruparon los documentos del índice de vulnerabilidades por agente y gravedad. La búsqueda del día y el inventario tienen alcances distintos. El nodo 01 aportó dos paquetes a la consulta de software pero no tuvo fila en la agregación de vulnerabilidades ([Figura 62](../../evidencias/pruebas/PR-05/62-estado-de-vulnerability-detection.png) · [Figura 63](../../evidencias/pruebas/PR-05/63-inventario-por-gravedad-y-nodo.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png)).

### Ensayo complementario con Defender

Se verificó la protección local en 004. Se descargó la muestra de prueba EICAR sin ejecutarla y se solicitó un análisis manual. La primera consulta aún la mostraba activa. Los eventos 1116 y 1117 y la lectura final acreditan la detección y la acción local. El archivo dejó de estar presente. No se confirmó recepción en Wazuh ([Figura 64](../../evidencias/pruebas/defender/64-estado-previo-de-microsoft-defender.png) · [Figura 65](../../evidencias/pruebas/defender/65-deteccion-de-la-muestra-eicar.png) · [Figura 66](../../evidencias/pruebas/defender/66-resultado-final-de-defender.png)).

## 14. Problemas y soluciones

| Incidencia | Respuesta y límite |
|---|---|
| Acceso SSH y HTTP inicial | Se documentó la sesión posterior y la respuesta de la ruta de instalación. Se desconoce la causa exacta del cierre SSH. |
| Bash, PowerShell y argumentos del MSI | Se usó el intérprete del sistema y se separó la consulta de Linux del arranque de Windows. |
| Puertos privados inaccesibles | Se gestionaron dos enlaces privados y se repitieron las pruebas TCP. |
| NOKEY y estados transitorios | Se contrastó el resumen SHA-512 y se volvió a consultar el estado central. |
| Falta de syscheck_control | Se solicitó el análisis desde agent_control. La secuencia final registra las tres reglas. |
| Lectura temporalmente bloqueada del inventario | La repetición con mayor espera devolvió los cinco recuentos de software. |

## 15. Estado por equipo

| Máquina | Sistema operativo | Región de Azure | Función | Despliegue | Agente | Última evidencia disponible por alcance | Observación |
|---|---|---|---|---|---|---|---|
| WAZUH-CENTRAL | Ubuntu 24.04 LTS | East US | Manager, Indexer, Dashboard y Filebeat | VM observada | Local 000 | [Figura 11](../../evidencias/instalacion-wazuh-central/11-servicios-identificados-y-escucha-tcp.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Consulta central de inventario |
| WAZUH-NODO01 | Windows Server 2022 | East US | Endpoint 001 | VM observada | Instalado | [Figura 39](../../evidencias/pruebas/PR-05/39-reevaluacion-del-control-27003.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Active en consulta individual. Dos paquetes inventariados |
| WAZUH-NODO02 | Ubuntu 24.04 | Central US | Endpoint 002 | VM observada | Instalado | [Figura 73](../../evidencias/pruebas/PR-04/73-correlacion-de-integridad-en-ubuntu.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | SSH, FIM y evaluación CIS |
| WAZUH-NODO03 | AlmaLinux 9.9 | Central US | Endpoint 003 | VM observada | Instalado | [Figura 48](../../evidencias/agentes/nodo03-almalinux/48-comprobacion-sha-512-del-rpm.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Suma del RPM comprobada después de instalar |
| WAZUH-NODO04 | Windows 11 Pro | Central US | Endpoint 004 | VM observada | Instalado | [Figura 66](../../evidencias/pruebas/defender/66-resultado-final-de-defender.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Defender verificado localmente |
| WAZUH-NODO05 | Debian 12 | Mexico Central | Endpoint 005 | VM observada | Instalado | [Figura 58](../../evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Figura 74](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Pasó de Pending a Active en el corte central |

## 16. Resultados cuantitativos

La [Figura 63](../../evidencias/pruebas/PR-05/63-inventario-por-gravedad-y-nodo.png) permite reconstruir la distribución. Los totales son registros indexados, no CVE únicos ni incidentes confirmados. Se mantiene separada la categoría sin gravedad informada.

| Nodo | Crítica | Alta | Media | Baja | Sin clasificar | Total |
|---|---:|---:|---:|---:|---:|---:|
| 02 | 30 | 895 | 1332 | 300 | 2267 | 4824 |
| 03 | 6 | 200 | 65 | 0 | 0 | 271 |
| 04 | 0 | 0 | 1 | 0 | 0 | 1 |
| 05 | 25 | 185 | 30 | 8 | 533 | 781 |
| **Total** | **61** | **1280** | **1428** | **308** | **2800** | **5877** |

## 17. Conclusiones

El Manager distinguió los cinco equipos en una misma consulta. La prueba FIM vinculó cambios de contenido con rutas y marcas temporales de dos sistemas operativos. La reevaluación de una directiva confirmó una mejora puntual. Estos resultados no acreditan disponibilidad continua, una respuesta automática ante ataques ni cobertura completa de vulnerabilidades.

## 18. Recomendaciones

1. Documentar las reglas efectivas de red y el certificado del servicio.
2. Contrastar la cobertura del nodo 01, revisar primero los 61 registros críticos y documentar ejemplos verificables antes de declarar resuelto un hallazgo.
3. Revisar la actualización de firmas de Defender y la recepción central de su canal. Completar las mediciones autorizadas de latencia de PR-02.
4. Actualizar el informe final, los manuales, el artículo IMRD y las diapositivas tras la revisión. La aplicación de TAM y las mediciones de usabilidad siguen pendientes.

## 19. Referencias técnicas

Microsoft. (s. f.). [Evento 4625 y tipos de inicio de sesión](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4625).

Microsoft. (s. f.). *Emparejamiento de redes virtuales*. Microsoft Learn. https://learn.microsoft.com/es-es/azure/virtual-network/virtual-network-peering-overview

Wazuh. (s. f.-a). *Architecture*. https://documentation.wazuh.com/current/getting-started/architecture.html

Wazuh. (s. f.-b). *File integrity monitoring*. https://documentation.wazuh.com/current/user-manual/capabilities/file-integrity/index.html

Wazuh. (s. f.-c). *Quickstart*. https://documentation.wazuh.com/current/quickstart.html

Wazuh. (s. f.-d). *Security configuration assessment*. https://documentation.wazuh.com/current/user-manual/capabilities/sec-config-assessment/index.html

Wazuh. (s. f.-e). *Vulnerability detection*. https://documentation.wazuh.com/current/user-manual/capabilities/vulnerability-detection/index.html

## 20. Anexo de evidencias

Las figuras proceden del laboratorio del equipo. El [inventario](../../evidencias/inventario.csv) relaciona cada origen con su copia pública. Los recortes y las bandas opacas protegen los datos excluidos. La numeración sigue la exposición temática.

**Figura 1**

*Ficha de WAZUH-CENTRAL*

![Ficha de WAZUH-CENTRAL](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png)

*Nota.* Azure identifica la VM central en East US.
La ficha asocia Ubuntu y el tamaño D4s v4 al recurso.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 1](../../evidencias/inventario.csv).

**Figura 2**

*Capacidad y apagado programado*

![Capacidad y apagado programado](../../evidencias/infraestructura-azure/02-capacidad-y-apagado-programado.png)

*Nota.* La vista de propiedades muestra 16 GiB y apagado automático habilitado.
La programación explica por qué el estado se debe comprobar antes de exponer.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 2](../../evidencias/inventario.csv).

**Figura 3**

*Fallo inicial de TCP 22*

![Fallo inicial de TCP 22](../../evidencias/configuracion-redes/03-fallo-inicial-de-tcp-22.png)

*Nota.* PowerShell devuelve TcpTestSucceeded en False para el puerto 22.
Esta lectura aislada no identifica la causa del fallo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 3](../../evidencias/inventario.csv).

**Figura 4**

*Verificación de confianza SSH*

![Verificación de confianza SSH](../../evidencias/configuracion-redes/04-verificacion-de-confianza-ssh.png)

*Nota.* El cliente solicita confirmar una clave de host desconocida.
La pregunta aparece antes de autenticar al usuario.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 4](../../evidencias/inventario.csv).

**Figura 5**

*Cierre de la conexión SSH*

![Cierre de la conexión SSH](../../evidencias/configuracion-redes/05-cierre-de-la-conexion-ssh.png)

*Nota.* Tras la aceptación de la clave, el cliente registra Connection closed en el puerto 22.
No se atribuye el cierre a una causa sin registro.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 5](../../evidencias/inventario.csv).

**Figura 6**

*Bienvenida de Ubuntu*

![Bienvenida de Ubuntu](../../evidencias/instalacion-wazuh-central/06-bienvenida-de-ubuntu.png)

*Nota.* La sesión presenta el mensaje de Ubuntu y las indicaciones de administración.
La identificación del servidor se contrasta con la figura siguiente.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 6](../../evidencias/inventario.csv).

**Figura 7**

*Recursos del servidor y respuesta HTTP*

![Recursos del servidor y respuesta HTTP](../../evidencias/instalacion-wazuh-central/07-recursos-del-servidor-y-respuesta-http.png)

*Nota.* La terminal identifica Ubuntu, memoria y almacenamiento.
La solicitud de conectividad devolvió 403 y motivó revisar el recurso concreto.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 7](../../evidencias/inventario.csv).

**Figura 8**

*Dependencias y disponibilidad del asistente*

![Dependencias y disponibilidad del asistente](../../evidencias/instalacion-wazuh-central/08-dependencias-y-disponibilidad-del-asistente.png)

*Nota.* APT informa del estado de curl, ca-certificates y tmux.
La consulta al instalador obtiene respuesta HTTP 200.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 8](../../evidencias/inventario.csv).

**Figura 9**

*Instalación de los componentes centrales*

![Instalación de los componentes centrales](../../evidencias/instalacion-wazuh-central/09-instalacion-de-los-componentes-centrales.png)

*Nota.* El asistente registra certificados y arranque del indexador, Manager, Filebeat y Dashboard.
Se excluyó la sección de credenciales del instalador.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 9](../../evidencias/inventario.csv).

**Figura 10**

*Consulta inicial de cuatro servicios*

![Consulta inicial de cuatro servicios](../../evidencias/instalacion-wazuh-central/10-consulta-inicial-de-cuatro-servicios.png)

*Nota.* La terminal muestra cuatro respuestas active.
La siguiente salida permite asignar cada respuesta a un servicio.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 10](../../evidencias/inventario.csv).

**Figura 11**

*Servicios identificados y escucha TCP*

![Servicios identificados y escucha TCP](../../evidencias/instalacion-wazuh-central/11-servicios-identificados-y-escucha-tcp.png)

*Nota.* Manager, Indexer, Dashboard y Filebeat aparecen activos.
Se distinguen 1514 y 1515 y la redirección HTTP 302 a la pantalla de acceso.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 11](../../evidencias/inventario.csv).

**Figura 12**

*Vista general del Dashboard*

![Vista general del Dashboard](../../evidencias/dashboard/12-vista-general-del-dashboard.png)

*Nota.* Overview presenta el resumen de agentes y módulos de seguridad.
Esta vista inicial precede al registro del primer equipo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 12](../../evidencias/inventario.csv).

**Figura 13**

*Recurso de Azure del nodo 01*

![Recurso de Azure del nodo 01](../../evidencias/agentes/nodo01-windows-server/13-recurso-de-azure-del-nodo-01.png)

*Nota.* La ficha identifica WAZUH-NODO01 en el grupo de laboratorio.
Se distingue la red del primer nodo en East US.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 13](../../evidencias/inventario.csv).

**Figura 14**

*Edición de Windows Server*

![Edición de Windows Server](../../evidencias/agentes/nodo01-windows-server/14-edicion-de-windows-server.png)

*Nota.* La imagen de origen indica Windows Server 2022 Datacenter Azure Edition.
La ficha también documenta el apagado programado.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 14](../../evidencias/inventario.csv).

**Figura 15**

*Incompatibilidad del intérprete Bash*

![Incompatibilidad del intérprete Bash](../../evidencias/configuracion-redes/15-incompatibilidad-del-interprete-bash.png)

*Nota.* Bash devuelve command not found para Test-NetConnection.
Los dos comandos fallan antes de medir los puertos.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 15](../../evidencias/inventario.csv).

**Figura 16**

*Comprobación privada desde PowerShell*

![Comprobación privada desde PowerShell](../../evidencias/agentes/nodo01-windows-server/16-comprobacion-privada-desde-powershell.png)

*Nota.* RunPowerShellScript muestra dos resultados TCP positivos hacia el Manager.
Se comprueban los canales de comunicación y registro desde Windows.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 16](../../evidencias/inventario.csv).

**Figura 17**

*Lista inicial de endpoints*

![Lista inicial de endpoints](../../evidencias/dashboard/17-lista-inicial-de-endpoints.png)

*Nota.* La vista de agentes ofrece el despliegue de un agente nuevo.
Documenta la línea de base antes de la incorporación.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 17](../../evidencias/inventario.csv).

**Figura 18**

*Validación del formulario de despliegue*

![Validación del formulario de despliegue](../../evidencias/agentes/nodo01-windows-server/18-validacion-del-formulario-de-despliegue.png)

*Nota.* El asistente señala errores en dirección del servidor y nombre del agente.
No se toma el formulario incompleto como registro.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 18](../../evidencias/inventario.csv).

**Figura 19**

*Instrucciones de instalación para Windows*

![Instrucciones de instalación para Windows](../../evidencias/agentes/nodo01-windows-server/19-instrucciones-de-instalacion-para-windows.png)

*Nota.* El asistente muestra el comando de descarga y el inicio de WazuhSvc.
La ejecución requiere PowerShell con privilegios administrativos.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 19](../../evidencias/inventario.csv).

**Figura 20**

*Error de argumentos del instalador*

![Error de argumentos del instalador](../../evidencias/agentes/nodo01-windows-server/20-error-de-argumentos-del-instalador.png)

*Nota.* El mensaje de PowerShell señala ArgumentList en Start-Process.
Se revisó la composición de los argumentos del MSI.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 20](../../evidencias/inventario.csv).

**Figura 21**

*Servicio del primer nodo en ejecución*

![Servicio del primer nodo en ejecución](../../evidencias/agentes/nodo01-windows-server/21-servicio-del-primer-nodo-en-ejecucion.png)

*Nota.* Azure devuelve Running para WazuhSvc tras corregir la instalación.
La respuesta corresponde al servicio local.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 21](../../evidencias/inventario.csv).

**Figura 22**

*Consulta del Manager en el entorno incorrecto*

![Consulta del Manager en el entorno incorrecto](../../evidencias/agentes/nodo01-windows-server/22-consulta-del-manager-en-el-entorno-incorrecto.png)

*Nota.* PowerShell no reconoce el comando dirigido a la ruta Linux de agent_control.
Se trasladó la consulta al servidor central.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 22](../../evidencias/inventario.csv).

**Figura 23**

*Registro del agente 001*

![Registro del agente 001](../../evidencias/pruebas/PR-01/23-registro-del-agente-001.png)

*Nota.* La lista distingue el servidor local 000 del agente remoto 001.
WAZUH-NODO01 figura Active en esa consulta.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 23](../../evidencias/inventario.csv).

**Figura 24**

*Primer agente visible en el Dashboard*

![Primer agente visible en el Dashboard](../../evidencias/dashboard/24-primer-agente-visible-en-el-dashboard.png)

*Nota.* La tabla identifica un equipo Windows y su estado activo.
El total de uno corresponde a esta fase del despliegue.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 24](../../evidencias/inventario.csv).

**Figura 25**

*Consulta de eventos del agente 001*

![Consulta de eventos del agente 001](../../evidencias/dashboard/25-consulta-de-eventos-del-agente-001.png)

*Nota.* Threat Hunting presenta un filtro por agente y filas de eventos.
La vista general no acredita un inicio de sesión por RDP.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 25](../../evidencias/inventario.csv).

**Figura 26**

*Preparación de la carpeta de Windows*

![Preparación de la carpeta de Windows](../../evidencias/pruebas/PR-04/26-preparacion-de-la-carpeta-de-windows.png)

*Nota.* Azure confirma PruebaWazuh y el estado del servicio.
Esta carpeta separa el ensayo de los archivos de trabajo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 26](../../evidencias/inventario.csv).

**Figura 27**

*Supervisión en tiempo real de Windows*

![Supervisión en tiempo real de Windows](../../evidencias/pruebas/PR-04/27-supervision-en-tiempo-real-de-windows.png)

*Nota.* El registro del agente identifica la ruta y la opción realtime.
Se conservó una copia de ossec.conf antes del cambio.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 27](../../evidencias/inventario.csv).

**Figura 28**

*Creación del archivo de Windows*

![Creación del archivo de Windows](../../evidencias/pruebas/PR-04/28-creacion-del-archivo-de-windows.png)

*Nota.* PowerShell presenta prueba_UPT.txt y su huella SHA-256.
El nombre permite relacionar la operación con las alertas.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 28](../../evidencias/inventario.csv).

**Figura 29**

*Distribución de la alerta de creación*

![Distribución de la alerta de creación](../../evidencias/pruebas/PR-04/29-distribucion-de-la-alerta-de-creacion.png)

*Nota.* El panel FIM registra la acción added bajo el filtro 554.
La tabla de eventos permite confirmar el archivo concreto.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 29](../../evidencias/inventario.csv).

**Figura 30**

*Alta de archivo en el agente 001*

![Alta de archivo en el agente 001](../../evidencias/pruebas/PR-04/30-alta-de-archivo-en-el-agente-001.png)

*Nota.* La fila muestra prueba_upt.txt, la acción added y la regla 554.
La hora presentada pertenece al Dashboard.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 30](../../evidencias/inventario.csv).

**Figura 31**

*Variación de integridad en Windows*

![Variación de integridad en Windows](../../evidencias/pruebas/PR-04/31-variacion-de-integridad-en-windows.png)

*Nota.* La alerta de nivel 7 identifica la regla 550 y el evento modified.
La ruta coincide con el archivo creado.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 31](../../evidencias/inventario.csv).

**Figura 32**

*Eliminación de archivo en Windows*

![Eliminación de archivo en Windows](../../evidencias/pruebas/PR-04/32-eliminacion-de-archivo-en-windows.png)

*Nota.* La fila deleted identifica la regla 553 de nivel 7.
El nombre enlaza esta operación con la modificación anterior.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 32](../../evidencias/inventario.csv).

**Figura 33**

*Secuencia de tres eventos en Windows*

![Secuencia de tres eventos en Windows](../../evidencias/pruebas/PR-04/33-secuencia-de-tres-eventos-en-windows.png)

*Nota.* La vista conjunta contiene tres registros para una misma ruta.
Ordenados por hora describen creación, modificación y eliminación.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 33](../../evidencias/inventario.csv).

**Figura 34**

*Evaluación inicial de Windows Server*

![Evaluación inicial de Windows Server](../../evidencias/pruebas/PR-05/34-evaluacion-inicial-de-windows-server.png)

*Nota.* La política CIS v2.0.0 contabiliza 110 controles aprobados y 249 fallidos.
Se establece el punto de comparación anterior a la corrección.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 34](../../evidencias/inventario.csv).

**Figura 35**

*Consulta de directivas locales*

![Consulta de directivas locales](../../evidencias/pruebas/PR-05/35-consulta-de-directivas-locales.png)

*Nota.* La salida de net accounts muestra longitud mínima cero.
La consulta incluye el estado de WazuhSvc.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 35](../../evidencias/inventario.csv).

**Figura 36**

*Criterio del control 27003*

![Criterio del control 27003](../../evidencias/pruebas/PR-05/36-criterio-del-control-27003.png)

*Nota.* La ficha de SCA establece una longitud mínima de 14 caracteres.
El control aparece incumplido antes del ajuste.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 36](../../evidencias/inventario.csv).

**Figura 37**

*Aplicación de la longitud mínima*

![Aplicación de la longitud mínima](../../evidencias/pruebas/PR-05/37-aplicacion-de-la-longitud-minima.png)

*Nota.* Las dos consultas de Windows muestran el paso de 0 a 14.
La modificación se limita a la política de longitud.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 37](../../evidencias/inventario.csv).

**Figura 38**

*Reinicio del servicio del agente*

![Reinicio del servicio del agente](../../evidencias/pruebas/PR-05/38-reinicio-del-servicio-del-agente.png)

*Nota.* El resultado posterior al reinicio muestra WazuhSvc en Running.
La reevaluación se comprueba en el Dashboard.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 38](../../evidencias/inventario.csv).

**Figura 39**

*Reevaluación del control 27003*

![Reevaluación del control 27003](../../evidencias/pruebas/PR-05/39-reevaluacion-del-control-27003.png)

*Nota.* El control aparece aprobado y el total asciende a 111 de 359.
Persisten 248 incumplimientos y el panel muestra 30 %.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 39](../../evidencias/inventario.csv).

**Figura 40**

*Inventario anterior al quinto nodo*

![Inventario anterior al quinto nodo](../../evidencias/infraestructura-azure/40-inventario-anterior-al-quinto-nodo.png)

*Nota.* La lista de Azure contiene el servidor y los nodos 01 a 04.
Se distinguen East US y Central US en esta etapa.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 40](../../evidencias/inventario.csv).

**Figura 41**

*Diagnóstico de Ubuntu*

![Diagnóstico de Ubuntu](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png)

*Nota.* El nodo 02 informa Ubuntu 24.04 y ausencia del agente.
Fallan ambos puertos privados pese a la respuesta HTTP 200.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 41](../../evidencias/inventario.csv).

**Figura 42**

*Diagnóstico de AlmaLinux*

![Diagnóstico de AlmaLinux](../../evidencias/agentes/nodo03-almalinux/42-diagnostico-de-almalinux.png)

*Nota.* El nodo 03 reconoce AlmaLinux 9.9 y arquitectura x86_64.
No encuentra el paquete y fallan 1514 y 1515.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 42](../../evidencias/inventario.csv).

**Figura 43**

*Diagnóstico TCP del nodo 04*

![Diagnóstico TCP del nodo 04](../../evidencias/agentes/nodo04-windows11/43-diagnostico-tcp-del-nodo-04.png)

*Nota.* La salida identifica el equipo Windows y dos resultados False.
El fallo coincide con los demás equipos de Central US.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 43](../../evidencias/inventario.csv).

**Figura 44**

*Emparejamiento con Central US*

![Emparejamiento con Central US](../../evidencias/configuracion-redes/44-emparejamiento-con-central-us.png)

*Nota.* Azure presenta CENTRALUS-a-UPT sincronizado y Connected.
Las pruebas posteriores comprueban el tráfico de aplicación.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 44](../../evidencias/inventario.csv).

**Figura 45**

*Instalación DEB en Ubuntu*

![Instalación DEB en Ubuntu](../../evidencias/agentes/nodo02-ubuntu/45-instalacion-deb-en-ubuntu.png)

*Nota.* Ambas conexiones TCP responden y dpkg configura el agente 4.14.11.
El servicio figura activo en el nodo 02.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 45](../../evidencias/inventario.csv).

**Figura 46**

*Instalación RPM en AlmaLinux*

![Instalación RPM en AlmaLinux](../../evidencias/agentes/nodo03-almalinux/46-instalacion-rpm-en-almalinux.png)

*Nota.* El servicio queda activo y la salida conserva el aviso NOKEY.
El aviso motivó una verificación posterior del archivo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 46](../../evidencias/inventario.csv).

**Figura 47**

*Instalación MSI en Windows*

![Instalación MSI en Windows](../../evidencias/agentes/nodo04-windows11/47-instalacion-msi-en-windows.png)

*Nota.* El instalador devuelve código 0 y WazuhSvc aparece en ejecución.
Los dos puertos privados responden desde el nodo 04.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 47](../../evidencias/inventario.csv).

**Figura 48**

*Comprobación SHA-512 del RPM*

![Comprobación SHA-512 del RPM](../../evidencias/agentes/nodo03-almalinux/48-comprobacion-sha-512-del-rpm.png)

*Nota.* El resultado OK acredita coincidencia de la suma consultada.
El registro confirma conexión TCP al Manager sin resolver por sí mismo la confianza en la firma.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 48](../../evidencias/inventario.csv).

**Figura 49**

*Desconexión transitoria del nodo 04*

![Desconexión transitoria del nodo 04](../../evidencias/pruebas/PR-01/49-desconexion-transitoria-del-nodo-04.png)

*Nota.* La lista muestra 004 como Disconnected pese a existir un evento 501.
Un evento previo de conexión no garantiza continuidad.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 49](../../evidencias/inventario.csv).

**Figura 50**

*Sesión TCP del agente de Windows*

![Sesión TCP del agente de Windows](../../evidencias/agentes/nodo04-windows11/50-sesion-tcp-del-agente-de-windows.png)

*Nota.* La tabla muestra una sesión Established y otra TimeWait.
El registro incluye la conexión y la señal de cierre del servicio.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 50](../../evidencias/inventario.csv).

**Figura 51**

*Verificación de cuatro agentes*

![Verificación de cuatro agentes](../../evidencias/pruebas/PR-01/51-verificacion-de-cuatro-agentes.png)

*Nota.* La nueva consulta muestra los identificadores 001 a 004 activos.
Cada nombre aparece asociado a un evento 501.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 51](../../evidencias/inventario.csv).

**Figura 52**

*Resumen con un agente activo*

![Resumen con un agente activo](../../evidencias/dashboard/52-resumen-con-un-agente-activo.png)

*Nota.* Overview muestra un agente activo y ninguno desconectado.
Se conserva como vista histórica independiente del recuento del Manager.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 52](../../evidencias/inventario.csv).

**Figura 53**

*Inventario de las seis máquinas del proyecto*

![Inventario de las seis máquinas del proyecto](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)

*Nota.* Azure muestra la central y los cinco nodos en ejecución.
El nodo 05 se identifica en Mexico Central.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 53](../../evidencias/inventario.csv).

**Figura 54**

*Diagnóstico de Debian*

![Diagnóstico de Debian](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)

*Nota.* El nodo 05 informa Debian 12 y agente ausente.
La descarga era accesible pero las pruebas TCP privadas fallaron.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 54](../../evidencias/inventario.csv).

**Figura 55**

*Emparejamiento con Mexico Central*

![Emparejamiento con Mexico Central](../../evidencias/configuracion-redes/55-emparejamiento-con-mexico-central.png)

*Nota.* El panel regional no muestra aún ninguna fila de emparejamiento.
La figura 56 documenta el alcance posterior desde Debian.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 55](../../evidencias/inventario.csv).

**Figura 56**

*Instalación verificada en Debian*

![Instalación verificada en Debian](../../evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png)

*Nota.* La suma del paquete DEB coincide y los dos puertos responden.
La salida confirma la instalación y el servicio activo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 56](../../evidencias/inventario.csv).

**Figura 57**

*Registro pendiente del quinto agente*

![Registro pendiente del quinto agente](../../evidencias/pruebas/PR-01/57-registro-pendiente-del-quinto-agente.png)

*Nota.* El identificador 005 aparece Pending con un evento 501 ya recibido.
La comprobación inicial aún no cumple el criterio de cinco activos.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 57](../../evidencias/inventario.csv).

**Figura 58**

*Cinco agentes activos en el Manager*

![Cinco agentes activos en el Manager](../../evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png)

*Nota.* La consulta enumera 001 a 005 en Active y separa al servidor local.
Se observan cinco eventos 501 con nombres y horas de conexión.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 58](../../evidencias/inventario.csv).

**Figura 59**

*Clasificación simulada de SSH*

![Clasificación simulada de SSH](../../evidencias/pruebas/PR-02/59-clasificacion-simulada-de-ssh.png)

*Nota.* El simulador de reglas devuelve 5710 de nivel 5 para un usuario inexistente.
La clasificación local no mide latencia de transmisión.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 59](../../evidencias/inventario.csv).

**Figura 60**

*Emisión de registros sintéticos en Ubuntu*

![Emisión de registros sintéticos en Ubuntu](../../evidencias/pruebas/PR-02/60-emision-de-registros-sinteticos-en-ubuntu.png)

*Nota.* El diario recoge los mensajes sshd y useradd para upt_sim_1220.
El ensayo no realizó un acceso real ni creó cuentas.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 60](../../evidencias/inventario.csv).

**Figura 61**

*Alertas recibidas en la central*

![Alertas recibidas en la central](../../evidencias/pruebas/PR-02/61-alertas-recibidas-en-la-central.png)

*Nota.* El Manager identifica al nodo 02 y las reglas 5710 y 5902.
Ambos registros corresponden al marcador del ensayo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 61](../../evidencias/inventario.csv).

**Figura 62**

*Estado de Vulnerability Detection*

![Estado de Vulnerability Detection](../../evidencias/pruebas/PR-05/62-estado-de-vulnerability-detection.png)

*Nota.* La configuración habilita el módulo y la indexación con intervalo de 60 minutos.
La búsqueda diaria no devolvió coincidencias para el filtro empleado.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 62](../../evidencias/inventario.csv).

**Figura 63**

*Inventario por gravedad y nodo*

![Inventario por gravedad y nodo](../../evidencias/pruebas/PR-05/63-inventario-por-gravedad-y-nodo.png)

*Nota.* La agregación del indexador devuelve cuatro equipos con registros.
Los documentos pueden repetir CVE entre paquetes.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 63](../../evidencias/inventario.csv).

**Figura 64**

*Estado previo de Microsoft Defender*

![Estado previo de Microsoft Defender](../../evidencias/pruebas/defender/64-estado-previo-de-microsoft-defender.png)

*Nota.* El nodo 04 indica antivirus y protección en tiempo real habilitados.
Las firmas muestran fecha de septiembre de 2025.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 64](../../evidencias/inventario.csv).

**Figura 65**

*Detección de la muestra EICAR*

![Detección de la muestra EICAR](../../evidencias/pruebas/defender/65-deteccion-de-la-muestra-eicar.png)

*Nota.* El análisis manual identifica el archivo de prueba de 68 bytes.
En esta lectura el indicador de actividad sigue siendo verdadero.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 65](../../evidencias/inventario.csv).

**Figura 66**

*Resultado final de Defender*

![Resultado final de Defender](../../evidencias/pruebas/defender/66-resultado-final-de-defender.png)

*Nota.* Los eventos 1116 y 1117 acompañan el estado inactivo y ausencia del archivo.
El alcance confirmado es local en Windows.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 66](../../evidencias/inventario.csv).

**Figura 67**

*Política de integridad en Ubuntu*

![Política de integridad en Ubuntu](../../evidencias/pruebas/PR-04/67-politica-de-integridad-en-ubuntu.png)

*Nota.* El agente incluye /etc entre las rutas supervisadas y muestra análisis anteriores.
Se usa una ruta preexistente para el ensayo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 67](../../evidencias/inventario.csv).

**Figura 68**

*Huella inicial del archivo de Linux*

![Huella inicial del archivo de Linux](../../evidencias/pruebas/PR-04/68-huella-inicial-del-archivo-de-linux.png)

*Nota.* El nodo 02 muestra tamaño y SHA-256 de upt-fim-1230.txt.
Esta huella permite comprobar el contenido antes de cambiarlo.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 68](../../evidencias/inventario.csv).

**Figura 69**

*Registro de creación en Linux*

![Registro de creación en Linux](../../evidencias/pruebas/PR-04/69-registro-de-creacion-en-linux.png)

*Nota.* El Manager informa la regla 554 para la ruta de prueba.
La consulta identifica el agente 002 y el fin del análisis.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 69](../../evidencias/inventario.csv).

**Figura 70**

*Comparación de huellas en Linux*

![Comparación de huellas en Linux](../../evidencias/pruebas/PR-04/70-comparacion-de-huellas-en-linux.png)

*Nota.* La suma inicial se valida antes de añadir una línea.
El segundo SHA-256 difiere tras la escritura.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 70](../../evidencias/inventario.csv).

**Figura 71**

*Alerta de modificación en Linux*

![Alerta de modificación en Linux](../../evidencias/pruebas/PR-04/71-alerta-de-modificacion-en-linux.png)

*Nota.* La regla 550 sigue a la creación de la misma ruta.
La consulta central permite ordenar ambos eventos por su marca temporal.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 71](../../evidencias/inventario.csv).

**Figura 72**

*Traslado recuperable del archivo*

![Traslado recuperable del archivo](../../evidencias/pruebas/PR-04/72-traslado-recuperable-del-archivo.png)

*Nota.* Se conserva la huella en una ubicación temporal fuera de /etc.
La operación retira la ruta original sin destruir el contenido.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 72](../../evidencias/inventario.csv).

**Figura 73**

*Correlación de integridad en Ubuntu*

![Correlación de integridad en Ubuntu](../../evidencias/pruebas/PR-04/73-correlacion-de-integridad-en-ubuntu.png)

*Nota.* La central muestra las reglas 554, 550 y 553 para el agente 002.
La última indica desaparición de la ruta supervisada tras el traslado.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 73](../../evidencias/inventario.csv).

**Figura 74**

*Cobertura del inventario de software*

![Cobertura del inventario de software](../../evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png)

*Nota.* El agente 001 aparece activo y comunica dos paquetes.
Se observan recuentos de software para los cinco agentes, distintos del inventario de vulnerabilidades.
La cobertura de software se contrasta con la distribución del apartado 16.
Fuente primaria del equipo, 12 de diciembre de 2026. [Ficha 74](../../evidencias/inventario.csv).


**Figura 75**

*Disco y red del nodo 04*

![Disco y red del nodo 04](../../evidencias/infraestructura-azure/75-disco-y-red-del-nodo-04.png)

*Nota.* El resumen especifica SSD estándar administrado de 128 GiB. La NIC figura sin NSG propio. La vista previa exige contrastar las reglas de subred.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 75](../../evidencias/inventario.csv).

**Figura 76**

*Subred de Mexico Central*

![Subred de Mexico Central](../../evidencias/infraestructura-azure/76-subred-de-mexico-central.png)

*Nota.* El asistente muestra subnet-nodos y 10.63.20.0/24. Se eligió NSG básico sin puertos públicos de entrada. Esta selección precede al alta.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 76](../../evidencias/inventario.csv).

**Figura 77**

*Rechazo local del Dashboard*

![Rechazo local del Dashboard](../../evidencias/acceso-seguro-dashboard/77-rechazo-local-del-dashboard.png)

*Nota.* El navegador recibe un rechazo en el puerto local 8443. El fallo afecta a esta sesión. Revisar primero el extremo local antes de atribuirlo al Manager.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 77](../../evidencias/inventario.csv).

**Figura 78**

*Resumen de agentes activos*

![Resumen de agentes activos](../../evidencias/pruebas/PR-01/78-resumen-de-agentes-activos.png)

*Nota.* Overview separa activos y desconectados. El recuento es cinco y cero. Las alertas agregadas abarcan una ventana distinta del instante de conexión.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 78](../../evidencias/inventario.csv).

**Figura 79**

*Identidades y versiones del grupo*

![Identidades y versiones del grupo](../../evidencias/pruebas/PR-01/79-identidades-y-versiones-del-grupo.png)

*Nota.* Cada fila vincula nombre, IP privada y sistema con un identificador. Los cinco agentes muestran v4.14.11. La fila 004 precisa la edición Pro de Windows 11.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 79](../../evidencias/inventario.csv).

**Figura 80**

*Rechazo SSH en Ubuntu*

![Rechazo SSH en Ubuntu](../../evidencias/pruebas/PR-02/80-rechazo-ssh-en-ubuntu.png)

*Nota.* El socket está activo y sshd registra Invalid user desde loopback. La cuenta es ficticia. El servicio del agente sigue activo tras el rechazo.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 80](../../evidencias/inventario.csv).

**Figura 81**

*Clasificación SSH en Threat Hunting*

![Clasificación SSH en Threat Hunting](../../evidencias/pruebas/PR-02/81-clasificacion-ssh-en-threat-hunting.png)

*Nota.* La fila identifica al nodo 02 como origen. La descripción corresponde a una cuenta inexistente. La regla 5710 tiene nivel 5.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 81](../../evidencias/inventario.csv).

**Figura 82**

*Credenciales ficticias rechazadas*

![Credenciales ficticias rechazadas](../../evidencias/pruebas/PR-03/82-credenciales-ficticias-rechazadas.png)

*Nota.* El cliente muestra la cuenta de ensayo del nodo 01. El destino local corresponde a la vista del cliente. El rechazo impide completar la sesión.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 82](../../evidencias/inventario.csv).

**Figura 83**

*Eventos de red en Windows*

![Eventos de red en Windows](../../evidencias/pruebas/PR-03/83-eventos-de-red-en-windows.png)

*Nota.* Los filtros limitan la consulta al agente 001 y al evento 4625. Ambas filas muestran 60122 de nivel 5. Dos filas no permiten deducir dos acciones manuales.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 83](../../evidencias/inventario.csv).

**Figura 84**

*Tipo de inicio de sesión y canal*

![Tipo de inicio de sesión y canal](../../evidencias/pruebas/PR-03/84-tipo-de-inicio-de-sesion-y-canal.png)

*Nota.* El documento identifica Security y el evento 4625. El tipo 3 describe autenticación de red. Se ocultó la estación personal de origen.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 84](../../evidencias/inventario.csv).

**Figura 85**

*Configuración de syscheck en Ubuntu*

![Configuración de syscheck en Ubuntu](../../evidencias/pruebas/PR-04/85-configuracion-de-syscheck-en-ubuntu.png)

*Nota.* El panel asocia el procedimiento con el segundo nodo. Se revisa el agente tras ajustar la vigilancia. La confirmación requiere observar un cambio posterior.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 85](../../evidencias/inventario.csv).

**Figura 86**

*Cambio del archivo de control*

![Cambio del archivo de control](../../evidencias/pruebas/PR-04/86-cambio-del-archivo-de-control.png)

*Nota.* La ejecución modifica el archivo de la prueba PR-04. El panel permite cotejar su ruta con el evento. El resultado local debe verificarse en la consola central.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 86](../../evidencias/inventario.csv).

**Figura 87**

*Cambio de integridad en tiempo real*

![Cambio de integridad en tiempo real](../../evidencias/pruebas/PR-04/87-cambio-de-integridad-en-tiempo-real.png)

*Nota.* La ruta termina en control-pr04.txt. El campo syscheck.event indica modified. La clasificación es 550 de nivel 7.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 87](../../evidencias/inventario.csv).

**Figura 88**

*Evaluación CIS de Ubuntu*

![Evaluación CIS de Ubuntu](../../evidencias/pruebas/PR-05/88-evaluacion-cis-de-ubuntu.png)

*Nota.* La evaluación separa 114 controles aprobados y 123 fallidos. Otros 42 quedan fuera de aplicación. La consola muestra 48 %.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 88](../../evidencias/inventario.csv).

**Figura 89**

*Distribución por severidad*

![Distribución por severidad](../../evidencias/pruebas/PR-05/89-distribucion-por-severidad.png)

*Nota.* La consulta del nodo 02 agrupa registros por gravedad. Hay 30 críticos y 895 altos. Los 2267 pendientes requieren evaluación independiente.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 89](../../evidencias/inventario.csv).

**Figura 90**

*Inventario de Ubuntu*

![Inventario de Ubuntu](../../evidencias/pruebas/PR-05/90-inventario-de-ubuntu.png)

*Nota.* La tabla desglosa los registros del agente 002. El total de 4824 concuerda con la suma por severidad. Un identificador puede asociarse a varios paquetes.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 90](../../evidencias/inventario.csv).

**Figura 91**

*Identificador y paquete del kernel*

![Identificador y paquete del kernel](../../evidencias/pruebas/PR-05/91-identificador-y-paquete-del-kernel.png)

*Nota.* El detalle asocia CVE-2026-99990 a linux-image-7.0.0-1020-azure. Ubuntu figura como 24.04.5 LTS. La asociación procede del índice del laboratorio.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 91](../../evidencias/inventario.csv).

**Figura 92**

*Puntuación del registro seleccionado*

![Puntuación del registro seleccionado](../../evidencias/pruebas/PR-05/92-puntuacion-del-registro-seleccionado.png)

*Nota.* La vista de detalle muestra CVSS 3.1 y 7.8. La gravedad indicada es alta. La puntuación orienta la revisión del paquete.
Fuente del equipo, 12 de diciembre de 2026. [Ficha 92](../../evidencias/inventario.csv).
