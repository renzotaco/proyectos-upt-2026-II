const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType, PageBreak, Header, Footer, PageNumber, LevelFormat,
  ImageRun
} = require('docx');

const LOGO_PATH = process.argv[2];
const OUT_DIR = process.argv[3]; // directory to write both .docx files into
const SHOTS_DIR = process.argv[4]; // directory with the dashboard screenshots
const logoData = fs.readFileSync(LOGO_PATH);

function shot(name, width, caption) {
  const data = fs.readFileSync(`${SHOTS_DIR}/${name}`);
  const ratios = { "login.png": 986 / 1923, "overview.png": 982 / 1919, "agents.png": 725 / 1923, "events.png": 988 / 1923, "fim.png": 736 / 1923, "sca.png": 949 / 1923, "telegram_alert.png": 931 / 636, "telegram_sshd_alert.png": 917 / 556, "sca_windows.png": 995 / 1923, "telegram_bot_buttons.png": 850 / 652, "virtualbox_manager.png": 860 / 1200 };
  const height = Math.round(width * ratios[name]);
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 40 }, children: [new ImageRun({ type: "png", data, transformation: { width, height } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [run(caption, { italics: true, size: 20 })] }),
  ];
}

const FONT = "Times New Roman";
const TEAL = "164756";
const GREY_BG = "F2F2F2";

function run(text, opts = {}) {
  return new TextRun({ text, font: opts.font ?? FONT, size: opts.size ?? 24, bold: opts.bold, italics: opts.italics, color: opts.color });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { line: 360, after: opts.after ?? 160 },
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    children: Array.isArray(text) ? text : [run(text, opts)],
  });
}

function hr() {
  return new Paragraph({
    spacing: { before: 120, after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "BFBFBF", space: 1 } },
    children: [new TextRun({ text: "" })],
  });
}

function h1(num, text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    children: [run(`${num}. ${text}`, { size: 30, bold: true, color: TEAL })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    children: [run(text, { size: 25, bold: true, color: TEAL })],
  });
}
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}
function bullet(text, opts = {}) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 100 },
    children: Array.isArray(text) ? text : [run(text, opts)],
  });
}
function bold(text) { return run(text, { bold: true }); }

// Shaded monospace "terminal" block — one paragraph per line, shaded background.
function codeBlock(lines) {
  const arr = Array.isArray(lines) ? lines : [lines];
  return arr.map((line, i) => new Paragraph({
    shading: { type: ShadingType.CLEAR, fill: GREY_BG },
    spacing: { after: i === arr.length - 1 ? 200 : 0 },
    children: [new TextRun({ text: line || " ", font: "Consolas", size: 20 })],
  }));
}

// "NOTA:" callout — indented, left border.
function nota(text) {
  return new Paragraph({
    indent: { left: 400 },
    spacing: { before: 100, after: 200 },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: TEAL, space: 8 } },
    children: [bold("NOTA: "), run(text)],
  });
}

function table(headers, rows, colWidths) {
  const total = colWidths.reduce((a, b) => a + b, 0);
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: "D9E6EA" },
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: [new Paragraph({ children: [run(h, { bold: true, size: 22 })] })],
    })),
  });
  const bodyRows = rows.map(r => new TableRow({
    children: r.map((c, i) => new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: [new Paragraph({ children: Array.isArray(c) ? c : [run(String(c), { size: 22 })] })],
    })),
  }));
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...bodyRows],
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "999999" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "999999" },
      left: { style: BorderStyle.SINGLE, size: 4, color: "999999" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "999999" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
    },
  });
}

function coverPage(titleDoc, subtitleLines) {
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new ImageRun({ type: "png", data: logoData, transformation: { width: 115, height: 150 } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [run("UNIVERSIDAD PRIVADA DE TACNA", { size: 28, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [run("FACULTAD DE INGENIERÍA", { size: 26, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 700 }, children: [run("Escuela Profesional de Ingeniería de Sistemas", { size: 26, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [run(`"Implementación de un Centro de Operaciones de Seguridad (SOC) con Wazuh"`, { size: 27, bold: true, italics: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 700 }, children: [run(titleDoc, { size: 30, bold: true, color: TEAL })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [bold("Curso: "), run("Seguridad de Tecnologías de Información")] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 500 }, children: [bold("Docente: "), run("Dr. Renzo Alberto Taco Coayla")] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [run("Integrantes:", { bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [run("Vargas Gutiérrez, Angel José  -  ")] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [run("Anampa Pancca, David Jordan  -  ")] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [run("Salas Jimenez, Walter Emmanuel  -  ")] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 800, after: 60 }, children: [run("Tacna – Perú", { bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run("2026", { italics: true })] }),
  ];
}

function indexPage(title, items) {
  return [
    new Paragraph({ spacing: { after: 300 }, children: [run("ÍNDICE", { size: 30, bold: true, color: TEAL })] }),
    ...items.map((it, i) => new Paragraph({
      tabStops: [{ type: "right", position: 9638, leader: "dot" }],
      spacing: { after: 140 },
      children: [run(`${i + 1}. ${it}`, { size: 24 }), new TextRun({ text: "\t" })],
    })),
    pageBreak(),
  ];
}

function headerFooter() {
  return {
    headers: { default: new Header({ children: [new Paragraph({ tabStops: [{ type: "right", position: 9638 }], children: [run("Escuela Profesional de Ingeniería de Sistemas", { size: 20 }), new TextRun({ text: "\t" }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ children: [run("Docente: Dr. Renzo Alberto Taco Coayla", { size: 20 })] })] }) },
  };
}

const PAGE = { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } };

const numberingConfig = {
  config: [
    { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    { reference: "romansteps", levels: [{ level: 0, format: LevelFormat.LOWER_ROMAN, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
  ],
};
function step(text, opts = {}) {
  return new Paragraph({
    numbering: { reference: "romansteps", level: 0 },
    spacing: { after: 100 },
    children: Array.isArray(text) ? text : [run(text, opts)],
  });
}
const stylesConfig = {
  default: {
    heading1: { run: { font: FONT, size: 30, bold: true, color: TEAL }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true } },
    heading2: { run: { font: FONT, size: 25, bold: true, color: TEAL }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } },
  },
};

// ===========================================================================
// MANUAL TÉCNICO DE DESPLIEGUE
// ===========================================================================
function buildManualTecnico() {
  const idx = [
    "Requisitos previos", "Despliegue del servidor SIEM", "Registro de agentes",
    "Configuración de FIM y SCA", "Integración con Telegram (canal automático)",
    "Bot interactivo de Telegram (ampliación)", "Verificación de red",
    "Solución de problemas conocidos",
  ];
  return new Document({
    numbering: numberingConfig,
    styles: stylesConfig,
    sections: [
      { properties: { page: PAGE }, children: coverPage("MANUAL TÉCNICO DE DESPLIEGUE", []) },
      {
        properties: { page: PAGE }, ...headerFooter(),
        children: [
          ...indexPage("ÍNDICE", idx),

          h1(1, "Requisitos previos"),
          bullet("VirtualBox 7.x sobre el equipo anfitrión, con al menos ~12 GB de RAM libres."),
          bullet("Imagen Debian 13 (trixie) cloud AMD64 para el servidor SIEM."),
          bullet("Imágenes Linux (Debian/Ubuntu) para los agentes CLIENTE2-LINUX-WEB y CLIENTE3-LINUX-ENDPOINT."),
          bullet("Windows Server con rol IIS y SQL Server instalado para el agente Windows."),
          bullet("Red host-only de VirtualBox configurada como 172.30.105.0/24, sin adaptador puente hacia Internet."),
          ...shot("virtualbox_manager.png", 480, "Figura 1. VirtualBox Administrador mostrando las máquinas reales del laboratorio en ejecución: ATACANTE-POC, SIEM-WAZUH-POC, CLIENTE2-LINUX-WEB, CLIENTE3-LINUX-ENDPOINT e IIS (agente Windows)."),
          nota("El panel derecho muestra el detalle real de una de las VM: Windows Server 2019 (64-bit), 3584 MB de RAM, 2 vCPU, disco de 40 GB y dos adaptadores de red (NAT para salida a Internet durante la instalación, host-only para la red del laboratorio)."),

          h1(2, "Despliegue del servidor SIEM"),
          p("Crear la VM SIEM-WAZUH-POC con al menos 6 GB de RAM y 4 vCPU, y habilitar el reloj de hardware HPET antes del primer arranque:"),
          ...codeBlock(["VBoxManage modifyvm SIEM-WAZUH-POC --hpet on"]),
          nota("Este paso no es opcional: un reloj TSC inestable fue una de las causas raíz de los bloqueos de kernel documentados en el Anexo A del informe principal."),
          p("Instalar Wazuh 4.14.10 (manager + indexer + dashboard) siguiendo la guía oficial de instalación \u201Ctodo en uno\u201D (documentation.wazuh.com). Luego, aplicar el script implementacion/scripts/fix_estabilidad_siem.sh, que:"),
          bullet("Deshabilita io_uring vía el parámetro de arranque io_uring_disabled=1."),
          bullet("Añade quiet a GRUB_CMDLINE_LINUX_DEFAULT."),
          bullet("Elimina la consola serie lenta (console=ttyS0,115200 earlyprintk=ttyS0,115200) de GRUB_CMDLINE_LINUX, dejando únicamente console=tty0 consoleblank=0."),
          p("Después de aplicarlo, ejecutar update-grub y reiniciar la VM. Verificar que los servicios principales están activos:"),
          ...codeBlock(["systemctl is-active wazuh-manager wazuh-indexer wazuh-dashboard sshd wazuh-telegram-bot"]),
          p("Salida real verificada sobre SIEM-WAZUH-POC (172.30.105.150) al momento de este manual:"),
          ...codeBlock(["active", "active", "active", "active", "active"]),
          p("Los cinco deben responder active (el quinto, wazuh-telegram-bot, corresponde al bot interactivo descrito en la sección 6). Si wazuh-indexer tarda en estabilizarse o el arranque muestra mensajes rcu_preempt self-detected stall, revisar que los tres cambios anteriores se aplicaron correctamente (ver diagnóstico completo en el Anexo A del informe)."),

          h1(3, "Registro de agentes"),
          bullet("En el manager, generar la clave de cada agente con /var/ossec/bin/manage_agents (modo interactivo) o mediante la API REST de Wazuh."),
          bullet("En cada agente (Linux/Windows): instalar el paquete wazuh-agent correspondiente, configurar <address>172.30.105.150</address> en ossec.conf, importar la clave e iniciar el servicio."),
          p("Verificar en el manager que los tres agentes figuran activos:"),
          ...codeBlock(["/var/ossec/bin/agent_control -l"]),
          p("Salida real:"),
          ...codeBlock([
            "Wazuh agent_control. List of available agents:",
            "   ID: 000, Name: siem (server), IP: 127.0.0.1, Active/Local",
            "   ID: 001, Name: cliente2-linux-web, IP: any, Active",
            "   ID: 002, Name: cliente3-linux-endpoint, IP: any, Active",
            "   ID: 003, Name: cliente1-win-iis, IP: any, Active",
          ]),
          ...shot("agents.png", 580, "Figura 2. M\u00F3dulo Endpoints del dashboard confirmando los agentes registrados (captura tomada mientras el agente Windows estaba temporalmente desconectado por un reinicio de la VM; el estado Active de los tres agentes se confirma arriba con agent_control -l)."),
          nota("Un agente en estado \u201CNever connected\u201D o \u201CDisconnected\u201D indica un problema de red (confirmar la red host-only) o de clave (regenerarla y reimportarla). En este laboratorio, el agente Windows pas\u00F3 por ambos estados durante las pruebas: se desconect\u00F3 al reiniciar la VM y volvi\u00F3 a Active al completar el arranque, sin necesidad de reconfigurar nada \u2014 confirmando que el registro de la clave y la direcci\u00F3n del manager sobreviven a un apagado/encendido de la VM."),

          h1(4, "Configuración de FIM y SCA"),
          p("Aplicar el bloque <syscheck> de implementacion/configuraciones/ossec_fim_sca_ejemplo.conf en cada agente, ajustando los directorios monitoreados según la plataforma (/etc, /var/www en Linux; C:\\inetpub\\wwwroot en Windows), y activar whodata=\"yes\" en los directorios críticos."),
          p("En el agente Windows, añadir además el bloque <sca> del mismo archivo de ejemplo, replicando el intervalo de escaneo (12h) y scan_on_start=\"yes\" que ya traen por defecto los agentes Linux. Este es el cambio concreto que cierra la brecha de paridad descrita en el requerimiento RF5 del proyecto."),
          p("Reiniciar el agente tras cualquier cambio de configuración para que tome efecto."),
          ...shot("sca.png", 580, "Figura 3. Resultado real de SCA en cliente2-linux-web: benchmark CIS Debian Linux 13, score 45%."),
          ...shot("sca_windows.png", 580, "Figura 4. Resultado real de SCA en cliente1-win-iis tras habilitar el bloque <sca>: benchmark CIS Microsoft Windows Server 2019, score 21%. El mismo formato de reporte (Passed/Failed/Not applicable/Score) confirma la paridad funcional entre ambas plataformas."),
          nota("El score más bajo en Windows (21% vs. 45%) no indica una falla del despliegue: cliente1-win-iis es una instalación por defecto sin hardening, mientras que los agentes Linux ya habían recibido ajustes en laboratorios previos del curso. Un score bajo frente a un sistema sin endurecer es, precisamente, la evidencia de que el módulo SCA evalúa controles reales."),

          h1(5, "Integración con Telegram (canal automático — en producción)"),
          bullet("Crear un bot con @BotFather y obtener el token."),
          p("Configurar la integración en el ossec.conf del manager:"),
          ...codeBlock([
            "<integration>",
            "  <name>custom-telegram</name>",
            "  <hook_url>https://api.telegram.org/bot<TOKEN>/sendMessage</hook_url>",
            "  <options>{\"chat_id\":\"<CHAT_ID>\"}</options>",
            "  <level>7</level>",
            "  <alert_format>json</alert_format>",
            "</integration>",
          ]),
          nota("El token y el chat_id reales nunca se escriben en el repositorio público; solo existen en el ossec.conf del servidor del laboratorio. El script real desplegado (implementacion/codigo/custom-telegram y custom-telegram.py) no contiene ningún secreto embebido."),
          p("Reiniciar el manager (systemctl restart wazuh-manager) para que la integración quede activa."),
          ...shot("telegram_alert.png", 420, "Figura 5. Evidencia real del canal automático: cambio en style.css (1045→1077 bytes) detectado por FIM y entregado por Telegram en menos de un minuto."),

          h1(6, "Bot interactivo de Telegram (ampliación — en producción)"),
          p("implementacion/codigo/telegram_bot_interactivo.py implementa los comandos /estado, /alertas, /fim y /ayuda, además de un teclado de botones inline equivalente, como proceso independiente del canal automático. Se despliega como servicio systemd:"),
          bullet("Exportar TELEGRAM_BOT_TOKEN en /etc/wazuh-telegram-bot.env (permisos 600, root:root — nunca en el código ni en el repositorio)."),
          bullet("Unidad systemd wazuh-telegram-bot.service con Restart=on-failure y RestartSec=5, habilitada con systemctl enable --now."),
          bullet("Se verificó que una alerta FIM sigue notificándose por el canal automático mientras el bot interactivo está corriendo, confirmando que ambos procesos coexisten sin conflicto (RF6)."),
          ...shot("telegram_bot_buttons.png", 340, "Figura 6. Bot interactivo respondiendo con los botones y el resultado real de /estado."),
          nota("Hallazgo técnico durante el despliegue: la librería requests de Python mostró una latencia fija de ~10 s por conexión HTTPS hacia api.telegram.org desde esta VM (confirmado comparando contra curl, que no sufre el mismo retraso — causa probable: el intento de conexión IPv6 por 'Happy Eyeballs' antes de recurrir a IPv4 en esta red host-only sin salida IPv6). Se resolvió usando short polling (parámetro timeout=0 de la API de Telegram, con sleep(2) entre iteraciones) en lugar de long polling de 30 s, y ampliando a 20 s los timeouts de las llamadas HTTP del bot."),

          h1(7, "Verificación de red"),
          ...codeBlock([
            "ip -brief a           # confirmar eth0 = 172.30.105.150/24",
            "agent_control -l      # confirmar los 3 agentes en estado Active",
            "curl -k https://172.30.105.150/   # confirmar que el dashboard responde",
          ]),
          p("Salida real de ip -brief a sobre SIEM-WAZUH-POC:"),
          ...codeBlock([
            "eth0    UP  172.30.105.150/24 fe80::a00:27ff:feeb:b457/64",
            "enp0s8  UP  10.0.3.15/24 fe80::a00:27ff:febb:16f2/64",
          ]),
          ...shot("login.png", 460, "Figura 7. Dashboard respondiendo en https://172.30.105.150, confirmando que el servicio es alcanzable desde la red del laboratorio."),

          h1(8, "Solución de problemas conocidos"),
          h2("8.1 Bloqueos del kernel durante el arranque del indexador"),
          p("Síntoma: el arranque de wazuh-indexer se congela o el sistema muestra rcu_preempt self-detected stall, timeouts de systemd-journald/logind, o un panic de NMI watchdog."),
          p("Causa raíz: una cadena de tres factores — (1) un reloj de hardware TSC inestable bajo VirtualBox, (2) una ruta de E/S asíncrona (io_uring) con contención bajo carga de arranque, y (3) una consola serie lenta (ttyS0,115200) manejando logging de kernel no silenciado, que bloqueaba el propio mecanismo de logging bajo ráfagas de mensajes."),
          p("Remediación aplicada, en orden: habilitar HPET → deshabilitar io_uring → añadir quiet y eliminar la consola serie del GRUB → update-grub → reiniciar."),
          h2("8.2 Problemas de interpretación de comillas al automatizar la consola"),
          p("Al automatizar comandos mediante VBoxManage keyboardputstring (sin Guest Additions), los caracteres \" y \\ se corrompen al ser tecleados. Solución: obtener una shell root con sudo -S bash (sin comillas) y usar únicamente comillas simples cuando un comando necesite espacios embebidos."),
          h2("8.3 Credenciales de laboratorio"),
          p("La contraseña SSH real del laboratorio nunca se incluyó en los scripts publicados; implementacion/scripts/sshx-deploy.ps1 exige LAB_SSH_USER/LAB_SSH_PASS como variables de entorno en tiempo de ejecución."),
        ],
      },
    ],
  });
}

// ===========================================================================
// MANUAL DE USUARIO
// ===========================================================================
function buildManualUsuario() {
  const idx = [
    "Mapa de máquinas del laboratorio y acceso por SSH/MobaXterm",
    "Acceso al dashboard", "Consultar el estado de los agentes", "Consultar alertas recientes",
    "Simulación de ataques web (SQLi/XSS) — resultados reales",
    "Recibir notificaciones automáticas", "Comandos del bot interactivo de Telegram",
    "Qué hacer ante una alerta", "Preguntas frecuentes",
  ];
  return new Document({
    numbering: numberingConfig,
    styles: stylesConfig,
    sections: [
      { properties: { page: PAGE }, children: coverPage("MANUAL DE USUARIO", []) },
      {
        properties: { page: PAGE }, ...headerFooter(),
        children: [
          ...indexPage("ÍNDICE", idx),
          p("Este manual está dirigido al equipo del proyecto y a cualquier usuario que necesite operar el SOC día a día: conectarse a las máquinas del laboratorio, consultar el estado de los agentes, revisar alertas, simular un ataque de prueba y entender qué hacer cuando llega una notificación. No requiere conocimiento de la instalación interna del servidor (ver el Manual Técnico de Despliegue para eso). Cada paso incluye una captura real tomada sobre el propio laboratorio (dashboard, terminal o Telegram)."),

          h1(1, "Mapa de máquinas del laboratorio y acceso por SSH/MobaXterm"),
          p("Todas las máquinas viven en la red host-only de VirtualBox 172.30.105.0/24, sin salida a Internet. El equipo se conecta a cada una por SSH usando MobaXterm (Session → SSH → Remote host → usuario → clave del laboratorio); cualquier otro cliente SSH (PuTTY, OpenSSH de línea de comandos) funciona igual, ya que es el mismo protocolo."),
          table(
            ["Máquina", "IP", "Rol"],
            [
              ["SIEM-WAZUH-POC", "172.30.105.150", "Servidor Wazuh (manager + indexer + dashboard)"],
              ["ATACANTE-POC", "172.30.105.151", "Estación desde la que el equipo lanza las pruebas de ataque"],
              ["CLIENTE2-LINUX-WEB", "172.30.105.152", "Agente Linux — aplicación web monitoreada (Apache + PHP + MariaDB)"],
              ["CLIENTE3-LINUX-ENDPOINT", "172.30.105.153", "Agente Linux — endpoint genérico"],
              ["CLIENTE1-WIN-IIS", "172.30.105.154", "Agente Windows Server — IIS + SQL Server"],
            ],
            [3200, 2000, 3800]
          ),
          step("En MobaXterm: botón Session → pestaña SSH → Remote host: la IP de la tabla anterior → Specify username: el usuario del laboratorio → Ok."),
          step("Al conectar por primera vez a una IP, MobaXterm pregunta si se confía en la huella (fingerprint) del host: aceptar (Yes/Accept), es esperado en un laboratorio cerrado sin verificación previa de certificado."),
          step("Una vez dentro, los comandos de administración (reinicio de servicios, configuración, lectura de logs) casi siempre requieren sudo; el usuario del laboratorio tiene permisos de sudo configurados."),
          nota("Por seguridad, la clave real del laboratorio nunca se escribe en los informes ni en el repositorio público — se entrega aparte, fuera de los documentos publicados."),

          h1(2, "Acceso al dashboard"),
          step("Abrir https://172.30.105.150 en el navegador. Al ser un certificado autofirmado, Chrome muestra una advertencia de conexión no segura: hacer clic en “Avanzado” y luego en “Continuar a 172.30.105.150 (no seguro)” — es el comportamiento esperado en este laboratorio cerrado, sin acceso a Internet."),
          ...shot("login.png", 580, "Figura 1. Pantalla de inicio de sesión del dashboard de Wazuh."),
          step("Iniciar sesión con el usuario admin y la clave entregada por el administrador del laboratorio."),
          step("Tras iniciar sesión se muestra la vista Overview: resumen de agentes activos, alertas de las últimas 24 horas por severidad, y accesos directos a los módulos de Endpoint Security, Threat Intelligence, Security Operations y Cloud Security."),
          ...shot("overview.png", 580, "Figura 2. Vista general (Overview) del dashboard tras iniciar sesión."),
          step("En el menú lateral (icono ≡, esquina superior izquierda) se accede a los módulos: Endpoints (agentes), Threat Hunting (alertas), File Integrity Monitoring (cambios FIM) y Configuration Assessment (SCA)."),

          h1(3, "Consultar el estado de los agentes"),
          step("En el menú lateral, abrir Endpoints. La parte superior resume los agentes por estado (Active / Disconnected / Pending / Never connected), por sistema operativo y por grupo."),
          step("Más abajo, la tabla Agents lista cada máquina monitoreada con su ID, nombre, dirección IP, sistema operativo y estado de conexión."),
          ...shot("agents.png", 580, "Figura 3. Módulo Endpoints: los 3 agentes del laboratorio (cliente2-linux-web, cliente3-linux-endpoint y cliente1-win-iis) con su estado."),
          nota("Si un agente aparece como Disconnected, verificar primero que la VM esté encendida y conectada a la red host-only antes de reportarlo como un incidente de seguridad."),

          h1(4, "Consultar alertas recientes"),
          step("En el menú lateral, abrir Threat Hunting → pestaña Events. Se muestra un histograma de alertas por franja horaria y, debajo, el detalle de cada evento con su descripción, nivel de regla (rule.level) e identificador de regla (rule.id)."),
          ...shot("events.png", 580, "Figura 4. Módulo Threat Hunting — Events: alertas registradas en las últimas 24 horas (sesiones SSH, sudo, PAM)."),
          step("Usar el filtro de fecha (“Last 24 hours”, esquina superior derecha) o el campo de búsqueda con sintaxis DQL para acotar por agente, regla o rango de tiempo."),
          step("Para cambios de integridad de archivos en particular, abrir File Integrity Monitoring → Events."),
          ...shot("fim.png", 580, "Figura 5. Módulo File Integrity Monitoring — Events: cambios detectados en /etc/resolv.conf en los agentes Linux."),
          step("Para el detalle de configuración de seguridad evaluada, abrir Configuration Assessment: se lista cada agente, el benchmark CIS aplicado, y el conteo de controles Passed / Failed / Not applicable con el puntaje (Score) resultante."),
          ...shot("sca.png", 580, "Figura 6. Módulo Configuration Assessment (SCA): benchmark CIS Debian Linux 13 en cliente2-linux-web."),
          step("El mismo módulo funciona igual para el agente Windows: cada sistema operativo corre el benchmark CIS que le corresponde (Debian Linux en los agentes Linux, Microsoft Windows Server 2019 en cliente1-win-iis), con el mismo formato de reporte."),
          ...shot("sca_windows.png", 580, "Figura 6b. Vista del agente cliente1-win-iis mostrando su reporte CIS Microsoft Windows Server 2019 Benchmark (76 passed, 271 failed, score 21%)."),
          nota("El score de Windows (21%) es notablemente más bajo que el de Linux (45%) porque cliente1-win-iis es una instalación por defecto sin hardening aplicado, mientras que los agentes Linux ya recibieron ajustes en laboratorios previos del curso. Un score bajo aquí no es un error del SOC: es exactamente lo que SCA debe mostrar frente a un sistema sin endurecer, y confirma que el módulo evalúa controles reales."),

          h1(5, "Simulación de ataques web (SQLi/XSS) — resultados reales"),
          p("La aplicación monitoreada en CLIENTE2-LINUX-WEB es una lista de tareas en PHP + MariaDB (no un formulario de login): usa sentencias preparadas para todas las operaciones de base de datos y escapa el HTML de salida (htmlspecialchars). Antes de simular los ataques se revisó el código fuente para no describir una vulnerabilidad que no existe realmente en el laboratorio."),
          step("Desde ATACANTE-POC (o cualquier equipo con acceso a la red del laboratorio), enviar cada payload como parte de la URL, por ejemplo: curl \"http://172.30.105.152/?search=1' UNION SELECT NULL,NULL-- -\"."),
          step("Revisar el resultado en Threat Hunting → Events, filtrando por el agente cliente2-linux-web y el grupo de reglas attack."),
          table(
            ["Caso", "Payload", "Resultado real"],
            [
              ["SQLi-01", "id=1' OR '1'='1", "Registrado en el log; sin alerta (no coincidió con ninguna regla)"],
              ["SQLi-02", "search=1' UNION SELECT NULL,NULL-- -", "Alerta generada — regla 31106 “Web attack”"],
              ["SQLi-03", "id=1; DROP TABLE usuarios--", "Registrado en el log; sin alerta"],
              ["XSS-01", "comentario=<script>alert(1)</script>", "Alerta generada — regla 31106 “Web attack”"],
              ["XSS-02", "titulo=<img src=x onerror=alert(1)> (campo real del formulario)", "Guardado pero neutralizado: se muestra como texto literal, no se ejecuta"],
              ["XSS-03", "q=\"><svg onload=alert(1)>", "Registrado en el log; sin alerta"],
            ],
            [1600, 4200, 3200]
          ),
          nota("Hallazgo honesto: de 5 payloads enviados por URL, el ruleset de Wazuh por defecto solo generó alerta para 2 (UNION SELECT y <script>); los otros 3 quedaron en el log pero no dispararon ninguna regla. Independientemente de eso, la propia aplicación resultó segura contra inyección SQL y XSS almacenado gracias a sentencias preparadas y htmlspecialchars — la detección de Wazuh y la codificación segura de la aplicación son defensas distintas y complementarias, no una sustituye a la otra."),

          h1(6, "Recibir notificaciones automáticas"),
          p("No se requiere ninguna acción manual: toda alerta que supere el nivel 7 llega automáticamente al chat de Telegram del equipo (integración custom-telegram, bot “Yes”), en paralelo a su registro en el dashboard. Este canal es independiente del bot interactivo: sigue funcionando aunque el bot esté detenido o aún no se haya desplegado."),
          step("Ejemplo real: se modificó /var/www/html/style.css en cliente2-linux-web (agregando una línea, de 1045 a 1077 bytes). En menos de un minuto, Wazuh generó la alerta de nivel 7 (regla 550, “Integrity checksum changed”) y el bot la envió automáticamente al chat de Telegram del equipo."),
          ...shot("telegram_alert.png", 420, "Figura 7. Chat de Telegram recibiendo alertas automáticas del bot “Yes”: cambio real en style.css (1045→1077 bytes) y cambios detectados en /etc/resolv.conf."),
          nota("El segundo tipo de alerta mostrado (/etc/resolv.conf) proviene del escaneo periódico de /etc, no del monitoreo en tiempo real; ese archivo puede regenerarse automáticamente por systemd-resolved, por lo que no todo cambio detectado allí es necesariamente una edición manual."),
          step("El agente Windows (cliente1-win-iis) también envía sus propias alertas: al reconectarse, Wazuh reenvió el log histórico del servidor OpenSSH de Windows y generó una alerta de nivel 10 (regla 5712, intento de fuerza bruta SSH contra un usuario inexistente), entregada igualmente por Telegram."),
          ...shot("telegram_sshd_alert.png", 340, "Figura 8. Alerta de nivel 10 (regla 5712) generada a partir del log sshd del agente Windows cliente1-win-iis."),
          nota("La fecha dentro del log (03 de diciembre) no coincide con la hora de entrega de la alerta (11 de diciembre, 05:21): corresponde a una línea histórica del log de OpenSSH que el agente reenvió recién al reconectarse, no a un ataque ocurrido en ese momento."),

          h1(7, "Comandos del bot interactivo de Telegram"),
          p("El bot interactivo corre como servicio systemd (wazuh-telegram-bot.service) en SIEM-WAZUH-POC, como proceso independiente del canal automático de alertas. Responde tanto a comandos escritos como a los botones que aparecen bajo cada respuesta."),
          table(
            ["Comando", "Qué hace"],
            [
              ["/estado", "Lista los agentes y si están conectados"],
              ["/alertas", "Muestra las últimas alertas de severidad alta registradas"],
              ["/fim", "Muestra los últimos cambios de integridad de archivos detectados"],
              ["/ayuda", "Muestra la lista de comandos disponibles y los botones"],
            ],
            [2500, 6500]
          ),
          p(""),
          ...shot("telegram_bot_buttons.png", 340, "Figura 9. Bot interactivo respondiendo con los botones (Estado de agentes, Últimas alertas, Cambios FIM, Ayuda) y el resultado real de /estado mostrando los 4 agentes activos."),

          h1(8, "Qué hacer ante una alerta"),
          bullet([bold("Integridad de archivos (FIM): "), run("identificar el usuario/proceso responsable (campo who-data) y verificar si el cambio fue autorizado. Si no lo fue, tratarlo como posible incidente.")]),
          bullet([bold("Ataque web (SQLi / XSS): "), run("revisar el log del servidor web/aplicación en CLIENTE2-LINUX-WEB, confirmar si corresponde a una prueba planificada del equipo o a tráfico no esperado, y documentarlo en ambos casos.")]),
          bullet([bold("SCA (configuración de seguridad): "), run("revisar el control que falló, su justificación, y evaluar si corresponde corregir la configuración del sistema evaluado.")]),
          p("En todos los casos, no cerrar una alerta sin dejar constancia de la acción tomada (autorizada / incidente real / falso positivo), para mantener la trazabilidad del SOC."),

          h1(9, "Preguntas frecuentes"),
          bullet([bold("¿Por qué no me llega la notificación de Telegram si veo la alerta en el dashboard? "), run("Verificar que el nivel de la alerta sea igual o mayor a 7 (umbral configurado en la integración).")]),
          bullet([bold("¿Puedo forzar un nuevo escaneo SCA sin esperar las 12 horas configuradas? "), run("Sí, mediante la API de Wazuh o reiniciando el servicio del agente correspondiente.")]),
          bullet([bold("¿Qué hago si el certificado del dashboard muestra una advertencia? "), run("Es esperado en este laboratorio (certificado autofirmado); aceptar la excepción solo dentro de la red del laboratorio.")]),
        ],
      },
    ],
  });
}

// ===========================================================================
// MANUAL DE EJECUCIÓN DE ATAQUES (SQLi/XSS) — para la VM repartida ATACANTE-POC
// ===========================================================================
function buildManualAtaques() {
  const idx = [
    "Para quién es este manual",
    "Requisitos antes de empezar",
    "El script: ataques_sqli_xss.sh",
    "Ejecución paso a paso",
    "Payloads y resultado esperado",
    "Cómo verificar el resultado",
    "Qué hacer si el SIEM está en otra computadora",
    "Buenas prácticas y límites del script",
  ];
  return new Document({
    numbering: numberingConfig,
    styles: stylesConfig,
    sections: [
      { properties: { page: PAGE }, children: coverPage("MANUAL DE EJECUCIÓN DE ATAQUES (SQLi / XSS)", []) },
      {
        properties: { page: PAGE }, ...headerFooter(),
        children: [
          ...indexPage("ÍNDICE", idx),
          p("Este manual explica cómo reproducir, desde ATACANTE-POC, los 6 payloads de prueba de inyección SQL y XSS ya documentados y validados en diseno/plan_pruebas/plan_pruebas.md, usando el script implementacion/scripts/ataques_sqli_xss.sh. Está pensado para quien reciba las VM ATACANTE-POC y CLIENTE2-LINUX-WEB como parte del laboratorio distribuido entre los integrantes del equipo."),

          h1(1, "Para quién es este manual"),
          p("Para Walter Salas Jimenez, responsable de las VM ATACANTE-POC (172.30.105.151) y CLIENTE2-LINUX-WEB (172.30.105.152) en el reparto del laboratorio. Ambas VM se entregan juntas a propósito: el ataque y el objetivo deben convivir en la misma red host-only de VirtualBox para que la prueba funcione sin configuración adicional."),
          nota("Si en algún momento se separan en computadoras distintas, revisar la sección 7 de este manual antes de continuar."),

          h1(2, "Requisitos antes de empezar"),
          bullet("Haber importado ambos .ova (ATACANTE-POC.ova y CLIENTE2-LINUX-WEB.ova) en VirtualBox: menú Archivo → Importar servicio virtualizado."),
          bullet("Haber iniciado las dos VM y confirmado que están en la misma red host-only (VirtualBox → Configuración → Red → Adaptador 2 → Solo-anfitrión)."),
          bullet("Tener acceso por SSH/MobaXterm a ATACANTE-POC con el usuario y clave del laboratorio."),
          bullet("Idealmente, poder ver el dashboard de Wazuh (https://172.30.105.150) para confirmar las alertas generadas; si esa VM no está disponible en este equipo, ver la sección 6 para una verificación alternativa."),

          h1(3, "El script: ataques_sqli_xss.sh"),
          p("Ubicado en implementacion/scripts/ataques_sqli_xss.sh del repositorio del proyecto. Envía, uno por uno y con una pausa entre cada uno, los mismos 6 payloads ya probados y documentados: 3 de inyección SQL y 3 de XSS, contra la aplicación real de lista de tareas (PHP + MariaDB) que corre en CLIENTE2-LINUX-WEB."),
          step("Copiar el script a ATACANTE-POC (por SCP/MobaXterm, o clonando el repositorio si tiene acceso a Internet desde esa red)."),
          step("Dar permisos de ejecución: chmod +x ataques_sqli_xss.sh"),
          step("Ejecutarlo indicando la IP del objetivo (por defecto usa 172.30.105.152, la IP original del laboratorio):"),
          ...codeBlock(["./ataques_sqli_xss.sh", "# o, si CLIENTE2-LINUX-WEB quedó con otra IP:", "./ataques_sqli_xss.sh 172.30.105.X"]),
          nota("El script usa curl con --data-urlencode, por lo que los payloads viajan correctamente codificados en la URL; no es necesario escapar manualmente las comillas ni los símbolos."),

          h1(4, "Ejecución paso a paso"),
          step("El script primero muestra el objetivo configurado y pide confirmar con Enter antes de continuar."),
          step("Envía SQLi-01 (id=1' OR '1'='1) y muestra el código HTTP de respuesta."),
          step("Pausa — Enter para continuar."),
          step("Envía SQLi-02 (search=1' UNION SELECT NULL,NULL-- -)."),
          step("Pausa — Enter."),
          step("Envía SQLi-03 (id=1; DROP TABLE usuarios--, nunca contra datos reales, solo como texto en la URL)."),
          step("Pausa — Enter."),
          step("Envía XSS-01 (comentario=<script>alert(1)</script>)."),
          step("Pausa — Enter."),
          step("Envía XSS-02 como POST real al formulario de tareas (titulo=<img src=x onerror=alert(1)>)."),
          step("Pausa — Enter."),
          step("Envía XSS-03 (q=\"><svg onload=alert(1)>) y termina, recordando dónde revisar los resultados."),

          h1(5, "Payloads y resultado esperado"),
          p("Estos resultados ya fueron verificados una vez sobre el laboratorio original (ver plan_pruebas.md, sección 4) — se incluyen aquí para que sepas qué esperar al repetir la prueba en la computadora nueva:"),
          table(
            ["Caso", "Payload", "Resultado esperado"],
            [
              ["SQLi-01", "id=1' OR '1'='1", "Se registra en access.log; NO genera alerta (no coincide con ninguna regla por defecto)"],
              ["SQLi-02", "search=1' UNION SELECT NULL,NULL-- -", "Genera alerta — regla 31106 “Web attack”"],
              ["SQLi-03", "id=1; DROP TABLE usuarios--", "Se registra; NO genera alerta"],
              ["XSS-01", "comentario=<script>alert(1)</script>", "Genera alerta — regla 31106 “Web attack”"],
              ["XSS-02", "titulo=<img src=x onerror=alert(1)>", "Se guarda neutralizado (texto literal, htmlspecialchars); el cuerpo POST no pasa por access.log, no genera alerta web"],
              ["SQLi-03/XSS-03", "q=\"><svg onload=alert(1)>", "Se registra; NO genera alerta"],
            ],
            [2000, 4200, 3300]
          ),
          nota("Que 4 de los 6 payloads no generen alerta no es un fallo del script ni de la VM: es el hallazgo real documentado en plan_pruebas.md — el ruleset web por defecto de Wazuh solo cubre ciertos patrones, y la propia aplicación ya es segura contra SQLi (sentencias preparadas) y XSS almacenado (htmlspecialchars). No cambiar el script para “forzar” más alertas: el valor del laboratorio está en reportar esto tal como es."),

          h1(6, "Cómo verificar el resultado"),
          step("Con dashboard disponible: Threat Hunting → Events, filtrar por agent.name: cliente2-linux-web y revisar las últimas entradas; las dos que generan alerta aparecen con rule.group conteniendo attack."),
          step("Sin dashboard disponible en este equipo: conectarse por SSH a CLIENTE2-LINUX-WEB y revisar directamente el log del servidor web:"),
          ...codeBlock(["sudo tail -n 30 /var/log/apache2/access.log"]),
          step("Cada payload enviado debe aparecer como una línea nueva en ese log, con el código HTTP devuelto por curl (200 esperado en todos los casos, ya que la aplicación no rechaza los payloads, solo los neutraliza o ignora)."),

          h1(7, "Qué hacer si el SIEM está en otra computadora"),
          p("Las VM del laboratorio usan una red host-only de VirtualBox (172.30.105.0/24), que solo conecta máquinas dentro del mismo equipo físico. Si ATACANTE-POC y CLIENTE2-LINUX-WEB quedan juntas en tu computadora (como se entregaron), el ataque funciona igual sin tocar nada de red."),
          p("Si además quieres que CLIENTE2-LINUX-WEB siga reportando alertas al SIEM-WAZUH-POC de otro compañero, hace falta cambiar la red de ambas VM a modo puente (Bridged) sobre la red de la universidad, y editar en CLIENTE2-LINUX-WEB el archivo /var/ossec/etc/ossec.conf, cambiando la etiqueta <address> dentro de <client> por la IP real del SIEM en esa red, y reiniciando el agente:"),
          ...codeBlock(["sudo sed -i 's/172.30.105.150/<IP_REAL_DEL_SIEM>/' /var/ossec/etc/ossec.conf", "sudo systemctl restart wazuh-agent"]),
          nota("Sin ese cambio, el ataque y los códigos HTTP se ven igual (secciones 4 a 6), pero las alertas no van a llegar al dashboard de otra computadora — solo quedan en el log local del agente."),

          h1(8, "Buenas prácticas y límites del script"),
          bullet("Ejecutar el script solo contra CLIENTE2-LINUX-WEB dentro de la red del laboratorio — nunca contra una IP fuera de la red host-only o puente del propio equipo."),
          bullet("El payload SQLi-03 (DROP TABLE) nunca se ejecuta contra la base de datos real: viaja como texto dentro de una URL GET que la aplicación no interpreta como SQL directo (usa sentencias preparadas); aun así, no modificar el script para probarlo por otra vía."),
          bullet("Si necesitas repetir la prueba varias veces, está bien: el objetivo es volver a observar el mismo patrón de 2 alertas de 6 payloads, no generar más alertas artificialmente."),
          bullet("Cualquier duda sobre el comportamiento esperado, contrastar contra la tabla de la sección 5 de este manual o diseno/plan_pruebas/plan_pruebas.md en el repositorio."),
        ],
      },
    ],
  });
}

// ===========================================================================
// MANUAL DE RECONEXIÓN DE AGENTES — para la VM repartidas IIS y
// CLIENTE3-LINUX-ENDPOINT, cuando quedan en una computadora distinta a la
// del SIEM-WAZUH-POC
// ===========================================================================
function buildManualReconexion() {
  const idx = [
    "Para quién es este manual",
    "Por qué hace falta este paso",
    "Requisitos antes de empezar",
    "Paso 1 — Cambiar las VM a red puente (Bridged)",
    "Paso 2 — Obtener la IP real del SIEM-WAZUH-POC",
    "Paso 3 — Reconectar CLIENTE3-LINUX-ENDPOINT (Linux)",
    "Paso 4 — Reconectar IIS (Windows)",
    "Paso 5 — Verificar la reconexión desde el manager",
    "Problemas comunes",
  ];
  return new Document({
    numbering: numberingConfig,
    styles: stylesConfig,
    sections: [
      { properties: { page: PAGE }, children: coverPage("MANUAL DE RECONEXIÓN DE AGENTES", []) },
      {
        properties: { page: PAGE }, ...headerFooter(),
        children: [
          ...indexPage("ÍNDICE", idx),
          p("Este manual explica cómo reconectar los agentes Wazuh de IIS (Windows) y CLIENTE3-LINUX-ENDPOINT (Linux) a un servidor SIEM-WAZUH-POC que quedó en la computadora de otro integrante del equipo, usando los scripts implementacion/scripts/reconectar_agente_windows.ps1 y reconectar_agente_linux.sh."),

          h1(1, "Para quién es este manual"),
          p("Para David Jordan Anampa Pancca, responsable de las VM IIS (agente Windows Server 2019) y CLIENTE3-LINUX-ENDPOINT (agente Linux genérico) en el reparto del laboratorio. A diferencia del par ATACANTE-POC / CLIENTE2-LINUX-WEB, estas dos VM no necesitan verse entre sí: cada una necesita ver, por su cuenta, al servidor SIEM-WAZUH-POC que quedó con Angel Vargas."),

          h1(2, "Por qué hace falta este paso"),
          p("Las 5 VM del laboratorio se crearon sobre una red host-only de VirtualBox (172.30.105.0/24), que solo conecta máquinas dentro de un mismo equipo físico. Al repartir las VM en computadoras distintas, esa red deja de existir para ellas: cada agente sigue intentando conectarse a 172.30.105.150, una dirección que ya no corresponde a nada en su nueva red. Sin este paso, las VM arrancan y corren bien, pero no van a reportar nada al dashboard."),

          h1(3, "Requisitos antes de empezar"),
          bullet("Haber importado IIS.ova y CLIENTE3-LINUX-ENDPOINT.ova en VirtualBox: menú Archivo → Importar servicio virtualizado."),
          bullet("Coordinarse por chat/llamada con quien tenga SIEM-WAZUH-POC, para que esa VM también esté encendida y en red puente al momento de la prueba."),
          bullet("Tener acceso de administrador en tu propia computadora (para el adaptador puente y para reiniciar el servicio del agente Windows)."),
          bullet("Copiar los dos scripts a cada VM correspondiente: reconectar_agente_linux.sh a CLIENTE3-LINUX-ENDPOINT, reconectar_agente_windows.ps1 a IIS."),

          h1(4, "Paso 1 — Cambiar las VM a red puente (Bridged)"),
          step("En VirtualBox, con la VM apagada: Configuración → Red → Adaptador 1 → Conectado a: Adaptador puente (Bridged Adapter) → elegir la tarjeta de red real de tu laptop (Wi-Fi o Ethernet, la que esté usando para conectarte a la red de la universidad)."),
          step("Repetir para las dos VM (IIS y CLIENTE3-LINUX-ENDPOINT)."),
          step("Encender ambas VM y esperar a que tomen una IP de la red de la universidad (DHCP). Verificar con ip -brief a (Linux) o ipconfig (Windows)."),
          nota("Pedir lo mismo a quien tenga SIEM-WAZUH-POC: su VM también debe pasar de host-only a Bridged, y anotar la IP que le quede asignada — esa es la IP que vas a usar en los pasos 3 y 4."),

          h1(5, "Paso 2 — Obtener la IP real del SIEM-WAZUH-POC"),
          p("Pedirle a quien tenga el servidor que, dentro de esa VM, ejecute ip -brief a (o ifconfig) y te pase la IP asignada por la red de la universidad en el adaptador puente. A partir de aquí, esa IP reemplaza a 172.30.105.150 en todo este manual."),

          h1(6, "Paso 3 — Reconectar CLIENTE3-LINUX-ENDPOINT (Linux)"),
          step("Copiar reconectar_agente_linux.sh a la VM (SCP/MobaXterm) y darle permisos: chmod +x reconectar_agente_linux.sh"),
          step("Ejecutarlo con sudo, indicando la IP real del SIEM obtenida en el paso 2:"),
          ...codeBlock(["sudo ./reconectar_agente_linux.sh 10.20.30.45  # reemplazar por la IP real"]),
          step("El script hace una copia de respaldo de ossec.conf, cambia la etiqueta <address>, reinicia el servicio wazuh-agent y muestra las últimas líneas de ossec.log — buscar la línea 'Connected to the server'."),

          h1(7, "Paso 4 — Reconectar IIS (Windows)"),
          step("Copiar reconectar_agente_windows.ps1 a la VM IIS."),
          step("Abrir PowerShell como Administrador (clic derecho → Ejecutar como administrador)."),
          step("Si PowerShell bloquea el script por la política de ejecución, permitirlo solo para esta sesión:"),
          ...codeBlock(["Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass"]),
          step("Ejecutar el script con la IP real del SIEM:"),
          ...codeBlock([".\\reconectar_agente_windows.ps1 -NuevaIP 10.20.30.45  # reemplazar por la IP real"]),
          step("El script hace una copia de respaldo de ossec.conf, cambia la etiqueta <address>, reinicia el servicio del agente y muestra las últimas líneas de ossec.log — buscar la línea 'Connected to the server'."),
          nota("Si el script no encuentra el servicio por nombre, abrir services.msc, ubicar el servicio del agente Wazuh manualmente y reiniciarlo desde ahí."),

          h1(8, "Paso 5 — Verificar la reconexión desde el manager"),
          p("Pedirle a quien tenga SIEM-WAZUH-POC que confirme, desde esa VM, que los dos agentes volvieron a aparecer como Active:"),
          ...codeBlock(["/var/ossec/bin/agent_control -l"]),
          p("También se puede confirmar entrando al dashboard (Endpoints), donde cliente3-linux-endpoint y cliente1-win-iis deberían pasar de Disconnected a Active en un plazo de uno a dos minutos tras el reinicio del agente."),

          h1(9, "Problemas comunes"),
          bullet([bold("El agente no conecta y no hay error claro: "), run("verificar que el firewall de la red de la universidad no esté bloqueando los puertos 1514/TCP y 1515/TCP entre las dos computadoras — en redes universitarias con aislamiento de clientes (\"client isolation\" en el Wi-Fi) esto puede no ser posible sin coordinarlo con el área de TI.")]),
          bullet([bold("Windows Firewall bloquea la conexión saliente: "), run("revisar que el Firewall de Windows Defender en la VM IIS permita tráfico saliente del proceso del agente Wazuh (normalmente permitido por defecto).")]),
          bullet([bold("La VM no toma IP por Bridged: "), run("confirmar que el adaptador físico elegido en VirtualBox es el que realmente está conectado a Internet/red en ese momento (algunas laptops tienen varios adaptadores Wi-Fi/Ethernet listados).")]),
          bullet([bold("Después de reconectar, las alertas tardan en aparecer: "), run("es normal esperar uno o dos minutos; si pasan más de 5 minutos sin que el agente aparezca como Active, repetir el script y revisar ossec.log completo en busca de errores de conexión.")]),
        ],
      },
    ],
  });
}

async function main() {
  const docTec = buildManualTecnico();
  const docUser = buildManualUsuario();
  const docAtaques = buildManualAtaques();
  const docReconexion = buildManualReconexion();
  const bufTec = await Packer.toBuffer(docTec);
  const bufUser = await Packer.toBuffer(docUser);
  const bufAtaques = await Packer.toBuffer(docAtaques);
  const bufReconexion = await Packer.toBuffer(docReconexion);
  fs.writeFileSync(`${OUT_DIR}/manual_tecnico.docx`, bufTec);
  fs.writeFileSync(`${OUT_DIR}/manual_usuario.docx`, bufUser);
  fs.writeFileSync(`${OUT_DIR}/manual_ataques.docx`, bufAtaques);
  fs.writeFileSync(`${OUT_DIR}/manual_reconexion.docx`, bufReconexion);
  console.log("OK", bufTec.length, bufUser.length, bufAtaques.length, bufReconexion.length);
}
main();
