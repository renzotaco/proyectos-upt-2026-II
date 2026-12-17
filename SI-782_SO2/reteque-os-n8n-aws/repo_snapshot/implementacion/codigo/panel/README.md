# panel: administración, caja y cocina

Aplicación web (HTML y JavaScript, sin compilar) que usa el personal. También es la app móvil que se abre dentro del APK de Android.

## Qué contiene

| Ruta | Contenido |
|---|---|
| `admin.html` | Entrada del panel, en la dirección `/admin` del servidor |
| `js/admin/modules/` | Módulos: tablero de cocina (kanban), caja, catálogo, promociones y cupones, clientes, repartidores, reportes, historial, encuestas, usuarios y dashboard |
| `js/mobile/` | Tienda para el celular |
| `css/`, `img/`, `assets/` | Estilos e imágenes |
| `carta/carta-2026.pdf` | Carta del negocio |
| `sw.js`, `manifest.json` | Instalación como app y trabajo sin conexión |
| `retequenos.apk` | Aplicación Android lista para instalar |
| `vercel.json` | Configuración de publicación |

## Roles

- **Administrador:** catálogo, promociones, usuarios y reportes.
- **Caja:** acepta pedidos, verifica pagos y mueve el tablero de cocina.

Las contraseñas de las cuentas iniciales se definen por variables de entorno y no están en el repositorio. La validación y los precios los hace el servidor.
