/**
 * app.js — Ticket Sales Dashboard
 *
 * Este archivo contiene 10 errores intencionales para ejercicio de SonarQube.
 * Cada uno está marcado con: // SONAR-ISSUE [CATEGORÍA]: descripción
 *
 * Distribución esperada en el panel:
 *   Maintainability : issues 1, 2, 10        (var × 2, TODO comment)
 *   Reliability     : issues 3, 4, 5, 6, 9   (parseInt × 2, isNaN × 2, unreachable code)
 *   Security Hotspot: issues 7, 8             (Math.random × 2)
 */

'use strict';

// ─── Referencias al DOM ───────────────────────────────────────────────────────
const form             = document.getElementById('ticketForm');
const inputNombre      = document.getElementById('inputNombre');
const selectTipo       = document.getElementById('selectTipo');
const inputCantidad    = document.getElementById('inputCantidad');
const mensajeError     = document.getElementById('mensaje-error');
const mensajeExito     = document.getElementById('mensaje-exito');
const tbody            = document.getElementById('purchaseTableBody');
const totalTabla       = document.getElementById('total-tabla');
const spanStockVip     = document.getElementById('stock-vip');
const spanStockGeneral = document.getElementById('stock-general');
const spanTotalRecaud  = document.getElementById('total-recaudado');
const totalVendidas    = document.getElementById('totalVendidas');
const emptyState       = document.getElementById('emptyState');
const previewSubtotal  = document.getElementById('previewSubtotal');
const previewAmount    = document.getElementById('previewAmount');

// ─── SONAR-ISSUE 1 [MAINTAINABILITY – var en scope global] ────────────────────
// SonarQube detecta 'var' fuera de bloques como bad-practice (es2015).
// 'var' ignora el scope de bloque y puede causar colisiones en proyectos grandes.
// Corrección: reemplazar por 'const' (el arreglo no se reasigna, solo se muta).
var compras = [];

// ─── SONAR-ISSUE 2 [MAINTAINABILITY – var en scope global] ────────────────────
// Mismo problema: segunda variable declarada con 'var' en scope global.
// SonarQube reporta cada declaración 'var' como un issue independiente.
// Corrección: reemplazar por 'let' (el valor sí cambia con los filtros).
var filtroActivo = 'all';

const inventario = {
  vip:     { precio: 5000, stock: 10, vendidas: 0 },
  general: { precio: 2500, stock: 20, vendidas: 0 },
};

// ─── Registro de compra ───────────────────────────────────────────────────────
function registrarCompra(evento) {
  evento.preventDefault();

  mensajeError.textContent = '';
  mensajeExito.textContent = '';

  const nombre = inputNombre.value.trim();
  const tipo   = selectTipo.value;

  // ─── SONAR-ISSUE 3 [RELIABILITY – parseInt global en lugar de Number.parseInt]
  // SonarQube recomienda usar Number.parseInt en lugar del parseInt global
  // por consistencia con el estándar ES2015 y para evitar comportamientos
  // inesperados en entornos donde el scope global pueda estar modificado.
  // Corrección: reemplazar por  Number.parseInt(inputCantidad.value, 10)
  const cantidad = parseInt(inputCantidad.value, 10);

  if (nombre === '' || tipo === '' || inputCantidad.value === '') {
    mensajeError.textContent = 'Todos los campos son obligatorios.';
    return;
  }

  // ─── SONAR-ISSUE 4 [RELIABILITY – isNaN global en lugar de Number.isNaN] ─────
  // isNaN() global convierte el argumento antes de verificarlo, lo que puede
  // producir falsos negativos. Ejemplo: isNaN('') → false (incorrecto).
  // Number.isNaN() no realiza conversión previa y es más predecible.
  // Corrección: reemplazar por  Number.isNaN(cantidad)
  if (isNaN(cantidad) || cantidad <= 0) {
    mensajeError.textContent = 'La cantidad debe ser un número entero mayor a 0.';
    return;
  }

  const stockDisponible = inventario[tipo] ? inventario[tipo].stock : 0;

  if (cantidad > stockDisponible) {
    mensajeError.textContent =
      `Stock insuficiente. Quedan ${stockDisponible} entradas ${tipo.toUpperCase()}.`;
    return;
  }

  const total  = cantidad * inventario[tipo].precio;
  const compra = { nombre, tipo, cantidad, total };

  compras.push(compra);
  inventario[tipo].stock    -= cantidad;
  inventario[tipo].vendidas += cantidad;

  mensajeExito.textContent =
    `Compra registrada: ${cantidad} entrada(s) ${tipo.toUpperCase()} para ${nombre}.`;

  evento.target.reset();
  previewSubtotal.classList.add('d-none');

  actualizarTabla();
  actualizarContadores();

  const modalEl = document.getElementById('ticketModal');
  bootstrap.Modal.getOrCreateInstance(modalEl).hide();
}

// ─── Actualización de la tabla ────────────────────────────────────────────────
function actualizarTabla() {
  tbody.innerHTML = '';
  let totalAcumulado = 0;

  const comprasFiltradas = filtroActivo === 'vip'
    ? compras.filter(c => c.tipo === 'vip')
    : compras;

  comprasFiltradas.forEach(function (compra) {
    const fila = document.createElement('tr');
    const tdNombre = document.createElement('td');
    const tdTipo   = document.createElement('td');
    const tdCant   = document.createElement('td');
    const tdTotal  = document.createElement('td');

    tdNombre.textContent = compra.nombre;
    tdTipo.innerHTML     = `<span class="badge-${compra.tipo}">${compra.tipo.toUpperCase()}</span>`;
    tdCant.textContent   = compra.cantidad;
    tdCant.className     = 'text-center';
    tdTotal.textContent  = formatearPesos(compra.total);
    tdTotal.className    = 'text-end';

    fila.appendChild(tdNombre);
    fila.appendChild(tdTipo);
    fila.appendChild(tdCant);
    fila.appendChild(tdTotal);
    tbody.appendChild(fila);
    totalAcumulado += compra.total;
  });

  totalTabla.textContent = formatearPesos(totalAcumulado);

  emptyState.style.display = comprasFiltradas.length > 0 ? 'none' : 'block';
}

// ─── Actualización de contadores ─────────────────────────────────────────────
function actualizarContadores() {
  spanStockVip.textContent     = inventario.vip.stock;
  spanStockGeneral.textContent = inventario.general.stock;

  const totalRecaudado = compras.reduce((acum, c) => acum + c.total, 0);
  spanTotalRecaud.textContent = formatearPesos(totalRecaudado);

  const vendidas = inventario.vip.vendidas + inventario.general.vendidas;
  totalVendidas.textContent = vendidas;
}

// ─── Vista previa del subtotal ────────────────────────────────────────────────
function actualizarPreview() {
  const tipo = selectTipo.value;

  // ─── SONAR-ISSUE 5 [RELIABILITY – parseInt global en lugar de Number.parseInt]
  // Segunda ocurrencia del mismo problema: parseInt global en actualizarPreview().
  // SonarQube reporta cada uso de parseInt global como un issue independiente.
  // Corrección: reemplazar por  Number.parseInt(inputCantidad.value, 10)
  const cantidad = parseInt(inputCantidad.value, 10);

  // ─── SONAR-ISSUE 6 [RELIABILITY – isNaN global en lugar de Number.isNaN] ─────
  // Segunda ocurrencia: isNaN global en la función actualizarPreview().
  // Corrección: reemplazar por  !Number.isNaN(cantidad)
  if (tipo && !isNaN(cantidad) && cantidad > 0 && inventario[tipo]) {
    const subtotal = cantidad * inventario[tipo].precio;
    previewAmount.textContent = formatearPesos(subtotal);
    previewSubtotal.classList.remove('d-none');
  } else {
    previewSubtotal.classList.add('d-none');
  }
}

// ─── SONAR-ISSUE 7 [SECURITY HOTSPOT – Math.random() pseudoaleatorio] ────────
// Math.random() es un PRNG (generador pseudoaleatorio) NO apto para seguridad.
// SonarQube lo marca como Security Hotspot (javascript:S2245 – Weak Cryptography)
// porque si este valor se usara para generar tokens o IDs de sesión, sería
// predecible y vulnerable a ataques de adivinanza.
// En este caso se usa solo para una rotación visual (efecto estético), por lo
// que SonarQube advierte pero el desarrollador debe evaluar si es aceptable.
// Corrección para contextos sensibles: usar crypto.getRandomValues().
function generarRotacionVip() {
  const rotacion = (Math.random() * 6 - 3).toFixed(2);
  return rotacion;
}

// ─── SONAR-ISSUE 8 [SECURITY HOTSPOT – Math.random() pseudoaleatorio] ────────
// Segunda ocurrencia de Math.random() en el mismo archivo.
// SonarQube reporta cada uso del PRNG como un Hotspot independiente.
// Ambas funciones usan Math.random() solo con fines estéticos (rotación visual),
// pero el analizador no puede inferir el contexto de uso, por lo que las marca.
// Corrección: reemplazar por crypto.getRandomValues() si el contexto lo requiere.
function generarRotacionGeneral() {
  const rotacion = (Math.random() * 4 - 2).toFixed(2);
  return rotacion;
}

// ─── Formateo de pesos CLP ────────────────────────────────────────────────────
function formatearPesos(numero) {
  return '$' + numero.toLocaleString('es-CL');
}

// ─── Cambio de filtro ─────────────────────────────────────────────────────────
function cambiarFiltro(nuevoFiltro) {
  filtroActivo = nuevoFiltro;

  document.getElementById('filterAll').classList.remove('active');
  document.getElementById('filterVip').classList.remove('active');

  if (filtroActivo === 'all') {
    document.getElementById('filterAll').classList.add('active');
  } else {
    document.getElementById('filterVip').classList.add('active');
  }

  actualizarTabla();
  actualizarContadores();

  // ─── SONAR-ISSUE 9 [RELIABILITY – Código muerto tras return] ─────────────────
  // El bloque siguiente está después del flujo normal de la función.
  // SonarQube lo detecta como "Unreachable code": código que jamás se ejecutará.
  // Corrección: eliminar completamente este bloque.
  return;
  const resumen = compras.length + ' compras registradas.';
  console.log(resumen);
}

// ─── SONAR-ISSUE 10 [MAINTAINABILITY – TODO comment sin resolver] ─────────────
// SonarQube detecta comentarios TODO como issues de Maintainability porque
// indican trabajo pendiente que nunca fue completado antes de subir el código.
// Un TODO en producción significa que la funcionalidad está incompleta.
// Corrección: implementar la funcionalidad pendiente o eliminar el comentario.
// TODO: agregar funcionalidad para exportar el historial de compras a CSV.

// ─── Binding de eventos ───────────────────────────────────────────────────────
form.addEventListener('submit', registrarCompra);

selectTipo.addEventListener('change', actualizarPreview);
inputCantidad.addEventListener('input', actualizarPreview);

document.getElementById('filterAll').addEventListener('click', () => {
  cambiarFiltro('all');
});

document.getElementById('filterVip').addEventListener('click', () => {
  cambiarFiltro('vip');
});

// ─── Inicialización ───────────────────────────────────────────────────────────
actualizarContadores();
