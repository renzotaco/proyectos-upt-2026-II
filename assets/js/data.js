/* Generado por scripts/gen_site.py — no editar a mano. */
window.PORTAFOLIO = {
 "semestre": "2026-II",
 "institucion": "Universidad Privada de Tacna",
 "categorias": [
  {
   "id": "ha",
   "nombre": "Continuidad de negocio y alta disponibilidad",
   "desc": "Servicios que siguen funcionando cuando falla un servidor, una base de datos o un nodo."
  },
  {
   "id": "ciber",
   "nombre": "Ciberseguridad defensiva y monitoreo",
   "desc": "Detectar, registrar y bloquear amenazas antes de que afecten a la organización."
  },
  {
   "id": "ia",
   "nombre": "Automatización e inteligencia artificial",
   "desc": "Agentes, flujos y asistentes que reducen el trabajo manual del área de TI y del negocio."
  },
  {
   "id": "remoto",
   "nombre": "Gestión de infraestructura y soporte remoto",
   "desc": "Administrar servidores y atender equipos a distancia con control y trazabilidad."
  }
 ],
 "escuela": "Escuela Profesional de Ingeniería de Sistemas (EPIS)",
 "docente": "Dr. Renzo Alberto Taco Coayla",
 "cursos": {
  "SO1": {
   "codigo": "SI-682",
   "nombre": "Sistemas Operativos I",
   "color": "so1"
  },
  "SO2": {
   "codigo": "SI-782",
   "nombre": "Sistemas Operativos II",
   "color": "so2"
  },
  "SEGTI": {
   "codigo": "SI-082",
   "nombre": "Seguridad de TI",
   "color": "segti"
  }
 },
 "proyectos": [
  {
   "slug": "cluster-ha-6-nodos-wsfc",
   "curso": "SO1",
   "orden": 1,
   "titulo": "Clúster de alta disponibilidad de seis nodos (WSFC, Windows Server 2022)",
   "corto": "Clúster HA de 6 nodos (WSFC)",
   "integrantes": [
    "Victor Cesar Carretero Hualpa",
    "Cesar Fernando Hualpa Flores",
    "Josue Andre Jimenez Romero",
    "Michael Enrique Lazaro Cruz",
    "Edison Meneses Inquilla",
    "Adrian Fabricio Salas Acuña"
   ],
   "resumen": "Clúster de conmutación por error de seis nodos sobre Windows Server 2022 con almacenamiento compartido, quórum y servicios de alta disponibilidad.",
   "arquitectura": [
    "Seis nodos Windows Server 2022 unidos en un clúster de conmutación por error (WSFC).",
    "Almacenamiento compartido iSCSI y testigo de quórum para tolerar la caída de nodos.",
    "Servicios de dominio (AD DS/DNS) y automatización del despliegue con PowerShell."
   ],
   "tecnologias": [
    "Windows Server 2022",
    "WSFC (Failover Clustering)",
    "iSCSI / almacenamiento compartido",
    "Quórum",
    "Active Directory",
    "PowerShell"
   ],
   "palabras": "alta disponibilidad failover cluster windows",
   "github": "https://github.com/AdrianSalasEPIS/Clustering---6-Nodos",
   "github_extra": [],
   "pages": "https://adriansalasepis.github.io/Clustering---6-Nodos/",
   "repo": "AdrianSalasEPIS/Clustering---6-Nodos",
   "portada": "assets/img/covers/cluster-ha-6-nodos-wsfc.svg",
   "vistas": [
    {
     "src": "assets/img/preview/cluster-ha-6-nodos-wsfc-1.png",
     "leyenda": "Arquitectura general",
     "fuente": "https://github.com/AdrianSalasEPIS/Clustering---6-Nodos/blob/main/diseno/diagramas/Figura1_Arquitectura_General.png"
    },
    {
     "src": "assets/img/preview/cluster-ha-6-nodos-wsfc-2.png",
     "leyenda": "Topología de red",
     "fuente": "https://github.com/AdrianSalasEPIS/Clustering---6-Nodos/blob/main/diseno/diagramas/Figura3_Topologia_de_Red.png"
    }
   ],
   "docs": [
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/aula_Entrega_Proyecto_Final_Cluster_6_Nodos.pdf",
     "nombre": "Entrega Proyecto Final Cluster 6 Nodos",
     "contexto": "",
     "tipo": "PDF",
     "kb": 85,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_diseno__presentacion__Presentacion_Cluster_6_Nodos_II_Unidad.pdf",
     "nombre": "Presentacion Cluster 6 Nodos II Unidad",
     "contexto": "diseno · presentacion",
     "tipo": "PDF",
     "kb": 1018,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_diseno__presentacion__Presentacion_Cluster_6_Nodos_II_Unidad.pptx",
     "nombre": "Presentacion Cluster 6 Nodos II Unidad",
     "contexto": "diseno · presentacion",
     "tipo": "PPTX",
     "kb": 1123,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_implementacion__codigo__intranet__documentos__manual-tramite-documentario.pdf",
     "nombre": "manual-tramite-documentario",
     "contexto": "implementacion · codigo · intranet",
     "tipo": "PDF",
     "kb": 4,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_manuales__tecnico__Manual_de_Despliegue.docx",
     "nombre": "Manual de Despliegue",
     "contexto": "manuales · tecnico",
     "tipo": "DOCX",
     "kb": 124,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_manuales__tecnico__Manual_de_Despliegue.pdf",
     "nombre": "Manual de Despliegue",
     "contexto": "manuales · tecnico",
     "tipo": "PDF",
     "kb": 446,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_manuales__usuario__Manual_de_Usuario.docx",
     "nombre": "Manual de Usuario",
     "contexto": "manuales · usuario",
     "tipo": "DOCX",
     "kb": 388,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_manuales__usuario__Manual_de_Usuario.pdf",
     "nombre": "Manual de Usuario",
     "contexto": "manuales · usuario",
     "tipo": "PDF",
     "kb": 576,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_presentacion__Presentacion_Cluster_6_Nodos_III_Unidad.pdf",
     "nombre": "Presentacion Cluster 6 Nodos III Unidad",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 1234,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/cluster-ha-6-nodos-wsfc/docs/repo_presentacion__Presentacion_Cluster_6_Nodos_III_Unidad.pptx",
     "nombre": "Presentacion Cluster 6 Nodos III Unidad",
     "contexto": "presentacion",
     "tipo": "PPTX",
     "kb": 1154,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ha",
    "problema": "Un servidor único detiene los servicios críticos cuando falla o entra en mantenimiento.",
    "quien": "Áreas de TI de municipalidades, clínicas y PYMEs con servidores Windows.",
    "reuso": "Seguir el manual de despliegue y los scripts PowerShell del repositorio para montar el clúster en un laboratorio virtual antes de producción."
   },
   "ficha": "SI-682_SO1/cluster-ha-6-nodos-wsfc/FICHA.md",
   "carpeta": "SI-682_SO1/cluster-ha-6-nodos-wsfc"
  },
  {
   "slug": "monitor-rdp-windows",
   "curso": "SO1",
   "orden": 2,
   "titulo": "Monitor de conexiones RDP en Windows (correlación de eventos y red)",
   "corto": "Monitor de conexiones RDP",
   "integrantes": [
    "Dorian Maximo Lucas Avendaño Casapia",
    "Piere Fabricio Carrillo Quenta",
    "Fabiana Camila Del Pino Gonzalez",
    "Dana Milagros Franco Ramos",
    "Mattias Alessandro Lupaca Calani",
    "Leonel Mathias Rivera Chucuya"
   ],
   "resumen": "Monitor que recolecta y correlaciona eventos de Escritorio Remoto (RDP) y de red en Windows, con colector, API protegida por mTLS y tablero con autenticación TOTP.",
   "arquitectura": [
    "Colector de eventos de inicio de sesión remoto (p. ej. 4624 y 4778) en servidores Windows.",
    "API protegida con TLS mutuo (mTLS) que correlaciona eventos de seguridad y de red.",
    "Tablero web con contraseña + TOTP, roles separados y red segmentada en VLAN."
   ],
   "tecnologias": [
    "Windows Server",
    "Visor de eventos / RDP logs",
    "Python",
    "API con mTLS",
    "Dashboard con TOTP",
    "VLAN"
   ],
   "palabras": "escritorio remoto logs auditoria eventos seguridad windows monitoreo",
   "github": "https://github.com/danitaxd/monitor-rdp-windows",
   "github_extra": [],
   "pages": "https://danitaxd.github.io/monitor-rdp-windows/",
   "repo": "danitaxd/monitor-rdp-windows",
   "portada": "assets/img/covers/monitor-rdp-windows.svg",
   "vistas": [
    {
     "src": "assets/img/preview/monitor-rdp-windows-1.png",
     "leyenda": "Arquitectura lógica",
     "fuente": "https://github.com/danitaxd/monitor-rdp-windows/blob/main/diseno/arquitectura/01_Arquitectura_logica_final.png"
    },
    {
     "src": "assets/img/preview/monitor-rdp-windows-2.png",
     "leyenda": "Topología de red",
     "fuente": "https://github.com/danitaxd/monitor-rdp-windows/blob/main/diseno/diagramas/02_Topologia_de_red_final.png"
    }
   ],
   "docs": [
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/aula_Informe_Final_Unidad_III.pdf",
     "nombre": "Informe Final Unidad III",
     "contexto": "",
     "tipo": "PDF",
     "kb": 7850,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_manuales__tecnico__Manual_Tecnico_Monitor_RDP.docx",
     "nombre": "Manual Tecnico Monitor RDP",
     "contexto": "manuales · tecnico",
     "tipo": "DOCX",
     "kb": 1642,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_manuales__tecnico__Manual_Tecnico_Monitor_RDP.pdf",
     "nombre": "Manual Tecnico Monitor RDP",
     "contexto": "manuales · tecnico",
     "tipo": "PDF",
     "kb": 2025,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_manuales__usuario__Manual_Usuario_Monitor_RDP.docx",
     "nombre": "Manual Usuario Monitor RDP",
     "contexto": "manuales · usuario",
     "tipo": "DOCX",
     "kb": 2104,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_manuales__usuario__Manual_Usuario_Monitor_RDP.pdf",
     "nombre": "Manual Usuario Monitor RDP",
     "contexto": "manuales · usuario",
     "tipo": "PDF",
     "kb": 1698,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_presentacion__Presentacion_Unidad_II.pdf",
     "nombre": "Presentacion Unidad II",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 1186,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_presentacion__Presentacion_Unidad_III.pdf",
     "nombre": "Presentacion Unidad III",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 1395,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/monitor-rdp-windows/docs/repo_presentacion__Presentacion_Unidad_III.pptx",
     "nombre": "Presentacion Unidad III",
     "contexto": "presentacion",
     "tipo": "PPTX",
     "kb": 835,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ciber",
    "problema": "No se sabe quién se conecta por Escritorio Remoto, desde dónde ni cuándo.",
    "quien": "Áreas de TI y de auditoría interna que administran servidores Windows con acceso RDP.",
    "reuso": "Desplegar el colector, la API y el tablero del repositorio para auditar los inicios de sesión remotos."
   },
   "ficha": "SI-682_SO1/monitor-rdp-windows/FICHA.md",
   "carpeta": "SI-682_SO1/monitor-rdp-windows"
  },
  {
   "slug": "chatbot-rag-mcp-projectsevera",
   "curso": "SO1",
   "orden": 3,
   "titulo": "Chatbot RAG + MCP con ProjectSevera",
   "corto": "Chatbot RAG + MCP",
   "integrantes": [
    "Milagros Condori Acero",
    "Matteo Alejandro Cutipa Peralta",
    "Mario Eduardo Gomez Mamani",
    "Geovani Jesus Lajo Zuela",
    "Emerson Adilson Pariguana Yujra",
    "Andre Fernando Valdez Fernandez"
   ],
   "resumen": "Chatbot de soporte técnico con RAG y herramientas MCP de solo lectura integrado con ProjectSevera; incluye pruebas de prompt injection y control de acceso por roles.",
   "arquitectura": [
    "Backend Java 21 / Spring Boot con servicios Python para el flujo RAG.",
    "Recuperación sobre base vectorial y herramientas MCP de solo lectura conectadas a ProjectSevera.",
    "RBAC con BCrypt y pruebas de inyección de prompts y de archivos inválidos."
   ],
   "tecnologias": [
    "Java 21 / Spring Boot",
    "Python",
    "RAG (Retrieval-Augmented Generation)",
    "MCP (Model Context Protocol)",
    "RBAC + BCrypt"
   ],
   "palabras": "inteligencia artificial ia llm chatbot soporte tecnico",
   "github": "https://github.com/Adi-upt/FUENTE-SOI",
   "github_extra": [],
   "pages": "https://adi-upt.github.io/FUENTE-SOI/",
   "repo": "Adi-upt/FUENTE-SOI",
   "portada": "assets/img/covers/chatbot-rag-mcp-projectsevera.svg",
   "vistas": [
    {
     "src": "assets/img/preview/chatbot-rag-mcp-projectsevera-1.png",
     "leyenda": "Arquitectura hexagonal",
     "fuente": "https://github.com/Adi-upt/FUENTE-SOI/blob/master/diseno/diagramas/figura_2_arquitectura_hexagonal.png"
    },
    {
     "src": "assets/img/preview/chatbot-rag-mcp-projectsevera-2.png",
     "leyenda": "Despliegue físico",
     "fuente": "https://github.com/Adi-upt/FUENTE-SOI/blob/master/diseno/diagramas/figura_3_despliegue_fisico.png"
    }
   ],
   "docs": [
    {
     "href": "SI-682_SO1/chatbot-rag-mcp-projectsevera/docs/aula_Informe_Unidad_III_Implementacion_RAG_MCP_ProjectSevera.pdf",
     "nombre": "Informe Unidad III Implementacion RAG MCP ProjectSevera",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1285,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/chatbot-rag-mcp-projectsevera/docs/repo_manuales__tecnico__MANUAL_TECNICO.pdf",
     "nombre": "MANUAL TECNICO",
     "contexto": "manuales · tecnico",
     "tipo": "PDF",
     "kb": 292,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/chatbot-rag-mcp-projectsevera/docs/repo_manuales__usuario__MANUAL_USUARIO.pdf",
     "nombre": "MANUAL USUARIO",
     "contexto": "manuales · usuario",
     "tipo": "PDF",
     "kb": 148,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/chatbot-rag-mcp-projectsevera/docs/repo_presentacion__Presentacion_Final_Unidad_III_RAG_MCP_ProjectSevera.pdf",
     "nombre": "Presentacion Final Unidad III RAG MCP ProjectSevera",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 720,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/chatbot-rag-mcp-projectsevera/docs/repo_presentacion__Presentacion_Final_Unidad_III_RAG_MCP_ProjectSevera.pptx",
     "nombre": "Presentacion Final Unidad III RAG MCP ProjectSevera",
     "contexto": "presentacion",
     "tipo": "PPTX",
     "kb": 1134,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/chatbot-rag-mcp-projectsevera/docs/repo_presentacion__Presentacion_Final_Unidad_III_RAG_MCP_ProjectSevera_.pptx",
     "nombre": "Presentacion Final Unidad III RAG MCP ProjectSevera",
     "contexto": "presentacion",
     "tipo": "PPTX",
     "kb": 3581,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ia",
    "problema": "Las consultas repetitivas de soporte técnico saturan a la mesa de ayuda.",
    "quien": "Mesas de ayuda de universidades y empresas que cuentan con documentación técnica propia.",
    "reuso": "Adaptar el backend Spring Boot y cargar la base de conocimiento propia en el flujo RAG."
   },
   "ficha": "SI-682_SO1/chatbot-rag-mcp-projectsevera/FICHA.md",
   "carpeta": "SI-682_SO1/chatbot-rag-mcp-projectsevera"
  },
  {
   "slug": "portal-academico-iis-nlb-adds",
   "curso": "SO1",
   "orden": 4,
   "titulo": "Portal académico siempre disponible (NLB en IIS, AD DS redundante, DHCP failover y DFS-R)",
   "corto": "Portal IIS con NLB y AD DS",
   "integrantes": [
    "Emanuel Felipe Jose Atencio Vargas",
    "Julio Samuel Cortez Mamani",
    "Camilo Andres Llampazo Chiroque"
   ],
   "resumen": "Portal académico siempre disponible: balanceo NLB en IIS, controladores de dominio redundantes, DHCP en conmutación por error y replicación DFS-R.",
   "arquitectura": [
    "Granja web IIS balanceada con Network Load Balancing (NLB).",
    "Controladores de dominio AD DS redundantes y DHCP en conmutación por error.",
    "Replicación de contenido con DFS-R entre servidores."
   ],
   "tecnologias": [
    "Windows Server",
    "IIS + NLB",
    "AD DS redundante",
    "DHCP failover",
    "DFS-R",
    "PowerShell",
    "PlantUML"
   ],
   "palabras": "alta disponibilidad web windows dominio balanceo",
   "github": "https://github.com/ematevar/so1-prototipo-iis-adds",
   "github_extra": [],
   "pages": "https://ematevar.github.io/so1-prototipo-iis-adds/",
   "repo": "ematevar/so1-prototipo-iis-adds",
   "portada": "assets/img/covers/portal-academico-iis-nlb-adds.svg",
   "vistas": [
    {
     "src": "assets/img/preview/portal-academico-iis-nlb-adds-1.png",
     "leyenda": "Arquitectura general",
     "fuente": "https://github.com/ematevar/so1-prototipo-iis-adds/blob/main/diseno/diagramas/fig01_arquitectura_general.png"
    },
    {
     "src": "assets/img/preview/portal-academico-iis-nlb-adds-2.png",
     "leyenda": "Topología de red",
     "fuente": "https://github.com/ematevar/so1-prototipo-iis-adds/blob/main/diseno/diagramas/fig02_topologia_red.png"
    }
   ],
   "docs": [
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/aula_Proyecto_Final_Unidad_III.pdf",
     "nombre": "Proyecto Final Unidad III",
     "contexto": "",
     "tipo": "PDF",
     "kb": 2882,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/aula_Presentacion_Unidad_III.pptx",
     "nombre": "Presentacion Unidad III",
     "contexto": "",
     "tipo": "PPTX",
     "kb": 2331,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/aula_Portal_académico_siempre_disponible_NLB_AD_DS_DHCP-HA_y_DFS-R.pdf",
     "nombre": "Portal académico siempre disponible NLB AD DS DHCP-HA y DFS-R",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1661,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/aula_Manuales_Despliegue_y_Usuario.pdf",
     "nombre": "Manuales Despliegue y Usuario",
     "contexto": "",
     "tipo": "PDF",
     "kb": 901,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/aula_articulo_imrd.pdf",
     "nombre": "articulo imrd",
     "contexto": "",
     "tipo": "PDF",
     "kb": 510,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/repo_manuales__tecnico__manual_despliegue.pdf",
     "nombre": "manual despliegue",
     "contexto": "manuales · tecnico",
     "tipo": "PDF",
     "kb": 617,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/portal-academico-iis-nlb-adds/docs/repo_manuales__usuario__manual_usuario.pdf",
     "nombre": "manual usuario",
     "contexto": "manuales · usuario",
     "tipo": "PDF",
     "kb": 274,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ha",
    "problema": "El portal institucional cae si falla su único servidor web o el controlador de dominio.",
    "quien": "Universidades, colegios e instituciones públicas con portales sobre IIS.",
    "reuso": "Reproducir la granja IIS con NLB y los controladores de dominio redundantes con los scripts y guías del repositorio."
   },
   "ficha": "SI-682_SO1/portal-academico-iis-nlb-adds/FICHA.md",
   "carpeta": "SI-682_SO1/portal-academico-iis-nlb-adds"
  },
  {
   "slug": "sqlserver-always-on-ha",
   "curso": "SO1",
   "orden": 5,
   "titulo": "Alta disponibilidad en SQL Server con Always On sobre Windows Server 2022",
   "corto": "SQL Server Always On",
   "integrantes": [
    "Diego Anthony Concori Calizaya",
    "Eva Milen Contreras Vargas",
    "Vania Yesenia Estela Orellana",
    "Milagros Del Rosario Mendoza Valdivia",
    "Nayeli Daniela Quispe Cancapa"
   ],
   "resumen": "Base de datos siempre disponible: dos réplicas de SQL Server 2022 en un grupo de disponibilidad Always On síncrono sobre WSFC, con listener, conmutación automática y 13 casos de prueba documentados.",
   "arquitectura": [
    "Dos réplicas de SQL Server 2022 en un grupo de disponibilidad Always On con confirmación síncrona.",
    "Clúster de Windows (WSFC) con controlador de dominio, DNS y testigo de quórum; las aplicaciones se conectan a un listener.",
    "Scripts PowerShell y T-SQL de despliegue, respaldos y monitoreo, con 13 casos de prueba documentados."
   ],
   "tecnologias": [
    "Windows Server 2022",
    "SQL Server 2022 Always On (AG)",
    "WSFC + testigo de quórum",
    "Listener",
    "PowerShell / T-SQL"
   ],
   "palabras": "base de datos alta disponibilidad windows cluster failover sql",
   "github": "https://github.com/Nayeedann/proyecto-alta-disponibilidad-sqlserver",
   "github_extra": [],
   "pages": "https://nayeedann.github.io/proyecto-alta-disponibilidad-sqlserver/",
   "repo": "Nayeedann/proyecto-alta-disponibilidad-sqlserver",
   "portada": "assets/img/covers/sqlserver-always-on-ha.svg",
   "vistas": [
    {
     "src": "assets/img/preview/sqlserver-always-on-ha-1.png",
     "leyenda": "Arquitectura lógica",
     "fuente": "https://github.com/Nayeedann/proyecto-alta-disponibilidad-sqlserver/blob/main/img/arquitectura-logica.png"
    },
    {
     "src": "assets/img/preview/sqlserver-always-on-ha-2.png",
     "leyenda": "Flujo de conmutación",
     "fuente": "https://github.com/Nayeedann/proyecto-alta-disponibilidad-sqlserver/blob/main/img/flujo-failover.png"
    }
   ],
   "docs": [
    {
     "href": "SI-682_SO1/sqlserver-always-on-ha/docs/aula_Informe_Final_HA_SQLServer.pdf",
     "nombre": "Informe Final HA SQLServer",
     "contexto": "",
     "tipo": "PDF",
     "kb": 4318,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/sqlserver-always-on-ha/docs/aula_ENTREGA_Proyecto_Final_U3.pdf",
     "nombre": "ENTREGA Proyecto Final U3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 94,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-682_SO1/sqlserver-always-on-ha/docs/repo_documentos__Manual_de_Despliegue.pdf",
     "nombre": "Manual de Despliegue",
     "contexto": "",
     "tipo": "PDF",
     "kb": 246,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/sqlserver-always-on-ha/docs/repo_documentos__Manual_de_Usuario.pdf",
     "nombre": "Manual de Usuario",
     "contexto": "",
     "tipo": "PDF",
     "kb": 239,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/sqlserver-always-on-ha/docs/repo_documentos__Presentacion_Final_HA_SQLServer.pdf",
     "nombre": "Presentacion Final HA SQLServer",
     "contexto": "",
     "tipo": "PDF",
     "kb": 849,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-682_SO1/sqlserver-always-on-ha/docs/repo_documentos__Presentacion_Final_HA_SQLServer.pptx",
     "nombre": "Presentacion Final HA SQLServer",
     "contexto": "",
     "tipo": "PPTX",
     "kb": 1280,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ha",
    "problema": "La base de datos deja de atender cuando su único servidor falla.",
    "quien": "Sistemas de ventas, facturación o historias clínicas que funcionan sobre SQL Server.",
    "reuso": "Ejecutar los scripts PowerShell y T-SQL del repositorio y validar el resultado con sus 13 casos de prueba."
   },
   "ficha": "SI-682_SO1/sqlserver-always-on-ha/FICHA.md",
   "carpeta": "SI-682_SO1/sqlserver-always-on-ha"
  },
  {
   "slug": "kubernetes-ha-k0s-6-vps",
   "curso": "SO2",
   "orden": 1,
   "titulo": "Alta disponibilidad con Kubernetes (k0s, 6 VPS)",
   "corto": "Kubernetes k0s en 6 VPS",
   "integrantes": [
    "Sebastian Alejandro Cortez Apaza",
    "Arturo Sebastian Cutipa Flores",
    "Carlos Raí Jimenez Laura",
    "Milagros Shadu Ludeña Bedoya",
    "Ivan Quispe Huallpa",
    "Luis Fernando Vilca Barrientos"
   ],
   "resumen": "Clúster Kubernetes k0s real sobre seis VPS con malla WireGuard, HAProxy/Keepalived y WordPress replicado; pruebas de continuidad y recuperación.",
   "arquitectura": [
    "Clúster Kubernetes k0s sobre seis VPS unidos por una malla WireGuard.",
    "Entrada con HAProxy + Keepalived y conmutación automática.",
    "WordPress con 5 réplicas y NetworkPolicies; pruebas de continuidad y recuperación."
   ],
   "tecnologias": [
    "Linux",
    "Kubernetes (k0s)",
    "WireGuard (malla)",
    "HAProxy + Keepalived",
    "WordPress (5 réplicas)",
    "NetworkPolicies",
    "draw.io"
   ],
   "palabras": "contenedores orquestacion alta disponibilidad linux nube vpn",
   "github": "https://github.com/IvanQuispeHuallpa/so2-proyecto-kubernetes",
   "github_extra": [],
   "pages": "https://ivanquispehuallpa.github.io/so2-proyecto-kubernetes/",
   "repo": "IvanQuispeHuallpa/so2-proyecto-kubernetes",
   "portada": "assets/img/covers/kubernetes-ha-k0s-6-vps.svg",
   "vistas": [
    {
     "src": "assets/img/preview/kubernetes-ha-k0s-6-vps-1.png",
     "leyenda": "Arquitectura general",
     "fuente": "https://github.com/IvanQuispeHuallpa/so2-proyecto-kubernetes/blob/main/docs/diagramas/01_arquitectura_general.png"
    },
    {
     "src": "assets/img/preview/kubernetes-ha-k0s-6-vps-2.png",
     "leyenda": "Topología de red",
     "fuente": "https://github.com/IvanQuispeHuallpa/so2-proyecto-kubernetes/blob/main/docs/diagramas/02_topologia_red.png"
    }
   ],
   "docs": [
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/aula_Ensayo_científico_-_Kubernetes_alta_disponibilidad.pdf",
     "nombre": "Ensayo científico - Kubernetes alta disponibilidad",
     "contexto": "",
     "tipo": "PDF",
     "kb": 996,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/aula_Ensayo_Cientifico_Kubernetes_Architecture.docx",
     "nombre": "Ensayo Cientifico Kubernetes Architecture",
     "contexto": "",
     "tipo": "DOCX",
     "kb": 648,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__Manual_de_despliegue.docx",
     "nombre": "Manual de despliegue",
     "contexto": "",
     "tipo": "DOCX",
     "kb": 3340,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__Manual_de_despliegue.pdf",
     "nombre": "Manual de despliegue",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1523,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__Manual_de_usuario.docx",
     "nombre": "Manual de usuario",
     "contexto": "",
     "tipo": "DOCX",
     "kb": 2273,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__Manual_de_usuario.pdf",
     "nombre": "Manual de usuario",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1083,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__Presentacion.pdf",
     "nombre": "Presentacion",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1973,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__Presentacion.pptx",
     "nombre": "Presentacion",
     "contexto": "",
     "tipo": "PPTX",
     "kb": 4131,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__presentacion__Kubernetes_HA_Arquitectura_y_costos.pdf",
     "nombre": "Kubernetes HA Arquitectura y costos",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 4121,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__presentacion__Plataforma_Kubernetes_de_alta_disponibilidad.pdf",
     "nombre": "Plataforma Kubernetes de alta disponibilidad",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 2442,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/kubernetes-ha-k0s-6-vps/docs/repo_docs__presentacion__completa__Plataforma_Kubernetes_de_alta_disponibilidad.pdf",
     "nombre": "Plataforma Kubernetes de alta disponibilidad",
     "contexto": "presentacion · completa",
     "tipo": "PDF",
     "kb": 3058,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ha",
    "problema": "Una aplicación web alojada en un solo VPS queda fuera de línea ante cualquier caída.",
    "quien": "Startups, PYMEs y laboratorios que publican aplicaciones en VPS de bajo costo.",
    "reuso": "Partir de los manifiestos de Kubernetes y de la configuración de HAProxy y Keepalived del repositorio."
   },
   "ficha": "SI-782_SO2/kubernetes-ha-k0s-6-vps/FICHA.md",
   "carpeta": "SI-782_SO2/kubernetes-ha-k0s-6-vps"
  },
  {
   "slug": "wazuh-siem-xdr-5-nodos-azure",
   "curso": "SO2",
   "orden": 2,
   "titulo": "Wazuh SIEM/XDR en 5 nodos (Azure)",
   "corto": "Wazuh SIEM/XDR en Azure",
   "integrantes": [
    "Diego Fabrizio Andia Navarro",
    "Maria Jose Fernanda Coaguila Caceres",
    "Victoria Isabel Lavarello Vidaurre",
    "Edinson Oscar Luna Peña",
    "Oscar Johanly Salas Cordero",
    "Gustavo Adolfo Vargas Calizaya"
   ],
   "resumen": "Plataforma SIEM/XDR con Wazuh desplegada en Azure para monitorear cinco nodos, con FIM, SCA, detección de intrusiones y modelo costo-beneficio.",
   "arquitectura": [
    "Wazuh Manager desplegado en Microsoft Azure.",
    "Agentes en cinco nodos con Windows Server y distribuciones Linux.",
    "Monitoreo de integridad (FIM), evaluación de configuración (SCA) y detección de intrusiones SSH/RDP."
   ],
   "tecnologias": [
    "Linux",
    "Wazuh SIEM/XDR",
    "Microsoft Azure",
    "FIM / SCA",
    "Detección de intrusiones SSH/RDP"
   ],
   "palabras": "seguridad monitoreo nube siem xdr linux windows",
   "github": "https://github.com/oscarsalas11/wazuh-siem-xdr-5-nodos-upt",
   "github_extra": [],
   "pages": "https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/",
   "repo": "oscarsalas11/wazuh-siem-xdr-5-nodos-upt",
   "portada": "assets/img/covers/wazuh-siem-xdr-5-nodos-azure.svg",
   "vistas": [],
   "docs": [
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/aula_Articulo_IMRD_U3_Integrado_Unidad_III_Wazuh_UPT.pdf",
     "nombre": "Articulo IMRD U3 Integrado Unidad III Wazuh UPT",
     "contexto": "",
     "tipo": "PDF",
     "kb": 2342,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_Presentacion_Wazuh_18_Diapositivas.pptx",
     "nombre": "Presentacion Wazuh 18 Diapositivas",
     "contexto": "",
     "tipo": "PPTX",
     "kb": 567,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_docs__pdf__03_Manual_Despliegue_Azure_Wazuh.pdf",
     "nombre": "03 Manual Despliegue Azure Wazuh",
     "contexto": "",
     "tipo": "PDF",
     "kb": 498,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_docs__pdf__04_Manual_Usuario_Dashboard_Wazuh.pdf",
     "nombre": "04 Manual Usuario Dashboard Wazuh",
     "contexto": "",
     "tipo": "PDF",
     "kb": 495,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_docs__pdf__07_Presentacion_Wazuh_18_Diapositivas.pdf",
     "nombre": "07 Presentacion Wazuh 18 Diapositivas",
     "contexto": "",
     "tipo": "PDF",
     "kb": 312,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_docs__pdf__08_Guion_Exposicion_Wazuh.pdf",
     "nombre": "08 Guion Exposicion Wazuh",
     "contexto": "",
     "tipo": "PDF",
     "kb": 43,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_presentacion__Exposicion_Final_Wazuh_20_Minutos.pdf",
     "nombre": "Exposicion Final Wazuh 20 Minutos",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 714,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_presentacion__Exposicion_Final_Wazuh_20_Minutos.pptx",
     "nombre": "Exposicion Final Wazuh 20 Minutos",
     "contexto": "presentacion",
     "tipo": "PPTX",
     "kb": 1376,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_presentacion__Guion_Exposicion_6_Integrantes.docx",
     "nombre": "Guion Exposicion 6 Integrantes",
     "contexto": "presentacion",
     "tipo": "DOCX",
     "kb": 44,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/docs/repo_presentacion__Guion_Exposicion_6_Integrantes.pdf",
     "nombre": "Guion Exposicion 6 Integrantes",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 152,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ciber",
    "problema": "Los incidentes en los servidores pasan inadvertidos sin un monitoreo central.",
    "quien": "PYMEs y entidades públicas con servidores en la nube (Azure).",
    "reuso": "Usar el manual de despliegue en Azure y la guía de agentes para instalar Wazuh en sus propios nodos."
   },
   "ficha": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/FICHA.md",
   "carpeta": "SI-782_SO2/wazuh-siem-xdr-5-nodos-azure"
  },
  {
   "slug": "cinco-nodos-hermes-openclaw",
   "curso": "SO2",
   "orden": 3,
   "titulo": "Cinco nodos Hermes (OpenClaw + Hermes Agent)",
   "corto": "Cinco nodos con Hermes",
   "integrantes": [
    "Christian Ronaldo Apaza Turpo",
    "Adriana Rafaela Laos Gonzalez",
    "Antony Piero Solorzano Zegarra"
   ],
   "resumen": "Administración de cinco nodos Linux mediante agentes OpenClaw/Hermes con aprobaciones y roles gestionados vía Telegram.",
   "arquitectura": [
    "Agentes OpenClaw / Hermes que administran cinco nodos Linux.",
    "Solicitudes y aprobaciones gestionadas desde Telegram con roles.",
    "Automatización con scripts Bash y diagramas de arquitectura en draw.io."
   ],
   "tecnologias": [
    "Linux",
    "Bash",
    "OpenClaw",
    "Hermes Agent",
    "Telegram (aprobaciones)",
    "draw.io"
   ],
   "palabras": "agentes ia automatizacion administracion linux mensajeria",
   "github": "https://github.com/AntonyS3010/cinco-nodos-hermes",
   "github_extra": [],
   "pages": "https://antonys3010.github.io/cinco-nodos-hermes/",
   "repo": "AntonyS3010/cinco-nodos-hermes",
   "portada": "assets/img/covers/cinco-nodos-hermes-openclaw.svg",
   "vistas": [
    {
     "src": "assets/img/preview/cinco-nodos-hermes-openclaw-1.png",
     "leyenda": "Arquitectura",
     "fuente": "https://github.com/AntonyS3010/cinco-nodos-hermes/blob/main/diseno/diagramas/png/d1_arquitectura.png"
    },
    {
     "src": "assets/img/preview/cinco-nodos-hermes-openclaw-2.png",
     "leyenda": "Red",
     "fuente": "https://github.com/AntonyS3010/cinco-nodos-hermes/blob/main/diseno/diagramas/png/d2_red.png"
    }
   ],
   "docs": [
    {
     "href": "SI-782_SO2/cinco-nodos-hermes-openclaw/docs/aula_Cinco_Nodos_Hermes_Openclaw.pdf",
     "nombre": "Cinco Nodos Hermes Openclaw",
     "contexto": "",
     "tipo": "PDF",
     "kb": 75,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/cinco-nodos-hermes-openclaw/docs/repo_docs__Manual_Despliegue_Academico.pdf",
     "nombre": "Manual Despliegue Academico",
     "contexto": "",
     "tipo": "PDF",
     "kb": 2499,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/cinco-nodos-hermes-openclaw/docs/repo_docs__Manual_Usuario_Academico.pdf",
     "nombre": "Manual Usuario Academico",
     "contexto": "",
     "tipo": "PDF",
     "kb": 904,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-782_SO2/cinco-nodos-hermes-openclaw/docs/repo_presentacion__Hermes_Implementacion.pdf",
     "nombre": "Hermes Implementacion",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 7063,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ia",
    "problema": "Administrar varios servidores Linux exige conectarse a mano a cada uno.",
    "quien": "Equipos de TI pequeños y laboratorios universitarios con varios nodos Linux.",
    "reuso": "Tomar los scripts Bash y la configuración de los agentes, con aprobaciones por Telegram."
   },
   "ficha": "SI-782_SO2/cinco-nodos-hermes-openclaw/FICHA.md",
   "carpeta": "SI-782_SO2/cinco-nodos-hermes-openclaw"
  },
  {
   "slug": "rustdesk-logs-conexion-remota",
   "curso": "SO2",
   "orden": 4,
   "titulo": "RustDesk: rastreo y análisis de logs de conexión remota",
   "corto": "RustDesk: logs de conexión",
   "integrantes": [
    "Saul Jose Alvarado Urbano",
    "Juan Carlos Calderon Rodriguez",
    "Gabriela Estefania Cohaila Alvarado",
    "Keyla Noelia Lopez Ojeda"
   ],
   "resumen": "Servidor RustDesk propio con cinco clientes y tablero para rastrear y analizar logs de conexiones remotas, asegurado con WireGuard, TLS y RBAC.",
   "arquitectura": [
    "Servidor RustDesk autoalojado (hbbs/hbbr) en contenedores Docker.",
    "Clientes conectados mediante túnel WireGuard y publicación con Caddy (TLS).",
    "Tablero en Python para rastrear sesiones y analizar logs, con RBAC."
   ],
   "tecnologias": [
    "Linux",
    "RustDesk (servidor propio)",
    "Docker / docker-compose",
    "Caddy (TLS)",
    "WireGuard",
    "Python (dashboard)"
   ],
   "palabras": "escritorio remoto logs auditoria contenedores vpn monitoreo",
   "github": "https://github.com/GabrielaCohailaAlvaradoE/RustDesk_SOII",
   "github_extra": [],
   "pages": "https://gabrielacohailaalvaradoe.github.io/RustDesk_SOII/",
   "repo": "GabrielaCohailaAlvaradoE/RustDesk_SOII",
   "portada": "assets/img/covers/rustdesk-logs-conexion-remota.svg",
   "vistas": [
    {
     "src": "assets/img/preview/rustdesk-logs-conexion-remota-1.jpg",
     "leyenda": "Tablero de sesiones",
     "fuente": "https://github.com/GabrielaCohailaAlvaradoE/RustDesk_SOII/blob/main/site/img/dashboard.jpg"
    },
    {
     "src": "assets/img/preview/rustdesk-logs-conexion-remota-2.jpg",
     "leyenda": "Línea de tiempo de conexiones",
     "fuente": "https://github.com/GabrielaCohailaAlvaradoE/RustDesk_SOII/blob/main/site/img/timeline.jpg"
    }
   ],
   "docs": [
    {
     "href": "SI-782_SO2/rustdesk-logs-conexion-remota/docs/aula_Proyecto_Unidad_III_2026-II_lopez_cohaila_esteban_alvarado_calderon_lanchipa.pdf",
     "nombre": "Proyecto Unidad III 2026-II lopez cohaila esteban alvarado calderon lanchipa",
     "contexto": "",
     "tipo": "PDF",
     "kb": 122,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/rustdesk-logs-conexion-remota/docs/aula_Proyecto_Unidad3.pdf",
     "nombre": "Proyecto Unidad3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 89,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/rustdesk-logs-conexion-remota/docs/repo_presentacion__Presentacion_RustDesk_U2.pdf",
     "nombre": "Presentacion RustDesk U2",
     "contexto": "presentacion",
     "tipo": "PDF",
     "kb": 300,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "remoto",
    "problema": "El soporte remoto con herramientas comerciales no deja trazabilidad propia de las sesiones.",
    "quien": "Áreas de soporte técnico, colegios y PYMEs que atienden equipos a distancia.",
    "reuso": "Levantar el servidor RustDesk con Docker Compose y conectar el tablero de logs del repositorio."
   },
   "ficha": "SI-782_SO2/rustdesk-logs-conexion-remota/FICHA.md",
   "carpeta": "SI-782_SO2/rustdesk-logs-conexion-remota"
  },
  {
   "slug": "reteque-os-n8n-aws",
   "curso": "SO2",
   "orden": 5,
   "titulo": "RETEQUE-OS: pedidos multicanal con n8n sobre Linux y contenedores en AWS",
   "corto": "RETEQUE-OS: pedidos con n8n",
   "integrantes": [
    "Manuel Andree Dongo Palza",
    "Milton H Flores Chino",
    "Usher Damiron Halanocca Rojas",
    "Kevin Elvis Hinojosa Calloapaza",
    "Yerry Maycol Tarqui Collatupa"
   ],
   "resumen": "RETEQUE-OS (SIMAP-R): plataforma de pedidos multicanal para un negocio local, con flujos n8n y un agente de IA desplegados en contenedores Linux sobre AWS, publicada con HTTPS y documentada con manuales de despliegue y de usuario.",
   "arquitectura": [
    "API, panel web, tienda y app Android para recibir y gestionar pedidos.",
    "Flujos de n8n y un agente de IA con límites definidos para atender y despachar los pedidos.",
    "Contenedores con Docker Compose en Linux sobre AWS, publicados con Caddy (HTTPS) y datos en Supabase."
   ],
   "tecnologias": [
    "Linux en AWS",
    "n8n (automatización)",
    "Agente de IA",
    "Docker Compose + Caddy (HTTPS)",
    "Supabase",
    "API, panel web y app Android"
   ],
   "palabras": "automatizacion n8n ia agente comercio pedidos whatsapp nube aws linux contenedores docker",
   "github": "https://github.com/Yerrytc/N8N_SO2",
   "github_extra": [
    "https://github.com/miltom123/RETEQUE-OS"
   ],
   "pages": "https://yerrytc.github.io/N8N_SO2/",
   "repo": "Yerrytc/N8N_SO2",
   "portada": "assets/img/covers/reteque-os-n8n-aws.svg",
   "vistas": [
    {
     "src": "assets/img/preview/reteque-os-n8n-aws-1.png",
     "leyenda": "Flujo de un pedido",
     "fuente": "https://github.com/Yerrytc/N8N_SO2/blob/main/diseno/diagramas/02-flujo-de-un-pedido.png"
    },
    {
     "src": "assets/img/preview/reteque-os-n8n-aws-2.png",
     "leyenda": "Flujos de n8n",
     "fuente": "https://github.com/Yerrytc/N8N_SO2/blob/main/diseno/diagramas/04-flujos-de-n8n.png"
    }
   ],
   "docs": [
    {
     "href": "SI-782_SO2/reteque-os-n8n-aws/docs/aula_Informe_Proyecto_N8n_Retequeños-Kevin_Hinojosa.pdf",
     "nombre": "Informe Proyecto N8n Retequeños-Kevin Hinojosa",
     "contexto": "",
     "tipo": "PDF",
     "kb": 4894,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/reteque-os-n8n-aws/docs/aula_Manual_Usuario_RETEQUE-OS_UPT.pdf",
     "nombre": "Manual Usuario RETEQUE-OS UPT",
     "contexto": "",
     "tipo": "PDF",
     "kb": 4550,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/reteque-os-n8n-aws/docs/aula_Manual_Despliegue_RETEQUE-OS_UPT.pdf",
     "nombre": "Manual Despliegue RETEQUE-OS UPT",
     "contexto": "",
     "tipo": "PDF",
     "kb": 4359,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/reteque-os-n8n-aws/docs/aula_RETEQUE-OS_Exposicion_Final.pdf",
     "nombre": "RETEQUE-OS Exposicion Final",
     "contexto": "",
     "tipo": "PDF",
     "kb": 4203,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-782_SO2/reteque-os-n8n-aws/docs/aula_Articulo_IMRD_RETEQUE-OS_UPT.pdf",
     "nombre": "Articulo IMRD RETEQUE-OS UPT",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1131,
     "origen": "Entrega del curso"
    }
   ],
   "uso": {
    "cat": "ia",
    "problema": "Los pedidos que llegan por varios canales se registran a mano y se pierden.",
    "quien": "Negocios locales de comida y comercio minorista que reciben pedidos por WhatsApp y web.",
    "reuso": "Reutilizar los flujos de n8n, el Docker Compose y el manual de despliegue en AWS del repositorio."
   },
   "ficha": "SI-782_SO2/reteque-os-n8n-aws/FICHA.md",
   "carpeta": "SI-782_SO2/reteque-os-n8n-aws"
  },
  {
   "slug": "hermes-administracion-segura-mensajeria",
   "curso": "SEGTI",
   "orden": 1,
   "titulo": "Hermes: administración segura de servidores mediante mensajería",
   "corto": "Hermes: administración por mensajería",
   "integrantes": [
    "Ahmed Hasan Akhtar Oviedo",
    "Carlos Daniel Ayala Ramos",
    "Mayra Fernanda Chire Ramos",
    "Sebastian Nicolas Fuentes Avalos",
    "Gabriela Luzkalid Gutierrez Mamani"
   ],
   "resumen": "Hermes: administración centralizada de servidores Linux y Windows Server desde bots de Telegram y Slack, con permisos por operación, auditoría persistente, SSH/SFTP controlado, pruebas automatizadas e instalador.",
   "arquitectura": [
    "Backend FastAPI con MariaDB en Docker y migraciones Alembic.",
    "Bots de Telegram y Slack como interfaz de administración.",
    "Acciones remotas por SSH/SFTP (AsyncSSH) con permisos por operación, Argon2 y auditoría persistente."
   ],
   "tecnologias": [
    "Python / FastAPI",
    "MariaDB (Docker) + Alembic",
    "AsyncSSH / SFTP",
    "Bots de Telegram y Slack",
    "Argon2 + RBAC + auditoría",
    "Pruebas automatizadas"
   ],
   "palabras": "bots chatops administracion servidores linux windows seguridad",
   "github": "https://github.com/CarlosAyala1989/herness-proyecto-seguridad",
   "github_extra": [],
   "pages": "https://carlosayala1989.github.io/herness-proyecto-seguridad/",
   "repo": "CarlosAyala1989/herness-proyecto-seguridad",
   "portada": "assets/img/covers/hermes-administracion-segura-mensajeria.svg",
   "vistas": [
    {
     "src": "assets/img/preview/hermes-administracion-segura-mensajeria-1.png",
     "leyenda": "Interfaz web",
     "fuente": "https://github.com/CarlosAyala1989/herness-proyecto-seguridad/blob/main/Proyecto_Final/implementacion/evidencias/web_escritorio.png"
    }
   ],
   "docs": [
    {
     "href": "SI-082_SEGTI/hermes-administracion-segura-mensajeria/docs/aula_Entrega_Materiales_Hermes.pdf",
     "nombre": "Entrega Materiales Hermes",
     "contexto": "",
     "tipo": "PDF",
     "kb": 77,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/hermes-administracion-segura-mensajeria/docs/repo_Proyecto_Final__manuales__Guia_Tecnica_Hermes.docx",
     "nombre": "Guia Tecnica Hermes",
     "contexto": "Proyecto Final · manuales",
     "tipo": "DOCX",
     "kb": 405,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/hermes-administracion-segura-mensajeria/docs/repo_Proyecto_Final__presentacion__Resiliencia_agéntica_en_la_administración_remota_de_infraestructura_TIC.pptx",
     "nombre": "Resiliencia agéntica en la administración remota de infraestructura TIC",
     "contexto": "Proyecto Final · presentacion",
     "tipo": "PPTX",
     "kb": 933,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "remoto",
    "problema": "Las tareas administrativas en servidores se ejecutan sin control de permisos ni auditoría.",
    "quien": "Áreas de TI que administran servidores Linux y Windows Server.",
    "reuso": "Instalar con el script del repositorio, conectar el bot de Telegram o de Slack y definir permisos por operación."
   },
   "ficha": "SI-082_SEGTI/hermes-administracion-segura-mensajeria/FICHA.md",
   "carpeta": "SI-082_SEGTI/hermes-administracion-segura-mensajeria"
  },
  {
   "slug": "soc-wazuh",
   "curso": "SEGTI",
   "orden": 2,
   "titulo": "SOC con Wazuh: detección y respuesta a incidentes",
   "corto": "SOC con Wazuh",
   "integrantes": [
    "David Jordan Anampa Pancca",
    "Walter Emmanuel Salas Jimenez",
    "Angel Jose Vargas Gutierrez"
   ],
   "resumen": "Centro de Operaciones de Seguridad (SOC) con Wazuh: detección, alertas por Telegram y manual de ataques simulados y reconexión.",
   "arquitectura": [
    "Wazuh como SIEM central de un Centro de Operaciones de Seguridad.",
    "Agentes en equipos Linux y Windows con alertas enviadas a Telegram.",
    "Manuales de ataques simulados, detección y reconexión."
   ],
   "tecnologias": [
    "Wazuh",
    "SOC / SIEM",
    "Alertas por Telegram",
    "Simulación de ataques",
    "Linux / Windows agents"
   ],
   "palabras": "seguridad monitoreo siem incidentes alertas",
   "github": "https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final",
   "github_extra": [],
   "pages": "https://angelvargasgutierrez.github.io/wazuh-soc-proyecto-final/",
   "repo": "AngelVargasGutierrez/wazuh-soc-proyecto-final",
   "portada": "assets/img/covers/soc-wazuh.svg",
   "vistas": [
    {
     "src": "assets/img/preview/soc-wazuh-1.png",
     "leyenda": "Diagrama de red",
     "fuente": "https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final/blob/main/diseno/diagramas/diagrama_red.png"
    }
   ],
   "docs": [
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/aula_SO17_Informe_Proyecto_Final_SOC_Wazuh_-_Vargas_Gutierrez_Anampa_Pancca_Salas_Jimenez.pdf",
     "nombre": "SO17 Informe Proyecto Final SOC Wazuh - Vargas Gutierrez Anampa Pancca Salas Jimenez",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1181,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__ataques__manual_ataques.docx",
     "nombre": "manual ataques",
     "contexto": "manuales · ataques",
     "tipo": "DOCX",
     "kb": 89,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__ataques__manual_ataques.pdf",
     "nombre": "manual ataques",
     "contexto": "manuales · ataques",
     "tipo": "PDF",
     "kb": 290,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__reconexion__manual_reconexion.docx",
     "nombre": "manual reconexion",
     "contexto": "manuales · reconexion",
     "tipo": "DOCX",
     "kb": 88,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__reconexion__manual_reconexion.pdf",
     "nombre": "manual reconexion",
     "contexto": "manuales · reconexion",
     "tipo": "PDF",
     "kb": 233,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__tecnico__manual_tecnico.docx",
     "nombre": "manual tecnico",
     "contexto": "manuales · tecnico",
     "tipo": "DOCX",
     "kb": 1024,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__tecnico__manual_tecnico.pdf",
     "nombre": "manual tecnico",
     "contexto": "manuales · tecnico",
     "tipo": "PDF",
     "kb": 1190,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__usuario__manual_usuario.docx",
     "nombre": "manual usuario",
     "contexto": "manuales · usuario",
     "tipo": "DOCX",
     "kb": 1428,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_manuales__usuario__manual_usuario.pdf",
     "nombre": "manual usuario",
     "contexto": "manuales · usuario",
     "tipo": "PDF",
     "kb": 1705,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/soc-wazuh/docs/repo_presentacion__presentacion.pptx",
     "nombre": "presentacion",
     "contexto": "presentacion",
     "tipo": "PPTX",
     "kb": 267,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ciber",
    "problema": "Sin un centro de operaciones de seguridad, los ataques se detectan tarde o nunca.",
    "quien": "Laboratorios de ciberseguridad, universidades y PYMEs que inician su propio SOC.",
    "reuso": "Seguir los manuales técnico, de ataques y de reconexión del repositorio para montar el laboratorio."
   },
   "ficha": "SI-082_SEGTI/soc-wazuh/FICHA.md",
   "carpeta": "SI-082_SEGTI/soc-wazuh"
  },
  {
   "slug": "waf-nginx-modsecurity-ha",
   "curso": "SEGTI",
   "orden": 3,
   "titulo": "Proxy inverso seguro de alta disponibilidad con WAF (Nginx + ModSecurity)",
   "corto": "WAF Nginx + ModSecurity",
   "integrantes": [
    "Bruno Enrique Ancco Suaña",
    "Andy Michael Calizaya Ladera",
    "Cesar Nikolas Camac Melendez",
    "Diego Fernando Castillo Mamani",
    "Sergio Alberto Colque Ponce"
   ],
   "resumen": "Proxy inverso seguro de alta disponibilidad con WAF (Nginx + ModSecurity + OWASP CRS) y conmutación automática con Keepalived.",
   "arquitectura": [
    "Dos proxies inversos Nginx con IP virtual gestionada por Keepalived.",
    "ModSecurity con OWASP Core Rule Set como firewall de aplicaciones web.",
    "Banco de pruebas automatizadas de seguridad, disponibilidad y rendimiento."
   ],
   "tecnologias": [
    "Nginx (proxy inverso)",
    "ModSecurity + OWASP CRS",
    "Keepalived",
    "Pruebas de seguridad y rendimiento"
   ],
   "palabras": "seguridad web firewall alta disponibilidad owasp linux",
   "github": "https://github.com/SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf",
   "github_extra": [],
   "pages": "https://seguridad-de-ti.github.io/nginx-modsecurity-ha-waf/",
   "repo": "SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf",
   "portada": "assets/img/covers/waf-nginx-modsecurity-ha.svg",
   "vistas": [
    {
     "src": "assets/img/preview/waf-nginx-modsecurity-ha-1.png",
     "leyenda": "Ensayo de conmutación",
     "fuente": "https://github.com/SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf/blob/master/articulo/figuras/fig3_failover.png"
    },
    {
     "src": "assets/img/preview/waf-nginx-modsecurity-ha-2.png",
     "leyenda": "Rendimiento medido",
     "fuente": "https://github.com/SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf/blob/master/articulo/figuras/fig5_rendimiento.png"
    }
   ],
   "docs": [
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/aula_Proyecto_final_Unidad_3_CALIZAYA_CAMAC_ANCCO_COLQUE_CASTILLO.pdf",
     "nombre": "Proyecto final Unidad 3 CALIZAYA CAMAC ANCCO COLQUE CASTILLO",
     "contexto": "",
     "tipo": "PDF",
     "kb": 2449,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/aula_Semana_17_Proyecto_final_Unidad_3.pdf",
     "nombre": "Semana 17 Proyecto final Unidad 3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 233,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/aula_Proyecto_final_Unidad_3.pdf",
     "nombre": "Proyecto final Unidad 3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 50,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/aula_SEMANA17_PROYECTO_FINAL_COLQUE.pdf",
     "nombre": "SEMANA17 PROYECTO FINAL COLQUE",
     "contexto": "",
     "tipo": "PDF",
     "kb": 20,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/aula_ProyectoU3.pdf",
     "nombre": "ProyectoU3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 19,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/repo_docs__diapositivas.pdf",
     "nombre": "diapositivas",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1009,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/repo_docs__manual-despliegue.pdf",
     "nombre": "manual-despliegue",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1300,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/waf-nginx-modsecurity-ha/docs/repo_docs__manual-usuario.pdf",
     "nombre": "manual-usuario",
     "contexto": "",
     "tipo": "PDF",
     "kb": 1473,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "ciber",
    "problema": "Las aplicaciones web quedan expuestas a ataques comunes (OWASP) y a la caída del proxy.",
    "quien": "Instituciones y PYMEs que publican aplicaciones web propias.",
    "reuso": "Usar la configuración de Nginx, ModSecurity y Keepalived y el banco de pruebas del repositorio."
   },
   "ficha": "SI-082_SEGTI/waf-nginx-modsecurity-ha/FICHA.md",
   "carpeta": "SI-082_SEGTI/waf-nginx-modsecurity-ha"
  },
  {
   "slug": "vpn-wireguard-openvpn-ipsec",
   "curso": "SEGTI",
   "orden": 4,
   "titulo": "Comparación de VPN: WireGuard, OpenVPN e IPsec",
   "corto": "VPN: WireGuard, OpenVPN, IPsec",
   "integrantes": [
    "Sebastian Rodrigo Arce Bracamonte",
    "Brian Danilo Chite Quispe",
    "Mario Antonio Flores Ramos"
   ],
   "resumen": "Comparación experimental de WireGuard, OpenVPN e IPsec (cifrado y rendimiento) con prototipo, corrida de 30 clientes y tablero de resultados.",
   "arquitectura": [
    "Despliegue comparativo de WireGuard, OpenVPN e IPsec.",
    "Prototipo en Python y corrida experimental con 30 clientes.",
    "Tablero de resultados de cifrado y rendimiento."
   ],
   "tecnologias": [
    "WireGuard",
    "OpenVPN",
    "IPsec",
    "Python (prototipo y análisis)",
    "Dashboard de resultados"
   ],
   "palabras": "redes cifrado tuneles rendimiento seguridad",
   "github": "https://github.com/KrCrimson/seguridad-u3-vpn",
   "github_extra": [],
   "pages": "https://krcrimson.github.io/seguridad-u3-vpn/",
   "repo": "KrCrimson/seguridad-u3-vpn",
   "portada": "assets/img/covers/vpn-wireguard-openvpn-ipsec.svg",
   "vistas": [
    {
     "src": "assets/img/preview/vpn-wireguard-openvpn-ipsec-1.png",
     "leyenda": "Arquitectura del experimento",
     "fuente": "https://github.com/KrCrimson/seguridad-u3-vpn/blob/main/documentos/figuras/arquitectura.png"
    }
   ],
   "docs": [
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/aula_Informe_U3.pdf",
     "nombre": "Informe U3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 932,
     "origen": "Entrega del curso"
    },
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/repo_documentos__u3__Manual_Despliegue.docx",
     "nombre": "Manual Despliegue",
     "contexto": "",
     "tipo": "DOCX",
     "kb": 105,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/repo_documentos__u3__Manual_Despliegue.pdf",
     "nombre": "Manual Despliegue",
     "contexto": "",
     "tipo": "PDF",
     "kb": 337,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/repo_documentos__u3__Manual_Usuario.docx",
     "nombre": "Manual Usuario",
     "contexto": "",
     "tipo": "DOCX",
     "kb": 654,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/repo_documentos__u3__Manual_Usuario.pdf",
     "nombre": "Manual Usuario",
     "contexto": "",
     "tipo": "PDF",
     "kb": 747,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/repo_documentos__u3__Presentacion_U3.pdf",
     "nombre": "Presentacion U3",
     "contexto": "",
     "tipo": "PDF",
     "kb": 324,
     "origen": "Repositorio del equipo"
    },
    {
     "href": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/docs/repo_documentos__u3__Presentacion_U3.pptx",
     "nombre": "Presentacion U3",
     "contexto": "",
     "tipo": "PPTX",
     "kb": 307,
     "origen": "Repositorio del equipo"
    }
   ],
   "uso": {
    "cat": "remoto",
    "problema": "Elegir una VPN sin datos lleva a conexiones lentas o mal protegidas entre sedes.",
    "quien": "Empresas con sedes o teletrabajo, y cursos de redes y seguridad.",
    "reuso": "Repetir el experimento con el prototipo y los datos publicados para comparar las VPN en su propia red."
   },
   "ficha": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/FICHA.md",
   "carpeta": "SI-082_SEGTI/vpn-wireguard-openvpn-ipsec"
  }
 ]
};
