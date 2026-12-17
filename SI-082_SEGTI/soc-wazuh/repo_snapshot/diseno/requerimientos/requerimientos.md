# Requerimientos del proyecto

## 1. Contexto

Los requerimientos funcionales RF1–RF3 provienen de los laboratorios previos
de la Unidad III (despliegue de Wazuh, FIM y alertamiento básico). Los
requerimientos RF4–RF6 son la ampliación solicitada explícitamente por el
docente para este proyecto final, orientada a validar que la plataforma
detecta ataques reales y que su cobertura es homogénea entre sistemas
operativos.

## 2. Requerimientos funcionales (base, heredados de los laboratorios previos)

| ID | Descripción | Criterio de aceptación |
|---|---|---|
| RF1 | Monitorear en tiempo real la integridad de archivos (FIM) en los agentes Linux y Windows | Una modificación, creación o eliminación en un directorio monitoreado genera una alerta visible en `wazuh-dashboard` en menos de 60 s (`scan_on_start` + `realtime`/`whodata`, según plataforma) |
| RF2 | Correlacionar eventos de seguridad y generar alertas visibles en `wazuh-dashboard` | Toda alerta incluye regla, nivel, agente de origen y marca de tiempo consultables desde el módulo **Security events** |
| RF3 | Notificar alertas relevantes de forma automática a un canal de Telegram | Toda alerta con nivel ≥ 7 llega al chat de Telegram del equipo sin intervención manual, en paralelo a su registro en el dashboard |

## 3. Requerimientos funcionales (ampliación solicitada por el docente)

| ID | Descripción | Criterio de aceptación |
|---|---|---|
| RF4 | Simular ataques de inyección SQL y XSS contra los formularios de la aplicación web monitoreada y verificar su detección | Cada payload de prueba (ver `diseno/plan_pruebas/`) queda registrado en los logs del servidor web/aplicación y genera una alerta correlacionada en Wazuh, con evidencia capturada |
| RF5 | Alcanzar paridad de verificación de configuración de seguridad (SCA) entre el agente Windows y los agentes Linux | El agente Windows reporta un escaneo SCA con el mismo mecanismo (`<sca>` en `ossec.conf`) y una cantidad de políticas evaluadas comparable a la de los agentes Linux, visible en el módulo **SCA** del dashboard |
| RF6 | Ampliar el bot de Telegram de un canal de alertas pasivo a un bot interactivo con comandos (estado de agentes, últimas alertas, cambios FIM), sin eliminar la notificación automática existente | Los comandos `/estado`, `/alertas`, `/fim` y `/ayuda` responden correctamente y la notificación automática (RF3) sigue funcionando sin interrupción mientras el bot interactivo está activo |

## 4. Requerimientos no funcionales

| ID | Descripción | Verificación |
|---|---|---|
| RNF1 | La red de laboratorio debe permanecer aislada de la red del equipo anfitrión (host-only) | Configuración de red host-only de VirtualBox; ninguna VM tiene adaptador puente/NAT hacia Internet |
| RNF2 | El servidor SIEM debe sostener la carga de arranque del indexador sin bloqueos del sistema operativo invitado | Arranque limpio y repetible del stack (`wazuh-manager`, `wazuh-indexer`, `wazuh-dashboard`) tras aplicar HPET + `io_uring_disabled=1` + eliminación de la consola serie — ver Anexo A del informe |
| RNF3 | Toda simulación de ataque debe ejecutarse únicamente contra la infraestructura propia del laboratorio | `ATACANTE-POC` solo tiene conectividad de red hacia IPs del rango `172.30.105.0/24` |
| RNF4 | Las credenciales y tokens usados en el laboratorio no deben versionarse en el repositorio público | Revisión manual de cada script antes de su publicación (`sshx-deploy.ps1` parametrizado; `custom-telegram.py` sin token embebido) |
| RNF5 | La documentación del proyecto debe permitir reproducir el despliegue sin acceso al autor original | `manuales/tecnico/manual_tecnico.pdf` detalla cada paso de instalación, registro de agentes y remediación conocida |

## 5. Restricciones

- El laboratorio se ejecuta íntegramente sobre VirtualBox en un único equipo
  anfitrión, por lo que el dimensionamiento de RAM/vCPU de cada VM está
  limitado por los recursos de ese equipo, no por una arquitectura de
  producción real.
- El alcance de la paridad SCA (RF5) se limita a los módulos de verificación
  de configuración nativos de Wazuh; no incluye herramientas externas de
  cumplimiento (p. ej. OpenSCAP) fuera del motor SCA del propio agente.

## 6. Trazabilidad completa

| Requerimiento | Diseño | Implementación | Evidencia |
|---|---|---|---|
| RF1 | `diseno/arquitectura/` (§4 flujo de datos) | `implementacion/configuraciones/ossec_fim_sca_ejemplo.conf` (bloque `<syscheck>`) | `implementacion/evidencias/`, Anexo A del informe |
| RF2 | `diseno/arquitectura/` | Reglas y decoders por defecto de Wazuh 4.14.10 | `implementacion/evidencias/`, Anexo A del informe |
| RF3 | `diseno/arquitectura/` (§4, paso 5) | `implementacion/codigo/custom-telegram`, `custom-telegram.py` | Anexo A del informe (capturas de la notificación recibida) |
| RF4 | `diseno/plan_pruebas/` (§3) | Payloads de prueba contra `CLIENTE2-LINUX-WEB` desde `ATACANTE-POC` | Pendiente de cierre — ver estado en `diseno/plan_pruebas/` |
| RF5 | `diseno/plan_pruebas/` (§2) | `implementacion/configuraciones/ossec_fim_sca_ejemplo.conf` (bloque `<sca>`) | Pendiente de cierre — ver estado en `diseno/plan_pruebas/` |
| RF6 | `diseno/arquitectura/` (§4, paso 6) | `implementacion/codigo/telegram_bot_interactivo.py` (borrador) | Pendiente de despliegue en producción |
| RNF1, RNF3 | `diseno/arquitectura/` (§3, §5) | Configuración de red host-only de VirtualBox | — |
| RNF2 | `diseno/arquitectura/` (§3) | `implementacion/scripts/fix_estabilidad_siem.sh` | Anexo A del informe |
| RNF4 | `diseno/arquitectura/` (§5) | `implementacion/scripts/sshx-deploy.ps1`, `implementacion/codigo/custom-telegram.py` | Revisión de código en este repositorio |
| RNF5 | — | `manuales/tecnico/manual_tecnico.pdf` | — |
