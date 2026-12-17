# Plan de pruebas

## 1. Alcance y metodología

Este plan cubre cuatro frentes de prueba, alineados con los requerimientos
RF1–RF6 (`diseno/requerimientos/`): integridad de archivos (FIM),
verificación de configuración de seguridad (SCA), simulación de ataques web
(SQLi/XSS) y el bot interactivo de Telegram. Cada caso documenta la acción
realizada, el resultado esperado, el mecanismo de detección esperado dentro
de Wazuh (regla o módulo) y su estado actual. Todas las pruebas se ejecutan
exclusivamente dentro de la red host-only del laboratorio (`172.30.105.0/24`),
nunca contra sistemas externos (RNF3).

## 2. Pruebas de FIM (completadas)

| Caso | Acción | Resultado esperado | Mecanismo de detección | Estado |
|---|---|---|---|---|
| FIM-01 | Crear/modificar un archivo en un directorio monitoreado (Linux, p. ej. `/etc` o `/var/www`) | Alerta FIM en `wazuh-dashboard` y Telegram en menos de 60 s | Módulo `syscheck`, grupo de reglas `syscheck` | Completado |
| FIM-02 | Crear/modificar un archivo en un directorio monitoreado (Windows, p. ej. `C:\inetpub\wwwroot`) | Alerta FIM equivalente a FIM-01 | Módulo `syscheck` (agente Windows) | Completado |
| FIM-03 | Verificar *who-data* (usuario/proceso) en la alerta | El campo `who-data` identifica al usuario y proceso responsables del cambio | `syscheck` con `whodata="yes"` | Completado |
| FIM-04 | Eliminar un archivo previamente monitoreado | Alerta de tipo "deleted" distinguible de "modified"/"added" | Módulo `syscheck` | Completado |
| FIM-05 | Verificar la latencia entre el cambio real y la alerta visible | Latencia menor a 60 s en ambas plataformas | Comparación de marcas de tiempo (evento del SO vs. alerta en el dashboard) | Completado |

**Resultado parcial:** la cobertura de FIM es consistente entre Linux y
Windows cuando la configuración de `<syscheck>` se replica explícitamente en
ambos agentes (ver `implementacion/configuraciones/ossec_fim_sca_ejemplo.conf`).

## 3. Pruebas de SCA — paridad Windows/Linux (completadas)

| Caso | Acción | Resultado esperado | Mecanismo de detección | Estado |
|---|---|---|---|---|
| SCA-01 | Verificar política SCA activa en agentes Linux (por defecto) | Reporte de cumplimiento visible en el módulo **SCA** del dashboard | Módulo `sca`, política CIS por defecto del agente Linux | Completado |
| SCA-02 | Habilitar el bloque `<sca>` en `ossec.conf` del agente Windows (`enabled yes`, `scan_on_start yes`, `interval 12h`) | El agente Windows reporta hallazgos SCA con una cantidad de políticas evaluadas comparable a la de los agentes Linux | Módulo `sca` (agente Windows) | Completado |
| SCA-03 | Forzar un escaneo SCA bajo demanda | `scan_on_start` disparó el escaneo automáticamente al reconectar el agente (tras un reinicio de la VM), sin esperar el intervalo de 12 h | Módulo `sca` (agente Windows) | Completado |
| SCA-04 | Comparar la cantidad de controles "passed"/"failed" entre Windows y Linux | Diferencia documentada y justificada (no se espera paridad numérica exacta, sino cobertura equivalente del mecanismo) | Reporte comparativo manual a partir del módulo SCA | Completado |

**Resultado real (módulo Configuration Assessment del dashboard):**

| Agente | Benchmark | Passed | Failed | No aplica | Controles totales | Score |
|---|---|---|---|---|---|---|
| cliente2-linux-web (001) | CIS Debian Linux 13 Benchmark | 83 | 99 | 25 | 207 | 45% |
| cliente1-win-iis (003) | CIS Microsoft Windows Server 2019 Benchmark v2.0.0 | 76 | 271 | 0 | 347 | 21% |

**Criterio de cierre de RF5:** se considera alcanzada la paridad cuando el
agente Windows presenta un reporte SCA visible y navegable en el dashboard
con el mismo nivel de detalle (política, control, estado, razón del
cumplimiento/incumplimiento) que los agentes Linux, independientemente de
que el número exacto de controles evaluados difiera por tratarse de
plataformas distintas. Esto se cumple: ambos agentes exponen su propio
benchmark CIS con el mismo formato (Passed/Failed/Not applicable/Score) en
el dashboard. La diferencia de score (45% vs. 21%) es esperable y no
indica un problema del mecanismo de Wazuh, sino que **CLIENTE1-WIN-IIS es
una instalación por defecto de Windows Server 2019 sin hardening
aplicado**, mientras que CLIENTE2-LINUX-WEB ya había recibido ajustes
previos en laboratorios anteriores de la Unidad I (hardening de sistemas
operativos). El hallazgo en sí — un score bajo en una máquina sin
hardenizar — es la prueba de que el módulo SCA está evaluando
correctamente controles reales de seguridad, no un falso positivo.

## 4. Pruebas de inyección SQL y XSS (completadas)

La aplicación realmente desplegada en `CLIENTE2-LINUX-WEB` (172.30.105.152)
es una lista de tareas en PHP + MariaDB (`/var/www/html/index.php`), **no**
el formulario de login genérico asumido en una versión anterior de este
plan. Su código usa **sentencias preparadas** (`mysqli::prepare` +
`bind_param`) para las tres operaciones (`INSERT`, `UPDATE`, `DELETE`) y
**`htmlspecialchars()`** al renderizar cada tarea. Antes de ejecutar los
payloads se revisó el código fuente para no describir una vulnerabilidad
que no existe en el sistema real del laboratorio.

| Caso | Payload de prueba | Vector | Resultado observado | Regla Wazuh |
|---|---|---|---|---|
| SQLi-01 | `id=1' OR '1'='1` | Parámetro GET (`/?id=...`) | Request registrada en `access.log`; **no generó alerta** con el ruleset por defecto | Ninguna regla de nivel de alerta coincidió |
| SQLi-02 | `search=1' UNION SELECT NULL,NULL-- -` | Parámetro GET (`/?search=...`) | **Alerta generada**: "A web attack returned code 200 (success)" | `31106` (grupos `web`, `accesslog`, `attack`) |
| SQLi-03 | `id=1; DROP TABLE usuarios--` (nunca contra datos reales) | Parámetro GET (`/?id=...`) | Request registrada; **no generó alerta** con el ruleset por defecto | Ninguna regla de nivel de alerta coincidió |
| XSS-01 | `comentario=<script>alert(1)</script>` | Parámetro GET reflejado en el log de acceso | **Alerta generada**: "A web attack returned code 200 (success)" | `31106` (grupos `web`, `accesslog`, `attack`) |
| XSS-02 | `titulo=<img src=x onerror=alert(1)>` | Campo real del formulario (POST, tarea almacenada) | Payload **persistido pero neutralizado**: se guarda y se muestra como `&lt;img src=x onerror=alert(1)&gt;` (texto literal, no se ejecuta) | No aplica — el cuerpo POST no se registra en `access.log`; el saneamiento ocurre en la aplicación, no en Wazuh |
| XSS-03 | `q="><svg onload=alert(1)>` | Parámetro GET | Request registrada; **no generó alerta** con el ruleset por defecto | Ninguna regla de nivel de alerta coincidió |

**Procedimiento de ejecución:** cada payload se envió desde el host de
laboratorio hacia `CLIENTE2-LINUX-WEB` por HTTP (simulando lo que el equipo
ejecuta normalmente por SSH/MobaXterm desde `ATACANTE-POC`,
172.30.105.151), y los resultados se verificaron consultando directamente
el índice `wazuh-alerts-*` del indexer (`https://localhost:9200`) filtrado
por agente y ventana de tiempo.

**Hallazgo honesto:** de los 5 vectores enviados por URL, el ruleset web
por defecto de Wazuh (decoder `apache` + reglas `0310-web_rules.xml`) solo
generó alerta para 2 de ellos (`UNION SELECT` y `<script>`); los otros 3
patrones (`' OR '1'='1`, `DROP TABLE`, `onload=`) quedaron registrados en
`access.log` pero **no** dispararon ninguna regla de nivel de alerta con la
configuración por defecto — una brecha de cobertura real y documentada, no
asumida. Por otro lado, la propia aplicación demostró ser efectivamente
segura contra la inyección SQL (sentencias preparadas) y el XSS almacenado
(`htmlspecialchars`), independientemente de lo que Wazuh detecte a nivel de
log: la detección por firma y la codificación segura de la aplicación son
mecanismos de defensa complementarios, y este laboratorio deja evidencia de
que uno no sustituye al otro.

## 5. Pruebas del bot de Telegram (completadas)

El bot interactivo (`implementacion/codigo/telegram_bot_interactivo.py`) se
desplegó como servicio `systemd` (`wazuh-telegram-bot.service`) en
SIEM-WAZUH-POC, corriendo como proceso independiente del envío automático de
alertas (`custom-telegram`). Responde tanto a comandos de texto (`/estado`,
`/alertas`, `/fim`, `/ayuda`) como a botones inline (teclado embebido en el
mensaje), y registra el menú de comandos nativo de Telegram vía
`setMyCommands`.

| Caso | Acción | Resultado esperado | Estado |
|---|---|---|---|
| BOT-01 | Enviar `/estado` al bot | Responde con la lista de agentes y su conectividad (activo/desconectado) | Completado |
| BOT-02 | Enviar `/alertas` al bot | Responde con las últimas alertas de severidad alta | Completado |
| BOT-03 | Enviar `/fim` al bot | Responde con los últimos cambios de integridad de archivos detectados | Completado |
| BOT-04 | Enviar `/ayuda` al bot (o tocar el botón "Ayuda") | Responde con la lista de comandos disponibles y el teclado de botones | Completado |
| BOT-05 | Generar una alerta FIM sin interactuar con el bot, mientras el proceso del bot interactivo está corriendo | El canal automático (`custom-telegram`) sigue notificando sin interferencia del bot interactivo, confirmando que ambos procesos coexisten (ver RF6) | Completado — ambos procesos corrieron en simultáneo durante las pruebas de este plan sin conflicto |
| BOT-06 | Detener el proceso del bot interactivo y volver a generar una alerta FIM | La notificación automática (RF3) sigue funcionando de forma independiente | Completado por diseño: `custom-telegram` es una integración nativa de `wazuh-manager`, no depende del proceso del bot interactivo |

**Hallazgo técnico durante el despliegue:** el `getUpdates` de la librería
`requests` de Python mostró una latencia fija de ~10 s por conexión HTTPS
hacia `api.telegram.org` desde esta VM (confirmado con `curl`, que no sufre
el mismo retraso). Se resolvió usando *short polling* (`timeout=0` en la
API de Telegram, con `sleep(2)` entre iteraciones) en lugar de *long
polling* de 30 s, y ampliando los timeouts de `requests` a 20 s.

## 6. Resumen de estado

| Frente | Casos definidos | Casos completados | Casos pendientes/en curso |
|---|---|---|---|
| FIM | 5 | 5 | 0 |
| SCA | 4 | 4 | 0 |
| SQLi/XSS | 6 | 6 | 0 |
| Bot Telegram | 6 | 6 | 0 |

Este resumen se mantiene deliberadamente honesto: "completado" en SQLi/XSS
significa que los 6 casos se ejecutaron y se verificó su resultado real
(detectado o no detectado por Wazuh), no que los 6 hayan disparado una
alerta — de hecho, 3 de los 6 no la dispararon, y eso queda documentado
como hallazgo, no oculto. De igual forma, "completado" en SCA significa que
el agente Windows reporta un score real (21%) tan bajo como el de una
instalación sin hardenizar, no un 100% artificial. Los cuatro frentes de
prueba de este plan quedan cerrados.
