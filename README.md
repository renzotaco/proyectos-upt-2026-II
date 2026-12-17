# Proyectos destacados UPT 2026-II

Repositorio centralizado con los mejores proyectos finales (Unidad III) del semestre 2026-II de la Escuela Profesional de Ingeniería de Sistemas de la Universidad Privada de Tacna, en tres cursos: **Sistemas Operativos I (SI-682)**, **Sistemas Operativos II (SI-782)** y **Seguridad de TI (SI-082)**.

Total de proyectos catalogados: **14**.

## 🌐 Portafolio web interactivo

**[Abrir el portafolio interactivo](index.html)** — mapa en árbol de cursos y proyectos, búsqueda por tecnología, vista de tarjetas y ficha de cada proyecto. Para verlo como sitio, active GitHub Pages en *Settings → Pages → Deploy from a branch → `main` / `(root)`*; quedará en `https://<usuario>.github.io/proyectos-upt-2026-II/`. Localmente basta con abrir `index.html` en el navegador.

## Criterios de selección

1. **Calidad técnica:** proyectos mejor evaluados de cada curso en la rúbrica de *Proyecto Del Curso.pdf* (investigación, diseño, seguridad, implementación, documentación y repositorio).
2. **Evidencia verificable:** informe entregado, repositorio GitHub público con `README.md` y sitio en GitHub Pages accesibles (verificados el 17/12/2026), y estructura `/investigacion`, `/diseno`, `/implementacion`, `/manuales`, `/presentacion` completa o equivalente.

## Catálogo

### [SI-682 Sistemas Operativos I](SI-682_SO1/README.md)

| # | Proyecto | Integrantes | Tecnologías | GitHub original | GitHub Pages | Estructura |
|---|---|---|---|---|---|---|
| 1 | [Clúster de alta disponibilidad de seis nodos (WSFC, Windows Server 2022)](SI-682_SO1/cluster-ha-6-nodos-wsfc/FICHA.md) | Victor Cesar Carretero Hualpa, Cesar Fernando Hualpa Flores, Josue Andre Jimenez Romero, Michael Enrique Lazaro Cruz, Edison Meneses Inquilla, Adrian Fabricio Salas Acuña | Windows Server 2022, WSFC (Failover Clustering), iSCSI / almacenamiento compartido, Quórum, Active Directory, PowerShell | [AdrianSalasEPIS/Clustering---6-Nodos](https://github.com/AdrianSalasEPIS/Clustering---6-Nodos) | [sitio](https://adriansalasepis.github.io/Clustering---6-Nodos/) | Completa |
| 2 | [Monitor de conexiones RDP en Windows (correlación de eventos y red)](SI-682_SO1/monitor-rdp-windows/FICHA.md) | Dorian Maximo Lucas Avendaño Casapia, Piere Fabricio Carrillo Quenta, Fabiana Camila Del Pino Gonzalez, Dana Milagros Franco Ramos, Mattias Alessandro Lupaca Calani, Leonel Mathias Rivera Chucuya | Windows Server, Visor de eventos / RDP logs, Python, API con mTLS, Dashboard con TOTP, VLAN | [danitaxd/monitor-rdp-windows](https://github.com/danitaxd/monitor-rdp-windows) | [sitio](https://danitaxd.github.io/monitor-rdp-windows/) | Completa |
| 3 | [Chatbot RAG + MCP con ProjectSevera](SI-682_SO1/chatbot-rag-mcp-projectsevera/FICHA.md) | Milagros Condori Acero, Matteo Alejandro Cutipa Peralta, Mario Eduardo Gomez Mamani, Geovani Jesus Lajo Zuela, Emerson Adilson Pariguana Yujra, Andre Fernando Valdez Fernandez | Java 21 / Spring Boot, Python, RAG (Retrieval-Augmented Generation), MCP (Model Context Protocol), RBAC + BCrypt | [Adi-upt/FUENTE-SOI](https://github.com/Adi-upt/FUENTE-SOI) | [sitio](https://adi-upt.github.io/FUENTE-SOI/) | Completa |
| 4 | [Portal académico siempre disponible (NLB en IIS, AD DS redundante, DHCP failover y DFS-R)](SI-682_SO1/portal-academico-iis-nlb-adds/FICHA.md) | Emanuel Felipe Jose Atencio Vargas, Julio Samuel Cortez Mamani, Camilo Andres Llampazo Chiroque | Windows Server, IIS + NLB, AD DS redundante, DHCP failover, DFS-R, PowerShell, PlantUML | [ematevar/so1-prototipo-iis-adds](https://github.com/ematevar/so1-prototipo-iis-adds) | [sitio](https://ematevar.github.io/so1-prototipo-iis-adds/) | Completa |
| 5 | [Alta disponibilidad en SQL Server con Always On sobre Windows Server 2022](SI-682_SO1/sqlserver-always-on-ha/FICHA.md) | Diego Anthony Concori Calizaya, Eva Milen Contreras Vargas, Vania Yesenia Estela Orellana, Milagros Del Rosario Mendoza Valdivia, Nayeli Daniela Quispe Cancapa | Windows Server 2022, SQL Server 2022 Always On (AG), WSFC + testigo de quórum, Listener, PowerShell / T-SQL | [Nayeedann/proyecto-alta-disponibilidad-sqlserver](https://github.com/Nayeedann/proyecto-alta-disponibilidad-sqlserver) | [sitio](https://nayeedann.github.io/proyecto-alta-disponibilidad-sqlserver/) | Equivalente |

### [SI-782 Sistemas Operativos II](SI-782_SO2/README.md)

| # | Proyecto | Integrantes | Tecnologías | GitHub original | GitHub Pages | Estructura |
|---|---|---|---|---|---|---|
| 1 | [Alta disponibilidad con Kubernetes (k0s, 6 VPS)](SI-782_SO2/kubernetes-ha-k0s-6-vps/FICHA.md) | Sebastian Alejandro Cortez Apaza, Arturo Sebastian Cutipa Flores, Carlos Raí Jimenez Laura, Milagros Shadu Ludeña Bedoya, Ivan Quispe Huallpa, Luis Fernando Vilca Barrientos | Linux, Kubernetes (k0s), WireGuard (malla), HAProxy + Keepalived, WordPress (5 réplicas), NetworkPolicies, draw.io | [IvanQuispeHuallpa/so2-proyecto-kubernetes](https://github.com/IvanQuispeHuallpa/so2-proyecto-kubernetes) | [sitio](https://ivanquispehuallpa.github.io/so2-proyecto-kubernetes/) | Parcial |
| 2 | [Wazuh SIEM/XDR en 5 nodos (Azure)](SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/FICHA.md) | Diego Fabrizio Andia Navarro, Maria Jose Fernanda Coaguila Caceres, Victoria Isabel Lavarello Vidaurre, Edinson Oscar Luna Peña, Oscar Johanly Salas Cordero, Gustavo Adolfo Vargas Calizaya | Linux, Wazuh SIEM/XDR, Microsoft Azure, FIM / SCA, Detección de intrusiones SSH/RDP | [oscarsalas11/wazuh-siem-xdr-5-nodos-upt](https://github.com/oscarsalas11/wazuh-siem-xdr-5-nodos-upt) | [sitio](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/) | Parcial |
| 3 | [Cinco nodos Hermes (OpenClaw + Hermes Agent)](SI-782_SO2/cinco-nodos-hermes-openclaw/FICHA.md) | Christian Ronaldo Apaza Turpo, Adriana Rafaela Laos Gonzalez, Antony Piero Solorzano Zegarra | Linux, Bash, OpenClaw, Hermes Agent, Telegram (aprobaciones), draw.io | [AntonyS3010/cinco-nodos-hermes](https://github.com/AntonyS3010/cinco-nodos-hermes) | [sitio](https://antonys3010.github.io/cinco-nodos-hermes/) | Completa |
| 4 | [RustDesk: rastreo y análisis de logs de conexión remota](SI-782_SO2/rustdesk-logs-conexion-remota/FICHA.md) | Saul Jose Alvarado Urbano, Juan Carlos Calderon Rodriguez, Gabriela Estefania Cohaila Alvarado, Keyla Noelia Lopez Ojeda | Linux, RustDesk (servidor propio), Docker / docker-compose, Caddy (TLS), WireGuard, Python (dashboard) | [GabrielaCohailaAlvaradoE/RustDesk_SOII](https://github.com/GabrielaCohailaAlvaradoE/RustDesk_SOII) | [sitio](https://gabrielacohailaalvaradoe.github.io/RustDesk_SOII/) | Completa |
| 5 | [RETEQUE-OS (SIMAP-R): pedidos multicanal con n8n sobre Linux/contenedores en AWS](SI-782_SO2/reteque-os-n8n-aws/FICHA.md) | Manuel Andree Dongo Palza, Milton H Flores Chino, Usher Damiron Halanocca Rojas, Kevin Elvis Hinojosa Calloapaza, Yerry Maycol Tarqui Collatupa | Linux en AWS, n8n (automatización), Agente de IA, Docker Compose + Caddy (HTTPS), Supabase, API, panel web y app Android | [Yerrytc/N8N_SO2](https://github.com/Yerrytc/N8N_SO2) | [sitio](https://yerrytc.github.io/N8N_SO2/) | Completa |

### [SI-082 Seguridad de TI](SI-082_SEGTI/README.md)

| # | Proyecto | Integrantes | Tecnologías | GitHub original | GitHub Pages | Estructura |
|---|---|---|---|---|---|---|
| 1 | [Hermes](SI-082_SEGTI/hermes-administracion-segura-mensajeria/FICHA.md) | Ahmed Hasan Akhtar Oviedo, Carlos Daniel Ayala Ramos, Mayra Fernanda Chire Ramos, Sebastian Nicolas Fuentes Avalos, Gabriela Luzkalid Gutierrez Mamani | Python / FastAPI, MariaDB (Docker) + Alembic, AsyncSSH / SFTP, Bots de Telegram y Slack, Argon2 + RBAC + auditoría, Pruebas automatizadas | [CarlosAyala1989/herness-proyecto-seguridad](https://github.com/CarlosAyala1989/herness-proyecto-seguridad) | [sitio](https://carlosayala1989.github.io/herness-proyecto-seguridad/) | Equivalente |
| 2 | [SOC Wazuh](SI-082_SEGTI/soc-wazuh/FICHA.md) | David Jordan Anampa Pancca, Walter Emmanuel Salas Jimenez, Angel Jose Vargas Gutierrez | Wazuh, SOC / SIEM, Alertas por Telegram, Simulación de ataques, Linux / Windows agents | [AngelVargasGutierrez/wazuh-soc-proyecto-final](https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final) | [sitio](https://angelvargasgutierrez.github.io/wazuh-soc-proyecto-final/) | Completa |
| 3 | [WAF (Nginx+ModSecurity)](SI-082_SEGTI/waf-nginx-modsecurity-ha/FICHA.md) | Bruno Enrique Ancco Suaña, Andy Michael Calizaya Ladera, Cesar Nikolas Camac Melendez, Diego Fernando Castillo Mamani, Sergio Alberto Colque Ponce | Nginx (proxy inverso), ModSecurity + OWASP CRS, Keepalived, Pruebas de seguridad y rendimiento | [SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf](https://github.com/SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf) | [sitio](https://seguridad-de-ti.github.io/nginx-modsecurity-ha-waf/) | Parcial |
| 4 | [VPN (WireGuard/OpenVPN/IPsec)](SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/FICHA.md) | Sebastian Rodrigo Arce Bracamonte, Brian Danilo Chite Quispe, Mario Antonio Flores Ramos | WireGuard, OpenVPN, IPsec, Python (prototipo y análisis), Dashboard de resultados | [KrCrimson/seguridad-u3-vpn](https://github.com/KrCrimson/seguridad-u3-vpn) | [sitio](https://krcrimson.github.io/seguridad-u3-vpn/) | Parcial |

## Utilidades y casos de uso

Agrupación de los proyectos según su aplicación real. Cada fila enlaza a la ficha y al repositorio original del equipo.

### Continuidad de negocio y alta disponibilidad

| Proyecto | Problema que resuelve | A quién le sirve | Reutilizar |
|---|---|---|---|
| [Clúster de alta disponibilidad de seis nodos (WSFC, Windows Server 2022)](SI-682_SO1/cluster-ha-6-nodos-wsfc/FICHA.md) | Un servidor único detiene los servicios críticos cuando falla o entra en mantenimiento. | Áreas de TI de municipalidades, clínicas y PYMEs con servidores Windows. | [GitHub](https://github.com/AdrianSalasEPIS/Clustering---6-Nodos) |
| [Portal académico siempre disponible (NLB en IIS, AD DS redundante, DHCP failover y DFS-R)](SI-682_SO1/portal-academico-iis-nlb-adds/FICHA.md) | El portal institucional cae si falla su único servidor web o el controlador de dominio. | Universidades, colegios e instituciones públicas con portales sobre IIS. | [GitHub](https://github.com/ematevar/so1-prototipo-iis-adds) |
| [Alta disponibilidad en SQL Server con Always On sobre Windows Server 2022](SI-682_SO1/sqlserver-always-on-ha/FICHA.md) | La base de datos deja de atender cuando su único servidor falla. | Sistemas de ventas, facturación o historias clínicas que funcionan sobre SQL Server. | [GitHub](https://github.com/Nayeedann/proyecto-alta-disponibilidad-sqlserver) |
| [Alta disponibilidad con Kubernetes (k0s, 6 VPS)](SI-782_SO2/kubernetes-ha-k0s-6-vps/FICHA.md) | Una aplicación web alojada en un solo VPS queda fuera de línea ante cualquier caída. | Startups, PYMEs y laboratorios que publican aplicaciones en VPS de bajo costo. | [GitHub](https://github.com/IvanQuispeHuallpa/so2-proyecto-kubernetes) |

### Ciberseguridad defensiva y monitoreo

| Proyecto | Problema que resuelve | A quién le sirve | Reutilizar |
|---|---|---|---|
| [Monitor de conexiones RDP en Windows (correlación de eventos y red)](SI-682_SO1/monitor-rdp-windows/FICHA.md) | No se sabe quién se conecta por Escritorio Remoto, desde dónde ni cuándo. | Áreas de TI y de auditoría interna que administran servidores Windows con acceso RDP. | [GitHub](https://github.com/danitaxd/monitor-rdp-windows) |
| [Wazuh SIEM/XDR en 5 nodos (Azure)](SI-782_SO2/wazuh-siem-xdr-5-nodos-azure/FICHA.md) | Los incidentes en los servidores pasan inadvertidos sin un monitoreo central. | PYMEs y entidades públicas con servidores en la nube (Azure). | [GitHub](https://github.com/oscarsalas11/wazuh-siem-xdr-5-nodos-upt) |
| [SOC Wazuh](SI-082_SEGTI/soc-wazuh/FICHA.md) | Sin un centro de operaciones de seguridad, los ataques se detectan tarde o nunca. | Laboratorios de ciberseguridad, universidades y PYMEs que inician su propio SOC. | [GitHub](https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final) |
| [WAF (Nginx+ModSecurity)](SI-082_SEGTI/waf-nginx-modsecurity-ha/FICHA.md) | Las aplicaciones web quedan expuestas a ataques comunes (OWASP) y a la caída del proxy. | Instituciones y PYMEs que publican aplicaciones web propias. | [GitHub](https://github.com/SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf) |

### Automatización e inteligencia artificial

| Proyecto | Problema que resuelve | A quién le sirve | Reutilizar |
|---|---|---|---|
| [Chatbot RAG + MCP con ProjectSevera](SI-682_SO1/chatbot-rag-mcp-projectsevera/FICHA.md) | Las consultas repetitivas de soporte técnico saturan a la mesa de ayuda. | Mesas de ayuda de universidades y empresas que cuentan con documentación técnica propia. | [GitHub](https://github.com/Adi-upt/FUENTE-SOI) |
| [Cinco nodos Hermes (OpenClaw + Hermes Agent)](SI-782_SO2/cinco-nodos-hermes-openclaw/FICHA.md) | Administrar varios servidores Linux exige conectarse a mano a cada uno. | Equipos de TI pequeños y laboratorios universitarios con varios nodos Linux. | [GitHub](https://github.com/AntonyS3010/cinco-nodos-hermes) |
| [RETEQUE-OS (SIMAP-R): pedidos multicanal con n8n sobre Linux/contenedores en AWS](SI-782_SO2/reteque-os-n8n-aws/FICHA.md) | Los pedidos que llegan por varios canales se registran a mano y se pierden. | Negocios locales de comida y comercio minorista que reciben pedidos por WhatsApp y web. | [GitHub](https://github.com/Yerrytc/N8N_SO2) |

### Gestión de infraestructura y soporte remoto

| Proyecto | Problema que resuelve | A quién le sirve | Reutilizar |
|---|---|---|---|
| [RustDesk: rastreo y análisis de logs de conexión remota](SI-782_SO2/rustdesk-logs-conexion-remota/FICHA.md) | El soporte remoto con herramientas comerciales no deja trazabilidad propia de las sesiones. | Áreas de soporte técnico, colegios y PYMEs que atienden equipos a distancia. | [GitHub](https://github.com/GabrielaCohailaAlvaradoE/RustDesk_SOII) |
| [Hermes](SI-082_SEGTI/hermes-administracion-segura-mensajeria/FICHA.md) | Las tareas administrativas en servidores se ejecutan sin control de permisos ni auditoría. | Áreas de TI que administran servidores Linux y Windows Server. | [GitHub](https://github.com/CarlosAyala1989/herness-proyecto-seguridad) |
| [VPN (WireGuard/OpenVPN/IPsec)](SI-082_SEGTI/vpn-wireguard-openvpn-ipsec/FICHA.md) | Elegir una VPN sin datos lleva a conexiones lentas o mal protegidas entre sedes. | Empresas con sedes o teletrabajo, y cursos de redes y seguridad. | [GitHub](https://github.com/KrCrimson/seguridad-u3-vpn) |

## Estructura del repositorio

```text
proyectos-upt-2026-II/
├── index.html                 ← portafolio web interactivo (GitHub Pages)
├── assets/                    ← estilos, JavaScript, portadas SVG y vistas previas
├── README.md                  ← este catálogo
├── catalogo_proyectos.json    ← metadatos estructurados
├── catalogo_proyectos.csv     ← versión tabular
├── SI-682_SO1/ · SI-782_SO2/ · SI-082_SEGTI/
│   ├── README.md              ← tabla del curso
│   └── <proyecto>/
│       ├── FICHA.md           ← resumen técnico, integrantes, enlaces y cumplimiento
│       ├── docs/              ← informe, manuales y presentación (aula_* = Moodle, repo_* = GitHub)
│       └── repo_snapshot/     ← README, scripts y configuración ligera + ESTRUCTURA_REPO.md
├── scripts/                   ← generadores: build.py, gen_readme.py, gen_covers.py, gen_site.py
```

El código completo, los datasets, las evidencias y los archivos de más de 10 MB permanecen en el repositorio original de cada grupo; `repo_snapshot/` es una copia ligera para consulta.

## Autoría y uso

Cada proyecto pertenece a sus integrantes. Este catálogo se publica con fines académicos y de difusión; para reutilizar un proyecto, consulte y cite el repositorio original y su licencia.
