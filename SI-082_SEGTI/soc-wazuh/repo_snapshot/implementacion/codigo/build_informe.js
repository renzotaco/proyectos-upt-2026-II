const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType, PageBreak, Header, Footer, PageNumber, LevelFormat,
  convertInchesToTwip, VerticalAlign, ImageRun
} = require('docx');

const logoData = fs.readFileSync(process.argv[3]);
const anexos = require('./anexos_data.js');
const path = require('path');
const screensDir = path.dirname(process.argv[3]);

const FONT = "Times New Roman";

function p(text, opts={}) {
  return new Paragraph({
    spacing: { line: 480, after: opts.after ?? 200 },
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, font: FONT, size: 24, bold: opts.bold, italics: opts.italics })],
    ...opts.pOpts
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    children: [new TextRun({ text, font: FONT, size: 28, bold: true })]
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
    children: [new TextRun({ text, font: FONT, size: 26, bold: true })]
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text, font: FONT, size: 24, bold: true, italics: true })]
  });
}
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}
function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { line: 480, after: 100 },
    children: [new TextRun({ text, font: FONT, size: 24 })]
  });
}

function simpleTable(headers, rows, colWidths) {
  const total = colWidths.reduce((a,b)=>a+b,0);
  const mkCell = (text, bold, shade) => new TableCell({
    width: { size: colWidths[0], type: WidthType.DXA },
    shading: shade ? { type: ShadingType.CLEAR, fill: "D9D9D9" } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: [new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text, font: FONT, size: 22, bold })] })]
  });
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h,i) => new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: "D9D9D9" },
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: [new Paragraph({ children: [new TextRun({ text: h, font: FONT, size: 22, bold: true })] })]
    }))
  });
  const bodyRows = rows.map(r => new TableRow({
    children: r.map((c,i) => new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: [new Paragraph({ children: [new TextRun({ text: String(c), font: FONT, size: 22 })] })]
    }))
  }));
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...bodyRows],
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6 },
      bottom: { style: BorderStyle.SINGLE, size: 6 },
      left: { style: BorderStyle.NONE, size: 0 },
      right: { style: BorderStyle.NONE, size: 0 },
      insideHorizontal: { style: BorderStyle.NONE, size: 0 },
      insideVertical: { style: BorderStyle.NONE, size: 0 }
    }
  });
}

const doc = new Document({
  numbering: {
    config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }]
  },
  styles: {
    default: {
      heading1: { run: { font: FONT, size: 28, bold: true }, paragraph: { spacing: { before: 400, after: 200 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 300, after: 150 }, keepNext: true } },
      heading3: { run: { font: FONT, size: 24, bold: true, italics: true }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true } },
    }
  },
  sections: [
    // PORTADA
    {
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [ new ImageRun({ type: "png", data: logoData, transformation: { width: 110, height: 110 } }) ]
        }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: "UNIVERSIDAD PRIVADA DE TACNA", font: FONT, size: 28, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: "FACULTAD DE INGENIERÍA", font: FONT, size: 26, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "ESCUELA PROFESIONAL DE INGENIERÍA DE SISTEMAS", font: FONT, size: 26, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 800, after: 300 }, children: [new TextRun({ text: "PROYECTO FINAL — UNIDAD III", font: FONT, size: 30, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "“Implementación de un Centro de Operaciones de Seguridad (SOC) con Wazuh: Monitoreo, Integridad de Archivos, Respuesta ante Incidentes y Simulación de Ataques Web”", font: FONT, size: 26, bold: true, italics: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400, after: 100 }, children: [new TextRun({ text: "Que se presenta para el curso:", font: FONT, size: 24 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "Seguridad de Tecnologías de Información", font: FONT, size: 24, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 100 }, children: [new TextRun({ text: "AUTOR:", font: FONT, size: 24, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: "Vargas Gutiérrez, Angel José", font: FONT, size: 24 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "Código: ", font: FONT, size: 24 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1200, after: 100 }, children: [new TextRun({ text: "TACNA – PERÚ", font: FONT, size: 26, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: "2026", font: FONT, size: 26, bold: true })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "Repositorio y sitio del proyecto:", font: FONT, size: 20 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [new TextRun({ text: "https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final", font: FONT, size: 20 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "https://angelvargasgutierrez.github.io/wazuh-soc-proyecto-final/", font: FONT, size: 20 })] }),
      ]
    },
    // CUERPO
    {
      properties: {
        page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } }
      },
      headers: {
        default: new Header({ children: [ new Paragraph({ tabStops: [{ type: "right", position: 9638 }], children: [ new TextRun({ text: "Escuela Profesional de Ingeniería de Sistemas", font: FONT, size: 20 }), new TextRun({ text: "\t" }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 }) ] }) ] })
      },
      footers: {
        default: new Footer({ children: [ new Paragraph({ children: [ new TextRun({ text: "Docente: Dr. Renzo Alberto Taco Coayla", font: FONT, size: 20 }) ] }) ] })
      },
      children: [
        h1("1. INTRODUCCIÓN"),
        p("El presente informe documenta el desarrollo del Proyecto Final de la Unidad III del curso Seguridad de Tecnologías de Información, consistente en el diseño, despliegue y operación de un Centro de Operaciones de Seguridad (SOC) básico basado en la plataforma Wazuh (versión 4.14.10), sobre una infraestructura virtualizada con VirtualBox. El proyecto integra monitoreo de integridad de archivos (FIM), evaluación de configuración de seguridad (SCA), correlación de eventos, notificación en tiempo real mediante un bot de Telegram y simulación controlada de ataques web (inyección SQL y Cross-Site Scripting) para validar la capacidad de detección de la plataforma."),
        p("El proyecto surge como culminación de los laboratorios previos de la Unidad III (configuración base de Wazuh, agentes Linux y Windows, políticas de monitoreo), y añade tres requerimientos adicionales solicitados por el docente del curso: (1) la simulación de ataques dirigidos al servidor y a los formularios de la aplicación web monitoreada, (2) la paridad de verificación entre el agente Windows y los agentes Linux, y (3) la ampliación del canal de alertas de Telegram hacia un bot interactivo."),

        h1("2. OBJETIVOS"),
        h2("2.1 Objetivo general"),
        p("Implementar y operar una plataforma SIEM (Wazuh) capaz de monitorear en tiempo real la integridad de archivos, la configuración de seguridad y los eventos de aplicaciones web en un entorno heterogéneo (Linux y Windows), y de notificar incidentes de forma inmediata e interactiva."),
        h2("2.2 Objetivos específicos"),
        bullet("Desplegar el stack Wazuh (manager, indexer, dashboard) sobre una red host-only aislada de laboratorio."),
        bullet("Configurar y verificar el monitoreo de integridad de archivos (FIM) en los agentes Linux y Windows."),
        bullet("Habilitar la Evaluación de Configuración de Seguridad (SCA) en el agente Windows para alcanzar paridad de verificación con los agentes Linux."),
        bullet("Simular ataques de inyección SQL y XSS contra los formularios de la aplicación web del laboratorio y verificar su detección por Wazuh."),
        bullet("Ampliar la integración de Telegram de un canal de alertas pasivo a un bot interactivo con comandos, preservando la notificación automática existente."),
        bullet("Documentar la evidencia técnica en un informe principal, anexos numerados, un artículo en formato IMRD, un manual de despliegue, un manual de usuario y una presentación ejecutiva, publicados en un sitio GitHub Pages."),

        h1("3. MARCO TEÓRICO"),
        h2("3.1 SIEM y Wazuh"),
        p("Un SIEM (Security Information and Event Management) centraliza la recolección, normalización, correlación y visualización de eventos de seguridad provenientes de múltiples fuentes. Wazuh es una plataforma SIEM/XDR de código abierto compuesta por tres componentes principales: wazuh-manager (motor de reglas y decodificadores), wazuh-indexer (basado en OpenSearch, almacena y permite consultar los eventos) y wazuh-dashboard (interfaz web de visualización)."),
        h2("3.2 File Integrity Monitoring (FIM)"),
        p("El módulo FIM (syscheck) de Wazuh monitorea directorios y claves de registro en busca de cambios no autorizados, soportando monitoreo en tiempo real (realtime), escaneo programado (scheduled), captura de metadatos de usuario y proceso responsable del cambio (who-data) y almacenamiento de las diferencias de contenido (report_changes / diff). La aplicación conjunta de estos modos sobre los directorios críticos de cada sistema constituye el criterio de cobertura verificado en este proyecto."),
        h2("3.3 Security Configuration Assessment (SCA)"),
        p("El módulo SCA evalúa la configuración del sistema operativo y de los servicios instalados contra políticas de referencia (benchmarks tipo CIS), generando hallazgos de cumplimiento o incumplimiento. En agentes Linux, Wazuh incluye políticas SCA por defecto; en Windows, el módulo debe habilitarse explícitamente para lograr un nivel de visibilidad equivalente al de los agentes Linux."),
        h2("3.4 Inyección SQL y Cross-Site Scripting (XSS)"),
        p("La inyección SQL (CWE-89, OWASP A03:2021 – Injection) ocurre cuando una aplicación concatena entradas de usuario no saneadas directamente en una consulta SQL, permitiendo alterar la lógica de la consulta. El Cross-Site Scripting (CWE-79) ocurre cuando una aplicación refleja o almacena entradas de usuario sin neutralizar en el HTML de respuesta, permitiendo la ejecución de script arbitrario en el navegador de otros usuarios. Ambas clases de vulnerabilidad generan patrones de tráfico y de error reconocibles en los registros del servidor web y del motor de base de datos, lo que permite su detección mediante reglas de correlación en el SIEM."),
        h2("3.5 Bots de Telegram como canal de notificación"),
        p("La API de Bot de Telegram permite tanto el envío de mensajes push (push notifications) hacia un chat o canal, como la recepción de comandos mediante long polling o webhooks, posibilitando construir una interfaz conversacional que coexiste con el canal de notificación automática existente."),

        h1("4. ARQUITECTURA DE LA SOLUCIÓN"),
        p("La infraestructura se desplegó sobre VirtualBox, utilizando una red host-only dedicada (172.30.105.0/24) que aísla el laboratorio del resto de la red del equipo anfitrión. La Tabla 1 resume las máquinas virtuales que componen el entorno."),
        new Paragraph({ children: [new TextRun({ text: "Tabla 1", bold: true, font: FONT, size: 22 }), new TextRun({ text: "", font: FONT, size: 22 })] }),
        new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: "Máquinas virtuales y direccionamiento de la red de laboratorio", italics: true, font: FONT, size: 22 })] }),
        simpleTable(
          ["Máquina virtual", "Rol", "IP (host-only)"],
          [
            ["SIEM-WAZUH-POC", "Servidor Wazuh (manager, indexer, dashboard)", "172.30.105.150"],
            ["ATACANTE-POC", "Estación de pruebas de ataque (Kali/herramientas ofensivas)", "172.30.105.151"],
            ["CLIENTE2-LINUX-WEB", "Agente Linux — aplicación web monitoreada", "172.30.105.152"],
            ["CLIENTE3-LINUX-ENDPOINT", "Agente Linux — endpoint genérico", "172.30.105.153"],
            ["IIS (Windows Server)", "Agente Windows — IIS + SQL Server (Sitio3-DB)", "172.30.105.154"],
          ],
          [3200, 4200, 2200]
        ),
        p("Nota. Elaboración propia a partir de la configuración efectiva de las máquinas virtuales del laboratorio.", { align: AlignmentType.LEFT, italics: true, after: 300 }),
        p("Cada agente reporta al wazuh-manager a través del puerto 1514/TCP (eventos) y 1515/TCP (registro), mientras que el acceso al dashboard se realiza mediante HTTPS (443) desde el equipo anfitrión. Las alertas relevantes se reenvían adicionalmente a un bot de Telegram mediante una integración personalizada (custom-telegram) configurada en ossec.conf."),

        h1("5. METODOLOGÍA E IMPLEMENTACIÓN"),
        h2("5.1 Monitoreo de Integridad de Archivos (FIM) — Fase base"),
        p("Se configuró el módulo syscheck en los tres agentes y en el propio manager, cubriendo los cinco criterios de verificación exigidos: (1) monitoreo en tiempo real (realtime=\"yes\"), (2) escaneo programado periódico, (3) captura de who-data (usuario y proceso responsable del cambio), (4) almacenamiento de diferencias de contenido (report_changes=\"yes\", diff), y (5) alertamiento correlacionado hacia el dashboard y hacia Telegram. La cobertura se verificó generando cambios de prueba sobre los directorios monitoreados y confirmando la aparición del evento correspondiente en wazuh-dashboard y en el canal de Telegram, en los cuatro sistemas (tres agentes y el propio manager)."),
        h2("5.2 Paridad de verificación Windows–Linux (SCA)"),
        p("Dado que los agentes Linux cuentan por defecto con políticas SCA activas, se procedió a habilitar explícitamente el módulo SCA en el agente Windows (IIS), replicando el nivel de verificación de configuración de seguridad disponible en los agentes Linux. Esta actividad se encuentra en fase de verificación final de resultados sobre el agente Windows; la metodología aplicada y los comandos de verificación (systemctl/registro de políticas, sca_scan_request) se documentan en el Anexo B."),
        h2("5.3 Simulación de ataques web (SQL Injection / XSS)"),
        p("Sobre el formulario de la aplicación web alojada en el agente Windows (Sitio3-DB, respaldado por una base de datos SQL Server) y sobre la aplicación PHP del agente CLIENTE2-LINUX-WEB, se diseñó un plan de pruebas de inyección SQL (payloads de tipo tautología, por ejemplo ’ OR ’1’=’1, y de extracción mediante UNION SELECT) y de XSS reflejado y almacenado (payloads de tipo <script>alert(1)</script> y variantes con codificación para evadir filtrados triviales) contra los campos de entrada expuestos. El objetivo no es explotar una vulnerabilidad real con fines dañinos, sino validar que el intento de explotación —exitoso o fallido— quede registrado en los logs del servidor web y/o del motor de base de datos, y que Wazuh lo traduzca en una alerta correlacionada (por ejemplo, mediante la regla 61071 para fallos de autenticación SQL, u otras reglas de la familia de ataques web). La ejecución final de esta batería de pruebas y la captura de evidencia (capturas de pantalla del payload enviado y de la alerta generada) se consolidará en el Anexo C."),
        h2("5.4 Bot interactivo de Telegram"),
        p("Partiendo de la integración personalizada existente (envío automático de alertas vía customtelegram.py), se diseñó una ampliación hacia un bot interactivo que añade comandos explícitos sin eliminar el comportamiento de notificación automática. Los comandos propuestos incluyen: /estado (lista de agentes y su conectividad, equivalente a agent_control -l), /alertas (últimas N alertas de severidad alta), /fim (últimos cambios de integridad detectados), /vm (estado de las máquinas virtuales del laboratorio) y /ayuda. El envío automático de alertas de alta severidad continúa operando de forma independiente a estos comandos, preservando el requisito explícito de que el sistema “alerte sin que se presione ningún botón”. El detalle de la arquitectura del bot (long polling vs. webhook, estructura del script Python, manejo de estado) se documenta en el Anexo D."),

        h1("6. RESULTADOS"),
        p("A la fecha de este informe, el componente base del proyecto —despliegue del stack Wazuh, red de laboratorio y cobertura FIM en los cuatro sistemas (manager y tres agentes)— se encuentra verificado y operativo. Los tres componentes de ampliación solicitados por el docente (paridad SCA Windows–Linux, simulación de ataques web y bot interactivo de Telegram) se encuentran en la fase final de ejecución y verificación de evidencia, cuyo detalle paso a paso se consolida en los Anexos B, C y D respectivamente, y se actualizará en la siguiente revisión de este documento conforme se complete la captura de evidencia."),
        p("La Tabla 2 resume el estado de cada requerimiento al cierre de esta versión del informe."),
        new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: "Tabla 2", bold: true, font: FONT, size: 22 })] }),
        new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: "Estado de los requerimientos del proyecto final", italics: true, font: FONT, size: 22 })] }),
        simpleTable(
          ["Requerimiento", "Estado", "Evidencia"],
          [
            ["Despliegue Wazuh (manager/indexer/dashboard)", "Completo", "Anexo A"],
            ["FIM — 5 criterios, 4 sistemas", "Completo", "Anexo A"],
            ["Paridad SCA Windows–Linux", "En verificación final", "Anexo B"],
            ["Simulación SQLi / XSS", "En ejecución", "Anexo C"],
            ["Bot interactivo de Telegram", "En desarrollo", "Anexo D"],
          ],
          [4200, 2600, 2800]
        ),
        p("Nota. Elaboración propia.", { italics: true, after: 300 }),

        h1("7. CONCLUSIONES"),
        bullet("La arquitectura de red host-only aislada permitió reproducir de forma segura y controlada un entorno de monitoreo heterogéneo (Linux y Windows) sin exponer el laboratorio a la red del equipo anfitrión."),
        bullet("La cobertura de FIM con los cinco criterios exigidos (tiempo real, programado, who-data, diff y correlación de alertas) demuestra que Wazuh puede sostener un nivel de visibilidad consistente entre agentes de distinto sistema operativo cuando la configuración se replica explícitamente, en lugar de depender únicamente de los valores por defecto de cada plataforma."),
        bullet("La estabilidad de la infraestructura de laboratorio (en particular del servidor Wazuh bajo carga de arranque del indexador) resultó sensible a la configuración del hipervisor; ajustes de memoria, núcleos virtuales, reloj de hardware (HPET) y verbosidad de consola del kernel fueron necesarios para sostener la operación continua del stack durante las pruebas, lo que subraya la importancia de dimensionar correctamente el entorno de laboratorio antes de evaluar la plataforma de seguridad en sí."),
        bullet("La incorporación de simulación de ataques (SQLi/XSS) como parte de la validación del SIEM confirma que la detección de eventos de seguridad depende tanto de la correcta instrumentación de los logs de la aplicación como de la calidad de las reglas de correlación del SIEM, no solo de la recolección de eventos."),
        bullet("Extender un canal de notificación pasivo (push) a un bot interactivo sin eliminar la alerta automática exige separar explícitamente, en la arquitectura del bot, el flujo de polling de comandos del flujo de alertamiento basado en eventos, evitando que ambos canales interfieran entre sí."),

        h1("8. RECOMENDACIONES"),
        bullet("Completar y documentar con evidencia fotográfica la ejecución de los Anexos B, C y D en la siguiente actualización del informe."),
        bullet("Incorporar reglas de correlación personalizadas adicionales para los payloads específicos utilizados en las pruebas de SQLi/XSS, en caso de que las reglas por defecto no generen una alerta de severidad adecuada."),
        bullet("Evaluar la asignación de recursos (RAM, vCPU) del servidor Wazuh de forma proporcional a la carga real del indexador antes de futuras ampliaciones del laboratorio."),

        h1("9. REFERENCIAS BIBLIOGRÁFICAS"),
        p("OWASP Foundation. (2021). OWASP Top 10:2021 – A03 Injection. https://owasp.org/Top10/A03_2021-Injection/"),
        p("Wazuh Inc. (2026). Wazuh documentation (v4.14). https://documentation.wazuh.com/"),
        p("MITRE Corporation. (2026). CWE-89: Improper Neutralization of Special Elements used in an SQL Command. Common Weakness Enumeration. https://cwe.mitre.org/data/definitions/89.html"),
        p("MITRE Corporation. (2026). CWE-79: Improper Neutralization of Input During Web Page Generation. Common Weakness Enumeration. https://cwe.mitre.org/data/definitions/79.html"),
        p("Telegram. (2026). Telegram Bot API documentation. https://core.telegram.org/bots/api"),
        p("Vargas Gutiérrez, A. J. (2026a). Capturas de consola del servidor SIEM-WAZUH-POC durante el despliegue y diagnóstico del proyecto [Conjunto de capturas de pantalla]. Documento no publicado, Universidad Privada de Tacna."),
        p("Vargas Gutiérrez, A. J. (2026b). wazuh-soc-proyecto-final [Repositorio y sitio de GitHub Pages]. GitHub. https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final"),
        p("Oracle Corporation. (2026). VirtualBox user manual (versión 7.x). https://www.virtualbox.org/manual/"),
        p("The Linux Kernel Documentation. (2026). RCU concepts. https://docs.kernel.org/RCU/"),
        p("Debian Project. (2026). Debian 13 “trixie” release documentation. https://www.debian.org/releases/trixie/"),

        h1("10. ANEXOS"),
        p("Anexo A: Evidencia de despliegue del stack Wazuh y cobertura FIM (capturas de configuración y alertas)."),
        p("Anexo B: Procedimiento y resultados de habilitación de SCA en el agente Windows."),
        p("Anexo C: Plan de pruebas y evidencia de simulación de inyección SQL y XSS."),
        p("Anexo D: Arquitectura y código del bot interactivo de Telegram."),
        p("Los anexos numerados correspondientes a cada evidencia se presentan a continuación (Anexo A) y se encuentran publicados adicionalmente en el repositorio y sitio GitHub Pages del proyecto (Vargas Gutiérrez, 2026b), disponible en https://github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final y https://angelvargasgutierrez.github.io/wazuh-soc-proyecto-final/. La disponibilidad del sitio fue verificada en esta versión del informe, obteniéndose una respuesta HTTP 200 (en línea) desde dicho dominio.", { after: 100 }),

        pageBreak(),
        h1("ANEXO A. EVIDENCIA FOTOGRÁFICA DEL DESPLIEGUE, DIAGNÓSTICO Y ESTABILIZACIÓN DEL SERVIDOR SIEM"),
        p("El presente anexo documenta, mediante capturas de pantalla de la consola del servidor SIEM-WAZUH-POC tomadas directamente con VBoxManage (screenshotpng) durante la ejecución del proyecto, el proceso real de despliegue, diagnóstico y resolución de incidencias de estabilidad del servidor, así como la verificación final de los servicios y agentes. Cada figura corresponde a una captura propia, sin modificaciones, obtenida en el entorno de laboratorio."),
        ...anexos.flatMap(([file, caption], idx) => {
          const n = idx + 1;
          const imgData = fs.readFileSync(path.join(screensDir, file));
          return [
            new Paragraph({
              spacing: { before: 300, after: 100 },
              children: [ new TextRun({ text: `Anexo A.${n}`, bold: true, font: FONT, size: 24 }) ]
            }),
            new Paragraph({
              spacing: { after: 150 },
              alignment: AlignmentType.CENTER,
              children: [ new ImageRun({ type: "png", data: imgData, transformation: { width: 440, height: 330 } }) ]
            }),
            new Paragraph({
              spacing: { after: 80 },
              children: [ new TextRun({ text: `Figura ${n}`, bold: true, font: FONT, size: 22 }), new TextRun({ text: `. ${caption}`, italics: true, font: FONT, size: 22 }) ]
            }),
            new Paragraph({
              spacing: { after: 300 },
              children: [ new TextRun({ text: `Nota. Captura propia de la consola del servidor SIEM-WAZUH-POC, obtenida mediante VBoxManage screenshotpng (Vargas Gutiérrez, 2026a).`, font: FONT, size: 20, italics: true }) ]
            }),
          ];
        }),
      ]
    }
  ]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(process.argv[2], buf);
  console.log("OK", buf.length, "bytes");
});
