/* ==========================================================================
   comun.js - Funciones que usan TODAS las paginas de la intranet.
   1) Fecha del encabezado   2) Menu lateral en pantallas pequenas
   3) Copiar rutas de red    4) Anio del pie de pagina
   Nota: no se usa fetch ni recursos externos, para que la pagina funcione
   abriendo index.html directamente desde la carpeta (protocolo file://).
   ========================================================================== */
"use strict";

var DIAS_SEMANA_TILDE = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio",
             "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];

/* Devuelve "Viernes, 11 de diciembre de 2026" */
function fechaLarga(fecha) {
  return DIAS_SEMANA_TILDE[fecha.getDay()] + ", " + fecha.getDate() +
         " de " + MESES[fecha.getMonth()] + " de " + fecha.getFullYear();
}

/* Convierte un texto a minusculas y le quita las tildes, para poder buscar
   "tramite" y que encuentre "trámite". */
function normalizar(texto) {
  return (texto || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/* 1) Fecha de hoy en el encabezado ---------------------------------------- */
function mostrarFechaDeHoy() {
  var destino = document.getElementById("fecha-hoy");
  if (destino) { destino.textContent = fechaLarga(new Date()); }
}

/* 2) Menu lateral desplegable en moviles ---------------------------------- */
function prepararMenuResponsive() {
  var boton = document.getElementById("boton-menu");
  var menu = document.getElementById("menu-lateral");
  if (!boton || !menu) { return; }

  var consulta = window.matchMedia("(max-width: 980px)");
  var eraChica = null;

  function esPantallaChica() { return consulta.matches; }

  // Solo se reinicia el menu cuando se cruza el ancho de 980 px. Asi, al girar
  // el telefono o al aparecer la barra del navegador, el menu no se cierra solo.
  function aplicarEstadoInicial() {
    var chica = esPantallaChica();
    if (chica === eraChica) { return; }
    eraChica = chica;

    if (chica) {
      menu.setAttribute("data-abierto", "no");
      boton.setAttribute("aria-expanded", "false");
    } else {
      menu.removeAttribute("data-abierto");
      boton.setAttribute("aria-expanded", "true");
    }
  }

  boton.addEventListener("click", function () {
    var cerrado = menu.getAttribute("data-abierto") === "no";
    menu.setAttribute("data-abierto", cerrado ? "si" : "no");
    boton.setAttribute("aria-expanded", cerrado ? "true" : "false");
  });

  window.addEventListener("resize", aplicarEstadoInicial);
  aplicarEstadoInicial();
}

/* 3) Botones "Copiar" de las rutas de red --------------------------------- */
function copiarTexto(texto) {
  // Se intenta la API moderna; si el navegador la bloquea al abrir el archivo
  // desde la carpeta (file://), se usa el metodo antiguo con un textarea.
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(texto).catch(function () {
      return copiarConTextarea(texto);
    });
  }
  return copiarConTextarea(texto);
}

function copiarConTextarea(texto) {
  return new Promise(function (resolver, rechazar) {
    var area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "readonly");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    document.body.appendChild(area);
    area.select();
    var exito = false;
    try { exito = document.execCommand("copy"); } catch (e) { exito = false; }
    document.body.removeChild(area);
    if (exito) { resolver(); } else { rechazar(); }
  });
}

function prepararBotonesCopiar() {
  var botones = document.querySelectorAll("[data-copiar]");
  Array.prototype.forEach.call(botones, function (boton) {
    boton.addEventListener("click", function () {
      var valor = boton.getAttribute("data-copiar");
      var aviso = boton.parentNode.querySelector(".aviso-copiado");

      function responder(mensaje) {
        if (!aviso) { return; }
        aviso.textContent = mensaje;
        window.setTimeout(function () { aviso.textContent = ""; }, 2500);
      }

      copiarTexto(valor)
        .then(function () { responder("Copiado: " + valor); })
        .catch(function () { responder("Copie la ruta manualmente: " + valor); });
    });
  });
}

/* 4) Anio del pie de pagina ----------------------------------------------- */
function mostrarAnio() {
  var destino = document.getElementById("anio-actual");
  if (destino) { destino.textContent = new Date().getFullYear(); }
}

/* Arranque ---------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  mostrarFechaDeHoy();
  prepararMenuResponsive();
  prepararBotonesCopiar();
  mostrarAnio();
});
