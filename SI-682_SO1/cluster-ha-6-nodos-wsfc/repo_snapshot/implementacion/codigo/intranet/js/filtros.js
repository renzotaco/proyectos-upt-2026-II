/* ==========================================================================
   filtros.js - Filtro reutilizable para el Directorio y los Comunicados.
   Funciona sobre el contenido que ya esta escrito en el HTML: no lo genera,
   solo muestra u oculta filas. Asi la pagina sigue siendo legible aunque el
   navegador tenga JavaScript desactivado.

   Elementos que busca en la pagina:
     #filtro-texto      campo de busqueda
     #filtro-grupo      lista desplegable para agrupar (opcional)
     [data-fila]        cada fila o tarjeta que se puede filtrar
     #contador          texto "N de M resultados"
     #sin-resultados    mensaje cuando no hay coincidencias
   Cada fila lleva data-buscar="texto" y data-grupo="valor de la lista".
   ========================================================================== */
"use strict";

(function () {
  var campoTexto = document.getElementById("filtro-texto");
  var listaGrupo = document.getElementById("filtro-grupo");
  var contador = document.getElementById("contador");
  var mensajeVacio = document.getElementById("sin-resultados");
  var botonLimpiar = document.getElementById("limpiar-filtros");
  var filas = document.querySelectorAll("[data-fila]");

  if (filas.length === 0 || (!campoTexto && !listaGrupo)) { return; }

  var total = filas.length;

  function aplicarFiltro() {
    var consulta = normalizar(campoTexto ? campoTexto.value.trim() : "");
    var grupo = listaGrupo ? listaGrupo.value : "";
    var palabras = consulta === "" ? [] : consulta.split(/\s+/);
    var visibles = 0;

    Array.prototype.forEach.call(filas, function (fila) {
      var texto = normalizar(fila.getAttribute("data-buscar") || fila.textContent);
      var grupoFila = fila.getAttribute("data-grupo") || "";

      var coincideTexto = palabras.every(function (p) { return texto.indexOf(p) !== -1; });
      var coincideGrupo = (grupo === "" || grupo === grupoFila);
      var visible = coincideTexto && coincideGrupo;

      fila.classList.toggle("oculto", !visible);
      if (visible) { visibles += 1; }
    });

    if (contador) {
      contador.textContent = visibles === total
        ? "Mostrando los " + total + " registros."
        : "Mostrando " + visibles + " de " + total + " registros.";
    }
    if (mensajeVacio) { mensajeVacio.classList.toggle("oculto", visibles !== 0); }
  }

  if (campoTexto) { campoTexto.addEventListener("input", aplicarFiltro); }
  if (listaGrupo) { listaGrupo.addEventListener("change", aplicarFiltro); }

  if (botonLimpiar) {
    botonLimpiar.addEventListener("click", function () {
      if (campoTexto) { campoTexto.value = ""; }
      if (listaGrupo) { listaGrupo.value = ""; }
      aplicarFiltro();
      if (campoTexto) { campoTexto.focus(); }
    });
  }

  // Evitar que el formulario recargue la pagina al pulsar Enter.
  var formulario = document.getElementById("formulario-filtros");
  if (formulario) {
    formulario.addEventListener("submit", function (evento) { evento.preventDefault(); });
  }

  aplicarFiltro();
})();
