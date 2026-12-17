"""Genera assets/js/data.js (datos del sitio) y descarga las vistas previas de diagramas.

Fuente: catalogo_proyectos.json + metadatos editoriales de este archivo.
El sitio NO publica notas, códigos de estudiante ni niveles de selección.
Uso: python scripts/gen_site.py
"""
import json, os, re, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAT = json.loads((ROOT / "catalogo_proyectos.json").read_text(encoding="utf-8"))
PREV_DIR = ROOT / "assets" / "img" / "preview"

CURSOS = {
    "SO1": dict(codigo="SI-682", nombre="Sistemas Operativos I", color="so1"),
    "SO2": dict(codigo="SI-782", nombre="Sistemas Operativos II", color="so2"),
    "SEGTI": dict(codigo="SI-082", nombre="Seguridad de TI", color="segti"),
}

# corto: etiqueta del árbol · titulo: título visible · arq: arquitectura · kw: palabras clave de búsqueda
# prev: (ruta en el repo, rama, leyenda) de diagramas/capturas públicas del equipo
EDIT = {
 "cluster-ha-6-nodos-wsfc": dict(corto="Clúster HA de 6 nodos (WSFC)",
   arq=["Seis nodos Windows Server 2022 unidos en un clúster de conmutación por error (WSFC).",
        "Almacenamiento compartido iSCSI y testigo de quórum para tolerar la caída de nodos.",
        "Servicios de dominio (AD DS/DNS) y automatización del despliegue con PowerShell."],
   kw="alta disponibilidad failover cluster windows",
   prev=[("diseno/diagramas/Figura1_Arquitectura_General.png", "Arquitectura general"),
         ("diseno/diagramas/Figura3_Topologia_de_Red.png", "Topología de red")]),
 "monitor-rdp-windows": dict(corto="Monitor de conexiones RDP",
   arq=["Colector de eventos de inicio de sesión remoto (p. ej. 4624 y 4778) en servidores Windows.",
        "API protegida con TLS mutuo (mTLS) que correlaciona eventos de seguridad y de red.",
        "Tablero web con contraseña + TOTP, roles separados y red segmentada en VLAN."],
   kw="escritorio remoto logs auditoria eventos seguridad windows monitoreo",
   prev=[("diseno/arquitectura/01_Arquitectura_logica_final.png", "Arquitectura lógica"),
         ("diseno/diagramas/02_Topologia_de_red_final.png", "Topología de red")]),
 "chatbot-rag-mcp-projectsevera": dict(corto="Chatbot RAG + MCP",
   arq=["Backend Java 21 / Spring Boot con servicios Python para el flujo RAG.",
        "Recuperación sobre base vectorial y herramientas MCP de solo lectura conectadas a ProjectSevera.",
        "RBAC con BCrypt y pruebas de inyección de prompts y de archivos inválidos."],
   kw="inteligencia artificial ia llm chatbot soporte tecnico",
   prev=[("diseno/diagramas/figura_2_arquitectura_hexagonal.png", "Arquitectura hexagonal"),
         ("diseno/diagramas/figura_3_despliegue_fisico.png", "Despliegue físico")]),
 "portal-academico-iis-nlb-adds": dict(corto="Portal IIS con NLB y AD DS",
   arq=["Granja web IIS balanceada con Network Load Balancing (NLB).",
        "Controladores de dominio AD DS redundantes y DHCP en conmutación por error.",
        "Replicación de contenido con DFS-R entre servidores."],
   kw="alta disponibilidad web windows dominio balanceo",
   prev=[("diseno/diagramas/fig01_arquitectura_general.png", "Arquitectura general"),
         ("diseno/diagramas/fig02_topologia_red.png", "Topología de red")]),
 "kubernetes-ha-k0s-6-vps": dict(corto="Kubernetes k0s en 6 VPS",
   arq=["Clúster Kubernetes k0s sobre seis VPS unidos por una malla WireGuard.",
        "Entrada con HAProxy + Keepalived y conmutación automática.",
        "WordPress con 5 réplicas y NetworkPolicies; pruebas de continuidad y recuperación."],
   kw="contenedores orquestacion alta disponibilidad linux nube vpn",
   prev=[("docs/diagramas/01_arquitectura_general.png", "Arquitectura general"),
         ("docs/diagramas/02_topologia_red.png", "Topología de red")]),
 "wazuh-siem-xdr-5-nodos-azure": dict(corto="Wazuh SIEM/XDR en Azure",
   arq=["Wazuh Manager desplegado en Microsoft Azure.",
        "Agentes en cinco nodos con Windows Server y distribuciones Linux.",
        "Monitoreo de integridad (FIM), evaluación de configuración (SCA) y detección de intrusiones SSH/RDP."],
   kw="seguridad monitoreo nube siem xdr linux windows",
   prev=[]),
 "cinco-nodos-hermes-openclaw": dict(corto="Cinco nodos con Hermes",
   arq=["Agentes OpenClaw / Hermes que administran cinco nodos Linux.",
        "Solicitudes y aprobaciones gestionadas desde Telegram con roles.",
        "Automatización con scripts Bash y diagramas de arquitectura en draw.io."],
   kw="agentes ia automatizacion administracion linux mensajeria",
   prev=[("diseno/diagramas/png/d1_arquitectura.png", "Arquitectura"),
         ("diseno/diagramas/png/d2_red.png", "Red")]),
 "rustdesk-logs-conexion-remota": dict(corto="RustDesk: logs de conexión",
   arq=["Servidor RustDesk autoalojado (hbbs/hbbr) en contenedores Docker.",
        "Clientes conectados mediante túnel WireGuard y publicación con Caddy (TLS).",
        "Tablero en Python para rastrear sesiones y analizar logs, con RBAC."],
   kw="escritorio remoto logs auditoria contenedores vpn monitoreo",
   prev=[("site/img/dashboard.jpg", "Tablero de sesiones"),
         ("site/img/timeline.jpg", "Línea de tiempo de conexiones")]),
 "hermes-administracion-segura-mensajeria": dict(corto="Hermes: administración por mensajería",
   titulo="Hermes: administración segura de servidores mediante mensajería",
   arq=["Backend FastAPI con MariaDB en Docker y migraciones Alembic.",
        "Bots de Telegram y Slack como interfaz de administración.",
        "Acciones remotas por SSH/SFTP (AsyncSSH) con permisos por operación, Argon2 y auditoría persistente."],
   kw="bots chatops administracion servidores linux windows seguridad",
   prev=[("Proyecto_Final/implementacion/evidencias/web_escritorio.png", "Interfaz web")]),
 "soc-wazuh": dict(corto="SOC con Wazuh",
   titulo="SOC con Wazuh: detección y respuesta a incidentes",
   arq=["Wazuh como SIEM central de un Centro de Operaciones de Seguridad.",
        "Agentes en equipos Linux y Windows con alertas enviadas a Telegram.",
        "Manuales de ataques simulados, detección y reconexión."],
   kw="seguridad monitoreo siem incidentes alertas",
   prev=[("diseno/diagramas/diagrama_red.png", "Diagrama de red")]),
 "waf-nginx-modsecurity-ha": dict(corto="WAF Nginx + ModSecurity",
   titulo="Proxy inverso seguro de alta disponibilidad con WAF (Nginx + ModSecurity)",
   arq=["Dos proxies inversos Nginx con IP virtual gestionada por Keepalived.",
        "ModSecurity con OWASP Core Rule Set como firewall de aplicaciones web.",
        "Banco de pruebas automatizadas de seguridad, disponibilidad y rendimiento."],
   kw="seguridad web firewall alta disponibilidad owasp linux",
   prev=[("articulo/figuras/fig3_failover.png", "Ensayo de conmutación"),
         ("articulo/figuras/fig5_rendimiento.png", "Rendimiento medido")]),
 "sqlserver-always-on-ha": dict(corto="SQL Server Always On",
   arq=["Dos réplicas de SQL Server 2022 en un grupo de disponibilidad Always On con confirmación síncrona.",
        "Clúster de Windows (WSFC) con controlador de dominio, DNS y testigo de quórum; las aplicaciones se conectan a un listener.",
        "Scripts PowerShell y T-SQL de despliegue, respaldos y monitoreo, con 13 casos de prueba documentados."],
   kw="base de datos alta disponibilidad windows cluster failover sql",
   prev=[("img/arquitectura-logica.png", "Arquitectura lógica"), ("img/flujo-failover.png", "Flujo de conmutación")]),
 "reteque-os-n8n-aws": dict(corto="RETEQUE-OS: pedidos con n8n",
   titulo="RETEQUE-OS: pedidos multicanal con n8n sobre Linux y contenedores en AWS",
   arq=["API, panel web, tienda y app Android para recibir y gestionar pedidos.",
        "Flujos de n8n y un agente de IA con límites definidos para atender y despachar los pedidos.",
        "Contenedores con Docker Compose en Linux sobre AWS, publicados con Caddy (HTTPS) y datos en Supabase."],
   kw="automatizacion n8n ia agente comercio pedidos whatsapp nube aws linux contenedores docker",
   prev=[("diseno/diagramas/02-flujo-de-un-pedido.png", "Flujo de un pedido"), ("diseno/diagramas/04-flujos-de-n8n.png", "Flujos de n8n")]),
 "vpn-wireguard-openvpn-ipsec": dict(corto="VPN: WireGuard, OpenVPN, IPsec",
   titulo="Comparación de VPN: WireGuard, OpenVPN e IPsec",
   arq=["Despliegue comparativo de WireGuard, OpenVPN e IPsec.",
        "Prototipo en Python y corrida experimental con 30 clientes.",
        "Tablero de resultados de cifrado y rendimiento."],
   kw="redes cifrado tuneles rendimiento seguridad",
   prev=[("documentos/figuras/arquitectura.png", "Arquitectura del experimento")]),
}

# ---------------------------------------------------------------- utilidad práctica
CATEGORIAS = [
    dict(id="ha", nombre="Continuidad de negocio y alta disponibilidad",
         desc="Servicios que siguen funcionando cuando falla un servidor, una base de datos o un nodo."),
    dict(id="ciber", nombre="Ciberseguridad defensiva y monitoreo",
         desc="Detectar, registrar y bloquear amenazas antes de que afecten a la organización."),
    dict(id="ia", nombre="Automatización e inteligencia artificial",
         desc="Agentes, flujos y asistentes que reducen el trabajo manual del área de TI y del negocio."),
    dict(id="remoto", nombre="Gestión de infraestructura y soporte remoto",
         desc="Administrar servidores y atender equipos a distancia con control y trazabilidad."),
]
# cat · problema (1 línea) · quien (caso de uso) · reuso (cómo reutilizarlo)
USO = {
 "cluster-ha-6-nodos-wsfc": ("ha", "Un servidor único detiene los servicios críticos cuando falla o entra en mantenimiento.",
    "Áreas de TI de municipalidades, clínicas y PYMEs con servidores Windows.",
    "Seguir el manual de despliegue y los scripts PowerShell del repositorio para montar el clúster en un laboratorio virtual antes de producción."),
 "monitor-rdp-windows": ("ciber", "No se sabe quién se conecta por Escritorio Remoto, desde dónde ni cuándo.",
    "Áreas de TI y de auditoría interna que administran servidores Windows con acceso RDP.",
    "Desplegar el colector, la API y el tablero del repositorio para auditar los inicios de sesión remotos."),
 "chatbot-rag-mcp-projectsevera": ("ia", "Las consultas repetitivas de soporte técnico saturan a la mesa de ayuda.",
    "Mesas de ayuda de universidades y empresas que cuentan con documentación técnica propia.",
    "Adaptar el backend Spring Boot y cargar la base de conocimiento propia en el flujo RAG."),
 "portal-academico-iis-nlb-adds": ("ha", "El portal institucional cae si falla su único servidor web o el controlador de dominio.",
    "Universidades, colegios e instituciones públicas con portales sobre IIS.",
    "Reproducir la granja IIS con NLB y los controladores de dominio redundantes con los scripts y guías del repositorio."),
 "sqlserver-always-on-ha": ("ha", "La base de datos deja de atender cuando su único servidor falla.",
    "Sistemas de ventas, facturación o historias clínicas que funcionan sobre SQL Server.",
    "Ejecutar los scripts PowerShell y T-SQL del repositorio y validar el resultado con sus 13 casos de prueba."),
 "kubernetes-ha-k0s-6-vps": ("ha", "Una aplicación web alojada en un solo VPS queda fuera de línea ante cualquier caída.",
    "Startups, PYMEs y laboratorios que publican aplicaciones en VPS de bajo costo.",
    "Partir de los manifiestos de Kubernetes y de la configuración de HAProxy y Keepalived del repositorio."),
 "wazuh-siem-xdr-5-nodos-azure": ("ciber", "Los incidentes en los servidores pasan inadvertidos sin un monitoreo central.",
    "PYMEs y entidades públicas con servidores en la nube (Azure).",
    "Usar el manual de despliegue en Azure y la guía de agentes para instalar Wazuh en sus propios nodos."),
 "cinco-nodos-hermes-openclaw": ("ia", "Administrar varios servidores Linux exige conectarse a mano a cada uno.",
    "Equipos de TI pequeños y laboratorios universitarios con varios nodos Linux.",
    "Tomar los scripts Bash y la configuración de los agentes, con aprobaciones por Telegram."),
 "rustdesk-logs-conexion-remota": ("remoto", "El soporte remoto con herramientas comerciales no deja trazabilidad propia de las sesiones.",
    "Áreas de soporte técnico, colegios y PYMEs que atienden equipos a distancia.",
    "Levantar el servidor RustDesk con Docker Compose y conectar el tablero de logs del repositorio."),
 "reteque-os-n8n-aws": ("ia", "Los pedidos que llegan por varios canales se registran a mano y se pierden.",
    "Negocios locales de comida y comercio minorista que reciben pedidos por WhatsApp y web.",
    "Reutilizar los flujos de n8n, el Docker Compose y el manual de despliegue en AWS del repositorio."),
 "hermes-administracion-segura-mensajeria": ("remoto", "Las tareas administrativas en servidores se ejecutan sin control de permisos ni auditoría.",
    "Áreas de TI que administran servidores Linux y Windows Server.",
    "Instalar con el script del repositorio, conectar el bot de Telegram o de Slack y definir permisos por operación."),
 "soc-wazuh": ("ciber", "Sin un centro de operaciones de seguridad, los ataques se detectan tarde o nunca.",
    "Laboratorios de ciberseguridad, universidades y PYMEs que inician su propio SOC.",
    "Seguir los manuales técnico, de ataques y de reconexión del repositorio para montar el laboratorio."),
 "waf-nginx-modsecurity-ha": ("ciber", "Las aplicaciones web quedan expuestas a ataques comunes (OWASP) y a la caída del proxy.",
    "Instituciones y PYMEs que publican aplicaciones web propias.",
    "Usar la configuración de Nginx, ModSecurity y Keepalived y el banco de pruebas del repositorio."),
 "vpn-wireguard-openvpn-ipsec": ("remoto", "Elegir una VPN sin datos lleva a conexiones lentas o mal protegidas entre sedes.",
    "Empresas con sedes o teletrabajo, y cursos de redes y seguridad.",
    "Repetir el experimento con el prototipo y los datos publicados para comparar las VPN en su propia red."),
}

BRANCH = {"Adi-upt/FUENTE-SOI": "master", "SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf": "master"}


def etiqueta_doc(nombre):
    base = os.path.splitext(nombre)[0]
    base = re.sub(r"^(aula|repo)_", "", base)
    parts = [p for p in base.split("__") if p]
    txt = parts[-1] if parts else base
    txt = re.sub(r"[_]+", " ", txt).strip()
    ctx = " · ".join(p.replace("_", " ") for p in parts[:-1] if p.lower() not in {"docs", "pdf", "documentos", "u3"})
    return txt, ctx


def descargar(repo, ruta, destino):
    if destino.exists():
        return True
    url = f"https://raw.githubusercontent.com/{repo}/{BRANCH.get(repo, 'main')}/{urllib.parse.quote(ruta)}"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "portafolio-proyectos-academicos"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        if not data[:4] in (b"\x89PNG", b"\xff\xd8\xff\xe0", b"\xff\xd8\xff\xe1", b"\xff\xd8\xff\xdb") and not data[:3] == b"\xff\xd8\xff":
            print("  formato inesperado, se omite:", ruta); return False
        destino.write_bytes(data); return True
    except Exception as e:
        print("  no se pudo descargar", ruta, e); return False


def main():
    PREV_DIR.mkdir(parents=True, exist_ok=True)
    proyectos = []
    for r in CAT["proyectos"]:
        e = EDIT[r["slug"]]; repo = r["github"].replace("https://github.com/", "")
        previews = []
        for i, (ruta, leyenda) in enumerate(e["prev"], 1):
            ext = os.path.splitext(ruta)[1].lower()
            dest = PREV_DIR / f"{r['slug']}-{i}{ext}"
            if descargar(repo, ruta, dest):
                previews.append(dict(src=f"assets/img/preview/{dest.name}", leyenda=leyenda,
                                     fuente=f"{r['github']}/blob/{BRANCH.get(repo, 'main')}/{ruta}"))
        docs = []
        for d in r["documentos"]:
            f = ROOT / r["ruta"] / d
            if not f.exists():
                continue
            label, ctx = etiqueta_doc(f.name)
            docs.append(dict(href=f"{r['ruta']}/{d}", nombre=label, contexto=ctx, tipo=f.suffix[1:].upper(),
                             kb=round(f.stat().st_size / 1024),
                             origen="Entrega del curso" if f.name.startswith("aula_") else "Repositorio del equipo"))
        proyectos.append(dict(
            slug=r["slug"], curso=r["curso"], orden=r["orden"], titulo=e.get("titulo", r["titulo"]), corto=e["corto"],
            integrantes=r["integrantes"], resumen=r["resumen"], arquitectura=e["arq"], tecnologias=r["tecnologias"],
            palabras=e["kw"], github=r["github"], github_extra=r.get("github_extra", []), pages=r["github_pages"], repo=repo,
            portada=f"assets/img/covers/{r['slug']}.svg", vistas=previews, docs=docs,
            uso=dict(zip(("cat", "problema", "quien", "reuso"), USO[r["slug"]])),
            ficha=f"{r['ruta']}/FICHA.md", carpeta=r["ruta"]))
    data = dict(semestre="2026-II", institucion="Universidad Privada de Tacna", categorias=CATEGORIAS,
                escuela="Escuela Profesional de Ingeniería de Sistemas (EPIS)",
                docente="Dr. Renzo Alberto Taco Coayla", cursos=CURSOS, proyectos=proyectos)
    out = ROOT / "assets" / "js" / "data.js"; out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("/* Generado por scripts/gen_site.py — no editar a mano. */\nwindow.PORTAFOLIO = "
                   + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"data.js: {len(proyectos)} proyectos, {sum(len(p['vistas']) for p in proyectos)} vistas previas")
    enriquecer_catalogo()
    actualizar_index(len(proyectos))


def enriquecer_catalogo():
    """Añade la utilidad práctica al catálogo JSON/CSV (sin notas ni datos sensibles)."""
    nombres = {c["id"]: c["nombre"] for c in CATEGORIAS}
    f = ROOT / "catalogo_proyectos.json"; d = json.loads(f.read_text(encoding="utf-8"))
    for r in d["proyectos"]:
        cat, prob, quien, reuso = USO[r["slug"]]
        r.update(aplicacion=nombres[cat], problema=prob, caso_de_uso=quien, como_reutilizar=reuso)
    d["total"] = len(d["proyectos"])
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    import csv
    with open(ROOT / "catalogo_proyectos.csv", "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["curso", "codigo_curso", "orden", "titulo", "integrantes", "github", "github_pages", "tecnologias",
                    "estructura", "aplicacion", "problema", "caso_de_uso", "como_reutilizar", "ruta"])
        for r in d["proyectos"]:
            w.writerow([r["curso"], r["codigo_curso"], r["orden"], r["titulo"], "; ".join(r["integrantes"]), r["github"],
                        r["github_pages"], "; ".join(r["tecnologias"]), r["estructura"], r["aplicacion"], r["problema"],
                        r["caso_de_uso"], r["como_reutilizar"], r["ruta"]])


def actualizar_index(n):
    """Mantiene los contadores estáticos de index.html (meta y textos de respaldo) iguales al total real."""
    f = ROOT / "index.html"; t = f.read_text(encoding="utf-8")
    t = re.sub(r"con los \d+ proyectos finales", f"con los {n} proyectos finales", t)
    t = re.sub(r"(<[^>]*data-total[^>]*>)\d+(<)", rf"\g<1>{n}\2", t)
    t = re.sub(r'content="\d+ proyectos de', f'content="{n} proyectos de', t)
    f.write_text(t, encoding="utf-8")


if __name__ == "__main__":
    main()
