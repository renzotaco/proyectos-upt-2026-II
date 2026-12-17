# Proyecto Final — Unidad III: Implementación y Puesta en Producción de un SOC con Wazuh

Universidad Privada de Tacna — Escuela Profesional de Ingeniería de Sistemas
Curso: Seguridad de Tecnologías de Información
Ciclo académico: 2026-II
Integrantes:
- Vargas Gutiérrez, Angel José — Código 
- Anampa Pancca, David Jordan — Código 
- Salas Jimenez, Walter Emmanuel — Código 

Sitio web del proyecto (GitHub Pages): https://angelvargasgutierrez.github.io/wazuh-soc-proyecto-final/

## Estructura del repositorio

```
Proyecto_Final/
│
├── investigacion/
│   ├── informe.pdf / informe.docx   — informe principal (EPIS, APA7)
│   ├── articulos/                   — fuentes y artículos revisados
│   └── matriz_revision.xlsx         — matriz de revisión de literatura
│
├── diseno/
│   ├── arquitectura/                — arquitectura de la solución
│   ├── diagramas/                   — diagrama de red del laboratorio
│   ├── requerimientos/              — requerimientos del proyecto
│   └── plan_pruebas/                — plan de pruebas (FIM, SCA, SQLi/XSS, bot)
│
├── implementacion/
│   ├── codigo/                      — scripts propios (integración Telegram, automatización)
│   ├── scripts/                     — scripts de despliegue y remediación del servidor
│   ├── configuraciones/             — fragmentos de configuración (ossec.conf, GRUB)
│   └── evidencias/                  — capturas de pantalla del despliegue y diagnóstico (48)
│
├── manuales/
│   ├── usuario/                     — manual de usuario
│   └── tecnico/                     — manual técnico / de despliegue
│
├── presentacion/                    — presentación ejecutiva del proyecto
│
├── docs/                            — copia de los archivos que publica la web (GitHub Pages)
├── index.html                       — sitio web del proyecto (Bootstrap)
├── README.md
│
└── laboratorios/                    — informes de los demás laboratorios del curso (no la teoría),
    └── Angel Jose Vargas Gutierrez/     organizados en unidad-1/, unidad-2/ y unidad-3/ (ver laboratorios/README.md)
```

## Estado del proyecto

| Requerimiento | Estado |
|---|---|
| Despliegue Wazuh (manager/indexer/dashboard) | Completo |
| FIM — 5 criterios, 4 sistemas | Completo |
| Paridad SCA Windows–Linux | Completado (score real: 45% Linux CIS Debian / 21% Windows CIS Server 2019) |
| Simulación SQLi / XSS | Completado (6/6 casos ejecutados; 3/6 no detectados por el ruleset por defecto, hallazgo documentado) |
| Bot interactivo de Telegram | Completado (desplegado como servicio systemd, comandos y botones funcionando) |

Ver `investigacion/informe.pdf` para el detalle completo, metodología y evidencia.
