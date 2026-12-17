# api: servidor

Servidor Node.js sin dependencias externas. Atiende la tienda, el panel, la API REST, el agente de IA de WhatsApp, el despacho al motorizado y las notificaciones push.

## Qué contiene

| Ruta | Contenido |
|---|---|
| `server.js` | Punto de entrada |
| `backend/routes/` | 13 grupos de rutas: autenticación, pedidos, caja, catálogo, configuración, clientes, comprobantes, reportes, despacho, WhatsApp, push, usuarios y archivos públicos |
| `backend/repositories/` | Acceso a datos: archivos JSON (modo local) o PostgreSQL/Supabase, intercambiables |
| `backend/pricing.js` | Cálculo de precios y totales en el servidor |
| `backend/idempotency.js`, `rate-limit.js`, `sanitize.js` | Evitan pedidos duplicados, limitan el abuso y limpian los datos recibidos |
| `backend/agent.js`, `ai.js`, `whatsapp.js` | Agente de IA (DeepSeek) y conexión con WhatsApp (WAHA) |
| `backend/dispatch.js`, `fcm.js` | Despacho con n8n y notificaciones push |
| `migrate-json-to-postgres.js` | Pasa los datos del modo local a PostgreSQL |
| `ai-probar.js`, `ai-estimar.js` | Prueba y estimación de costo de la IA |

## Cómo ejecutarlo

Este servidor espera el árbol original del proyecto, donde esta carpeta se llama `tools/` (repositorio https://github.com/miltom123/RETEQUE-OS, rama `despliegue-aws`):

```
node tools/server.js --port 3000
```

Requiere Node.js 20 o superior. En modo local guarda los datos en archivos y no necesita Supabase. Las variables de entorno están descritas en `.env.example` del repositorio original.
