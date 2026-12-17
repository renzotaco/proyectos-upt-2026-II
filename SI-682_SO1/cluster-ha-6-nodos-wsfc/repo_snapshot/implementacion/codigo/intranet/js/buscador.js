/* ==========================================================================
   buscador.js - Buscador del encabezado (funciona en todas las paginas).
   El indice esta escrito aqui como arreglo de objetos porque la pagina debe
   funcionar sin servidor web: con file:// no se puede leer un .json con fetch.
   Cada entrada: t = titulo, d = detalle, s = seccion, u = direccion.
   ========================================================================== */
"use strict";

var INDICE_INTRANET = [
  /* Secciones ------------------------------------------------------------ */
  { t: "Inicio", d: "Bienvenida, accesos rapidos y ultimos comunicados", s: "Seccion", u: "index.html" },
  { t: "Comunicados", d: "Avisos institucionales por fecha y área", s: "Seccion", u: "comunicados.html" },
  { t: "Directorio institucional", d: "Responsable, anexo y correo de las 10 áreas", s: "Seccion", u: "directorio.html" },
  { t: "Servicios internos", d: "Trámite documentario, archivos compartidos e impresión", s: "Seccion", u: "servicios.html" },
  { t: "Documentos", d: "Formatos y manuales en PDF para descargar", s: "Seccion", u: "documentos.html" },
  { t: "Calendario institucional", d: "Feriados, pagos y actividades del mes", s: "Seccion", u: "calendario.html" },
  { t: "Mesa de ayuda", d: "Contactos de TI y preguntas frecuentes", s: "Seccion", u: "mesa-ayuda.html" },

  /* Servicios ------------------------------------------------------------ */
  { t: "Trámite documentario", d: "http://tramite - registrar y consultar expedientes", s: "Servicio", u: "servicios.html#tramite" },
  { t: "Archivos del área", d: "\\\\ARCHIVOS - carpetas compartidas por área", s: "Servicio", u: "servicios.html#archivos" },
  { t: "Cola de impresión", d: "\\\\IMPRESION - impresoras compartidas por piso", s: "Servicio", u: "servicios.html#impresion" },

  /* Areas (directorio) --------------------------------------------------- */
  { t: "Alcaldía", d: "Rosa Mamani Flores - anexo 101", s: "Directorio", u: "directorio.html#area-alcaldia" },
  { t: "Gerencia Municipal", d: "Víctor Choque Ticona - anexo 102", s: "Directorio", u: "directorio.html#area-gerencia" },
  { t: "Rentas", d: "Lucía Paredes Soto - anexo 103", s: "Directorio", u: "directorio.html#area-rentas" },
  { t: "Trámite Documentario", d: "Marcos Villa Ríos - anexo 104", s: "Directorio", u: "directorio.html#area-tramite" },
  { t: "Logística", d: "Diana Cahuana Mamani - anexo 105", s: "Directorio", u: "directorio.html#area-logistica" },
  { t: "Contabilidad", d: "Jorge Ancco Ramos - anexo 106", s: "Directorio", u: "directorio.html#area-contabilidad" },
  { t: "Recursos Humanos", d: "Patricia Nina Condori - anexo 107", s: "Directorio", u: "directorio.html#area-rrhh" },
  { t: "Desarrollo Urbano", d: "Elena Quispe Luna - anexo 108", s: "Directorio", u: "directorio.html#area-urbano" },
  { t: "Registro Civil", d: "Hugo Larico Apaza - anexo 109", s: "Directorio", u: "directorio.html#area-registro" },
  { t: "Tecnologías de la Información", d: "Sergio Flores Huanca - anexo 110", s: "Directorio", u: "directorio.html#area-ti" },

  /* Comunicados ---------------------------------------------------------- */
  { t: "Mantenimiento programado de servidores", d: "10 de diciembre - Tecnologías de la Información", s: "Comunicado", u: "comunicados.html#c-01" },
  { t: "Cierre de recepción de expedientes 2026", d: "07 de diciembre - Trámite Documentario", s: "Comunicado", u: "comunicados.html#c-02" },
  { t: "Actualización de datos del personal", d: "03 de diciembre - Recursos Humanos", s: "Comunicado", u: "comunicados.html#c-03" },
  { t: "Cronograma de pago de planillas", d: "28 de noviembre - Contabilidad", s: "Comunicado", u: "comunicados.html#c-04" },
  { t: "Nuevo horario de atención al contribuyente", d: "21 de noviembre - Rentas", s: "Comunicado", u: "comunicados.html#c-05" },
  { t: "Inventario de bienes patrimoniales", d: "17 de noviembre - Logística", s: "Comunicado", u: "comunicados.html#c-06" },
  { t: "Campaña de registro de actas en línea", d: "11 de noviembre - Registro Civil", s: "Comunicado", u: "comunicados.html#c-07" },
  { t: "Plazos para licencias de edificación", d: "05 de noviembre - Desarrollo Urbano", s: "Comunicado", u: "comunicados.html#c-08" },

  /* Documentos ----------------------------------------------------------- */
  { t: "Manual de trámite documentario", d: "PDF - Trámite Documentario", s: "Documento", u: "documentos.html#d-manual-tramite" },
  { t: "Solicitud de vacaciones", d: "PDF - Recursos Humanos (formato)", s: "Documento", u: "documentos.html#d-vacaciones" },
  { t: "Guía de carpetas compartidas", d: "PDF - Tecnologías de la Información", s: "Documento", u: "documentos.html#d-carpetas" },
  { t: "Directorio de anexos telefónicos", d: "PDF - Tecnologías de la Información", s: "Documento", u: "documentos.html#d-anexos" },
  { t: "Política de uso de equipos de cómputo", d: "PDF - Tecnologías de la Información", s: "Documento", u: "documentos.html#d-politica" },

  /* Mesa de ayuda -------------------------------------------------------- */
  { t: "Olvidé mi contraseña de red", d: "Cómo solicitar el restablecimiento a TI", s: "Ayuda", u: "mesa-ayuda.html#faq" },
  { t: "No puedo imprimir", d: "Pasos antes de reportar la impresora", s: "Ayuda", u: "mesa-ayuda.html#faq" },
  { t: "No veo la carpeta de mi área", d: "Permisos de \\\\ARCHIVOS", s: "Ayuda", u: "mesa-ayuda.html#faq" },
  { t: "Reportar una incidencia", d: "Formato de reporte para el anexo 110", s: "Ayuda", u: "mesa-ayuda.html#reportar" },
  { t: "Horario de atención de TI", d: "Lunes a viernes de 08:00 a 16:30", s: "Ayuda", u: "mesa-ayuda.html#contactos" }
];

(function () {
  var campo = document.getElementById("campo-busqueda");
  var caja = document.getElementById("resultados-busqueda");
  var limpiar = document.getElementById("limpiar-busqueda");
  if (!campo || !caja) { return; }

  // Si la pagina esta en una subcarpeta no hace falta ajustar rutas: todas
  // las paginas viven en la raiz de la carpeta del proyecto.

  function ocultar() {
    caja.innerHTML = "";
    caja.classList.add("oculto");
    campo.setAttribute("aria-expanded", "false");
  }

  function pintar(lista, consulta) {
    caja.innerHTML = "";

    var aviso = document.createElement("p");
    aviso.className = "buscador__aviso";
    aviso.textContent = lista.length === 0
      ? "Sin coincidencias para “" + consulta + "”."
      : lista.length + (lista.length === 1 ? " resultado" : " resultados") +
        " para “" + consulta + "”.";
    caja.appendChild(aviso);

    lista.forEach(function (fila) {
      var enlace = document.createElement("a");
      enlace.className = "resultado";
      enlace.href = fila.u;
      enlace.setAttribute("role", "option");

      var seccion = document.createElement("span");
      seccion.className = "resultado__seccion";
      seccion.textContent = fila.s;

      var titulo = document.createElement("span");
      titulo.className = "resultado__titulo";
      titulo.textContent = fila.t;

      var detalle = document.createElement("span");
      detalle.className = "resultado__detalle";
      detalle.textContent = fila.d;

      enlace.appendChild(seccion);
      enlace.appendChild(document.createElement("br"));
      enlace.appendChild(titulo);
      enlace.appendChild(document.createElement("br"));
      enlace.appendChild(detalle);
      caja.appendChild(enlace);
    });

    caja.classList.remove("oculto");
    campo.setAttribute("aria-expanded", "true");
  }

  function buscar() {
    var consulta = campo.value.trim();
    if (consulta.length < 2) { ocultar(); return; }

    var palabras = normalizar(consulta).split(/\s+/);
    var encontrados = INDICE_INTRANET.filter(function (fila) {
      var texto = normalizar(fila.t + " " + fila.d + " " + fila.s);
      return palabras.every(function (palabra) { return texto.indexOf(palabra) !== -1; });
    }).slice(0, 12);

    pintar(encontrados, consulta);
  }

  campo.addEventListener("input", buscar);
  campo.addEventListener("focus", function () { if (campo.value.trim().length >= 2) { buscar(); } });

  campo.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") { campo.value = ""; ocultar(); }
    if (evento.key === "ArrowDown") {
      var primero = caja.querySelector(".resultado");
      if (primero) { evento.preventDefault(); primero.focus(); }
    }
  });

  if (limpiar) {
    limpiar.addEventListener("click", function () { campo.value = ""; ocultar(); campo.focus(); });
  }

  // Cerrar al hacer clic fuera del buscador
  document.addEventListener("click", function (evento) {
    if (!caja.contains(evento.target) && evento.target !== campo && evento.target !== limpiar) {
      ocultar();
    }
  });

  // El formulario no envia datos a ningun servidor: solo filtra el indice.
  var formulario = document.getElementById("formulario-busqueda");
  if (formulario) {
    formulario.addEventListener("submit", function (evento) { evento.preventDefault(); buscar(); });
  }
})();
