"""Construye proyectos-upt-2026-II a partir de los Excel de evaluación (solo lectura)."""
import csv, hashlib, json, os, re, shutil, sys, time, urllib.parse, urllib.request
from pathlib import Path
import openpyxl

UPT = Path(r"C:\Download\downpdfs\ARTICLES\Universidad\upt")
OUT = Path(r"C:\Download\downpdfs\ARTICLES\Universidad\proyectos-upt-2026-II")
TREES = Path(r"C:\Users\Owner\AppData\Local\Temp\upt_trees")
UMBRAL, MIN_APROB, MIN_PROY = 14.0, 11.0, 3   # "pocos" = menos de 3 proyectos >= 14
# Proyectos incorporados por criterio técnico (repositorio público, estructura del estándar o equivalente
# y documentación/implementación útil) aunque su nota final no alcanzó el umbral.
INCLUSION_TECNICA = {"Yerrytc/N8N_SO2", "Nayeedann/proyecto-alta-disponibilidad-sqlserver"}

CURSOS = {
    "SO1": dict(codigo="SI-682", carpeta="SI-682_SO1", nombre="Sistemas Operativos I",
                excel=UPT/"so1/Eval_U3_07_Proyecto_Final_U3.xlsx",
                moodle=UPT/"so1/Unidad III/Actividades/SI-682 - EPIS A-Semana 17 Proyecto final Unidad 3-140876"),
    "SO2": dict(codigo="SI-782", carpeta="SI-782_SO2", nombre="Sistemas Operativos II",
                excel=UPT/"so2/Eval_U3_07_Proyecto_Final_U3.xlsx",
                moodle=UPT/"so2/Unidad III/Actividades/SI-782 - EPIS A-Semana 17 Proyecto final Unidad 3-140877"),
    "SEGTI": dict(codigo="SI-082", carpeta="SI-082_SEGTI", nombre="Seguridad de TI",
                  excel=UPT/"segti/Eval_U3_07_Proyecto_Final_U3.xlsx",
                  moodle=UPT/"segti/unidad3/Actividades/SI-082 - EPIS A-Semana 17 Proyecto final Unidad 3-140878"),
}

# Metadatos descriptivos por repositorio principal (título desde la retroalimentación del Excel).
META = {
 "AdrianSalasEPIS/Clustering---6-Nodos": dict(slug="cluster-ha-6-nodos-wsfc",
    tec=["Windows Server 2022", "WSFC (Failover Clustering)", "iSCSI / almacenamiento compartido", "Quórum", "Active Directory", "PowerShell"],
    resumen="Clúster de conmutación por error de seis nodos sobre Windows Server 2022 con almacenamiento compartido, quórum y servicios de alta disponibilidad."),
 "danitaxd/monitor-rdp-windows": dict(slug="monitor-rdp-windows",
    tec=["Windows Server", "Visor de eventos / RDP logs", "Python", "API con mTLS", "Dashboard con TOTP", "VLAN"],
    resumen="Monitor que recolecta y correlaciona eventos de Escritorio Remoto (RDP) y de red en Windows, con colector, API protegida por mTLS y tablero con autenticación TOTP."),
 "Adi-upt/FUENTE-SOI": dict(slug="chatbot-rag-mcp-projectsevera",
    tec=["Java 21 / Spring Boot", "Python", "RAG (Retrieval-Augmented Generation)", "MCP (Model Context Protocol)", "RBAC + BCrypt"],
    resumen="Chatbot de soporte técnico con RAG y herramientas MCP de solo lectura integrado con ProjectSevera; incluye pruebas de prompt injection y control de acceso por roles."),
 "ematevar/so1-prototipo-iis-adds": dict(slug="portal-academico-iis-nlb-adds",
    tec=["Windows Server", "IIS + NLB", "AD DS redundante", "DHCP failover", "DFS-R", "PowerShell", "PlantUML"],
    resumen="Portal académico siempre disponible: balanceo NLB en IIS, controladores de dominio redundantes, DHCP en conmutación por error y replicación DFS-R."),
 "IvanQuispeHuallpa/so2-proyecto-kubernetes": dict(slug="kubernetes-ha-k0s-6-vps",
    tec=["Linux", "Kubernetes (k0s)", "WireGuard (malla)", "HAProxy + Keepalived", "WordPress (5 réplicas)", "NetworkPolicies", "draw.io"],
    resumen="Clúster Kubernetes k0s real sobre seis VPS con malla WireGuard, HAProxy/Keepalived y WordPress replicado; pruebas de continuidad y recuperación."),
 "oscarsalas11/wazuh-siem-xdr-5-nodos-upt": dict(slug="wazuh-siem-xdr-5-nodos-azure",
    tec=["Linux", "Wazuh SIEM/XDR", "Microsoft Azure", "FIM / SCA", "Detección de intrusiones SSH/RDP"],
    resumen="Plataforma SIEM/XDR con Wazuh desplegada en Azure para monitorear cinco nodos, con FIM, SCA, detección de intrusiones y modelo costo-beneficio."),
 "AntonyS3010/cinco-nodos-hermes": dict(slug="cinco-nodos-hermes-openclaw",
    tec=["Linux", "Bash", "OpenClaw", "Hermes Agent", "Telegram (aprobaciones)", "draw.io"],
    resumen="Administración de cinco nodos Linux mediante agentes OpenClaw/Hermes con aprobaciones y roles gestionados vía Telegram."),
 "GabrielaCohailaAlvaradoE/RustDesk_SOII": dict(slug="rustdesk-logs-conexion-remota",
    tec=["Linux", "RustDesk (servidor propio)", "Docker / docker-compose", "Caddy (TLS)", "WireGuard", "Python (dashboard)"],
    resumen="Servidor RustDesk propio con cinco clientes y tablero para rastrear y analizar logs de conexiones remotas, asegurado con WireGuard, TLS y RBAC."),
 "CarlosAyala1989/herness-proyecto-seguridad": dict(slug="hermes-administracion-segura-mensajeria",
    tec=["Python / FastAPI", "MariaDB (Docker) + Alembic", "AsyncSSH / SFTP", "Bots de Telegram y Slack", "Argon2 + RBAC + auditoría", "Pruebas automatizadas"],
    resumen="Hermes: administración centralizada de servidores Linux y Windows Server desde bots de Telegram y Slack, con permisos por operación, auditoría persistente, SSH/SFTP controlado, pruebas automatizadas e instalador."),
 "AngelVargasGutierrez/wazuh-soc-proyecto-final": dict(slug="soc-wazuh",
    tec=["Wazuh", "SOC / SIEM", "Alertas por Telegram", "Simulación de ataques", "Linux / Windows agents"],
    resumen="Centro de Operaciones de Seguridad (SOC) con Wazuh: detección, alertas por Telegram y manual de ataques simulados y reconexión."),
 "SEGURIDAD-DE-TI/nginx-modsecurity-ha-waf": dict(slug="waf-nginx-modsecurity-ha",
    tec=["Nginx (proxy inverso)", "ModSecurity + OWASP CRS", "Keepalived", "Pruebas de seguridad y rendimiento"],
    resumen="Proxy inverso seguro de alta disponibilidad con WAF (Nginx + ModSecurity + OWASP CRS) y conmutación automática con Keepalived."),
 "Nayeedann/proyecto-alta-disponibilidad-sqlserver": dict(slug="sqlserver-always-on-ha",
    tec=["Windows Server 2022", "SQL Server 2022 Always On (AG)", "WSFC + testigo de quórum", "Listener", "PowerShell / T-SQL"],
    resumen="Base de datos siempre disponible: dos réplicas de SQL Server 2022 en un grupo de disponibilidad Always On síncrono sobre WSFC, con listener, conmutación automática y 13 casos de prueba documentados."),
 "Yerrytc/N8N_SO2": dict(slug="reteque-os-n8n-aws",
    tec=["Linux en AWS", "n8n (automatización)", "Agente de IA", "Docker Compose + Caddy (HTTPS)", "Supabase", "API, panel web y app Android"],
    resumen="RETEQUE-OS (SIMAP-R): plataforma de pedidos multicanal para un negocio local, con flujos n8n y un agente de IA desplegados en contenedores Linux sobre AWS, publicada con HTTPS y documentada con manuales de despliegue y de usuario."),
 "KrCrimson/seguridad-u3-vpn": dict(slug="vpn-wireguard-openvpn-ipsec",
    tec=["WireGuard", "OpenVPN", "IPsec", "Python (prototipo y análisis)", "Dashboard de resultados"],
    resumen="Comparación experimental de WireGuard, OpenVPN e IPsec (cifrado y rendimiento) con prototipo, corrida de 30 clientes y tablero de resultados."),
}

REQ = ["investigacion", "diseno", "implementacion", "manuales", "presentacion"]
# Equivalencias declaradas cuando el repositorio organiza el estándar con otros nombres de carpeta.
EQUIV = {
    "Nayeedann/proyecto-alta-disponibilidad-sqlserver": {
        "investigacion": "referencias/ (artículos por tema) y documentos/Articulo_IMRD",
        "diseno": "img/ (arquitectura lógica, física y virtual) y documentos/Plan_de_Pruebas",
        "implementacion": "scripts/ (PowerShell y T-SQL) y evidencias/",
        "manuales": "documentos/Manual_de_Despliegue y documentos/Manual_de_Usuario",
        "presentacion": "documentos/Presentacion_Final_HA_SQLServer",
    },
}
CODE_EXT = {".sh", ".ps1", ".psm1", ".bat", ".cmd", ".py", ".js", ".ts", ".java", ".go", ".sql", ".yml", ".yaml",
            ".conf", ".cfg", ".ini", ".toml", ".md", ".txt", ".puml", ".plantuml", ".drawio", ".json", ".xml",
            ".properties", ".service", ".tf", ".html", ".css"}
CODE_NAMES = {"dockerfile", "makefile", "docker-compose.yml", "caddyfile", "requirements.txt", "pom.xml"}
EXCL_DIRS = re.compile(r"(^|/)(node_modules|venv|\.venv|env|__pycache__|\.git|datos|bibliografia|referencias|fuentes|"
                       r"fuentes_bibliograficas|articulos|downloads|\.impeccable|\.playwright-cli|output|evidencias|evidence|"
                       r"laboratorios[^/]*|Laboratorios[^/]*|dist|build|target|vendor|site-packages|\.agents|capturas)(/|$)", re.I)
SECRET_NAMES = re.compile(r"(^|/)(\.env(\..*)?|.*\.pem|.*\.key|.*\.p12|.*\.pfx|id_rsa.*|credentials.*|secrets?\..*)$", re.I)
SECRET_RX = re.compile(r"(\d{8,10}:[A-Za-z0-9_-]{35})|(ghp_[A-Za-z0-9]{30,})|(github_pat_[A-Za-z0-9_]{40,})|"
                       r"(AKIA[0-9A-Z]{16})|(sk-[A-Za-z0-9_-]{32,})|(xox[baprs]-[A-Za-z0-9-]{10,})|"
                       r"(-----BEGIN [A-Z ]*PRIVATE KEY-----)|(AIza[0-9A-Za-z_-]{35})")
MAX_CODE_FILE, MAX_SNAP_TOTAL, MAX_DOC = 200_000, 6_000_000, 10 * 2**20
DOC_EXT = {".pdf", ".pptx", ".docx"}


CODIGOS = set()


def redactar(texto):
    """Quita los códigos de estudiante de un texto (p. ej. «Apellido, Nombre (2023012345)»)."""
    # hosts de producción con IP pública incrustada (p. ej. api.1-2-3-4.sslip.io)
    texto = re.sub(r"\d{1,3}-\d{1,3}-\d{1,3}-\d{1,3}(?=\.(sslip|nip)\.io)", "IP-PUBLICA", texto)
    texto = re.sub(r"elastic-ip-asignada-\d{1,3}-\d{1,3}-\d{1,3}-\d{1,3}", "elastic-ip-asignada", texto)
    for c in CODIGOS:
        if c in texto:
            texto = re.sub(r"\s*[\(\[]\s*" + c + r"\s*[\)\]]", "", texto)
            texto = re.sub(r"\b" + c + r"\b", "", texto)
    return texto


def redactar_carpeta(d):
    n = 0
    for f in Path(d).rglob("*"):
        if f.is_file() and f.suffix.lower() not in {".png", ".jpg", ".jpeg", ".gif", ".pdf", ".docx", ".pptx", ".xlsx"}:
            try: t = f.read_text(encoding="utf-8")
            except Exception: continue
            r = redactar(t)
            if r != t: f.write_text(r, encoding="utf-8"); n += 1
    return n


def num(x):
    try: return float(str(x).replace(",", "."))
    except Exception: return 0.0


def leer_excel(curso):
    ws = openpyxl.load_workbook(CURSOS[curso]["excel"], read_only=True, data_only=True).worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    h = [str(c or "") for c in rows[0]]
    idx = lambda name: next(i for i, c in enumerate(h) if c.startswith(name))
    i_nom, i_arch, i_gh, i_pg, i_nota = idx("Apellidos"), idx("Archivo"), idx("Enlace GitHub"), idx("Enlace GitHub Pages"), idx("Nota (0-20)")
    i_aula = next((i for i, c in enumerate(h) if c.startswith("Nota Aula")), None)
    i_sus = next((i for i, c in enumerate(h) if c.startswith("Nota Sust") or c.startswith("Nota Expo")), None)
    alumnos = []
    for r in rows[1:]:
        if not r or not r[i_nom]: continue
        if r[1] and re.fullmatch(r"\d{10}", str(r[1]).strip()): CODIGOS.add(str(r[1]).strip())
        alumnos.append(dict(nombre=str(r[i_nom]).strip(), archivo=str(r[i_arch] or ""), gh=str(r[i_gh] or ""),
                            pages=str(r[i_pg] or ""), nota=num(r[i_nota]),
                            aula=num(r[i_aula]) if i_aula is not None else num(r[i_nota]),
                            sus=num(r[i_sus]) if i_sus is not None else None,
                            fb=str(r[-1] or "")))
    return alumnos


def agrupar(alumnos):
    grupos = {}
    for a in alumnos:
        links = re.findall(r"https://github\.com/[\w.-]+/[\w.-]+", a["gh"])
        if not links: continue
        key = links[0].replace("https://github.com/", "")
        g = grupos.setdefault(key, dict(repo=key, repos_extra=[l.replace("https://github.com/", "") for l in links[1:]],
                                        pages=a["pages"], miembros=[], fb=a["fb"]))
        g["miembros"].append(a)
    for g in grupos.values():
        m = re.search(r"«([^»]+)»", g["fb"]); g["titulo"] = m.group(1) if m else g["repo"]
        g["nota_aula"] = max(x["aula"] for x in g["miembros"])
        g["nota_proyecto"] = max(x["nota"] for x in g["miembros"])  # mejor nota final de un integrante que sustentó
        sus = [x["sus"] for x in g["miembros"] if x["sus"]]
        g["sustentaron"] = len(sus) if g["miembros"][0]["sus"] is not None else len(g["miembros"])
        rub = re.search(r"(\d+(?:\.\d+)?)/100", g["fb"]); g["rubrica_100"] = float(rub.group(1)) if rub else None
    return list(grupos.values())


def nombre_bonito(n):
    ap, _, no = n.partition(",")
    return f"{no.strip().title()} {ap.strip().title()}".strip()


def http(url, binary=True, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "catalogo-proyectos-academicos"})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:
            if k == tries - 1: raise
            time.sleep(2)


def raw_url(repo, branch, path):
    return f"https://raw.githubusercontent.com/{repo}/{branch}/{urllib.parse.quote(path)}"


def arbol(repo):
    f = repo.replace("/", "_")
    meta = json.load(open(TREES/f"meta_{f}.json", encoding="utf-8"))
    tree = json.load(open(TREES/f"tree_{f}.json", encoding="utf-8"))
    return meta, [x for x in tree["tree"] if x["type"] == "blob"]


def cumplimiento(blobs, repo=None):
    paths = [b["path"].lower() for b in blobs]
    tops = {p.split("/")[0] for p in paths if "/" in p}
    seg = {s for p in paths for s in p.split("/")[:-1]}
    estricto = [r for r in REQ if r in tops]
    anidado = [r for r in REQ if r not in tops and any(s.startswith(r) for s in seg)]
    readme = "readme.md" in paths
    nivel = "Completa" if len(estricto) == 5 else ("Equivalente" if len(estricto) + len(anidado) >= 3 else "Parcial")
    eq = EQUIV.get(repo, {})
    if eq:
        anidado = [r for r in REQ if r not in estricto and r in eq]
        nivel = "Equivalente" if len(estricto) + len(anidado) >= 3 else nivel
    return dict(nivel=nivel, carpetas_raiz=estricto, carpetas_anidadas=anidado, equivalencias=eq,
                faltantes=[r for r in REQ if r not in estricto and r not in anidado], readme=readme)


def huella_pdf(data):
    """Identifica PDFs con el mismo contenido aunque se hayan exportado por separado."""
    try:
        import io, pypdf
        r = pypdf.PdfReader(io.BytesIO(data))
        return (len(r.pages), re.sub(r"\W+", "", (r.pages[0].extract_text() or ""))[:400])
    except Exception:
        return None


def snapshot(repo, branch, blobs, dest):
    dest.mkdir(parents=True, exist_ok=True)
    total, n, omit_secret = 0, 0, []
    elegidos = []
    for b in sorted(blobs, key=lambda x: (x["path"].count("/"), x["path"])):
        p, size = b["path"], b.get("size", 0)
        name = p.split("/")[-1].lower(); ext = os.path.splitext(name)[1]
        if EXCL_DIRS.search(p) or size > MAX_CODE_FILE or size == 0: continue
        if SECRET_NAMES.search(p): omit_secret.append(p); continue
        if not (ext in CODE_EXT or name in CODE_NAMES): continue
        if ext in {".json", ".html", ".css", ".xml"} and size > 60_000: continue
        if total + size > MAX_SNAP_TOTAL: break
        elegidos.append(b); total += size
    for b in elegidos:
        data = http(raw_url(repo, branch, b["path"]))
        if SECRET_RX.search(data.decode("utf-8", "ignore")):
            omit_secret.append(b["path"]); continue
        t = dest / b["path"]; t.parent.mkdir(parents=True, exist_ok=True)
        try: data = redactar(data.decode("utf-8")).encode("utf-8")
        except UnicodeDecodeError: pass
        t.write_bytes(data); n += 1
    # Estructura completa del repositorio (para conocer lo que no se copió)
    with open(dest / "ESTRUCTURA_REPO.md", "w", encoding="utf-8") as f:
        f.write(f"# Estructura del repositorio original\n\nFuente: https://github.com/{repo} (rama `{branch}`)\n\n")
        f.write(f"Archivos en el repositorio: {len(blobs)} · tamaño total ≈ {sum(x.get('size',0) for x in blobs)/2**20:.1f} MB\n\n")
        f.write(f"Este snapshot conserva solo {n} archivos ligeros (código, scripts, configuración, Markdown); "
                "los PDF, imágenes, datasets, artículos descargados y archivos > 10 MB quedan en el repositorio original.\n\n```text\n")
        for b in sorted(blobs, key=lambda x: x["path"]):
            if re.search(r"(^|/)(node_modules|\.git|__pycache__|venv|\.venv)(/|$)", b["path"]): continue
            f.write(f"{b['path']}  ({b.get('size',0)/1024:.0f} KB)\n")
        f.write("```\n")
    return n, total, omit_secret


def norm_stem(name):
    s = os.path.splitext(name)[0].lower()
    return re.sub(r"(\s*\(\d+\)|-\d+)$", "", s).strip()


def limpiar_nombre(n):
    return re.sub(r"(?i)sustentaci[oó]n", "Presentacion", n)


def copiar_docs(curso, g, dest, blobs, repo, branch):
    dest.mkdir(parents=True, exist_ok=True)
    copiados, hashes, stems = [], set(), {}
    import unicodedata
    plano = lambda t: set(unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().upper().replace(",", "").split())
    nombres = [plano(m["nombre"]) for m in g["miembros"]]
    moodle = CURSOS[curso]["moodle"]
    cand = []
    for d in sorted(moodle.iterdir()):
        if plano(d.name.split("_")[0]) not in nombres: continue
        cand += [f for f in d.iterdir() if f.suffix.lower() in DOC_EXT]
    # preferir PDF sobre DOCX del mismo nombre; deduplicar por hash y por nombre normalizado (quedarse con el mayor)
    pdf_stems = {norm_stem(f.name) for f in cand if f.suffix.lower() == ".pdf"}
    huellas = set()
    for f in sorted(cand, key=lambda x: -x.stat().st_size):
        if f.suffix.lower() == ".docx" and norm_stem(f.name) in pdf_stems: continue
        if f.stat().st_size > MAX_DOC: continue
        raw = f.read_bytes(); h = hashlib.sha256(raw).hexdigest()
        key = (norm_stem(f.name), f.suffix.lower())
        hp = huella_pdf(raw) if f.suffix.lower() == ".pdf" else None
        if h in hashes or key in stems or (hp and hp in huellas): continue
        hashes.add(h); stems[key] = f
        if hp: huellas.add(hp)
        nuevo = limpiar_nombre("aula_" + re.sub(r"[^\w.-]+", "_", f.name))
        shutil.copy2(f, dest / nuevo)  # copia: el original de Moodle no se toca
        copiados.append(dict(archivo=f"docs/{nuevo}", origen="Entrega Moodle Semana 17", bytes=f.stat().st_size))
    # documentos clave publicados en el repositorio (manuales/presentación), <= 10 MB
    total = sum(c["bytes"] for c in copiados)
    for b in blobs:
        p = b["path"]; low = p.lower(); ext = os.path.splitext(low)[1]
        if ext not in DOC_EXT or b.get("size", 0) > MAX_DOC: continue
        if not re.search(r"(^|/)(manuales|presentacion|documentacion)/|manual|presentaci|diapositiva|exposicion", low): continue
        if EXCL_DIRS.search(p) or re.search(r"(?i)(^|/)unidad_?1/", p) or total + b["size"] > 45 * 2**20: continue
        stem = norm_stem(p.split("/")[-1])
        if ext == ".docx" and (stem in pdf_stems or any(norm_stem(x["path"].split("/")[-1]) == stem and x["path"].lower().endswith(".pdf") for x in blobs)):
            continue
        if (stem, ext) in stems: continue
        data = http(raw_url(repo, branch, p))
        h = hashlib.sha256(data).hexdigest()
        hp = huella_pdf(data) if ext == ".pdf" else None
        if h in hashes or (hp and hp in huellas): continue
        hashes.add(h)
        if hp: huellas.add(hp)
        nuevo = limpiar_nombre("repo_" + re.sub(r"[^\w.-]+", "_", p.replace("/", "__")))
        (dest / nuevo).write_bytes(data); total += len(data)
        origen = f"GitHub: {p}" if not re.search(r"(?i)sustentaci", p) else f"GitHub: carpeta {os.path.dirname(p)}/"
        copiados.append(dict(archivo=f"docs/{nuevo}", origen=origen, bytes=len(data)))
    return copiados


def ficha(curso, g, c, docs, snap_n, extra_md):
    cfg = CURSOS[curso]; m = META[g["repo"]]
    L = [f"# {g['titulo']}", "", f"**Curso:** {cfg['codigo']} {cfg['nombre']} · **Semestre:** 2026-II · "
         "**Escuela:** Ingeniería de Sistemas (EPIS), Universidad Privada de Tacna", "",
         "## Resumen", "", m["resumen"], "", "## Integrantes", ""]
    L += [f"- {nombre_bonito(x['nombre'])}" for x in sorted(g["miembros"], key=lambda x: x["nombre"])]
    L += ["", "## Arquitectura y tecnologías", ""] + [f"- {t}" for t in m["tec"]]
    L += ["", "## Enlaces originales", "", f"- Repositorio GitHub: https://github.com/{g['repo']}"]
    L += [f"- Repositorio complementario: https://github.com/{r}" for r in g["repos_extra"]]
    if g["pages"] and g["pages"] != "N/A": L.append(f"- GitHub Pages: {g['pages']}")
    L += ["", "## Cumplimiento de la estructura de «Proyecto Del Curso.pdf»", "",
          f"- Nivel: **{c['nivel']}**",
          f"- Carpetas en la raíz: {', '.join('/'+x for x in c['carpetas_raiz']) or 'ninguna'}",
          (f"- Carpetas equivalentes en subdirectorios: {', '.join('/'+x for x in c['carpetas_anidadas']) or 'ninguna'}"
           if not c.get("equivalencias") else "- Equivalencias: " + "; ".join(f"/{k} → {v}" for k, v in c["equivalencias"].items())),
          f"- No encontradas con ese nombre: {', '.join('/'+x for x in c['faltantes']) or 'ninguna'}",
          f"- README.md: {'sí' if c['readme'] else 'no'} · GitHub Pages: sí", "",
          "## Contenido de esta carpeta", "", "| Archivo | Origen |", "|---|---|"]
    L += [f"| `{d['archivo']}` | {d['origen']} |" for d in docs]
    L += ["", f"`repo_snapshot/` contiene {snap_n} archivos ligeros del repositorio (README, scripts, configuraciones) "
          "y `ESTRUCTURA_REPO.md` con el listado completo del repositorio original.", ""]
    if extra_md: L += extra_md
    L += ["---", "Los derechos sobre el contenido pertenecen a sus autores; esta ficha es un resumen con fines de catálogo académico.", ""]
    return "\n".join(L)


def main():
    """Uso: python scripts/build.py [--solo slug1,slug2]
    Con --solo solo se descargan/copian esos proyectos; los demás se reutilizan del catálogo existente."""
    solo = None
    if "--solo" in sys.argv: solo = set(sys.argv[sys.argv.index("--solo") + 1].split(","))
    previo, previo_int = {}, {}
    if solo:
        previo = {r["slug"]: r for r in json.loads((OUT / "catalogo_proyectos.json").read_text(encoding="utf-8"))["proyectos"]}
        f_int = OUT / "_interno" / "seleccion_y_notas.csv"
        if f_int.exists():
            with open(f_int, encoding="utf-8-sig") as fh: previo_int = {r["repo"]: r for r in csv.DictReader(fh)}
    OUT.mkdir(parents=True, exist_ok=True)
    catalogo, interno, excluidos = [], [], []
    for curso, cfg in CURSOS.items():
        grupos = agrupar(leer_excel(curso))
        sin_link = [a for a in leer_excel(curso) if not re.search(r"github\.com", a["gh"])]
        for g in grupos:
            g["aprobado"] = g["nota_proyecto"] >= MIN_APROB and g["nota_aula"] >= MIN_APROB
            g["destacado"] = g["nota_proyecto"] >= UMBRAL and g["nota_aula"] >= UMBRAL
        dest = sorted([g for g in grupos if g["destacado"]], key=lambda g: (-g["nota_proyecto"], -g["nota_aula"]))
        compl = []
        if len(dest) < MIN_PROY:
            compl = sorted([g for g in grupos if g["aprobado"] and not g["destacado"]], key=lambda g: (-g["nota_proyecto"], -g["nota_aula"]))
        sel = [(g, "Destacado (>= 14)") for g in dest] + [(g, "Aprobado complementario (11-13.9)") for g in compl]
        tecnicos = sorted([g for g in grupos if g["repo"] in INCLUSION_TECNICA and g not in dest + compl], key=lambda g: -g["nota_aula"])
        sel += [(g, "Incorporado por criterio técnico (repositorio y documentación)") for g in tecnicos]
        for g in grupos:
            if g not in [s[0] for s in sel]:
                motivo = ("desaprobado: nota final máx. %.1f (aula %.1f)" % (g["nota_proyecto"], g["nota_aula"])) if not g["aprobado"] \
                    else "aprobado pero no destacado; el curso ya tiene >= %d proyectos >= 14 (nota %.1f, aula %.1f)" % (MIN_PROY, g["nota_proyecto"], g["nota_aula"])
                excluidos.append(dict(curso=curso, titulo=g["titulo"], repo=g["repo"], motivo=motivo))
        cdir = OUT / cfg["carpeta"]; cdir.mkdir(exist_ok=True)
        filas_curso = []
        for rank, (g, cat) in enumerate(sel, 1):
            m = META[g["repo"]]
            if solo and m["slug"] not in solo and m["slug"] in previo:
                reg = dict(previo[m["slug"]], orden=rank); catalogo.append(reg); filas_curso.append(reg)
                row = dict(previo_int.get(g["repo"], {}), curso=curso, orden=rank, categoria=cat, titulo=g["titulo"], repo=g["repo"],
                           nota_proyecto=g["nota_proyecto"], nota_aula=g["nota_aula"], rubrica_100=g["rubrica_100"],
                           integrantes_con_entrega=len(g["miembros"]), sustentaron=g["sustentaron"])
                interno.append(row); continue
            meta, blobs = arbol(g["repo"]); branch = meta["default_branch"]
            pdir = cdir / m["slug"]
            if pdir.exists(): shutil.rmtree(pdir)
            c = cumplimiento(blobs, g["repo"])
            print(f"[{curso}] {rank}. {g['titulo']} -> snapshot...", flush=True)
            n, tot, omit = snapshot(g["repo"], branch, blobs, pdir / "repo_snapshot")
            docs = copiar_docs(curso, g, pdir / "docs", blobs, g["repo"], branch)
            (pdir / "FICHA.md").write_text(ficha(curso, g, c, docs, n, []), encoding="utf-8")
            reg = dict(curso=curso, codigo_curso=cfg["codigo"], asignatura=cfg["nombre"], semestre="2026-II", orden=rank,
                       slug=m["slug"], titulo=g["titulo"], integrantes=[nombre_bonito(x["nombre"]) for x in sorted(g["miembros"], key=lambda x: x["nombre"])],
                       github=f"https://github.com/{g['repo']}", github_extra=[f"https://github.com/{r}" for r in g["repos_extra"]],
                       github_pages=g["pages"], tecnologias=m["tec"], resumen=m["resumen"], lenguaje_principal=meta.get("language"),
                       estructura=c["nivel"], carpetas_estandar=c["carpetas_raiz"] + c["carpetas_anidadas"],
                       documentos=[d["archivo"] for d in docs], ruta=f"{cfg['carpeta']}/{m['slug']}")
            catalogo.append(reg); filas_curso.append(reg)
            interno.append(dict(curso=curso, orden=rank, categoria=cat, titulo=g["titulo"], repo=g["repo"],
                                nota_proyecto=g["nota_proyecto"], nota_aula=g["nota_aula"], rubrica_100=g["rubrica_100"],
                                integrantes_con_entrega=len(g["miembros"]), sustentaron=g["sustentaron"],
                                snapshot_archivos=n, snapshot_kb=round(tot/1024), docs=len(docs),
                                secretos_omitidos="; ".join(omit)))
        # README por curso
        L = [f"# {cfg['codigo']} {cfg['nombre']} — Proyectos destacados 2026-II", "",
             "Proyectos finales de la Unidad III seleccionados por su calidad técnica y por evidencia verificable "
             "(informe, repositorio público y sitio en GitHub Pages).", "",
             "| # | Proyecto | Integrantes | Tecnologías | Repositorio | Sitio |", "|---|---|---|---|---|---|"]
        for r in filas_curso:
            L.append(f"| {r['orden']} | [{r['titulo']}]({r['slug']}/FICHA.md) | {', '.join(r['integrantes'])} | "
                     f"{', '.join(r['tecnologias'][:4])} | [GitHub]({r['github']}) | [Pages]({r['github_pages']}) |")
        (cdir / "README.md").write_text("\n".join(L) + "\n", encoding="utf-8")
        for a in sin_link:
            excluidos.append(dict(curso=curso, titulo="(sin entrega)", repo="", motivo=f"{a['nombre']}: sin enlace/entrega"))
    # catálogo
    (OUT / "catalogo_proyectos.json").write_text(json.dumps(dict(semestre="2026-II", institucion="Universidad Privada de Tacna — EPIS",
        generado="2026-12-17", total=len(catalogo), proyectos=catalogo), ensure_ascii=False, indent=2), encoding="utf-8")
    with open(OUT / "catalogo_proyectos.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["curso", "codigo_curso", "orden", "titulo", "integrantes", "github", "github_pages", "tecnologias", "estructura", "ruta"])
        for r in catalogo:
            w.writerow([r["curso"], r["codigo_curso"], r["orden"], r["titulo"], "; ".join(r["integrantes"]), r["github"],
                        r["github_pages"], "; ".join(r["tecnologias"]), r["estructura"], r["ruta"]])
    red = sum(redactar_carpeta(d) for d in OUT.glob("SI-*/*/repo_snapshot"))
    print("archivos de snapshot con códigos de estudiante eliminados:", red)
    idir = OUT / "_interno"; idir.mkdir(exist_ok=True)
    with open(idir / "seleccion_y_notas.csv", "w", newline="", encoding="utf-8-sig") as f:
        campos = list(dict.fromkeys(k for r in interno for k in r))
        w = csv.DictWriter(f, fieldnames=campos); w.writeheader(); w.writerows(interno)
    with open(idir / "excluidos.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=["curso", "titulo", "repo", "motivo"]); w.writeheader(); w.writerows(excluidos)
    json.dump(dict(seleccionados=interno, excluidos=excluidos), open(idir / "resumen.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("OK", len(catalogo), "proyectos")


if __name__ == "__main__":
    main()
