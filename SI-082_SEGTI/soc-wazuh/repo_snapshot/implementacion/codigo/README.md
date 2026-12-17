# Código fuente

## Generación de los documentos del proyecto

- `build_informe.js` (Node.js + librería `docx`) — genera el informe principal
  (`investigacion/informe.docx`), incluyendo la carátula EPIS/APA7 y el
  Anexo A con las 48 figuras de evidencia. Uso:
  `node build_informe.js <salida.docx> <logo.png>`
- `anexos_data.js` — lista de 48 capturas (`implementacion/evidencias/`) con
  su descripción, consumida por `build_informe.js` para generar el Anexo A.
- `build_matriz.py` (openpyxl) — genera `investigacion/matriz_revision.xlsx`
  con el formato de columnas y estilo de la matriz de revisión de literatura.
- `build_diagram.py` (matplotlib) — genera el diagrama de red
  (`diseno/diagramas/diagrama_red.png`) a partir de la arquitectura descrita
  en `diseno/arquitectura/`.
- `build_pptx.js` (Node.js + `pptxgenjs`, con iconos renderizados vía
  `react-icons` + `sharp`) — genera `presentacion/presentacion.pptx`: mazo
  de 10 diapositivas con tema propio ("SOC Sentinel"), layouts variados
  (portada oscura, filas con icono, línea de tiempo numerada, tarjetas de
  comparación, cuadrícula 2×2, diagrama de flujo de causa raíz y cierre con
  conclusiones), incrustando el diagrama de red generado por
  `build_diagram.py`. Requiere `npm install pptxgenjs react-icons react
  react-dom sharp`. Uso: `node build_pptx.js <diagrama_red.png> <salida.pptx>`.
- `build_manuales.js` (Node.js + librería `docx`) + `upt_logo.png` +
  `capturas_manual/` — genera `manuales/tecnico/manual_tecnico.docx` y
  `manuales/usuario/manual_usuario.docx` siguiendo la plantilla institucional
  UPT (carátula con el sello oficial de la universidad, encabezados en color,
  bloques de código sombreados, recuadros "NOTA" y tablas con encabezado),
  replicando el formato de los manuales de referencia del curso Construcción
  de Software II. El manual de usuario incluye, paso a paso (numeración
  i/ii/iii), 6 capturas reales del dashboard del laboratorio
  (`capturas_manual/login.png`, `overview.png`, `agents.png`, `events.png`,
  `fim.png`, `sca.png`), tomadas sobre SIEM-WAZUH-POC (172.30.105.150) y
  recortadas para quitar el marco del navegador. Uso:
  `node build_manuales.js upt_logo.png <carpeta_salida> capturas_manual`.

## Integración y automatización

- `custom-telegram` / `custom-telegram.py` — **script real, en producción**,
  copiado directamente de `/var/ossec/integrations/` en el servidor
  SIEM-WAZUH-POC. Envía cada alerta con nivel ≥ 7 al chat de Telegram
  configurado en `ossec.conf` (bloque `<integration><name>custom-telegram`).
  El wrapper `custom-telegram` (shell) invoca a `custom-telegram.py` con el
  intérprete Python embebido de Wazuh. El token del bot y el `chat_id` NO
  están en este script: se inyectan en tiempo de ejecución desde
  `<hook_url>`/`<options>` en `ossec.conf`, por lo que el script en sí no
  contiene ningún secreto.
- `telegram_bot_interactivo.py` — **borrador de diseño, aún no desplegado en
  producción.** Implementa los comandos `/estado`, `/alertas`, `/fim` y
  `/ayuda` mediante *long polling*, ejecutándose como un proceso independiente
  al envío automático de alertas (`custom-telegram`, arriba), para no
  interferir con él. Pendiente: desplegarlo en el servidor SIEM y verificar
  en producción que ambos canales (alertas automáticas + comandos) coexisten
  sin conflicto.

Los scripts de despliegue del servidor (remediación de estabilidad, SSH)
están en `../scripts/`, y los fragmentos de configuración en
`../configuraciones/`.
