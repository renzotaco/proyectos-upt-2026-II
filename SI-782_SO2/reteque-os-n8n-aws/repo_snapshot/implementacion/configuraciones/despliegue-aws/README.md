# despliegue-aws: configuración del servidor

Archivos con los que se levanta el sistema en un servidor Ubuntu 24.04 (AWS EC2 `t3.small`: 2 vCPU, 2 GB de memoria).

| Archivo | Para qué sirve |
|---|---|
| `docker-compose.yml` | Define los 4 servicios: `api` (Node.js 22), `n8n`, `waha` (WhatsApp) y `caddy`, cada uno con su límite de memoria |
| `Caddyfile` | Caddy es la única puerta de entrada: obtiene los certificados HTTPS y reenvía cada dirección (`api.`, `n8n.` y `waha.`) a su servicio |
| `Dockerfile.api` | Imagen de la API |

Solo se abren los puertos 22 (SSH), 80 y 443. Los servicios internos no tienen puertos públicos.

Los scripts que usan estos archivos están en `../../scripts/despliegue-aws/`. Las claves van en un archivo `.env` que se crea en el servidor y no se publica. Procedimiento completo: manual de despliegue en `manuales/tecnico/`.
