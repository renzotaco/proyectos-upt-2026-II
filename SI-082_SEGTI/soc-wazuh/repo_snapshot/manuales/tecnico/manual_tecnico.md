# Manual técnico / de despliegue

## 1. Requisitos previos

- VirtualBox 7.x sobre el equipo anfitrión, con al menos ~12 GB de RAM libres
  para sostener simultáneamente el servidor SIEM (6 GB) y los agentes.
- Imagen Debian 13 (trixie) cloud AMD64 para el servidor SIEM.
- Imágenes Linux (Debian/Ubuntu) para los agentes `CLIENTE2-LINUX-WEB` y
  `CLIENTE3-LINUX-ENDPOINT`.
- Windows Server con rol IIS y SQL Server instalado para el agente Windows.
- Una red host-only de VirtualBox configurada como `172.30.105.0/24`, sin
  adaptador puente hacia Internet en ninguna de las VMs del laboratorio
  (ver RNF1 en `diseno/requerimientos/`).

## 2. Despliegue del servidor SIEM

1. Crear la VM `SIEM-WAZUH-POC` con al menos 6 GB de RAM y 4 vCPU.
2. Habilitar el reloj de hardware HPET antes del primer arranque:
   ```
   VBoxManage modifyvm SIEM-WAZUH-POC --hpet on
   ```
   Este paso no es opcional: un reloj TSC inestable fue una de las causas
   raíz de los bloqueos de kernel documentados en el Anexo A del informe.
3. Instalar Wazuh 4.14.10 (manager + indexer + dashboard) siguiendo la guía
   oficial de instalación "todo en uno" (`documentation.wazuh.com`).
4. Aplicar el script `implementacion/scripts/fix_estabilidad_siem.sh`, que:
   - deshabilita `io_uring` vía el parámetro de arranque
     `io_uring_disabled=1`;
   - añade `quiet` a `GRUB_CMDLINE_LINUX_DEFAULT`;
   - elimina la consola serie lenta (`console=ttyS0,115200
     earlyprintk=ttyS0,115200`) de `GRUB_CMDLINE_LINUX`, dejando únicamente
     `console=tty0 consoleblank=0`.
   Después de aplicarlo: `update-grub` y reiniciar la VM.
5. Verificar que los tres servicios principales están activos:
   ```
   systemctl is-active wazuh-manager wazuh-indexer wazuh-dashboard sshd
   ```
   Los cuatro deben responder `active`. Si `wazuh-indexer` tarda en
   estabilizarse o el arranque muestra mensajes `rcu_preempt
   self-detected stall`, revisar que los tres cambios del paso 4 se
   aplicaron correctamente (ver diagnóstico completo en el Anexo A).

## 3. Registro de agentes

1. En el manager, generar la clave de cada agente con
   `/var/ossec/bin/manage_agents` (modo interactivo) o mediante la API REST
   de Wazuh.
2. En cada agente (Linux/Windows):
   - instalar el paquete `wazuh-agent` correspondiente a la plataforma;
   - configurar `<address>172.30.105.150</address>` en `ossec.conf`;
   - importar la clave generada en el paso 1;
   - iniciar el servicio (`systemctl start wazuh-agent` en Linux, servicio
     de Windows "Wazuh Agent" en Windows Server).
3. Verificar en el manager que los tres agentes figuran activos:
   ```
   /var/ossec/bin/agent_control -l
   ```
   Los tres deben aparecer con estado `Active`. Un agente en estado `Never
   connected` o `Disconnected` indica un problema de red (revisar que la VM
   esté en la misma red host-only) o de clave (regenerarla y reimportarla).

## 4. Configuración de FIM y SCA

- Aplicar el bloque `<syscheck>` de
  `implementacion/configuraciones/ossec_fim_sca_ejemplo.conf` en cada
  agente, ajustando los directorios monitoreados según la plataforma
  (`/etc`, `/var/www` en Linux; `C:\inetpub\wwwroot`,
  `C:\Windows\System32\drivers\etc` en Windows).
- Activar `whodata="yes"` en los directorios críticos para obtener el
  usuario y proceso responsables de cada cambio (requisito de la prueba
  FIM-03 en `diseno/plan_pruebas/`).
- En el agente Windows, añadir además el bloque `<sca>` del mismo archivo de
  ejemplo, replicando el intervalo de escaneo (`12h`) y
  `scan_on_start="yes"` que ya traen por defecto los agentes Linux. Este es
  el cambio concreto que cierra la brecha de paridad descrita en RF5.
- Reiniciar el agente tras cualquier cambio de configuración
  (`systemctl restart wazuh-agent` / reinicio del servicio en Windows) para
  que tome efecto.

## 5. Integración con Telegram (alertamiento automático — en producción)

1. Crear un bot con [@BotFather](https://core.telegram.org/bots#botfather)
   y obtener el token.
2. Configurar la integración en el `ossec.conf` del **manager**:
   ```xml
   <integration>
     <name>custom-telegram</name>
     <hook_url>https://api.telegram.org/bot<TOKEN>/sendMessage</hook_url>
     <options>{"chat_id":"<CHAT_ID>"}</options>
     <level>7</level>
     <alert_format>json</alert_format>
   </integration>
   ```
   El token y el `chat_id` reales **nunca se escriben en este repositorio**;
   solo existen en el `ossec.conf` del servidor del laboratorio.
3. El script real desplegado (`implementacion/codigo/custom-telegram` +
   `custom-telegram.py`) ya está copiado en este repositorio tal como
   reside en `/var/ossec/integrations/` del servidor — sin ningún secreto
   embebido, como puede verificarse leyendo su código.
4. Reiniciar el manager (`systemctl restart wazuh-manager`) para que la
   integración quede activa.

## 6. Bot interactivo de Telegram (ampliación — en desarrollo, no desplegado)

`implementacion/codigo/telegram_bot_interactivo.py` implementa los comandos
`/estado`, `/alertas`, `/fim` y `/ayuda` mediante *long polling*, pensado
para ejecutarse como un **proceso independiente** del paso 5 (no lo
reemplaza). Pendiente antes de llevarlo a producción:

1. Definir y exportar `TELEGRAM_BOT_TOKEN` como variable de entorno (nunca
   en el código ni en el repositorio).
2. Desplegarlo como servicio `systemd` independiente en
   `SIEM-WAZUH-POC`, con reinicio automático (`Restart=on-failure`).
3. Verificar en producción, con el caso de prueba BOT-05
   (`diseno/plan_pruebas/`), que una alerta FIM sigue notificándose por el
   canal automático mientras el bot interactivo está corriendo, confirmando
   que ambos procesos no interfieren entre sí.

## 7. Verificación de red

```
ip -brief a           # confirmar eth0 = 172.30.105.150/24 en el servidor
agent_control -l      # confirmar los 3 agentes en estado Active
curl -k https://172.30.105.150/   # confirmar que el dashboard responde
```

## 8. Solución de problemas conocidos

### 8.1 Bloqueos del kernel durante el arranque del indexador

Síntoma: el arranque de `wazuh-indexer` se congela o el sistema muestra
`rcu_preempt self-detected stall`, timeouts de `systemd-journald`/`logind`,
o incluso un panic de NMI watchdog ("Sending NMI from CPU 0 to CPUs N").

Causa raíz (diagnosticada en esta sesión de trabajo, documentada en detalle
en el Anexo A del informe principal): una cadena de tres factores —
(1) un reloj de hardware TSC inestable bajo VirtualBox, (2) una ruta de
E/S asíncrona (`io_uring`) que generaba contención bajo carga de arranque, y
(3) una consola serie lenta (`ttyS0,115200`) manejando logging de kernel no
silenciado (`GRUB_CMDLINE_LINUX_DEFAULT` sin `quiet`), que bloqueaba el
propio mecanismo de logging bajo ráfagas de mensajes.

Remediación aplicada, en orden: habilitar HPET → deshabilitar `io_uring`
(`io_uring_disabled=1`) → añadir `quiet` y eliminar la consola serie del
GRUB → `update-grub` → reiniciar. Tras este cambio, el arranque se volvió
reproducible, con como máximo una advertencia RCU aislada que no escala a
panic.

### 8.2 Problemas de interpretación de comillas al automatizar la consola

Al automatizar comandos sobre la consola de la VM mediante
`VBoxManage keyboardputstring` (sin Guest Additions), se observó que los
caracteres `"` y `\` se corrompen o se pierden al ser tecleados. Solución
práctica: obtener una shell `root` con `sudo -S bash` (sin comillas) y, a
partir de ahí, usar únicamente comillas simples (`'...'`) cuando un comando
necesite espacios embebidos (por ejemplo, patrones de `sed`).

### 8.3 Credenciales de laboratorio

La contraseña SSH real del laboratorio nunca se incluyó en los scripts
publicados en este repositorio; `implementacion/scripts/sshx-deploy.ps1`
exige `LAB_SSH_USER`/`LAB_SSH_PASS` como variables de entorno en tiempo de
ejecución.
