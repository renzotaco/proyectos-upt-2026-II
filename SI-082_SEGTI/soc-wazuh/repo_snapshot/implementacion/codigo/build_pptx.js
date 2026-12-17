const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const fs = require("fs");

const DIAGRAM_PATH = process.argv[2];
const OUT_PATH = process.argv[3];

// Writes the deck's own theme colors into ppt/theme/theme1.xml: pptxgenjs sets the two theme
// fonts but hard-codes Office's color palette, so SchemeColor references resolve to Office
// blue/orange until this runs.
async function applyTheme(deckPath, theme) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const SLOTS = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
  const name = String(theme.name).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const scheme = `<a:clrScheme name="${name}">` + SLOTS.map((k) => `<a:${k}><a:srgbClr val="${theme.colors[k].toUpperCase()}"/></a:${k}>`).join("") + "</a:clrScheme>";

  const zip = await JSZip.loadAsync(fs.readFileSync(deckPath));
  const part = "ppt/theme/theme1.xml";
  const xml = await zip.file(part).async("string");
  zip.file(
    part,
    xml
      .replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => scheme)
      .replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, head) => `${head}${name}"`)
  );
  for (const fname of Object.keys(zip.files)) if (zip.files[fname].dir) delete zip.files[fname];
  fs.writeFileSync(deckPath, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

const THEME = {
  name: "SOC Sentinel",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1A2238",
    lt1: "FFFFFF",
    dk2: "0D1321",
    lt2: "EDF2F7",
    accent1: "00B4D8",
    accent2: "1B998B",
    accent3: "EF476F",
    accent4: "E09F3E",
    accent5: "7209B7",
    accent6: "8D99AE",
    hlink: "00B4D8",
    folHlink: "7209B7",
  },
};

async function iconDataUri(Comp, hex, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Comp, { size, color: "#" + hex })
  );
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const T = THEME.colors;

  // Pre-render icons
  const icons = {};
  const need = [
    ["shield", fa.FaShieldAlt, T.accent1],
    ["network", fa.FaNetworkWired, "FFFFFF"],
    ["bug", fa.FaBug, "FFFFFF"],
    ["scale", fa.FaBalanceScale, "FFFFFF"],
    ["linux", fa.FaLinux, "FFFFFF"],
    ["windows", fa.FaWindows, "FFFFFF"],
    ["telegram", fa.FaTelegram, "FFFFFF"],
    ["robot", fa.FaRobot, "FFFFFF"],
    ["database", fa.FaDatabase, "FFFFFF"],
    ["code", fa.FaCode, "FFFFFF"],
    ["warn", fa.FaExclamationTriangle, "FFFFFF"],
    ["micro", fa.FaMicrochip, "FFFFFF"],
    ["cogs", fa.FaCogs, "FFFFFF"],
    ["check", fa.FaCheckCircle, "FFFFFF"],
    ["checkDark", fa.FaCheckCircle, T.accent2],
    ["github", fa.FaGithub, "FFFFFF"],
    ["file", fa.FaFileAlt, "FFFFFF"],
    ["clock", fa.FaClock, "FFFFFF"],
    ["server", fa.FaServer, "FFFFFF"],
  ];
  for (const [key, Comp, hex] of need) {
    icons[key] = await iconDataUri(Comp, hex, 256);
  }

  // ---------- Slide masters ----------
  pres.defineSlideMaster({
    title: "TITLE",
    background: { color: T.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.55, w: 11.7, h: 1.3, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: "FFFFFF", align: "left", valign: "top" }, text: "" } },
      { placeholder: { options: { name: "subtitle", type: "body", x: 0.8, y: 3.85, w: 10.6, h: 1.0, fontFace: THEME.bodyFontFace, fontSize: 18, color: T.lt2, align: "left", valign: "top" }, text: "" } },
    ],
  });

  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: T.lt1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.4, w: 12.1, h: 0.9, fontFace: THEME.headFontFace, fontSize: 30, bold: true, color: T.dk1, align: "left", valign: "top" }, text: "" } },
      { text: { options: { x: 0.6, y: 7.1, w: 8, h: 0.3, fontFace: THEME.bodyFontFace, fontSize: 9, color: T.accent6, align: "left" }, text: "Proyecto Final — SOC con Wazuh · SI-985" } },
    ],
    slideNumber: { x: 12.6, y: 7.1, fontFace: THEME.bodyFontFace, fontSize: 9, color: T.accent6 },
  });

  pres.defineSlideMaster({
    title: "CLOSING",
    background: { color: T.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 0.55, w: 11.7, h: 0.9, fontFace: THEME.headFontFace, fontSize: 34, bold: true, color: "FFFFFF", align: "left", valign: "top" }, text: "" } },
      { text: { options: { x: 0.6, y: 7.1, w: 8, h: 0.3, fontFace: THEME.bodyFontFace, fontSize: 9, color: T.accent6, align: "left" }, text: "Proyecto Final — SOC con Wazuh · SI-985" } },
    ],
    slideNumber: { x: 12.6, y: 7.1, fontFace: THEME.bodyFontFace, fontSize: 9, color: T.accent6 },
  });

  // ---------- Helpers ----------
  function iconCircle(slide, iconKey, x, y, d, bgHex) {
    slide.addShape("ellipse", { x, y, w: d, h: d, fill: { color: bgHex }, line: { type: "none" } });
    const pad = d * 0.26;
    slide.addImage({ data: icons[iconKey], x: x + pad / 2, y: y + pad / 2, w: d - pad, h: d - pad });
  }

  function iconRow(slide, { iconKey, bgHex, x, y, w, title, desc, titleSize = 16, descSize = 12.5, titleColor = T.dk1, descColor = T.accent6 }) {
    const d = 0.62;
    iconCircle(slide, iconKey, x, y, d, bgHex);
    const tx = x + d + 0.25;
    const tw = w - d - 0.25;
    slide.addText(title, { x: tx, y: y - 0.05, w: tw, h: 0.4, fontFace: THEME.bodyFontFace, fontSize: titleSize, bold: true, color: titleColor, align: "left", valign: "top", margin: 0, isTextBox: true });
    slide.addText(desc, { x: tx, y: y + 0.32, w: tw, h: 0.8, fontFace: THEME.bodyFontFace, fontSize: descSize, color: descColor, align: "left", valign: "top", margin: 0, isTextBox: true });
  }

  function numberCircle(slide, n, x, y, d, hex) {
    slide.addShape("ellipse", { x, y, w: d, h: d, fill: { color: hex }, line: { type: "none" } });
    slide.addText(String(n), { x, y, w: d, h: d, fontFace: THEME.headFontFace, fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
  }

  function statBox(slide, { x, y, w, h, value, label, hex }) {
    slide.addShape("roundRect", { x, y, w, h, rectRadius: 0.1, fill: { color: T.lt2 }, line: { type: "none" } });
    slide.addText(value, { x, y: y + 0.12, w, h: h * 0.55, fontFace: THEME.headFontFace, fontSize: 34, bold: true, color: hex, align: "center", valign: "middle", margin: 0, isTextBox: true });
    slide.addText(label, { x: x + 0.15, y: y + h * 0.6, w: w - 0.3, h: h * 0.38, fontFace: THEME.bodyFontFace, fontSize: 11.5, color: T.dk1, align: "center", valign: "top", margin: 0, isTextBox: true });
  }

  // ===================================================================
  // 1. PORTADA
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "TITLE" });
    s.addImage({ data: icons.shield, x: 9.6, y: 0.2, w: 3.3, h: 3.3, transparency: 82 });
    s.addText("Implementación de un SOC con Wazuh", { placeholder: "title" });
    s.addText(
      "Monitoreo, integridad de archivos, respuesta ante incidentes y simulación de ataques web",
      { placeholder: "subtitle" }
    );
    s.addText(
      [
        { text: "Universidad Privada de Tacna — Escuela Profesional de Ingeniería de Sistemas\n", options: {} },
        { text: "Curso: Seguridad de Tecnologías de Información · Ciclo académico: 2026-II\n", options: {} },
        { text: "Vargas Gutiérrez, Angel José · Anampa Pancca, David Jordan · Salas Jimenez, Walter Emmanuel", options: {} },
      ],
      { x: 0.8, y: 5.65, w: 11.5, h: 1.3, fontFace: THEME.bodyFontFace, fontSize: 12.5, color: T.accent6, align: "left", valign: "top", lineSpacingMultiple: 1.3, isTextBox: true, margin: 0 }
    );
  }

  // ===================================================================
  // 2. EL PROBLEMA
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("El problema", { placeholder: "title" });
    const rows = [
      { iconKey: "network", bgHex: T.accent1, title: "Monitoreo aislado por sistema operativo", desc: "Los laboratorios previos verificaron FIM y alertamiento básico, pero cada sistema operativo se evaluó por separado, sin una visión conjunta del SOC." },
      { iconKey: "bug", bgHex: T.accent3, title: "Sin validar la detección de ataques reales", desc: "Nunca se había comprobado si la plataforma detecta intentos reales de inyección SQL o XSS contra la aplicación web monitoreada." },
      { iconKey: "scale", bgHex: T.accent4, title: "Sin paridad de verificación entre Windows y Linux", desc: "El módulo de verificación de configuración (SCA) no estaba habilitado de forma equivalente en el agente Windows frente a los agentes Linux." },
    ];
    let y = 1.75;
    for (const r of rows) {
      iconRow(s, { ...r, x: 0.7, y, w: 11.6 });
      y += 1.55;
    }
  }

  // ===================================================================
  // 3. OBJETIVOS
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Objetivos", { placeholder: "title" });
    const items = [
      "Desplegar y estabilizar un stack Wazuh completo (manager, indexer y dashboard).",
      "Verificar FIM en los 4 sistemas (manager + 3 agentes) bajo 5 criterios.",
      "Igualar la verificación SCA entre el agente Windows y los agentes Linux.",
      "Simular inyección SQL y XSS contra los formularios del laboratorio y validar su detección.",
      "Ampliar el bot de Telegram a un canal interactivo sin perder la alerta automática.",
    ];
    const palette = [T.accent1, T.accent2, T.accent4, T.accent3, T.accent5];
    let y = 1.65;
    items.forEach((text, i) => {
      numberCircle(s, i + 1, 0.7, y, 0.58, palette[i % palette.length]);
      s.addText(text, { x: 1.55, y: y - 0.02, w: 10.8, h: 0.9, fontFace: THEME.bodyFontFace, fontSize: 15.5, color: T.dk1, align: "left", valign: "middle", margin: 0, isTextBox: true });
      y += 1.0;
    });
  }

  // ===================================================================
  // 4. ARQUITECTURA
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Arquitectura de la solución", { placeholder: "title" });
    s.addText(
      [
        { text: "SIEM-WAZUH-POC\n", options: { bold: true, color: T.dk1 } },
        { text: "Manager + indexer + dashboard; integración custom-telegram.\n\n", options: { color: T.accent6, breakLine: true } },
        { text: "CLIENTE2-LINUX-WEB\n", options: { bold: true, color: T.dk1 } },
        { text: "Agente Linux; app web objetivo de las pruebas SQLi/XSS.\n\n", options: { color: T.accent6, breakLine: true } },
        { text: "CLIENTE3-LINUX-ENDPOINT\n", options: { bold: true, color: T.dk1 } },
        { text: "Agente Linux; línea base de FIM/SCA por defecto.\n\n", options: { color: T.accent6, breakLine: true } },
        { text: "IIS (Windows Server)\n", options: { bold: true, color: T.dk1 } },
        { text: "Agente Windows; IIS + SQL Server; punto de paridad SCA.\n\n", options: { color: T.accent6, breakLine: true } },
        { text: "ATACANTE-POC\n", options: { bold: true, color: T.dk1 } },
        { text: "Origen controlado de la simulación de ataques.", options: { color: T.accent6 } },
      ],
      { x: 0.6, y: 1.55, w: 5.5, h: 5.5, fontFace: THEME.bodyFontFace, fontSize: 13, align: "left", valign: "top", isTextBox: true, margin: 0, lineSpacingMultiple: 1.15 }
    );
    s.addShape("roundRect", { x: 6.35, y: 1.55, w: 6.4, h: 5.3, rectRadius: 0.08, fill: { color: T.lt2 }, line: { type: "none" } });
    s.addImage({ path: DIAGRAM_PATH, x: 6.55, y: 1.75, w: 6.0, h: 4.9, sizing: { type: "contain", w: 6.0, h: 4.9 } });
  }

  // ===================================================================
  // 5. FIM
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Integridad de archivos (FIM)", { placeholder: "title" });
    const stats = [
      { value: "5 / 5", label: "Criterios de FIM verificados", hex: T.accent1 },
      { value: "4 / 4", label: "Sistemas cubiertos (manager + 3 agentes)", hex: T.accent2 },
      { value: "< 60 s", label: "Latencia observada cambio → alerta", hex: T.accent4 },
    ];
    const w = 3.8, gap = 0.3, x0 = 0.7, y0 = 1.65, h = 1.5;
    stats.forEach((st, i) => statBox(s, { x: x0 + i * (w + gap), y: y0, w, h, ...st }));

    s.addText("Los 5 criterios evaluados", { x: 0.7, y: 3.55, w: 8, h: 0.4, fontFace: THEME.bodyFontFace, fontSize: 15, bold: true, color: T.dk1, isTextBox: true, margin: 0 });
    const crit = [
      ["clock", "Detección en tiempo real (realtime)"],
      ["server", "Escaneo programado al inicio (scan_on_start)"],
      ["file", "Identificación de usuario/proceso (who-data)"],
      ["check", "Diferencia de contenido del archivo modificado"],
      ["network", "Correlación de la alerta en wazuh-dashboard"],
    ];
    let cy = 4.1;
    crit.forEach(([icon, label], i) => {
      const cx = 0.7 + (i % 2) * 5.9;
      if (i % 2 === 0 && i > 0) cy += 0.72;
      iconCircle(s, icon, cx, cy, 0.46, [T.accent1, T.accent2, T.accent4, T.accent3, T.accent5][i]);
      s.addText(label, { x: cx + 0.62, y: cy - 0.03, w: 5.1, h: 0.52, fontFace: THEME.bodyFontFace, fontSize: 12.5, color: T.dk1, valign: "middle", margin: 0, isTextBox: true });
    });
  }

  // ===================================================================
  // 6. SCA
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Paridad SCA — Windows y Linux", { placeholder: "title" });
    function col(x, iconKey, hex, osName, status, items) {
      s.addShape("roundRect", { x, y: 1.6, w: 5.8, h: 5.1, rectRadius: 0.1, fill: { color: T.lt2 }, line: { type: "none" } });
      iconCircle(s, iconKey, x + 0.35, 1.85, 0.85, hex);
      s.addText(osName, { x: x + 1.4, y: 1.85, w: 4.1, h: 0.5, fontFace: THEME.headFontFace, fontSize: 19, bold: true, color: T.dk1, valign: "middle", margin: 0, isTextBox: true });
      s.addText(status, { x: x + 1.4, y: 2.35, w: 4.1, h: 0.4, fontFace: THEME.bodyFontFace, fontSize: 11.5, bold: true, color: hex, valign: "middle", margin: 0, isTextBox: true });
      let iy = 2.95;
      for (const it of items) {
        s.addText("•  " + it, { x: x + 0.4, y: iy, w: 5.0, h: 0.6, fontFace: THEME.bodyFontFace, fontSize: 12.5, color: T.dk1, valign: "top", margin: 0, isTextBox: true });
        iy += 0.68;
      }
    }
    col(0.7, "linux", T.accent2, "Agentes Linux", "Política SCA activa por defecto", [
      "scan_on_start habilitado de fábrica",
      "Intervalo de escaneo: 12 h",
      "Reporte visible en el módulo SCA",
    ]);
    col(6.85, "windows", T.accent4, "Agente Windows", "Habilitado explícitamente — en verificación final", [
      "Bloque <sca> agregado a ossec.conf",
      "Mismo intervalo que los agentes Linux",
      "Pendiente: escaneo forzado bajo demanda",
    ]);
  }

  // ===================================================================
  // 7. ATAQUES
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Simulación de ataques web", { placeholder: "title" });
    const cards = [
      { icon: "database", hex: T.accent3, title: "SQLi — Tautología", payload: "' OR '1'='1", desc: "Formulario de login; evaluar si se evita la autenticación anómala." },
      { icon: "database", hex: T.accent3, title: "SQLi — UNION SELECT", payload: "' UNION SELECT NULL,NULL-- -", desc: "Parámetro de búsqueda; error de sintaxis esperado en logs." },
      { icon: "code", hex: T.accent5, title: "XSS reflejado", payload: "<script>alert(1)</script>", desc: "Campo de comentario; payload reflejado sin saneamiento." },
      { icon: "code", hex: T.accent5, title: "XSS almacenado", payload: "<img src=x onerror=alert(1)>", desc: "Campo de texto persistido; se ejecuta al recargar la página." },
    ];
    const w = 5.85, h = 2.35, gx = 0.3, gy = 0.3, x0 = 0.65, y0 = 1.6;
    cards.forEach((c, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = x0 + col * (w + gx), y = y0 + row * (h + gy);
      s.addShape("roundRect", { x, y, w, h, rectRadius: 0.08, fill: { color: T.lt2 }, line: { type: "none" } });
      iconCircle(s, c.icon, x + 0.25, y + 0.25, 0.6, c.hex);
      s.addText(c.title, { x: x + 1.0, y: y + 0.22, w: w - 1.2, h: 0.5, fontFace: THEME.bodyFontFace, fontSize: 15, bold: true, color: T.dk1, valign: "middle", margin: 0, isTextBox: true });
      s.addShape("roundRect", { x: x + 0.25, y: y + 0.95, w: w - 0.5, h: 0.5, rectRadius: 0.05, fill: { color: T.dk1 }, line: { type: "none" } });
      s.addText(c.payload, { x: x + 0.35, y: y + 0.95, w: w - 0.7, h: 0.5, fontFace: "Courier New", fontSize: 12.5, color: "FFFFFF", valign: "middle", margin: 0, isTextBox: true });
      s.addText(c.desc, { x: x + 0.25, y: y + 1.55, w: w - 0.5, h: 0.7, fontFace: THEME.bodyFontFace, fontSize: 11.5, color: T.accent6, valign: "top", margin: 0, isTextBox: true });
    });
  }

  // ===================================================================
  // 8. TELEGRAM
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Alertamiento: automático + interactivo", { placeholder: "title" });
    function col(x, iconKey, hex, title, status, items) {
      s.addShape("roundRect", { x, y: 1.6, w: 5.8, h: 5.1, rectRadius: 0.1, fill: { color: T.lt2 }, line: { type: "none" } });
      iconCircle(s, iconKey, x + 0.35, 1.85, 0.85, hex);
      s.addText(title, { x: x + 1.4, y: 1.85, w: 4.1, h: 0.5, fontFace: THEME.headFontFace, fontSize: 18, bold: true, color: T.dk1, valign: "middle", margin: 0, isTextBox: true });
      s.addText(status, { x: x + 1.4, y: 2.35, w: 4.1, h: 0.5, fontFace: THEME.bodyFontFace, fontSize: 11.5, bold: true, color: hex, valign: "middle", margin: 0, isTextBox: true });
      let iy = 2.95;
      for (const it of items) {
        s.addText("•  " + it, { x: x + 0.4, y: iy, w: 5.0, h: 0.6, fontFace: THEME.bodyFontFace, fontSize: 12.5, color: T.dk1, valign: "top", margin: 0, isTextBox: true });
        iy += 0.68;
      }
    }
    col(0.7, "telegram", T.accent2, "Canal automático", "En producción", [
      "custom-telegram / custom-telegram.py",
      "Reenvía toda alerta de nivel ≥ 7",
      "Token y chat_id fuera del repositorio",
    ]);
    col(6.85, "robot", T.accent4, "Bot interactivo", "Borrador — en desarrollo", [
      "/estado  /alertas  /fim  /ayuda",
      "Long polling, proceso independiente",
      "No debe interrumpir el canal automático",
    ]);
  }

  // ===================================================================
  // 9. HALLAZGO OPERATIVO
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT" });
    s.addText("Hallazgo operativo: estabilidad del servidor", { placeholder: "title" });
    const steps = [
      { icon: "warn", hex: T.accent3, title: "Síntoma", desc: "rcu_preempt self-detected stall y panic de NMI watchdog al iniciar el indexador." },
      { icon: "micro", hex: T.accent4, title: "Causa raíz", desc: "Reloj TSC inestable + io_uring + consola serie lenta con logging no silenciado." },
      { icon: "cogs", hex: T.accent1, title: "Remediación", desc: "HPET + io_uring_disabled=1 + quiet + eliminación de la consola serie." },
      { icon: "check", hex: T.accent2, title: "Resultado", desc: "Arranque estable y reproducible, documentado en 48 figuras (Anexo A)." },
    ];
    const w = 2.85, gap = 0.18, x0 = 0.6, y = 2.6, d = 1.1;
    steps.forEach((st, i) => {
      const x = x0 + i * (w + gap);
      iconCircle(s, st.icon, x + (w - d) / 2, y, d, st.hex);
      s.addText(st.title, { x, y: y + d + 0.15, w, h: 0.4, fontFace: THEME.bodyFontFace, fontSize: 15, bold: true, color: T.dk1, align: "center", margin: 0, isTextBox: true });
      s.addText(st.desc, { x, y: y + d + 0.55, w, h: 1.3, fontFace: THEME.bodyFontFace, fontSize: 11.5, color: T.accent6, align: "center", valign: "top", margin: 0, isTextBox: true });
      if (i < steps.length - 1) {
        s.addText("➜", { x: x + w, y: y + d / 2 - 0.25, w: gap, h: 0.5, fontFace: THEME.bodyFontFace, fontSize: 18, bold: true, color: T.accent6, align: "center", valign: "middle", margin: 0, isTextBox: true });
      }
    });
  }

  // ===================================================================
  // 10. CONCLUSIONES
  // ===================================================================
  {
    const s = pres.addSlide({ masterName: "CLOSING" });
    s.addText("Conclusiones", { placeholder: "title" });
    const items = [
      "La paridad de monitoreo entre Windows y Linux requiere configuración explícita; los valores por defecto no bastan.",
      "La estabilidad de la infraestructura de laboratorio es un prerrequisito, no un detalle menor, para evaluar un SIEM.",
      "La detección de ataques web depende tanto de la instrumentación de logs como de la calidad de las reglas de correlación.",
      "Ampliar un canal de alertas a interactivo exige aislar el nuevo flujo del flujo crítico ya existente.",
    ];
    let y = 1.75;
    items.forEach((text) => {
      iconCircle(s, "check", 0.8, y, 0.45, "17213A");
      s.addText(text, { x: 1.45, y: y - 0.08, w: 10.7, h: 0.7, fontFace: THEME.bodyFontFace, fontSize: 15, color: "FFFFFF", valign: "top", margin: 0, isTextBox: true });
      y += 0.92;
    });

    s.addShape("roundRect", { x: 0.8, y: 5.75, w: 11.2, h: 0.9, rectRadius: 0.1, fill: { color: "17213A" }, line: { type: "none" } });
    s.addImage({ data: icons.github, x: 1.1, y: 5.98, w: 0.45, h: 0.45 });
    s.addText("github.com/AngelVargasGutierrez/wazuh-soc-proyecto-final", { x: 1.75, y: 5.75, w: 10.0, h: 0.9, fontFace: "Courier New", fontSize: 14, color: T.accent1, valign: "middle", margin: 0, isTextBox: true });
  }

  await pres.writeFile({ fileName: OUT_PATH });
  await applyTheme(OUT_PATH, THEME);
  console.log("OK", OUT_PATH);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
