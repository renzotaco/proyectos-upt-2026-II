# Manual de usuario

Este manual está dirigido al equipo del proyecto y a cualquier usuario que
necesite operar el SOC día a día: consultar el estado de los agentes, revisar
alertas y entender qué hacer cuando llega una notificación. No requiere
conocimiento de la instalación interna del servidor (ver
`manuales/tecnico/` para eso).

## 1. Acceso al dashboard

1. Abrir `https://172.30.105.150` en el navegador (certificado autofirmado:
   aceptar la excepción de seguridad del navegador — es esperado en este
   entorno de laboratorio cerrado, no en un despliegue público).
2. Iniciar sesión con el usuario `admin` y la clave entregada por el
   administrador del laboratorio.
3. En el menú lateral:
   - **Security events** — alertas generadas por el manager.
   - **Integrity monitoring** — cambios de archivos detectados (FIM).
   - **SCA** — resultado de los escaneos de configuración de seguridad.
   - **Agents** — estado de conectividad de cada máquina monitoreada.

## 2. Consultar el estado de los agentes

- **Desde el dashboard:** módulo **Agents** → lista de las tres máquinas
  monitoreadas (`CLIENTE2-LINUX-WEB`, `CLIENTE3-LINUX-ENDPOINT`, el agente
  Windows de IIS) con su estado (`Active`/`Disconnected`/`Never connected`)
  y la fecha del último *keep-alive*.
- **Desde el bot de Telegram** (una vez desplegado el bot interactivo):
  comando `/estado`.
- Si un agente aparece como `Disconnected`, verificar primero que la VM
  correspondiente esté encendida y conectada a la red host-only
  `172.30.105.0/24` antes de reportarlo como un incidente de seguridad.

## 3. Consultar alertas recientes

- **Desde el dashboard:** módulo **Security events**, con filtros por nivel
  de severidad, agente de origen o rango de fechas. Cada alerta muestra la
  regla que la generó, su descripción y el log completo que la originó.
- **Desde el bot de Telegram:** comando `/alertas` (últimas alertas de
  severidad alta, nivel ≥ 10).
- **Desde el módulo Integrity monitoring:** para ver específicamente
  cambios de archivos, independientemente de su nivel de alerta.
- **Desde el módulo SCA:** para ver el detalle de cada control de
  configuración evaluado (cumple/no cumple) por agente.

## 4. Recibir notificaciones automáticas

No se requiere ninguna acción manual: toda alerta que supere el nivel 7
llega automáticamente al chat de Telegram del equipo (integración
`custom-telegram`), en paralelo a su registro en el dashboard. Este canal
automático es independiente del bot interactivo descrito más abajo: seguirá
funcionando aunque el bot interactivo esté detenido o aún no se haya
desplegado.

## 5. Comandos del bot interactivo de Telegram (ampliación)

| Comando | Qué hace | Ejemplo de uso |
|---|---|---|
| `/estado` | Lista los agentes y si están conectados | Antes de revisar una alerta, confirmar que el agente reportante está realmente activo |
| `/alertas` | Muestra las últimas alertas de severidad alta registradas | Revisión rápida sin necesidad de abrir el dashboard |
| `/fim` | Muestra los últimos cambios de integridad de archivos detectados | Verificar si un cambio reciente en un archivo crítico fue autorizado |
| `/ayuda` | Muestra la lista de comandos disponibles | Primera vez que se usa el bot |

Nota: a la fecha de esta versión del manual, el bot interactivo es un
borrador aún no desplegado en producción (ver
`implementacion/codigo/README.md`); estos comandos describen el
comportamiento previsto una vez completado su despliegue.

## 6. ¿Qué hacer ante una alerta?

1. Revisar el detalle de la alerta en el dashboard: regla, agente, nivel y
   descripción completa.
2. **Si es un hallazgo de integridad de archivos (FIM):** identificar el
   usuario/proceso responsable del cambio (campo *who-data*) y verificar si
   el cambio fue autorizado por el equipo. Si no lo fue, tratarlo como un
   posible incidente y documentarlo.
3. **Si es un hallazgo de ataque web (inyección SQL / XSS):** revisar el log
   del servidor web/aplicación correspondiente en `CLIENTE2-LINUX-WEB`,
   confirmar si el payload corresponde a una prueba planificada del equipo
   (ver `diseno/plan_pruebas/`) o a tráfico no esperado, y documentar el
   incidente en cualquiera de los dos casos.
4. **Si es un hallazgo de SCA (configuración de seguridad):** revisar el
   control específico que falló en el módulo **SCA**, su justificación y
   evaluar si corresponde corregir la configuración del sistema evaluado.
5. En todos los casos, no cerrar una alerta sin dejar constancia de la
   acción tomada (autorizada / incidente real / falso positivo), para
   mantener la trazabilidad del SOC.

## 7. Preguntas frecuentes

- **¿Por qué no me llega la notificación de Telegram si veo la alerta en el
  dashboard?** Verificar que el nivel de la alerta sea igual o mayor a 7
  (umbral configurado en la integración); alertas de nivel menor se
  registran igualmente en el dashboard pero no se reenvían por Telegram.
- **¿Puedo forzar un nuevo escaneo de configuración (SCA) sin esperar las
  12 horas configuradas?** Sí, mediante la API de Wazuh o reiniciando el
  servicio del agente correspondiente (ver `diseno/plan_pruebas/`, caso
  SCA-03).
- **¿Qué hago si el certificado del dashboard muestra una advertencia en el
  navegador?** Es esperado en este laboratorio (certificado autofirmado);
  aceptar la excepción solo cuando se accede desde la red del laboratorio.
