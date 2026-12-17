/* ==========================================================================
   mesa-ayuda.js - Preguntas frecuentes y formato de reporte de incidencias.
   1) Acordeon: las respuestas estan visibles en el HTML y este archivo las
      pliega al cargar, de modo que la pagina sigue siendo legible sin JS.
   2) Reporte: arma el texto de la incidencia y un codigo de referencia.
      No envia nada: la intranet no tiene servidor ni base de datos.
   ========================================================================== */
"use strict";

/* 1) Acordeon de preguntas frecuentes ------------------------------------- */
(function () {
  var preguntas = document.querySelectorAll(".pregunta");
  if (preguntas.length === 0) { return; }

  Array.prototype.forEach.call(preguntas, function (bloque, indice) {
    var boton = bloque.querySelector(".pregunta__boton");
    var respuesta = bloque.querySelector(".pregunta__respuesta");
    if (!boton || !respuesta) { return; }

    var id = respuesta.id || ("respuesta-" + (indice + 1));
    respuesta.id = id;
    boton.setAttribute("aria-controls", id);
    boton.setAttribute("aria-expanded", "false");
    respuesta.classList.add("oculto");

    boton.addEventListener("click", function () {
      var abierta = boton.getAttribute("aria-expanded") === "true";
      boton.setAttribute("aria-expanded", abierta ? "false" : "true");
      respuesta.classList.toggle("oculto", abierta);
      var signo = boton.querySelector(".pregunta__signo");
      if (signo) { signo.textContent = abierta ? "+" : "−"; }
    });
  });

  var abrirTodas = document.getElementById("abrir-todas");
  if (abrirTodas) {
    abrirTodas.addEventListener("click", function () {
      var expandir = abrirTodas.getAttribute("data-estado") !== "abierto";
      Array.prototype.forEach.call(preguntas, function (bloque) {
        var boton = bloque.querySelector(".pregunta__boton");
        var respuesta = bloque.querySelector(".pregunta__respuesta");
        if (!boton || !respuesta) { return; }
        boton.setAttribute("aria-expanded", expandir ? "true" : "false");
        respuesta.classList.toggle("oculto", !expandir);
        var signo = boton.querySelector(".pregunta__signo");
        if (signo) { signo.textContent = expandir ? "−" : "+"; }
      });
      abrirTodas.setAttribute("data-estado", expandir ? "abierto" : "cerrado");
      abrirTodas.textContent = expandir ? "Contraer todas" : "Desplegar todas";
    });
  }
})();

/* 2) Formato de reporte de incidencias ------------------------------------ */
(function () {
  var formulario = document.getElementById("formulario-incidencia");
  if (!formulario) { return; }

  var salida = document.getElementById("resultado-incidencia");
  var texto = document.getElementById("texto-incidencia");
  var codigo = document.getElementById("codigo-incidencia");
  var botonCopiar = document.getElementById("copiar-incidencia");

  function dosDigitos(n) { return n < 10 ? "0" + n : "" + n; }

  function generarCodigo(fecha) {
    var serie = Math.floor(Math.random() * 9000) + 1000; // referencia local
    return "TI-" + fecha.getFullYear() + dosDigitos(fecha.getMonth() + 1) +
           dosDigitos(fecha.getDate()) + "-" + serie;
  }

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var ahora = new Date();
    var referencia = generarCodigo(ahora);
    var datos = {
      "Codigo de referencia": referencia,
      "Fecha y hora": fechaLarga(ahora) + ", " +
        dosDigitos(ahora.getHours()) + ":" + dosDigitos(ahora.getMinutes()),
      "Area": formulario.elements["area"].value,
      "Trabajador": formulario.elements["persona"].value || "(no indicado)",
      "Anexo o equipo": formulario.elements["anexo"].value || "(no indicado)",
      "Tipo de incidencia": formulario.elements["tipo"].value,
      "Descripcion": formulario.elements["detalle"].value
    };

    var lineas = Object.keys(datos).map(function (clave) {
      return clave + ": " + datos[clave];
    });

    if (codigo) { codigo.textContent = referencia; }
    if (texto) { texto.value = lineas.join("\n"); }
    if (salida) {
      salida.classList.remove("oculto");
      salida.scrollIntoView({ behavior: "smooth", block: "nearest" });
      salida.focus();
    }
  });

  formulario.addEventListener("reset", function () {
    if (salida) { salida.classList.add("oculto"); }
  });

  if (botonCopiar && texto) {
    botonCopiar.addEventListener("click", function () {
      var aviso = botonCopiar.parentNode.querySelector(".aviso-copiado");
      copiarTexto(texto.value)
        .then(function () { if (aviso) { aviso.textContent = "Reporte copiado."; } })
        .catch(function () { if (aviso) { aviso.textContent = "Seleccione el texto y copielo con Ctrl + C."; } });
      if (aviso) { window.setTimeout(function () { aviso.textContent = ""; }, 3000); }
    });
  }
})();
