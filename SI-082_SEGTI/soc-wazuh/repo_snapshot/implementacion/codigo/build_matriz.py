import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter
import sys

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Matriz de revision"

headers = ["N°", "Autor(es)", "Año", "Título / Fuente", "Tipo", "Tecnología / Tema",
           "Hallazgo relevante para el proyecto", "Relación con el proyecto"]

rows = [
    [1, "Wazuh Inc.", 2026, "Wazuh documentation (v4.14)", "Documentación oficial", "SIEM / FIM / SCA",
     "Describe la arquitectura manager-indexer-dashboard y los módulos syscheck (FIM) y SCA, incluyendo su configuración por agente.",
     "Base técnica para el despliegue del SOC y la configuración de FIM/SCA en los agentes Linux y Windows."],
    [2, "OWASP Foundation", 2021, "OWASP Top 10:2021 – A03 Injection", "Estándar de la industria", "Inyección SQL",
     "Clasifica la inyección como una de las vulnerabilidades web más críticas y describe vectores de explotación típicos en formularios.",
     "Fundamenta el diseño de los payloads de prueba de inyección SQL contra los formularios del laboratorio."],
    [3, "MITRE Corporation", 2026, "CWE-89: Improper Neutralization of Special Elements used in an SQL Command", "Catálogo de debilidades", "Inyección SQL",
     "Define formalmente la causa raíz de la inyección SQL: concatenación de entrada no saneada en una consulta.",
     "Permite clasificar técnicamente los hallazgos de las pruebas de inyección SQL del Anexo C."],
    [4, "MITRE Corporation", 2026, "CWE-79: Improper Neutralization of Input During Web Page Generation", "Catálogo de debilidades", "Cross-Site Scripting (XSS)",
     "Define la causa raíz del XSS: reflejo o almacenamiento de entrada de usuario sin neutralizar en la respuesta HTML.",
     "Fundamenta la clasificación de los hallazgos de las pruebas de XSS reflejado y almacenado del Anexo C."],
    [5, "Telegram", 2026, "Telegram Bot API documentation", "Documentación oficial", "Bots conversacionales",
     "Describe los métodos de long polling y webhooks para recibir comandos, y el envío de mensajes push independiente de estos.",
     "Sustenta el diseño del bot interactivo de Telegram que coexiste con el canal de alertas automáticas existente."],
    [6, "Oracle Corporation", 2026, "VirtualBox user manual (v7.x)", "Documentación oficial", "Virtualización",
     "Documenta parámetros de configuración de hardware virtual (reloj, memoria, núcleos) relevantes para la estabilidad del sistema invitado.",
     "Permitió diagnosticar y resolver la inestabilidad del servidor SIEM (reloj de hardware, asignación de recursos)."],
    [7, "The Linux Kernel Documentation", 2026, "RCU concepts and stall warnings", "Documentación técnica", "Núcleo Linux / RCU",
     "Explica el mecanismo de Read-Copy-Update (RCU) del kernel y las condiciones que generan avisos de \"stall\" cuando un hilo no cede el CPU a tiempo.",
     "Permitió interpretar los mensajes rcu_preempt self-detected stall observados durante el diagnóstico del servidor SIEM (Anexo A)."],
    [8, "Debian Project", 2026, "Debian GNU/Linux 13 (trixie) release documentation", "Documentación oficial", "Sistema operativo",
     "Documenta el uso de io_uring y los parámetros de arranque del kernel disponibles vía GRUB.",
     "Sustentó la decisión de deshabilitar io_uring (io_uring_disabled=1) como parte de la remediación de estabilidad del servidor."],
]

bold = Font(bold=True, color="FFFFFF")
fill = PatternFill("solid", fgColor="2C3E50")
wrap = Alignment(wrap_text=True, vertical="top")

ws.append(headers)
for c in range(1, len(headers)+1):
    cell = ws.cell(row=1, column=c)
    cell.font = bold
    cell.fill = fill
    cell.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")

for r in rows:
    ws.append(r)

widths = [5, 20, 7, 32, 18, 20, 45, 45]
for i, w in enumerate(widths, start=1):
    ws.column_dimensions[get_column_letter(i)].width = w

for row in ws.iter_rows(min_row=2, max_row=ws.max_row, min_col=1, max_col=len(headers)):
    for cell in row:
        cell.alignment = wrap

ws.freeze_panes = "A2"
ws.row_dimensions[1].height = 30

wb.save(sys.argv[1])
print("OK")
