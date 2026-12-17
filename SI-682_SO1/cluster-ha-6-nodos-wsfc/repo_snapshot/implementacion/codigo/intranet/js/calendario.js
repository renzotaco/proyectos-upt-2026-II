/* ==========================================================================
   calendario.js - Calendario institucional.
   Dibuja la cuadricula del mes y marca feriados, el dia de hoy y los dias
   con actividad institucional. Los datos estan en este mismo archivo porque
   la pagina debe abrirse sin servidor web (file://).

   Uso en el HTML:
     <div id="calendario-inicio" data-navegacion="no"></div>
     <div id="calendario" data-navegacion="si"></div>
     <div id="lista-eventos"></div>   (listado del mes mostrado)
   ========================================================================== */
"use strict";

/* Feriados. Los movibles (Jueves y Viernes Santo) ya estan calculados para
   2026 y 2027 segun la fecha de Pascua. */
var FERIADOS = [
  { f: "2026-12-08", n: "Inmaculada Concepción", t: "nacional" },
  { f: "2026-12-09", n: "Batalla de Ayacucho", t: "nacional" },
  { f: "2026-12-25", n: "Navidad", t: "nacional" },

  { f: "2027-01-01", n: "Año Nuevo", t: "nacional" },
  { f: "2027-03-25", n: "Jueves Santo", t: "nacional" },
  { f: "2027-03-26", n: "Viernes Santo", t: "nacional" },
  { f: "2027-05-01", n: "Día del Trabajo", t: "nacional" },
  { f: "2027-06-07", n: "Batalla de Arica y Día de la Bandera", t: "nacional" },
  { f: "2027-06-29", n: "San Pedro y San Pablo", t: "nacional" },
  { f: "2027-07-28", n: "Fiestas Patrias", t: "nacional" },
  { f: "2027-07-29", n: "Fiestas Patrias", t: "nacional" },
  { f: "2027-08-06", n: "Batalla de Junín", t: "nacional" },
  { f: "2027-08-28", n: "Reincorporación de Tacna al Perú", t: "regional" },
  { f: "2027-08-30", n: "Santa Rosa de Lima", t: "nacional" },
  { f: "2027-10-08", n: "Combate de Angamos", t: "nacional" },
  { f: "2027-11-01", n: "Todos los Santos", t: "nacional" },
  { f: "2027-12-08", n: "Inmaculada Concepción", t: "nacional" },
  { f: "2027-12-09", n: "Batalla de Ayacucho", t: "nacional" },
  { f: "2027-12-25", n: "Navidad", t: "nacional" }
];

/* Actividades institucionales (datos ficticios del caso de estudio). */
var EVENTOS = [
  { f: "2026-12-12", t: "Mantenimiento de servidores", a: "Tecnologías de la Información",
    d: "Sábado de 14:00 a 16:00. Cortes breves de red e impresión." },
  { f: "2026-12-18", t: "Entrega de fichas de actualización de datos", a: "Recursos Humanos",
    d: "Último día para presentar la ficha en la oficina de personal." },
  { f: "2026-12-22", t: "Pago de planillas de diciembre", a: "Contabilidad",
    d: "Depósito en cuenta a partir de las 12:00." },
  { f: "2026-12-23", t: "Cierre del inventario de bienes", a: "Logística",
    d: "Verificación física por área con el acta firmada." },
  { f: "2026-12-30", t: "Cierre de recepción de expedientes 2026", a: "Trámite Documentario",
    d: "Última fecha de ingreso de expedientes del ejercicio 2026." },
  { f: "2026-12-31", t: "Cierre contable del ejercicio", a: "Contabilidad",
    d: "No se registran compromisos de pago después de esta fecha." },

  { f: "2027-01-05", t: "Apertura de expedientes 2027", a: "Trámite Documentario",
    d: "Reinicio de la numeración anual de expedientes." },
  { f: "2027-01-12", t: "Capacitación: uso de carpetas compartidas", a: "Tecnologías de la Información",
    d: "10:00 en la sala de reuniones del segundo piso." },
  { f: "2027-01-20", t: "Vencimiento del primer trimestre de arbitrios", a: "Rentas",
    d: "Atención en plataforma de 08:00 a 16:00." },
  { f: "2027-01-28", t: "Rendición de gastos del mes", a: "Contabilidad",
    d: "Presentar comprobantes hasta las 16:00." },
  { f: "2027-02-10", t: "Simulacro de evacuación", a: "Gerencia Municipal",
    d: "Participan todas las áreas. Duración aproximada: 30 minutos." },
  { f: "2027-02-24", t: "Sesion ordinaria de concejo", a: "Alcaldía",
    d: "09:00 en la sala de sesiones." },
  { f: "2027-03-15", t: "Campaña de registro de actas en línea", a: "Registro Civil",
    d: "Atención descentralizada en el local comunal." },
  { f: "2027-03-30", t: "Revisión de licencias de edificación", a: "Desarrollo Urbano",
    d: "Mesa de trabajo con administrados citados." }
];

/* ------------------------------------------------------------------------ */
function claveFecha(fecha) {
  var mes = fecha.getMonth() + 1;
  var dia = fecha.getDate();
  return fecha.getFullYear() + "-" + (mes < 10 ? "0" + mes : mes) + "-" + (dia < 10 ? "0" + dia : dia);
}

function buscarFeriado(clave) {
  for (var i = 0; i < FERIADOS.length; i += 1) {
    if (FERIADOS[i].f === clave) { return FERIADOS[i]; }
  }
  return null;
}

function eventosDelDia(clave) {
  return EVENTOS.filter(function (e) { return e.f === clave; });
}

function textoFechaCorta(clave) {
  var partes = clave.split("-");
  return parseInt(partes[2], 10) + " " + MESES[parseInt(partes[1], 10) - 1].slice(0, 3) + ".";
}

/* Dibuja la cuadricula de un mes dentro de un contenedor. ----------------- */
function dibujarCalendario(contenedor, anio, mes) {
  var hoy = new Date();
  var claveHoy = claveFecha(hoy);
  var conNavegacion = contenedor.getAttribute("data-navegacion") === "si";

  contenedor.innerHTML = "";

  /* Barra superior: mes, anio y botones */
  var barra = document.createElement("div");
  barra.className = "calendario__barra";

  var titulo = document.createElement("span");
  titulo.className = "calendario__mes";
  titulo.textContent = MESES[mes] + " " + anio;
  barra.appendChild(titulo);

  if (conNavegacion) {
    var navegacion = document.createElement("div");
    navegacion.className = "calendario__navegacion";

    var anterior = document.createElement("button");
    anterior.type = "button";
    anterior.className = "calendario__boton";
    anterior.innerHTML = "&#8249;";
    anterior.setAttribute("aria-label", "Mes anterior");
    anterior.addEventListener("click", function () {
      var nuevo = new Date(anio, mes - 1, 1);
      dibujarCalendario(contenedor, nuevo.getFullYear(), nuevo.getMonth());
      listarEventosDelMes(nuevo.getFullYear(), nuevo.getMonth());
    });

    var hoyBoton = document.createElement("button");
    hoyBoton.type = "button";
    hoyBoton.className = "calendario__boton";
    hoyBoton.style.width = "auto";
    hoyBoton.style.padding = "0 10px";
    hoyBoton.textContent = "Hoy";
    hoyBoton.addEventListener("click", function () {
      var ahora = new Date();
      dibujarCalendario(contenedor, ahora.getFullYear(), ahora.getMonth());
      listarEventosDelMes(ahora.getFullYear(), ahora.getMonth());
    });

    var siguiente = document.createElement("button");
    siguiente.type = "button";
    siguiente.className = "calendario__boton";
    siguiente.innerHTML = "&#8250;";
    siguiente.setAttribute("aria-label", "Mes siguiente");
    siguiente.addEventListener("click", function () {
      var nuevo = new Date(anio, mes + 1, 1);
      dibujarCalendario(contenedor, nuevo.getFullYear(), nuevo.getMonth());
      listarEventosDelMes(nuevo.getFullYear(), nuevo.getMonth());
    });

    navegacion.appendChild(anterior);
    navegacion.appendChild(hoyBoton);
    navegacion.appendChild(siguiente);
    barra.appendChild(navegacion);
  }

  contenedor.appendChild(barra);

  /* Tabla del mes */
  var tabla = document.createElement("table");
  tabla.className = "calendario-tabla";
  tabla.setAttribute("role", "grid");

  var encabezado = document.createElement("thead");
  var filaDias = document.createElement("tr");
  ["L", "M", "M", "J", "V", "S", "D"].forEach(function (inicial, i) {
    var celda = document.createElement("th");
    celda.scope = "col";
    celda.innerHTML = "<span aria-hidden=\"true\">" + inicial + "</span>" +
      "<span class=\"sr-only\">" + DIAS_SEMANA_TILDE[(i + 1) % 7] + "</span>";
    filaDias.appendChild(celda);
  });
  encabezado.appendChild(filaDias);
  tabla.appendChild(encabezado);

  var cuerpo = document.createElement("tbody");
  var primero = new Date(anio, mes, 1);
  // getDay(): 0 = domingo. La semana empieza en lunes, por eso se corrige.
  var desplazamiento = (primero.getDay() + 6) % 7;
  var diasDelMes = new Date(anio, mes + 1, 0).getDate();

  var fila = document.createElement("tr");
  var columna = 0;
  var i;

  for (i = 0; i < desplazamiento; i += 1) {
    fila.appendChild(document.createElement("td"));
    columna += 1;
  }

  for (var dia = 1; dia <= diasDelMes; dia += 1) {
    if (columna === 7) { cuerpo.appendChild(fila); fila = document.createElement("tr"); columna = 0; }

    var celda = document.createElement("td");
    var marca = document.createElement("span");
    var clave = claveFecha(new Date(anio, mes, dia));
    var feriado = buscarFeriado(clave);
    var delDia = eventosDelDia(clave);
    var titulos = [];

    marca.className = "dia";
    marca.textContent = dia;

    if (feriado) {
      marca.classList.add("dia--feriado");
      titulos.push("Feriado: " + feriado.n);
    }
    if (clave === claveHoy) {
      marca.classList.add("dia--hoy");
      marca.setAttribute("aria-current", "date");
      titulos.push("Hoy");
    }
    if (delDia.length > 0) {
      marca.classList.add("dia--evento");
      delDia.forEach(function (e) { titulos.push(e.t); });
    }
    if (titulos.length > 0) { marca.title = titulos.join(" - "); }

    celda.appendChild(marca);
    fila.appendChild(celda);
    columna += 1;
  }

  while (columna < 7) { fila.appendChild(document.createElement("td")); columna += 1; }
  cuerpo.appendChild(fila);
  tabla.appendChild(cuerpo);
  contenedor.appendChild(tabla);

  /* Leyenda */
  var leyenda = document.createElement("div");
  leyenda.className = "leyenda";
  leyenda.innerHTML =
    "<span><i class=\"m-feriado\"></i> Feriado</span>" +
    "<span><i class=\"m-hoy\"></i> Hoy</span>" +
    "<span><i class=\"m-evento\"></i> Actividad institucional</span>";
  contenedor.appendChild(leyenda);
}

/* Lista las actividades y feriados del mes mostrado. ---------------------- */
function listarEventosDelMes(anio, mes) {
  var destino = document.getElementById("lista-eventos");
  if (!destino) { return; }

  var prefijo = anio + "-" + (mes + 1 < 10 ? "0" + (mes + 1) : mes + 1);

  var deEsteMes = EVENTOS
    .filter(function (e) { return e.f.indexOf(prefijo) === 0; })
    .map(function (e) { return { f: e.f, t: e.t, a: e.a, d: e.d, clase: "evento" }; });

  var feriadosMes = FERIADOS
    .filter(function (e) { return e.f.indexOf(prefijo) === 0; })
    .map(function (e) {
      return {
        f: e.f, t: e.n,
        a: e.t === "regional" ? "Feriado regional (Tacna)" : "Feriado nacional",
        d: "No hay atención al público.", clase: "feriado"
      };
    });

  var todos = deEsteMes.concat(feriadosMes).sort(function (a, b) {
    return a.f < b.f ? -1 : (a.f > b.f ? 1 : 0);
  });

  var titulo = document.getElementById("titulo-eventos");
  if (titulo) { titulo.textContent = "Actividades de " + MESES[mes] + " " + anio; }

  destino.innerHTML = "";

  if (todos.length === 0) {
    var vacio = document.createElement("p");
    vacio.className = "sin-resultados";
    vacio.textContent = "No hay actividades ni feriados registrados en este mes.";
    destino.appendChild(vacio);
    return;
  }

  todos.forEach(function (item) {
    var fila = document.createElement("article");
    fila.className = "evento";

    var fecha = document.createElement("div");
    fecha.className = "evento__fecha";
    fecha.textContent = textoFechaCorta(item.f);

    var datos = document.createElement("div");

    var titulito = document.createElement("div");
    titulito.className = "evento__titulo";
    titulito.textContent = item.t;

    var etiqueta = document.createElement("span");
    etiqueta.className = item.clase === "feriado" ? "etiqueta etiqueta--ambar" : "etiqueta";
    etiqueta.textContent = item.a;

    var detalle = document.createElement("p");
    detalle.className = "evento__detalle";
    detalle.style.margin = "4px 0 0";
    detalle.textContent = item.d;

    datos.appendChild(titulito);
    datos.appendChild(etiqueta);
    datos.appendChild(detalle);
    fila.appendChild(fecha);
    fila.appendChild(datos);
    destino.appendChild(fila);
  });
}

/* Arranque ---------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  var ahora = new Date();

  var enInicio = document.getElementById("calendario-inicio");
  if (enInicio) { dibujarCalendario(enInicio, ahora.getFullYear(), ahora.getMonth()); }

  var completo = document.getElementById("calendario");
  if (completo) {
    dibujarCalendario(completo, ahora.getFullYear(), ahora.getMonth());
    listarEventosDelMes(ahora.getFullYear(), ahora.getMonth());
  }

  /* Proximas actividades en la pagina de inicio */
  var proximas = document.getElementById("proximas-actividades");
  if (proximas) {
    var claveHoy = claveFecha(ahora);
    var lista = EVENTOS.filter(function (e) { return e.f >= claveHoy; }).slice(0, 4);
    proximas.innerHTML = "";
    lista.forEach(function (e) {
      var li = document.createElement("li");
      var izquierda = document.createElement("span");
      izquierda.textContent = e.t;
      var derecha = document.createElement("span");
      derecha.className = "celda-anexo";
      derecha.textContent = textoFechaCorta(e.f);
      li.appendChild(izquierda);
      li.appendChild(derecha);
      proximas.appendChild(li);
    });
  }
});
