# Implementación de una Plataforma SIEM/XDR con Wazuh en 5 Nodos

Proyecto académico - Universidad Privada de Tacna · Facultad de Ingeniería · Escuela Profesional de Ingeniería de Sistemas · Sistemas Operativos II · 2026.

## Portal del proyecto

Publicar este repositorio con **GitHub Pages: `main` / `/(root)`**. El sitio está en [`index.html`](index.html), y los PDF descargables en [`docs/pdf/`](docs/pdf/).

## Estado verificado al 12 de diciembre de 2026

La consulta del Manager registró **cinco agentes activos de cinco** y un evento 501 por agente. Es un corte histórico del laboratorio. El identificador 000 corresponde al servidor local y queda fuera del recuento.

| Máquina | Sistema operativo | Región de Azure | Función | Despliegue | Agente | Última evidencia disponible por alcance | Observación |
|---|---|---|---|---|---|---|---|
| WAZUH-CENTRAL | Ubuntu 24.04 LTS | East US | Manager, Indexer, Dashboard y Filebeat | VM observada | Local 000 | [Figura 11](evidencias/instalacion-wazuh-central/11-servicios-identificados-y-escucha-tcp.png) · [Figura 74](evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Consulta central de inventario |
| WAZUH-NODO01 | Windows Server 2022 | East US | Endpoint 001 | VM observada | Instalado | [Figura 39](evidencias/pruebas/PR-05/39-reevaluacion-del-control-27003.png) · [Figura 74](evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Active en consulta individual. Dos paquetes inventariados |
| WAZUH-NODO02 | Ubuntu 24.04 | Central US | Endpoint 002 | VM observada | Instalado | [Figura 73](evidencias/pruebas/PR-04/73-correlacion-de-integridad-en-ubuntu.png) · [Figura 74](evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | SSH, FIM y evaluación CIS |
| WAZUH-NODO03 | AlmaLinux 9.9 | Central US | Endpoint 003 | VM observada | Instalado | [Figura 48](evidencias/agentes/nodo03-almalinux/48-comprobacion-sha-512-del-rpm.png) · [Figura 74](evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Suma del RPM comprobada después de instalar |
| WAZUH-NODO04 | Windows 11 Pro | Central US | Endpoint 004 | VM observada | Instalado | [Figura 66](evidencias/pruebas/defender/66-resultado-final-de-defender.png) · [Figura 74](evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Defender verificado localmente |
| WAZUH-NODO05 | Debian 12 | Mexico Central | Endpoint 005 | VM observada | Instalado | [Figura 58](evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Figura 74](evidencias/pruebas/PR-05/74-cobertura-del-inventario-de-software.png) | Pasó de Pending a Active en el corte central |

[Figura 58](evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Avance técnico](docs/avances/avance-implementacion-wazuh.md) · [Evidencias](evidencias/README.md) · [Bitácora](evidencias/bitacora.csv)

[Laboratorio editable](docs/laboratorios/LAB_WAZUH_5_NODOS.md) · [Versión web](laboratorio/index.html)

| Prueba | Equipo | Estado | Resultado | Evidencia |
|---|---|---|---|---|
| PR-01 | 001–005 | Ejecutada y validada | Cinco activos, cero desconectados y cinco eventos 501. Agentes v4.14.11. | [Figura 58](evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) · [Figura 78](evidencias/pruebas/PR-01/78-resumen-de-agentes-activos.png) · [Figura 79](evidencias/pruebas/PR-01/79-identidades-y-versiones-del-grupo.png) |
| PR-02 | 002 | Ejecutada con observaciones | Usuario inexistente desde 127.0.0.1 y regla 5710, nivel 5. | [Figura 80](evidencias/pruebas/PR-02/80-rechazo-ssh-en-ubuntu.png) · [Figura 81](evidencias/pruebas/PR-02/81-clasificacion-ssh-en-threat-hunting.png) |
| PR-03 | 001 | Ejecutada y validada | Dos filas 4625, regla 60122 de nivel 5 y tipo 3. | [Figura 82](evidencias/pruebas/PR-03/82-credenciales-ficticias-rechazadas.png) · [Figura 83](evidencias/pruebas/PR-03/83-eventos-de-red-en-windows.png) · [Figura 84](evidencias/pruebas/PR-03/84-tipo-de-inicio-de-sesion-y-canal.png) |
| PR-04 | 002 | Ejecutada y validada | Evento modified sobre /opt/wazuh-pr04/control-pr04.txt, regla 550 de nivel 7. | [Figura 85](evidencias/pruebas/PR-04/85-configuracion-de-syscheck-en-ubuntu.png) · [Figura 86](evidencias/pruebas/PR-04/86-cambio-del-archivo-de-control.png) · [Figura 87](evidencias/pruebas/PR-04/87-cambio-de-integridad-en-tiempo-real.png) |
| PR-05 | 002 | Ejecutada y validada | 279 controles, 114 aprobados, 123 fallidos y 42 no aplicables. Panel del 48 %. De 4824 registros, 30 críticos, 895 altos, 1332 medios, 300 bajos y 2267 pendientes de evaluación. | [Figura 88](evidencias/pruebas/PR-05/88-evaluacion-cis-de-ubuntu.png) · [Figura 89](evidencias/pruebas/PR-05/89-distribucion-por-severidad.png) · [Figura 90](evidencias/pruebas/PR-05/90-inventario-de-ubuntu.png) · [Figura 91](evidencias/pruebas/PR-05/91-identificador-y-paquete-del-kernel.png) · [Figura 92](evidencias/pruebas/PR-05/92-puntuacion-del-registro-seleccionado.png) |

Falta completar la evaluación TAM y actualizar el informe final, el IMRD, los manuales y la presentación tras la revisión del equipo. Los PDF históricos conservan su alcance original.

## Autores

Edinson Oscar Luna Peña; Diego Fabrizio Andia Navarro; María José Coaguila Cáceres; Victoria Lavarello Vidaurre; Oscar Salas Cordero; Gustavo Vargas Calizaya.

Docente: Dr. Renzo Taco Coayla.

## Contenido

- `docs/pdf/00_Caratula_Institucional_UPT.pdf`
- `docs/pdf/10_Expediente_Documental_Consolidado.pdf` (54 páginas; compilación de los PDF disponibles)
- `docs/pdf/01_Proyecto_Wazuh_SIEM_XDR.pdf`
- `docs/pdf/02_Articulo_Cientifico_IMRD.pdf`
- `docs/pdf/03_Manual_Despliegue_Azure_Wazuh.pdf`
- `docs/pdf/04_Manual_Usuario_Dashboard_Wazuh.pdf`
- `docs/pdf/05_Matriz_Pruebas_y_Evidencias.pdf`
- `docs/pdf/06_Factibilidad_Flujo_Caja.pdf`
- `docs/pdf/07_Presentacion_Wazuh_18_Diapositivas.pdf`
- `docs/pdf/08_Guion_Exposicion_Wazuh.pdf`
- `docs/pdf/09_Informe_Avance_Anterior.pdf`
- `evidencias/bitacora.csv`: resultados y límites del corte documentado.
- `scripts/`: utilidades de diagnóstico de solo lectura o estado local.
- `infra/azure/`: consideraciones de diseño y despliegue.

## Referencias oficiales

- [Arquitectura de Wazuh](https://documentation.wazuh.com/current/getting-started/architecture.html)
- [Instalación rápida de Wazuh](https://documentation.wazuh.com/current/quickstart.html)
- [GitHub Pages: publicar desde una rama](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Integridad académica

No subir datos personales sensibles, credenciales de Azure, contraseñas de Wazuh o llaves privadas. Las capturas de implementación deben proceder del laboratorio del grupo; nunca de un entorno recreado presentado como un resultado experimental.
