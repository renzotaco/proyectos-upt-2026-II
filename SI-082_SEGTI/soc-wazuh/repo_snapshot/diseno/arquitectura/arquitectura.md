# Arquitectura de la solución

## 1. Visión general

El proyecto implementa un Centro de Operaciones de Seguridad (SOC) de alcance
reducido pero funcional, basado en Wazuh 4.14.10, sobre un laboratorio
virtualizado en VirtualBox. El objetivo arquitectónico es que un único
servidor centralice la recolección, correlación y alertamiento de eventos de
seguridad provenientes de agentes heterogéneos (Linux y Windows), y que el
alertamiento llegue al equipo del proyecto por un canal fuera de banda
(Telegram), sin depender de que alguien esté mirando el dashboard web.

Ver el diagrama de red en `../diagramas/diagrama_red.png`.

## 2. Componentes y responsabilidades

| Máquina | Rol | IP | Responsabilidad |
|---|---|---|---|
| **SIEM-WAZUH-POC** | Servidor central | 172.30.105.150 | `wazuh-manager` (recepción, decodificación y correlación de eventos vía reglas), `wazuh-indexer` (OpenSearch, almacenamiento e indexado), `wazuh-dashboard` (visualización HTTPS), integración `custom-telegram` (alertamiento push) |
| **CLIENTE2-LINUX-WEB** | Agente Linux — superficie web | 172.30.105.152 | Agente Wazuh + aplicación web monitoreada; es el objetivo de las pruebas de inyección SQL y XSS |
| **CLIENTE3-LINUX-ENDPOINT** | Agente Linux — endpoint genérico | 172.30.105.153 | Agente Wazuh con FIM y SCA por defecto, usado como línea base de comparación frente al agente Windows |
| **IIS (Windows Server)** | Agente Windows | 172.30.105.154 | Agente Wazuh + IIS + SQL Server (base `labiis`, sitio `Sitio3-DB`); punto de comparación de paridad SCA |
| **ATACANTE-POC** | Estación de pruebas | 172.30.105.151 | Origen controlado de la simulación de ataques SQLi/XSS, siempre contra máquinas del propio laboratorio |

Cada componente cumple una única responsabilidad (principio de separación de
funciones): el manager nunca almacena directamente los eventos (los pasa al
indexer), y el dashboard nunca escribe en el índice (solo lo consulta). Esto
permite escalar o reemplazar cada capa de forma independiente si el proyecto
creciera más allá del alcance del laboratorio.

## 3. Red e infraestructura

- Red host-only de VirtualBox `172.30.105.0/24`, completamente aislada de la
  red del equipo anfitrión y de Internet: ninguna VM del laboratorio tiene
  salida directa a redes externas, lo que satisface el requerimiento no
  funcional RNF1 (aislamiento) y reduce el riesgo de que una simulación de
  ataque salga accidentalmente del entorno de pruebas.
- Puertos de comunicación agente → manager: **1514/TCP** (envío de eventos,
  cifrado) y **1515/TCP** (registro/enrolamiento de agentes, solo durante el
  alta inicial). El dashboard se expone únicamente por **443/TCP** (HTTPS,
  certificado autofirmado en este entorno de laboratorio).
- Dimensionamiento del servidor: 6 GB de RAM y 4 vCPU asignados a
  `SIEM-WAZUH-POC`, con reloj de hardware **HPET** habilitado
  (`VBoxManage modifyvm SIEM-WAZUH-POC --hpet on`). Este dimensionamiento no
  fue arbitrario: durante el despliegue se identificó que un reloj de
  hardware inestable (TSC) y memoria insuficiente eran factores directos de
  los bloqueos del kernel documentados en el Anexo A del informe principal.

## 4. Flujo de datos

1. Un agente detecta un evento local (modificación de un archivo monitoreado,
   intento de autenticación fallido, patrón de ataque reflejado en los logs
   del servidor web, desviación de una política de configuración SCA).
2. El agente envía el evento cifrado al manager por el puerto 1514/TCP.
3. `wazuh-manager` decodifica el log (decoders), lo evalúa contra el árbol de
   reglas (rules) y, si corresponde, genera una alerta con un nivel de
   severidad (0–15).
4. La alerta se escribe en `wazuh-indexer` (OpenSearch) para su
   almacenamiento e indexado, y queda disponible para consulta en
   `wazuh-dashboard`.
5. Si el nivel de la alerta es igual o mayor al configurado en la
   integración (`<level>7</level>`), el manager invoca
   `implementacion/codigo/custom-telegram`, que publica el mensaje
   formateado (regla, agente, origen, fragmento de log) en el chat de
   Telegram del equipo — en paralelo a su almacenamiento en el índice, no en
   su reemplazo.
6. (Ampliación) El bot interactivo (`telegram_bot_interactivo.py`, en
   desarrollo) consulta el mismo backend de Wazuh mediante su API REST para
   responder comandos bajo demanda (`/estado`, `/alertas`, `/fim`), operando
   como un proceso independiente del flujo de notificación automática del
   paso 5, para no competir por el mismo token/polling.

## 5. Consideraciones de seguridad del propio diseño

- El token del bot de Telegram y el `chat_id` **no se versionan en texto
  plano**: se inyectan desde `<options>`/`<hook_url>` en `ossec.conf` (fuera
  del repositorio público) o desde variables de entorno
  (`TELEGRAM_BOT_TOKEN`) en el caso del bot interactivo.
- Las credenciales SSH de administración del laboratorio tampoco se
  versionan: `implementacion/scripts/sshx-deploy.ps1` fue deliberadamente
  reescrito para leer `LAB_SSH_USER`/`LAB_SSH_PASS` desde el entorno en vez
  de contener la contraseña real usada en el laboratorio.
- La estación `ATACANTE-POC` solo tiene visibilidad de red hacia las demás
  VMs del laboratorio (red host-only), de modo que la simulación de ataques
  no puede alcanzar, ni intencional ni accidentalmente, ningún sistema fuera
  del entorno de pruebas.

## 6. Decisiones de diseño y alternativas consideradas

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Un único nodo de indexer (sin clúster) | Clúster de 3 nodos OpenSearch | El alcance de laboratorio no justifica la complejidad operativa de un clúster; además, la inestabilidad del kernel observada ya era difícil de diagnosticar con un solo nodo |
| Alertamiento vía integración nativa (`custom-telegram`) en vez de un colector externo tipo Logstash/Fluentd hacia Telegram | Pipeline externo de notificación | Reduce superficie de componentes adicionales a mantener; Wazuh ya ofrece el mecanismo de integraciones como extensión soportada |
| Bot interactivo como proceso *independiente* del alertamiento automático | Reemplazar `custom-telegram` por el bot interactivo | Evita que un fallo o reinicio del bot interrumpa la notificación automática de alertas, que es el requisito más crítico (RF3) |
| Reloj HPET + eliminación de consola serie verbosa | Mantener el reloj TSC por defecto y aceptar los bloqueos | El diagnóstico (Anexo A) mostró que ambos factores eran causa raíz de los bloqueos del kernel; la alternativa de "aceptar los reinicios" no era compatible con RNF2 |

## 7. Limitaciones conocidas de esta arquitectura

- Al no existir un clúster de indexer, no hay alta disponibilidad: si
  `SIEM-WAZUH-POC` cae, se pierde tanto la correlación como el alertamiento
  hasta que el servicio se restablece.
- El certificado del dashboard es autofirmado (válido para un laboratorio
  cerrado, no para un despliegue productivo real).
- El bot interactivo, al estar aún en fase de borrador, no forma parte de la
  cadena de alertamiento crítico; su eventual caída no afecta a RF3.
