# supabase: base de datos

Migraciones SQL de la base de datos PostgreSQL del sistema (Supabase). Se aplican en orden de fecha.

| Migración | Qué hace |
|---|---|
| `20261030000000_transactional_storage` | Almacenamiento transaccional y funciones de acceso desde el servidor |
| `20261030010000_catalog_config_import` | Importación del catálogo y de la configuración del negocio |
| `20261109000000_product_options` | Opciones de producto: tamaños, salsas y extras |
| `20261109010000_order_statuses` | Estados del pedido |
| `20261116000000_staff_user_update` | Actualización de usuarios del personal |
| `20261129000000_orders_customers_receipts` | Pedidos, clientes y comprobantes de pago |
| `20261130000000_whatsapp` | Datos de la conversación por WhatsApp |
| `20261201000000_receipt_reviews` | Revisión de comprobantes por caja |
| `20261202000000_push_devices` | Dispositivos para notificaciones push |

`config.toml` es la configuración del proyecto local de Supabase.

## Seguridad

Todas las tablas tienen seguridad a nivel de fila (RLS) activada y no hay políticas públicas: ningún cliente lee ni escribe datos directamente. Solo el servidor accede, con su clave secreta, que nunca se incluye en este repositorio.

## Cómo aplicarlas

Con la CLI de Supabase y un proyecto vinculado: `supabase db push`. El procedimiento completo está en el manual de despliegue (`manuales/tecnico/`).
