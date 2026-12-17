# Pruebas automatizadas

28 archivos `test-*.js` en Node.js, sin dependencias externas. La mayoría no necesita internet ni claves: usan datos propios o simulan los servicios de fuera (IA, WhatsApp, base de datos).

## Qué comprueban

| Área | Archivos |
|---|---|
| Sistema completo | `test-system` (agrupa 21 pruebas) |
| Servidor y acceso | `test-backend`, `test-access`, `test-sesiones`, `test-initial-staff` |
| Precios y pedidos | `test-pricing`, `test-web-orders`, `test-requirements` |
| Reportes y datos | `test-reports`, `test-storage`, `test-migration`, `test-postgres`, `test-supabase` |
| WhatsApp, IA y despacho | `test-ia-respaldo`, `test-ai`, `test-despacho`, `test-waha-internal-token`, `test-waha-timestamp` |
| Notificaciones | `test-push` |
| Interfaz | `test-mobile-frontend`, `test-updated-frontend`, `test-static`, `test-capturas` |
| Integración | `test-integracion` |

## Resultado

Las 20 baterías de la ejecución del 10 de diciembre de 2026 terminaron con código de salida 0 (`test-system`: 21/21). Más de 1.300 aserciones en total. La salida de cada una está en `../salidas_de_pruebas/`.

## Cómo ejecutarlas

Las pruebas esperan el árbol original del proyecto (carpeta `tools/` del repositorio https://github.com/miltom123/RETEQUE-OS, rama `despliegue-aws`):

```
node tools/test-system.js
node tools/test-pricing.js
```

En Windows, `Ejecutar pruebas.cmd` lanza toda la batería.
