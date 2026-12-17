# app-android: aplicación Android

Aplicación nativa mínima (Java) que abre la tienda del negocio en un WebView y recibe notificaciones push de los pedidos. Paquete `pe.retequenos.app`.

## Qué contiene

| Ruta | Contenido |
|---|---|
| `AndroidManifest.xml`, `res/` | Manifiesto, íconos y recursos |
| `src/pe/retequenos/app/` | `MainActivity` (WebView) y la preparación de notificaciones |
| `push/java/...` | Registro del dispositivo y servicio de mensajes (Firebase Cloud Messaging) |
| `compilar-apk.sh` | Compilación directa con las herramientas del SDK |
| `compilar-apk-gradle.sh` | Compilación con Gradle (Gradle 9.3.1 y Android Gradle Plugin 9.1.0), que incluye las notificaciones |

## Resultado

La versión 1.1 se instala desde la dirección `/retequenos.apk` del servidor y se copia en `panel/retequenos.apk`.

## Cómo compilarla

Requiere el SDK de Android y Java. Desde esta carpeta: `bash compilar-apk-gradle.sh`. Las notificaciones requieren un proyecto de Firebase propio con su archivo de configuración, que no se publica.
