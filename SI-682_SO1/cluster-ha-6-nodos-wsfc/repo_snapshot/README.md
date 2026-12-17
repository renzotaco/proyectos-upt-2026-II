# Clúster de alta disponibilidad de seis nodos con Windows Server 2022

Proyecto del curso **Sistemas Operativos I**, Universidad Privada de Tacna, Escuela Profesional de Ingeniería de Sistemas, ciclo 2026-II.
Docente: Ing. Renzo Taco Coayla.

**Sitio del proyecto:** https://adriansalasepis.github.io/Clustering---6-Nodos/

## Descripción

Clúster de conmutación por error (Windows Server Failover Clustering) de seis nodos para una municipalidad distrital de Tacna. Cada nodo aloja un servicio (archivos, trámite documentario, base de datos, intranet, DHCP e impresión) y otro lo reemplaza si falla. Se construyó con once máquinas virtuales de Hyper-V en un servidor de Azure.

La municipalidad es un caso de estudio: su nombre se reserva y todos los usuarios y expedientes son ficticios.

## Entregables

| Unidad | Entregable | Ubicación |
|---|---|---|
| I | Informe de revisión bibliográfica, antecedentes y tecnologías | [investigacion/informe.pdf](investigacion/informe.pdf) |
| I | Matriz de análisis de fuentes | [investigacion/matriz_revision.xlsx](investigacion/matriz_revision.xlsx) |
| I | Artículos y bibliografía en APA 7 | [investigacion/articulos](investigacion/articulos) y [lista de referencias](https://adriansalasepis.github.io/Clustering---6-Nodos/web/fuentes.html) |
| II | Documento de diseño | [diseno/Documento_Tecnico_Cluster_6_Nodos_II_Unidad.pdf](diseno/Documento_Tecnico_Cluster_6_Nodos_II_Unidad.pdf) |
| II | Requerimientos, arquitectura y red | [requerimientos](diseno/requerimientos) y [arquitectura](diseno/arquitectura) |
| II | Diagramas de arquitectura, red, despliegue y seguridad | [diseno/diagramas](diseno/diagramas) |
| II | Diseño de seguridad | [diseno/seguridad](diseno/seguridad) |
| II | Plan de implementación y plan de pruebas | [plan_implementacion](diseno/plan_implementacion) y [plan_pruebas](diseno/plan_pruebas) |
| III | Código fuente | [implementacion/codigo](implementacion/codigo) |
| III | Scripts | [implementacion/scripts](implementacion/scripts) |
| III | Máquinas virtuales y configuraciones | [implementacion/configuraciones](implementacion/configuraciones) |
| III | Evidencias de las pruebas | [implementacion/evidencias](implementacion/evidencias) |
| III | Informe final y artículo IMRD | [implementacion/documentos](implementacion/documentos) |
| III | Manual técnico y manual de usuario | [manuales/tecnico](manuales/tecnico) y [manuales/usuario](manuales/usuario) |
| III | Video demostrativo | [implementacion/video](implementacion/video) |
| III | Presentación final | [presentacion](presentacion) |

## Estructura

```text
├── investigacion/        Unidad I
│   ├── informe.pdf
│   ├── matriz_revision.xlsx
│   └── articulos/
├── diseno/               Unidad II
│   ├── arquitectura/
│   ├── diagramas/
│   ├── requerimientos/
│   ├── seguridad/
│   ├── plan_implementacion/
│   ├── plan_pruebas/
│   ├── presentacion/
│   └── prototipo/
├── implementacion/       Unidad III
│   ├── codigo/
│   ├── scripts/
│   ├── configuraciones/
│   ├── evidencias/
│   ├── documentos/
│   └── video/
├── manuales/
│   ├── usuario/
│   └── tecnico/
├── presentacion/
├── index.html, web/      Sitio web
└── README.md
```

## Resultados

- 14 de 14 pruebas cumplidas.
- En 18 cortes de energía, el corte más largo de un servicio fue de 100,1 s (meta: 120 s).
- Los traslados planificados interrumpieron cada servicio 25,7 s como máximo.
- El sistema de trámite respondió en 215 ms o menos con 50 usuarios simulados.
- No se demostró la disponibilidad de 99,5 %, que exige medir durante un mes.

## Uso

El [manual técnico](manuales/tecnico/Manual_de_Despliegue.pdf) explica en qué orden ejecutar los scripts. Estos no contienen contraseñas: las leen de un archivo local que cada instalación debe crear.

Los derechos de los documentos de `investigacion/articulos` pertenecen a sus autores y editoriales.

## Integrantes

| Integrante | Código |
|---|---|
| Salas Acuña, Adrian Fabricio |  |
| Hualpa Flores, Cesar Fernando |  |
| Jiménez Romero, Josué Andre |  |
| Lazaro Cruz, Michael Enrique |  |
| Carretero Hualpa, Victor Cesar |  |
| Meneses Inquilla, Edison |  |
