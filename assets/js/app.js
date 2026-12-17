/* Portafolio Proyectos UPT 2026-II — lógica del sitio (JavaScript sin dependencias). */
(function () {
  "use strict";
  var D = window.PORTAFOLIO;
  if (!D) { document.getElementById("status").textContent = "No se pudieron cargar los datos del portafolio."; return; }

  var ORDER = ["SO1", "SO2", "SEGTI"];
  var CLS = { SO1: "so1", SO2: "so2", SEGTI: "segti" };
  var HEX = { SO1: ["#1d4ed8", "#dbeafe", "#eff6ff"], SO2: ["#0f766e", "#ccfbf1", "#f0fdfa"], SEGTI: ["#4338ca", "#e0e7ff", "#eef2ff"] };
  var NS = "http://www.w3.org/2000/svg";
  var P = D.proyectos.slice().sort(function (a, b) { return ORDER.indexOf(a.curso) - ORDER.indexOf(b.curso) || a.orden - b.orden; });
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = { curso: "ALL", q: "", view: "tree", collapsed: {}, drawn: false };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  // ---------------------------------------------------------------- utilidades
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function url(path) { return path.split("/").map(encodeURIComponent).join("/"); }
  function catNombre(id) { var c = (D.categorias || []).filter(function (x) { return x.id === id; })[0]; return c ? c.nombre : ""; }
  function cursoNombre(k) { return D.cursos[k].codigo + " " + D.cursos[k].nombre; }
  function iniciales(n) { var p = n.split(" ").filter(Boolean); return (p[0][0] + (p.length > 2 ? p[p.length - 2][0] : (p[1] || " ")[0])).toUpperCase(); }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function kb(n) { return n >= 1024 ? (n / 1024).toFixed(1).replace(".", ",") + " MB" : n + " KB"; }

  P.forEach(function (p) {
    p._hay = norm([p.titulo, p.corto, p.resumen, p.palabras, p.tecnologias.join(" "), p.arquitectura.join(" "),
      p.integrantes.join(" "), D.cursos[p.curso].nombre, D.cursos[p.curso].codigo, p.curso].join(" "));
  });

  function matches(p) {
    if (state.curso !== "ALL" && p.curso !== state.curso) return false;
    var toks = norm(state.q).split(/\s+/).filter(Boolean);
    return toks.every(function (t) { return p._hay.indexOf(t) !== -1; });
  }

  // ---------------------------------------------------------------- hero, filtros, cursos
  function initStatic() {
    var people = {};
    P.forEach(function (p) { p.integrantes.forEach(function (n) { people[n] = 1; }); });
    var stats = [[P.length, "proyectos"], [ORDER.length, "cursos"], [Object.keys(people).length, "integrantes"], [P.filter(function (p) { return p.pages; }).length, "sitios web"]];
    document.querySelectorAll("[data-total]").forEach(function (e) { e.textContent = P.length; });
    var porCurso = ORDER.map(function (k) { return D.cursos[k].codigo + " aporta " + P.filter(function (p) { return p.curso === k; }).length; });
    $("#cursos-sub").textContent = porCurso.slice(0, -1).join(", ") + " y " + porCurso[porCurso.length - 1] + " proyectos al portafolio.";
    $("#stats").innerHTML = stats.map(function (s) { return '<div class="stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");
    $("#stack").innerHTML = ["cluster-ha-6-nodos-wsfc", "kubernetes-ha-k0s-6-vps", "soc-wazuh"].map(function (s) {
      return '<img src="assets/img/covers/' + s + '.svg" alt="" width="1600" height="900">';
    }).join("");

    var f = $("#filters");
    var opts = [["ALL", "Todos", "#0f172a"]].concat(ORDER.map(function (k) { return [k, D.cursos[k].codigo + " · " + k, HEX[k][0]]; }));
    f.innerHTML = opts.map(function (o) {
      return '<button type="button" class="chip" data-curso="' + o[0] + '" aria-pressed="' + (o[0] === "ALL") + '" style="--c:' + o[2] + '">' +
        '<span class="dot" aria-hidden="true"></span>' + esc(o[1]) + (o[0] !== "ALL" ? '<span class="sr-only"> ' + esc(D.cursos[o[0]].nombre) + "</span>" : "") + "</button>";
    }).join("");
    f.addEventListener("click", function (e) {
      var b = e.target.closest("[data-curso]"); if (!b) return;
      setCurso(b.getAttribute("data-curso"));
    });

    var quick = ["Alta disponibilidad", "Wazuh", "Kubernetes", "Windows", "WireGuard", "RDP", "Telegram", "Docker", "IA"];
    $("#quick").insertAdjacentHTML("beforeend", quick.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + "</button>"; }).join(""));
    $("#quick").addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]"); if (!b) return;
      $("#q").value = b.getAttribute("data-q"); onSearch();
    });

    var q = $("#q"), t;
    q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(onSearch, 120); });
    $("#clear-q").addEventListener("click", function () { q.value = ""; onSearch(); q.focus(); });

    document.querySelectorAll(".views [data-view]").forEach(function (b) {
      b.addEventListener("click", function () { setView(b.getAttribute("data-view")); });
    });

    $("#courses").innerHTML = ORDER.map(function (k) {
      var ps = P.filter(function (p) { return p.curso === k; });
      return '<article class="course-card c-' + CLS[k] + '"><div class="code">' + D.cursos[k].codigo + '</div><h3>' + esc(D.cursos[k].nombre) + "</h3><ul>" +
        ps.map(function (p) { return "<li>" + esc(p.corto) + "</li>"; }).join("") +
        '</ul><button type="button" class="btn btn-course" style="--c:' + HEX[k][0] + '" data-go="' + k + '">Ver en el mapa</button></article>';
    }).join("");
    $("#courses").addEventListener("click", function (e) {
      var b = e.target.closest("[data-go]"); if (!b) return;
      setCurso(b.getAttribute("data-go"));
      $("#explorar").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  }

  var CAT_ICON = {
    ha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="8" height="6" rx="1.5"/><rect x="13" y="4" width="8" height="6" rx="1.5"/><rect x="8" y="14" width="8" height="6" rx="1.5"/><path d="M7 10v2h10v-2M12 12v2" stroke-linecap="round"/></svg>',
    ciber: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.3-4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3c.6 3.9 2.1 5.4 6 6-3.9.6-5.4 2.1-6 6-.6-3.9-2.1-5.4-6-6 3.9-.6 5.4-2.1 6-6Z" stroke-linejoin="round"/><path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5Z" stroke-linejoin="round"/></svg>',
    remoto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 10h6M13 8l2 2-2 2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function renderUtil() {
    var cats = D.categorias || [];
    $("#util-nav").innerHTML = cats.map(function (c) {
      var n = P.filter(function (p) { return p.uso && p.uso.cat === c.id; }).length;
      return '<a class="chip" href="#util-' + c.id + '"><span class="ui-ico" aria-hidden="true">' + CAT_ICON[c.id] + "</span>" + esc(c.nombre) + ' <span class="util-n">' + n + "</span></a>";
    }).join("");
    $("#util-groups").innerHTML = cats.map(function (c) {
      var ps = P.filter(function (p) { return p.uso && p.uso.cat === c.id; });
      return '<section class="util-cat" id="util-' + c.id + '" aria-labelledby="util-h-' + c.id + '"><header><span class="util-ico" aria-hidden="true">' + CAT_ICON[c.id] + '</span><div><h3 id="util-h-' + c.id + '">' + esc(c.nombre) +
        "</h3><p>" + esc(c.desc) + '</p></div><span class="util-count">' + ps.length + " proyectos</span></header><ul class=\"util-list\">" +
        ps.map(function (p) {
          return '<li class="util-item c-' + CLS[p.curso] + '"><span class="badge">' + esc(D.cursos[p.curso].codigo) + " · " + esc(D.cursos[p.curso].nombre) + "</span>" +
            "<h4>" + esc(p.corto) + "</h4>" +
            '<p class="util-row"><b>Problema</b><span>' + esc(p.uso.problema) + "</span></p>" +
            '<p class="util-row"><b>Le sirve a</b><span>' + esc(p.uso.quien) + "</span></p>" +
            '<div class="util-actions"><span class="util-lbl">Reutilizar:</span><button type="button" class="btn btn-sm btn-line" data-open="' + p.slug + '" aria-label="Ver ficha: ' + esc(p.titulo) + '">Ver ficha</button>' +
            '<a class="btn btn-sm btn-dark" href="' + esc(p.github) + '" target="_blank" rel="noopener" aria-label="Repositorio GitHub de ' + esc(p.corto) + '">' + ICON.gh + "GitHub</a></div></li>";
        }).join("") + "</ul></section>";
    }).join("");
  }

  function setCurso(k) {
    state.curso = k;
    document.querySelectorAll("#filters [data-curso]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-curso") === k)); });
    if (k !== "ALL") delete state.collapsed[k];
    refresh();
  }
  function onSearch() {
    state.q = $("#q").value.trim();
    $("#search-box").classList.toggle("has-value", !!state.q);
    if (state.q) state.collapsed = {};
    refresh();
  }
  function setView(v) {
    state.view = v;
    document.querySelectorAll(".views [data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === v)); });
    $("#view-tree").hidden = v !== "tree"; $("#view-grid").hidden = v !== "grid";
    if (v === "tree" && Math.abs($("#tree").clientWidth - T.width) > 8) renderTree();
    refresh();
  }
  function refresh() {
    var n = P.filter(matches).length;
    var txt = n === P.length ? "Mostrando los " + n + " proyectos" : (n === 0 ? "Ningún proyecto coincide" : "Mostrando " + n + " de " + P.length + " proyectos");
    if (state.q) txt += " para «" + state.q + "»";
    if (state.curso !== "ALL") txt += " en " + cursoNombre(state.curso);
    $("#status").textContent = txt + ".";
    if (state.view === "tree") applyTreeState(); else renderGrid();
  }

  // ---------------------------------------------------------------- árbol
  var T = { svg: null, leaves: {}, courses: {}, links: [], width: 0 };

  function fitText(t, maxW) {
    var s = t.textContent;
    if (t.getComputedTextLength() <= maxW) return;
    while (s.length > 4 && t.getComputedTextLength() > maxW) { s = s.slice(0, -1); t.textContent = s.replace(/[\s·,:]+$/, "") + "…"; }
  }

  function wrapText(t, str, maxW, maxLines, lineH) {
    var words = str.split(/\s+/), line = [], n = 0, x = t.getAttribute("x"), ts = el("tspan", { x: x, dy: 0 }, t);
    for (var i = 0; i < words.length; i++) {
      line.push(words[i]); ts.textContent = line.join(" ");
      if (ts.getComputedTextLength() > maxW && line.length > 1) {
        line.pop(); ts.textContent = line.join(" ");
        if (++n >= maxLines) { ts.textContent += " " + words.slice(i).join(" "); fitText(ts, maxW); return n; }
        line = [words[i]]; ts = el("tspan", { x: x, dy: lineH }, t); ts.textContent = words[i];
      }
    }
    fitText(ts, maxW);
    return n + 1;
  }

  function layout(W) {
    var L = { nodes: [], links: [] }, wide = W >= 820;
    if (wide) {
      var leafH = 66, gap = 14, gGap = 34, top = 20;
      var rootW = Math.min(250, W * 0.2), rootH = 132;
      var leafW = Math.max(300, Math.min(440, W * 0.37)), leafX = W - leafW - 12;
      var courseW = 252, rootX = 12;
      var courseX = rootX + rootW + (leafX - rootX - rootW - courseW) / 2;
      var y = top, cy = {};
      ORDER.forEach(function (k, gi) {
        var ps = P.filter(function (p) { return p.curso === k; }), ys = [];
        ps.forEach(function (p) { L.nodes.push({ type: "leaf", p: p, x: leafX, y: y, w: leafW, h: leafH }); ys.push(y + leafH / 2); y += leafH + gap; });
        cy[k] = (ys[0] + ys[ys.length - 1]) / 2; y += gi < ORDER.length - 1 ? gGap : 0;
      });
      var H = y - gap + 20, rootY = H / 2 - rootH / 2;
      L.nodes.unshift({ type: "root", x: rootX, y: rootY, w: rootW, h: rootH, wide: true });
      ORDER.forEach(function (k) {
        L.nodes.push({ type: "course", k: k, x: courseX, y: cy[k] - 32, w: courseW, h: 64 });
        var x1 = rootX + rootW, y1 = H / 2, x2 = courseX, y2 = cy[k], m = (x1 + x2) / 2;
        L.links.push({ k: k, d: "M" + x1 + "," + y1 + " C" + m + "," + y1 + " " + m + "," + y2 + " " + x2 + "," + y2 });
      });
      L.nodes.forEach(function (n) {
        if (n.type !== "leaf") return;
        var k = n.p.curso, x1 = courseX + courseW, y1 = cy[k], x2 = n.x, y2 = n.y + n.h / 2, m = (x1 + x2) / 2;
        L.links.push({ k: k, slug: n.p.slug, d: "M" + x1 + "," + y1 + " C" + m + "," + y1 + " " + m + "," + y2 + " " + x2 + "," + y2 });
      });
      L.H = H;
    } else {
      var pad = 8, rootH2 = 104, y2 = pad, lx = 44, lw = W - lx - pad, lh = W < 520 ? 84 : 70;
      L.nodes.push({ type: "root", x: pad, y: y2, w: W - pad * 2, h: rootH2, wide: false });
      var spineX = 26, prevBottom = y2 + rootH2; y2 += rootH2 + 26;
      ORDER.forEach(function (k) {
        var cTop = y2;
        L.nodes.push({ type: "course", k: k, x: pad, y: cTop, w: W - pad * 2, h: 56 });
        L.links.push({ k: k, d: "M" + spineX + "," + prevBottom + " L" + spineX + "," + cTop });
        y2 += 56 + 14;
        P.filter(function (p) { return p.curso === k; }).forEach(function (p) {
          L.nodes.push({ type: "leaf", p: p, x: lx, y: y2, w: lw, h: lh });
          var ym = y2 + lh / 2;
          L.links.push({ k: k, slug: p.slug, d: "M" + spineX + "," + (cTop + 56) + " L" + spineX + "," + (ym - 12) + " Q" + spineX + "," + ym + " " + (spineX + 12) + "," + ym + " L" + lx + "," + ym });
          y2 += lh + 10;
        });
        prevBottom = cTop + 56; y2 += 18;
      });
      L.H = y2;
    }
    return L;
  }

  function renderTree() {
    var host = $("#tree"), W = Math.max(300, host.clientWidth || 900);
    T.width = W; T.leaves = {}; T.courses = {}; T.links = [];
    host.innerHTML = "";
    var L = layout(W);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + L.H, width: W, height: L.H, role: "group", "aria-label": "Árbol de proyectos: portafolio, cursos y proyectos" }, host);
    T.svg = svg;
    var defs = el("defs", {}, svg);
    var gl = el("g", { "aria-hidden": "true" }, svg), gn = el("g", {}, svg);

    L.links.forEach(function (l) {
      var p = el("path", { d: l.d, class: "t-link " + CLS[l.k] }, gl);
      T.links.push({ el: p, k: l.k, slug: l.slug });
    });

    L.nodes.forEach(function (n, i) {
      if (n.type === "root") {
        var g = el("g", { class: "t-root", transform: "translate(" + n.x + "," + n.y + ")" }, gn);
        el("rect", { width: n.w, height: n.h, rx: 20, fill: "#0f172a" }, g);
        var lines = n.wide
          ? [["Portafolio Proyectos", 18, 800, "#fff"], ["UPT 2026-II", 18, 800, "#93c5fd"], ["Dr. Renzo Alberto Taco Coayla", 12, 600, "#cbd5e1"], ["EPIS — Universidad Privada de Tacna", 11.5, 500, "#94a3b8"]]
          : [["Portafolio Proyectos UPT 2026-II", 17, 800, "#fff"], ["Dr. Renzo Alberto Taco Coayla — EPIS", 12.5, 600, "#cbd5e1"], ["Universidad Privada de Tacna", 12, 500, "#94a3b8"]];
        var yy = n.wide ? 34 : 34;
        lines.forEach(function (ln, j) {
          var t = el("text", { x: 18, y: yy, "font-size": ln[1], "font-weight": ln[2], fill: ln[3] }, g);
          t.textContent = ln[0]; fitText(t, n.w - 36);
          yy += j === 1 && n.wide ? 30 : ln[1] + 9;
        });
      } else if (n.type === "course") {
        var k = n.k, c = HEX[k];
        var nk = P.filter(function (x) { return x.curso === k; }).length;
        var g2 = el("g", { class: "t-node t-course", tabindex: 0, role: "button", "aria-expanded": "true",
          "aria-label": cursoNombre(k) + ": contraer o expandir sus " + nk + " proyectos", transform: "translate(" + n.x + "," + n.y + ")" }, gn);
        el("rect", { class: "ring", x: -4, y: -4, width: n.w + 8, height: n.h + 8, rx: n.h / 2 + 4 }, g2);
        el("rect", { class: "pill", width: n.w, height: n.h, rx: n.h / 2, fill: c[2], stroke: c[0], "stroke-width": 2 }, g2);
        el("circle", { cx: n.h / 2, cy: n.h / 2, r: n.h / 2 - 8, fill: c[0] }, g2);
        var tc = el("text", { x: n.h / 2, y: n.h / 2 + 5, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#fff" }, g2); tc.textContent = String(nk);
        var t1 = el("text", { x: n.h + 4, y: n.h / 2 - 3, "font-size": 15, "font-weight": 800, fill: c[0] }, g2); t1.textContent = D.cursos[k].codigo;
        var t2 = el("text", { x: n.h + 4, y: n.h / 2 + 15, "font-size": 12.5, "font-weight": 600, fill: "#334155" }, g2); t2.textContent = D.cursos[k].nombre;
        fitText(t2, n.w - n.h - 36);
        var ch = el("path", { class: "chev", d: "M" + (n.w - 30) + "," + (n.h / 2 - 3) + " l6,6 l6,-6", fill: "none", stroke: c[0], "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round" }, g2);
        T.courses[k] = g2;
        var toggle = function () { state.collapsed[k] = !state.collapsed[k]; applyTreeState(); };
        g2.addEventListener("click", toggle);
        g2.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
      } else {
        var p = n.p, col = HEX[p.curso], id = "clip-" + p.slug;
        var outer = el("g", { transform: "translate(" + n.x + "," + n.y + ")" }, gn);
        var g3 = el("g", { class: "t-node t-leaf", tabindex: 0, role: "button", "data-slug": p.slug, style: "--c:" + col[0],
          "aria-label": "Abrir ficha: " + p.titulo + " (" + cursoNombre(p.curso) + ")" }, outer);
        var inner = el("g", { class: "in" }, g3);
        el("rect", { class: "ring", x: -4, y: -4, width: n.w + 8, height: n.h + 8, rx: 16 }, inner);
        el("rect", { class: "card", width: n.w, height: n.h, rx: 14 }, inner);
        el("rect", { x: 0, y: 10, width: 4, height: n.h - 20, rx: 2, fill: col[0] }, inner);
        var thumb = n.w >= 330, tw = thumb ? Math.round((n.h - 16) * 16 / 9) : 0, th = n.h - 16;
        if (thumb) {
          var cp = el("clipPath", { id: id }, defs); el("rect", { x: 12, y: 8, width: tw, height: th, rx: 8 }, cp);
          el("rect", { x: 12, y: 8, width: tw, height: th, rx: 8, fill: "#fff", stroke: "#e2e8f0" }, inner);
          el("image", { href: p.portada, x: 12, y: 8, width: tw, height: th, preserveAspectRatio: "xMidYMid meet", "clip-path": "url(#" + id + ")" }, inner);
        }
        var tx = thumb ? 12 + tw + 12 : 18, maxW = n.w - tx - 34;
        var a = el("text", { class: "t-title", x: tx, y: 0 }, inner), lines = 1;
        if (thumb) { a.textContent = p.corto; fitText(a, maxW); } else { lines = wrapText(a, p.corto, maxW, 2, 18); }
        var blockH = lines * 18 + 16, top0 = (n.h - blockH) / 2 + 14;
        a.setAttribute("y", top0); a.querySelectorAll("tspan").forEach(function (s, j) { if (j === 0) s.setAttribute("y", top0); });
        var b = el("text", { class: "t-sub", x: tx, y: top0 + lines * 18 }, inner); b.textContent = p.tecnologias.slice(0, 3).join(" · "); fitText(b, maxW);
        el("path", { class: "go", d: "M" + (n.w - 22) + "," + (n.h / 2 - 6) + " l6,6 l-6,6", fill: "none", stroke: col[0], "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round" }, inner);
        T.leaves[p.slug] = { g: g3, outer: outer, p: p };
        g3.addEventListener("click", function () { openProject(p.slug, g3); });
        g3.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProject(p.slug, g3); } });
        g3.addEventListener("mouseenter", function () { highlight(p); });
        g3.addEventListener("mouseleave", function () { highlight(null); });
        g3.addEventListener("focus", function () { highlight(p); });
        g3.addEventListener("blur", function () { highlight(null); });
      }
    });

    if (!state.drawn && !reduce) {
      state.drawn = true;
      T.links.forEach(function (l, i) {
        var len = l.el.getTotalLength();
        l.el.style.strokeDasharray = len; l.el.style.strokeDashoffset = len;
        l.el.classList.add("draw"); l.el.style.transitionDelay = (l.slug ? 250 + i * 35 : i * 80) + "ms";
      });
      Object.keys(T.leaves).forEach(function (s, i) {
        var inn = T.leaves[s].g.firstChild; inn.style.opacity = 0; inn.style.transform = "translateX(-18px)";
        setTimeout(function () { inn.style.opacity = ""; inn.style.transform = ""; }, 320 + i * 45);
      });
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        T.links.forEach(function (l) { l.el.style.strokeDashoffset = 0; });
        setTimeout(function () { T.links.forEach(function (l) { l.el.style.strokeDasharray = ""; l.el.style.strokeDashoffset = ""; l.el.style.transitionDelay = ""; l.el.classList.remove("draw"); }); }, 1900);
      }); });
    }
    applyTreeState();
  }

  function highlight(p) {
    T.links.forEach(function (l) { l.el.classList.toggle("hl", !!p && l.k === p.curso && (!l.slug || l.slug === p.slug)); });
  }

  function applyTreeState() {
    if (!T.svg) return;
    var anyByCourse = {};
    Object.keys(T.leaves).forEach(function (s) {
      var L = T.leaves[s], ok = matches(L.p), col = !!state.collapsed[L.p.curso];
      anyByCourse[L.p.curso] = anyByCourse[L.p.curso] || ok;
      L.outer.classList.toggle("collapsed", col);
      L.g.classList.toggle("dim", !ok && !col);
      L.g.setAttribute("tabindex", col ? -1 : 0);
      L.g.setAttribute("aria-hidden", col ? "true" : "false");
    });
    ORDER.forEach(function (k) {
      var g = T.courses[k]; if (!g) return;
      g.setAttribute("aria-expanded", String(!state.collapsed[k]));
      g.classList.toggle("dim", !anyByCourse[k]);
    });
    T.links.forEach(function (l) {
      var gone = l.slug && state.collapsed[l.k];
      l.el.classList.toggle("gone", !!gone);
      var ok = l.slug ? matches(T.leaves[l.slug].p) : anyByCourse[l.k];
      l.el.classList.toggle("dim", !ok && !gone);
    });
  }

  // ---------------------------------------------------------------- tarjetas
  function renderGrid() {
    var host = $("#view-grid"), list = P.filter(matches);
    if (!list.length) {
      host.innerHTML = '<div class="empty"><h3>No hay proyectos que coincidan</h3><p>Pruebe con otra tecnología o quite los filtros.</p><button type="button" class="btn btn-line" id="reset">Quitar filtros</button></div>';
      $("#reset").addEventListener("click", function () { $("#q").value = ""; setCurso("ALL"); onSearch(); });
      return;
    }
    var html = "";
    ORDER.forEach(function (k) {
      var ps = list.filter(function (p) { return p.curso === k; }); if (!ps.length) return;
      html += '<section class="grid-group c-' + CLS[k] + '" aria-label="' + esc(cursoNombre(k)) + '"><h3><span class="bar" aria-hidden="true"></span>' + esc(cursoNombre(k)) + '</h3><div class="grid">';
      ps.forEach(function (p, i) {
        html += '<article class="card-p c-' + CLS[k] + '" style="animation-delay:' + (i * 60) + 'ms">' +
          '<div class="cover"><img src="' + url(p.portada) + '" alt="" loading="lazy" width="1600" height="900"></div>' +
          '<div class="body"><span class="badge">' + esc(D.cursos[k].codigo) + " · " + esc(D.semestre) + "</span>" +
          '<h4><button type="button" data-open="' + p.slug + '">' + esc(p.titulo) + "</button></h4>" +
          "<p>" + esc(p.resumen) + '</p><div class="tags">' + p.tecnologias.slice(0, 4).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") +
          '</div><div class="foot"><span>' + p.integrantes.length + ' integrantes</span><span class="more" aria-hidden="true">Ver ficha →</span></div></div></article>';
      });
      html += "</div></section>";
    });
    host.innerHTML = html;
  }
  $("#util-groups").addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]"); if (b) openProject(b.getAttribute("data-open"), b);
  });
  $("#view-grid").addEventListener("click", function (e) {
    var card = e.target.closest(".card-p"); if (!card) return;
    var b = card.querySelector("[data-open]"); openProject(b.getAttribute("data-open"), b);
  });

  // ---------------------------------------------------------------- ficha (panel lateral)
  var panel = $("#panel"), opener = null, current = null;
  var ICON = {
    gh: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h6" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ext: '<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function openProject(slug, from) {
    var p = P.filter(function (x) { return x.slug === slug; })[0]; if (!p) return;
    if (!current) opener = from || document.activeElement;
    current = p;
    var k = p.curso, cls = "c-" + CLS[k];
    var drawer = $(".drawer", panel);
    drawer.className = "drawer " + cls;
    var badge = $("#d-badge"); badge.className = "badge " + cls; badge.textContent = cursoNombre(k);
    var docs = p.docs.map(function (d) {
      var ctx = [d.contexto, d.origen, kb(d.kb)].filter(Boolean).join(" · ");
      return '<li><a href="' + url(d.href) + '" target="_blank" rel="noopener"><span class="ftype ' + d.tipo + '">' + d.tipo + '</span><span><span class="dn">' + esc(d.nombre) + '</span><br><span class="dm">' + esc(ctx) + "</span></span>" + ICON.ext + "</a></li>";
    }).join("") + '<li><a href="' + url(p.ficha) + '" target="_blank" rel="noopener"><span class="ftype MD">MD</span><span><span class="dn">Ficha técnica del proyecto</span><br><span class="dm">FICHA.md · repositorio del portafolio</span></span>' + ICON.ext + "</a></li>";
    var vistas = p.vistas.length ? '<div class="d-sec"><h3>Diagramas y capturas del equipo</h3><div class="gallery">' + p.vistas.map(function (v) {
      return '<figure><a href="' + url(v.src) + '" target="_blank" rel="noopener" aria-label="Ampliar: ' + esc(v.leyenda) + '"><img src="' + url(v.src) + '" alt="' + esc(v.leyenda + " — " + p.corto) + '" loading="lazy"></a><figcaption>' + esc(v.leyenda) + ' · <a href="' + esc(v.fuente) + '" target="_blank" rel="noopener">fuente</a></figcaption></figure>';
    }).join("") + "</div></div>" : "";

    $("#d-body").innerHTML =
      '<div class="d-cover"><img src="' + url(p.portada) + '" alt="Ilustración de la arquitectura: ' + esc(p.corto) + '" width="1600" height="900"></div>' +
      '<p class="d-meta">' + esc(cursoNombre(k)) + " · Semestre " + esc(D.semestre) + "</p>" +
      '<h2 class="d-title" id="d-title" tabindex="-1">' + esc(p.titulo) + "</h2>" +
      '<div class="d-actions">' +
      '<a class="btn btn-dark" href="' + esc(p.github) + '" target="_blank" rel="noopener">' + ICON.gh + "Repositorio GitHub</a>" +
      (p.pages ? '<a class="btn btn-course" style="--c:' + HEX[k][0] + '" href="' + esc(p.pages) + '" target="_blank" rel="noopener">' + ICON.web + "Sitio del equipo</a>" : "") +
      (p.github_extra || []).map(function (u) { return '<a class="btn btn-line" href="' + esc(u) + '" target="_blank" rel="noopener">' + ICON.gh + "Código complementario</a>"; }).join("") +
      '<a class="btn btn-line" href="#d-docs" id="go-docs">' + ICON.doc + "Ver documentación</a></div>" +
      '<div class="d-sec"><h3>Resumen</h3><p>' + esc(p.resumen) + "</p></div>" +
      (p.uso ? '<div class="d-sec"><h3>Utilidad práctica</h3><div class="d-util"><span class="tag">' + esc(catNombre(p.uso.cat)) + "</span>" +
        "<dl><dt>Problema que resuelve</dt><dd>" + esc(p.uso.problema) + "</dd><dt>A quién le sirve</dt><dd>" + esc(p.uso.quien) +
        "</dd><dt>Cómo reutilizarlo</dt><dd>" + esc(p.uso.reuso) + "</dd></dl></div></div>" : "") +
      '<div class="d-sec"><h3>Arquitectura</h3><ul class="arch">' + p.arquitectura.map(function (a) { return "<li>" + ICON.ok + "<span>" + esc(a) + "</span></li>"; }).join("") + "</ul></div>" +
      '<div class="d-sec"><h3>Tecnologías</h3><div class="tags">' + p.tecnologias.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></div>" +
      '<div class="d-sec"><h3>Integrantes del equipo</h3><ul class="people">' + p.integrantes.map(function (n) { return '<li><span class="avatar" aria-hidden="true">' + iniciales(n) + "</span>" + esc(n) + "</li>"; }).join("") + "</ul></div>" +
      vistas +
      '<div class="d-sec" id="d-docs"><h3>Documentación (docs/)</h3><ul class="docs">' + docs + "</ul></div>";

    $("#go-docs").addEventListener("click", function (e) { e.preventDefault(); $("#d-docs").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); });
    var i = P.indexOf(p);
    $("#d-prev").onclick = function () { openProject(P[(i - 1 + P.length) % P.length].slug); };
    $("#d-next").onclick = function () { openProject(P[(i + 1) % P.length].slug); };

    if (panel.hidden) {
      panel.hidden = false; document.body.style.overflow = "hidden";
      requestAnimationFrame(function () { requestAnimationFrame(function () { panel.classList.add("open"); }); });
    }
    $("#d-body").scrollTop = 0;
    $("#d-title").focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, "", "#p=" + p.slug);
  }

  function closeProject() {
    if (panel.hidden) return;
    panel.classList.remove("open"); current = null;
    setTimeout(function () { panel.hidden = true; }, reduce ? 0 : 380);
    document.body.style.overflow = "";
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  panel.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeProject(); });
  document.addEventListener("keydown", function (e) {
    if (panel.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeProject(); return; }
    if (e.key === "Tab") {
      var f = Array.prototype.filter.call($(".drawer", panel).querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === $("#d-title"))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---------------------------------------------------------------- arranque
  initStatic();
  renderUtil();
  refresh();
  // Esperar a la fuente web (máx. 900 ms) para medir bien los textos del árbol.
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 900); })]).then(function () { renderTree(); });
  var rt, lastW = $("#tree").clientWidth;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { var w = $("#tree").clientWidth; if (Math.abs(w - lastW) > 8) { lastW = w; renderTree(); } }, 150);
  });
  var m = /^#p=([\w-]+)$/.exec(location.hash);
  if (m) openProject(m[1]);
})();
