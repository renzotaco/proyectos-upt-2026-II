# Oscar, cinco pruebas en ocho minutos

**07:00 a 15:00. Diapositivas 8 a 12.** Tú controlas las demostraciones. Los resultados del 12 de diciembre de 2026 son referencias históricas. Lee siempre la hora y el resultado actual.

## Preparación fuera del cronómetro

1. En Windows Terminal o PowerShell deja las sesiones privadas autorizadas de WAZUH-CENTRAL y WAZUH-NODO02 en pestañas separadas. Confirma el equipo en el indicador de la consola. La consola local de PowerShell no interpreta los comandos Linux.
2. En el navegador deja Azure en modo consulta y Wazuh autenticado por el acceso seguro existente. Prepara seis pestañas de Wazuh en este orden: Agents, Threat Hunting SSH, Threat Hunting Windows, FIM, Configuration Assessment e inventario. Usa Ctrl+1 a Ctrl+6 en una ventana dedicada. Elige los últimos 15 minutos para eventos, quita filtros heredados y comprueba la zona horaria.
3. Prepara Escritorio Remoto con el destino privado autorizado del 01 y sin credenciales guardadas. Mantén aparte el PDF y los anexos locales. Ensaya Alt+Tab entre consola, navegador y cliente. No proyectes contraseñas.
4. Solo en equipos propios. Un intento por protocolo con identidad ficticia. Sin reintentos, fuerza bruta, apertura de puertos, cambios de servicios ni explotación. Si falta un requisito, usa el respaldo.

Los identificadores y resultados proceden de la matriz del laboratorio. Las consultas DQL se prepararon con esos campos y requieren ensayo en el Dashboard. No se verificó una sesión en vivo durante la edición. Los anexos no conservan la línea SSH completa. El paso local propuesto se limita a solicitar autenticación sin enviar claves ni contraseña. Si no está previamente ensayado, muestra el registro conservado.

**Regla de tiempo.** Tras 15 s de espera y una actualización, abre el anexo. Di «Es evidencia histórica. El resultado de hoy queda pendiente». No mezcles filas antiguas con las actuales.

## PR-01. Cinco agentes activos en el Manager

**Máximo 60 s.** 07:00 consulta la central. 07:20 contrasta el Dashboard. 07:50 abre Ubuntu.

En la sesión autorizada del Manager ejecuta la consulta documentada dentro del entorno donde está instalado Wazuh.

```bash
/var/ossec/bin/agent_control -l
```

En Agents compara 001 a 005 con sus nombres. Esperado histórico de cinco Active, cero desconectados y cinco conexiones con regla 501. Excluye 000. En Threat Hunting la consulta opcional `rule.id:"501"` necesita el intervalo del alta original. No fuerces reconexiones.

**Respaldo** [Anexo 58](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Anexo 78](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-01/78-resumen-de-agentes-activos.png) · [Anexo 79](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-01/79-identidades-y-versiones-del-grupo.png)

**Guion oral**

«Voy a consultar los agentes desde el Manager. Busco los identificadores del 001 al 005 y leo su estado actual. El 000 es el propio servidor. Ahora comparo esos nombres con la vista de agentes del Dashboard. Si las cinco filas dicen Active, tenemos cobertura de los cinco equipos en este momento. Falta comprobar qué datos llegan. Voy a empezar con Ubuntu, el agente 002.»

## PR-02. Ubuntu registra un rechazo SSH

**Máximo 120 s.** 08:00 muestra Ubuntu. 08:20 realiza una prueba local. 08:40 consulta Events. 09:40 cambia al cliente RDP.

En Ubuntu 002 usa únicamente el bucle local del propio nodo. Confirma antes que la identidad de prueba no existe y que la clave del host local ya es de confianza. Si alguna comprobación falla, detente. Ejemplo de ensayo local sin envío de credenciales, distinto de una transcripción del anexo 80.

```bash
ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o PreferredAuthentications=none -o ConnectTimeout=5 pr02_usuario_inexistente@127.0.0.1
```

El rechazo es esperado. No repitas la solicitud. Consulta el registro como en el anexo 80.

```bash
journalctl --since "3 minutes ago" --no-pager | grep -Ei 'Invalid user|authentication failure' | tail -n 10
```

En Threat Hunting, Events usa `agent.id:"002" AND rule.id:"5710"`. Coteja hora, origen 127.0.0.1 y usuario. Nivel histórico 5. Un error de transporte o de confianza no acredita el rechazo. El objetivo de menos de cinco segundos sigue sin medición concluyente.

**Respaldo** [Anexo 80](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-02/80-rechazo-ssh-en-ubuntu.png) · [Anexo 81](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-02/81-clasificacion-ssh-en-threat-hunting.png)

**Guion oral**

«Estoy en WAZUH-NODO02. Anoto la hora y uso una cuenta ficticia inexistente en el propio equipo. Solo haremos un intento. El origen local debe aparecer como 127.0.0.1. Primero reviso el registro del servicio SSH. Ahí busco el usuario rechazado. Paso ahora a Threat Hunting y limito la búsqueda al agente 002 y a la regla 5710. Abro la fila y comparo el nombre, la hora y el origen con la consola. Así distinguimos este intento de otros errores. El nivel cinco clasifica el evento. Un solo rechazo puede ser un error de escritura y no permite concluir que hubo una intrusión. En la prueba original quedó registrada la detección, pero no medimos de extremo a extremo los cinco segundos del objetivo. Veamos ahora qué información entrega Windows.»

## PR-03. Windows identifica el inicio fallido

**Máximo 120 s.** 10:00 muestra el cliente privado. 10:20 un rechazo. 10:40 abre el evento. 11:40 prepara FIM.

En el cliente gráfico preparado para WAZUH-NODO01, confirma la ruta privada y una cuenta de prueba ficticia. Haz un solo envío con datos ficticios sin guardarlos. Cierra el aviso. El material original documenta la interfaz, no una orden de consola.

En Threat Hunting, Events consulta `agent.id:"001" AND data.win.system.eventID:"4625" AND rule.id:"60122"`. Abre el documento y revisa Security, targetUserName, logonType y hora. Si hace falta, consulta `agent.id:"001" AND rule.id:"60122"` y verifica el evento manualmente. Nivel 5. El tipo 3 solo indica red. Correlaciona con el cliente. No reproduzcas el intento para igualar las dos filas originales.

**Respaldo** [Anexo 82](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-03/82-credenciales-ficticias-rechazadas.png) · [Anexo 83](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-03/83-eventos-de-red-en-windows.png) · [Anexo 84](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-03/84-tipo-de-inicio-de-sesion-y-canal.png)

**Guion oral**

«Esta ventana corresponde al acceso privado preparado para WAZUH-NODO01. Compruebo el destino y uso una identidad ficticia sin credenciales guardadas. Hago un solo intento y cierro el aviso. Ahora paso a Wazuh. Busco el agente 001 y el evento 4625 del registro de seguridad. Windows asigna ese número al inicio de sesión fallido. Wazuh lo clasifica aquí con la regla 60122. Abro el detalle y comparo el usuario y la hora con el rechazo del cliente. El tipo de inicio tres indica un acceso de red. Para relacionarlo con Escritorio Remoto necesitamos también la evidencia del cliente. En la ejecución anterior aparecieron dos filas. Contar filas como si fueran dos intentos manuales sería incorrecto. Pasemos a un cambio de archivo en Linux.»

## PR-04. Wazuh detecta un cambio de archivo

**Máximo 120 s.** 12:00 revisa el archivo. 12:25 añade una línea. 12:45 abre FIM. 13:40 prepara las dos vistas de PR-05.

En la sesión autorizada de Ubuntu 002 confirma que la carpeta y el archivo de la práctica son los originales. La comprobación previa evita crear un archivo faltante. El anexo 86 documenta la adición y lectura. Ejecuta una sola vez.

```bash
f=/opt/wazuh-pr04/control-pr04.txt
if [ -f "$f" ] && [ ! -L "$f" ] && [ ! -L /opt/wazuh-pr04 ] && [ -w "$f" ]; then
  stat -c '%y' "$f"
  echo "Modificacion detectada - PR04 Wazuh" >> "$f"
  cat "$f"
  stat -c '%y' "$f"
  systemctl is-active wazuh-agent
else
  echo "Prueba suspendida"
fi
```

En File Integrity Monitoring, Events filtra `agent.id:"002" AND rule.id:"550" AND syscheck.event:"modified" AND syscheck.path:"/opt/wazuh-pr04/control-pr04.txt"`. Comprueba ruta, hora y nivel 7. Si la vista no admite algún campo, filtra por agente y regla y abre la fila. No modifiques la configuración.

**Respaldo** [Anexo 85](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-04/85-configuracion-de-syscheck-en-ubuntu.png) · [Anexo 86](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-04/86-cambio-del-archivo-de-control.png) · [Anexo 87](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-04/87-cambio-de-integridad-en-tiempo-real.png)

**Guion oral**

«En Ubuntu tengo un archivo de control que ya está bajo vigilancia. Primero compruebo el nombre y su fecha de modificación. Si falta, detengo la prueba. Voy a añadir una sola línea al archivo preparado. Ahora muestro el contenido y la nueva hora. En File Integrity Monitoring busco el agente 002 y la regla 550. En la fila verifico que la ruta coincida exactamente y que la acción figure como modified. Esto indica que Wazuh detectó un cambio de integridad. Para decidir si corresponde a un incidente necesitaríamos compararlo con una solicitud de cambio autorizada. Aquí sabemos quién hizo la prueba porque acabamos de realizarla. El siguiente paso es decidir qué revisar aunque nadie haya cambiado un archivo durante la exposición.»

## PR-05. Controles CIS y paquetes por revisar

**Máximo 60 s.** 14:00 abre SCA. 14:25 pasa al inventario. 14:50 entrega la palabra.

Selecciona 002 en Configuration Assessment y abre CIS Ubuntu 24.04. Lee la fecha y distingue 114 aprobados, 123 fallidos y 42 no aplicables del corte anterior. En Vulnerability Detection, Inventory selecciona el mismo agente y busca en el campo de identificador `CVE-2026-99990`. El índice histórico lo asoció a `linux-image-7.0.0-1020-azure`, severidad alta y CVSS 7,8. Requiere contraste con el proveedor. Si cambió, lee otro registro visible con paquete y severidad. No hay una única regla de eventos para estas dos vistas de estado. No ejecutes comandos, escaneos ni exploits.

**Respaldo** [Anexo 88](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/88-evaluacion-cis-de-ubuntu.png) · [Anexo 89](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/89-distribucion-por-severidad.png) · [Anexo 90](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/90-inventario-de-ubuntu.png) · [Anexo 91](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/91-identificador-y-paquete-del-kernel.png) · [Anexo 92](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/92-puntuacion-del-registro-seleccionado.png)

**Guion oral**

«En la evaluación CIS de Ubuntu distingo controles aprobados, fallidos y no aplicables. El informe original muestra un cuarenta y ocho por ciento. Ahora abro un registro del inventario y señalo el identificador CVE, el paquete y la severidad. Hay que contrastar la versión con el aviso del proveedor antes de corregir. El registro por sí solo no demuestra explotación. Persona 3 explicará el costo de mantener esta capacidad.»
