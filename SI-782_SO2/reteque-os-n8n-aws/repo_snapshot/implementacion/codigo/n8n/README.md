# n8n: flujos de automatización

Tres flujos listos para importar en n8n (versión 2.49.8). Ninguno guarda claves: usan las variables de entorno `RTQ_API_URL` y `RTQ_N8N_TOKEN` del servidor n8n.

| Flujo | Nodos | Qué hace |
|---|---|---|
| `whatsapp-pedidos.workflow.json` | 22 | Recibe el evento del servidor, comprueba el token, conversa con la IA y envía la respuesta por WhatsApp; si la IA o el envío fallan, avisa al operador |
| `despacho-motorizado.workflow.json` | 15 | Espera un plazo a que un motorizado tome el pedido; si nadie lo toma, avisa al operador y vuelve a esperar antes de una segunda alerta |
| `aviso-errores.workflow.json` | 3 | Flujo de error: avisa al operador si otro flujo falla |

Los tres se llaman al servidor con la cabecera `x-rtq-token`. Se reintentan solo los errores del servidor (5xx), nunca los de datos, y cada mensaje lleva una clave de idempotencia para no duplicar pedidos.

## Cómo se generan

Los archivos `generar-*.js` producen los JSON y `lib.js` reúne las piezas comunes. Para regenerarlos: `node generar-whatsapp-pedidos.js` (y los otros dos).

## Cómo importarlos

En n8n: Workflows, Import from file. Luego definir las variables de entorno y publicar los flujos. En la última revisión (10 de diciembre de 2026) hubo 25 ejecuciones, ninguna fallida.
