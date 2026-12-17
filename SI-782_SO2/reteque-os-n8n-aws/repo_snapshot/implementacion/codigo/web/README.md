# web: tienda de los clientes

Aplicación web que usan los clientes de Retequeños para ver la carta, armar su pedido y enviarlo.

## Tecnología

React 18, TypeScript, Vite y Tailwind CSS. Es un proyecto independiente: no necesita el servidor para compilarse.

## Qué contiene

| Ruta | Contenido |
|---|---|
| `src/pages/` | Páginas: inicio, tequeños, pizzas, pastelitos, bebidas, cremas, promociones y detalle de producto |
| `src/components/` | Carrito, catálogo, configurador de productos (tamaños, salsas y extras), diseño general y elementos de interfaz |
| `src/mobile/` | Vista pensada para el celular |
| `src/services/` | Llamadas a la API del servidor |
| `src/store/` | Estado del carrito |
| `src/data/` y `src/config/` | Catálogo local de respaldo, zonas de Tacna, datos del negocio y opciones activadas |
| `public/` | Imágenes de productos, promociones y el logo |
| `vercel.json` | Configuración para publicarla en Vercel |

## Cómo ejecutarla

Requiere Node.js 20 o superior.

```
npm install
npm run dev      # abre http://localhost:5173
npm run build    # genera la carpeta dist/
```

En producción la tienda la sirve el mismo servidor de la API desde la dirección principal del sistema. El precio y el total de cada pedido los calcula siempre el servidor, no esta aplicación.
