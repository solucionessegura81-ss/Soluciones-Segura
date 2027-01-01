// ==========================================
// SOLUCIONES SEGURA
// CALCULADORA DE PRECIOS
// ==========================================


// ==========================================
// COMPARTIR: UTILIDADES Y FUENTE PDF PRE-CARGADA
// ==========================================
// La fuente se descarga al cargar la aplicación, no al pulsar "Compartir".
// Así se conserva la activación del usuario que requieren navigator.share().
let fuentePDFBase64 = null;
let errorCargaFuentePDF = null;

const promesaCargaFuentePDF = fetch("./DejaVuSans.ttf")
    .then(respuesta => {
        if (!respuesta.ok) throw new Error("No se pudo cargar DejaVuSans.ttf");
        return respuesta.arrayBuffer();
    })
    .then(buffer => {
        const bytes = new Uint8Array(buffer);
        let binario = "";
        const tamanoBloque = 0x8000;
        for (let i = 0; i < bytes.length; i += tamanoBloque) {
            binario += String.fromCharCode(...bytes.subarray(i, i + tamanoBloque));
        }
        fuentePDFBase64 = btoa(binario);
        return fuentePDFBase64;
    })
    .catch(error => {
        errorCargaFuentePDF = error;
        console.error("Error al precargar la fuente PDF:", error);
        return null;
    });

function registrarFuentePDF(pdf) {
    if (!fuentePDFBase64) {
        throw new Error(errorCargaFuentePDF
            ? "No se pudo cargar la fuente PDF. Verificá que DejaVuSans.ttf esté junto a app.js."
            : "La fuente PDF todavía se está cargando. Esperá unos segundos y volvé a compartir.");
    }
    pdf.addFileToVFS("DejaVuSans.ttf", fuentePDFBase64);
    pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
    pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "bold");
    pdf.setFont("DejaVuSans", "normal");
}

function dataURLaBlob(dataURL) {
    const partes = dataURL.split(",");
    const coincidencia = partes[0].match(/data:(.*?);base64/);
    if (!coincidencia || !partes[1]) throw new Error("La imagen generada no tiene un formato válido.");
    const binario = atob(partes[1]);
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
    return new Blob([bytes], { type: coincidencia[1] });
}

// ==========================================
// 1. ELEMENTOS DE LA PANTALLA
// ==========================================

// ==========================================
// DOCUMENTOS: LISTA TEMPORAL DE PRODUCTOS
// ==========================================

let productosDocumento = [];
let numeroCreditoEnEdicion = null;
let numeroCotizacionEnEdicion = null;

function bloqueMetodosPagoHTML() {
    return `<section style="margin-top:22px;padding:14px 16px;border:1px solid #cbd9e8;border-top:4px solid #173b67;border-radius:10px;background:#f4f8fc;page-break-inside:avoid;">
        <h3 style="margin:0 0 9px;color:#173b67;font-size:15px;">MÉTODOS DE PAGO</h3>
        <p style="margin:4px 0;"><strong>SINPE MÓVIL:</strong> 6071 1827</p>
        <p style="margin:4px 0;"><strong>Transferencia bancaria (IBAN):</strong> CR16016111073169954856</p>
    </section>`;
}

function bloqueCierreClienteHTML() {
    return `<section style="margin-top:18px;padding:13px 15px;border-top:2px solid #173b67;background:#f8fafc;text-align:center;page-break-inside:avoid;color:#344054;">
        <h3 style="margin:0 0 8px;color:#173b67;font-size:15px;">¡Gracias por escoger nuestros servicios tecnológicos!</h3>
        <p style="margin:4px 0;font-size:12px;"><strong>SOLUCIONES SEGURA</strong> · Puerto Viejo de Sarapiquí, Heredia</p>
        <p style="margin:4px 0;font-size:11px;">Tel: 6071 1827 · Erick A. Segura Paniagua · E-mail: soluciones.segura81@gmail.com</p>
        <p style="margin:4px 0;font-size:11px;color:#173b67;">www.solucionesseguracr.com</p>
    </section>`;
}

function agregarMetodosPagoPDF(pdf, x, y, ancho, compacto = false) {
    const alto = compacto ? 19 : 25;
    const azul = [23, 59, 103];
    pdf.setFillColor(244, 248, 252);
    pdf.setDrawColor(203, 217, 232);
    pdf.roundedRect(x, y, ancho, alto, 2, 2, "FD");
    pdf.setFont("DejaVuSans", "bold");
    pdf.setTextColor(...azul);
    pdf.setFontSize(compacto ? 6.5 : 8);
    pdf.text("MÉTODOS DE PAGO", x + 3, y + (compacto ? 4.5 : 6));
    pdf.setFont("DejaVuSans", "bold");
    pdf.setTextColor(55, 65, 80);
    pdf.setFontSize(compacto ? 5.5 : 7);
    const primeraY = y + (compacto ? 9 : 12);
    const sinpeEtiqueta = "SINPE MÓVIL:";
    const transferenciaEtiqueta = "Transferencia bancaria (IBAN):";
    pdf.text(sinpeEtiqueta, x + 3, primeraY);
    const sinpeValorX = x + 3 + pdf.getTextWidth(sinpeEtiqueta) + 2;
    pdf.setFont("DejaVuSans", "normal");
    pdf.text("6071 1827", sinpeValorX, primeraY);
    pdf.setFont("DejaVuSans", "bold");
    const segundaY = primeraY + (compacto ? 5 : 7);
    pdf.text(transferenciaEtiqueta, x + 3, segundaY);
    const ibanValorX = x + 3 + pdf.getTextWidth(transferenciaEtiqueta) + 2;
    pdf.setFont("DejaVuSans", "normal");
    pdf.text("CR16016111073169954856", ibanValorX, segundaY);
    return y + alto;
}

function agregarCierreClientePDF(pdf, x, y, ancho, compacto = false, incluirMetodos = false) {
    const alto = compacto ? (incluirMetodos ? 25 : 21) : (incluirMetodos ? 30 : 25);
    const azul = [23, 59, 103];
    const altoPagina = pdf.internal.pageSize.getHeight();
    if (!Number.isFinite(y)) y = altoPagina - alto - (compacto ? 4 : 7);
    if (y + alto > altoPagina - (compacto ? 3 : 5)) {
        pdf.addPage();
        y = compacto ? 8 : 12;
    }

    pdf.setFillColor(247, 249, 252);
    pdf.setDrawColor(203, 217, 232);
    pdf.roundedRect(x, y, ancho, alto, 2, 2, "FD");
    pdf.setDrawColor(...azul);
    pdf.setLineWidth(compacto ? 0.55 : 0.8);
    pdf.line(x + 3, y + 1.5, x + ancho - 3, y + 1.5);

    pdf.setFont("DejaVuSans", "bold");
    pdf.setTextColor(...azul);
    pdf.setFontSize(compacto ? 7 : 9);
    pdf.text("¡Gracias por escoger nuestros servicios tecnológicos!", x + ancho / 2, y + (compacto ? 5.2 : 6.2), { align: "center" });

    pdf.setFontSize(compacto ? 5.2 : 6.5);
    pdf.setTextColor(55, 65, 80);
    pdf.text("SOLUCIONES SEGURA  ·  Puerto Viejo de Sarapiquí, Heredia", x + ancho / 2, y + (compacto ? 9 : 11), { align: "center" });

    pdf.setFont("DejaVuSans", "normal");
    pdf.setFontSize(compacto ? 4.8 : 6.1);
    pdf.text("Tel: 6071 1827  |  Erick A. Segura Paniagua  |  E-mail: soluciones.segura81@gmail.com", x + ancho / 2, y + (compacto ? 13 : 15.5), { align: "center" });

    pdf.setTextColor(...azul);
    pdf.setFontSize(compacto ? 5 : 6.2);
    pdf.text("www.solucionesseguracr.com", x + ancho / 2, y + (compacto ? 17 : 20), { align: "center" });

    if (incluirMetodos) {
        pdf.setFont("DejaVuSans", "bold");
        pdf.setTextColor(55, 65, 80);
        pdf.setFontSize(compacto ? 4.5 : 5.5);
        pdf.text("SINPE MÓVIL: 6071 1827   |   TRANSFERENCIA / IBAN: CR16016111073169954856", x + ancho / 2, y + (compacto ? 21.5 : 25.5), { align: "center" });
    }
    return y + alto;
}

function obtenerHistorialCotizacionesComerciales() {
    return JSON.parse(localStorage.getItem("historialCotizacionesComerciales") || "[]");
}

function guardarHistorialCotizacionesComerciales(historial) {
    localStorage.setItem("historialCotizacionesComerciales", JSON.stringify(historial));
}

function obtenerHistorialCreditosComerciales() {
    return JSON.parse(localStorage.getItem("historialCreditosComerciales") || "[]");
}

function guardarHistorialCreditosComerciales(historial) {
    localStorage.setItem("historialCreditosComerciales", JSON.stringify(historial));
}

function actualizarResumenPagoDocumento() {
    const resumen = document.getElementById("resumenPagoDocumento");
    if (!resumen) return;
    const historial = obtenerHistorialCreditosComerciales();
    const credito = numeroCreditoEnEdicion
        ? historial.find(item => item.numeroDocumento === numeroCreditoEnEdicion)
        : null;
    const total = credito
        ? Number(credito.total) || 0
        : productosDocumento.reduce((suma, producto) =>
            suma + Number(producto.precioUnitario || 0) * Number(producto.cantidad || 0), 0);
    const abonado = Number(credito?.recibido) || 0;
    const pendiente = Math.max(0, total - abonado);
    const entradaAbono = document.getElementById("docMontoRecibido");
    const textoAbono = entradaAbono?.value?.trim() || "0";
    const abono = Number(textoAbono);
    const abonoValido = Number.isFinite(abono) && abono >= 0 && abono <= pendiente;
    const saldoProyectado = abonoValido ? Math.max(0, pendiente - abono) : pendiente;
    const estado = saldoProyectado <= 0.01
        ? "CANCELADO"
        : abonado + (abonoValido ? abono : 0) > 0
            ? "ABONO"
            : "PENDIENTE";
    const aviso = abonoValido
        ? ""
        : `<div style="color:#b42318;font-weight:700;">El abono ingresado supera el saldo pendiente.</div>`;
    resumen.innerHTML = `
        <strong>Total del crédito:</strong> ${formatoColones(total)}<br>
        <strong>Abonado anteriormente:</strong> ${formatoColones(abonado)}<br>
        <strong>Saldo pendiente actual:</strong> ${formatoColones(pendiente)}<br>
        <strong>Nuevo abono:</strong> ${formatoColones(Number.isFinite(abono) ? abono : 0)}<br>
        <strong>Saldo después del abono:</strong> ${formatoColones(saldoProyectado)}<br>
        <strong>Estado proyectado:</strong> ${estado}${aviso}`;
    if (entradaAbono) entradaAbono.max = String(pendiente);
}

document.getElementById("docMontoRecibido")
    ?.addEventListener("input", actualizarResumenPagoDocumento);

// ==========================================
// DOCUMENTOS: AGREGAR Y MOSTRAR PRODUCTOS
// ==========================================

function agregarProductoDocumento(
    nombre,
    modalidad,
    precio,
    imagen = null,
    precioNormal = precio,
    porcentajeDescuento = 0,
    montoDescuento = 0
) {

    const nuevoProducto = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    nombre: nombre,
    modalidad: modalidad,
    precioUnitario: precio,
    precioNormal: precioNormal,
    porcentajeDescuento: porcentajeDescuento,
    montoDescuento: montoDescuento,
    cantidad: 1,
    imagen: imagen
};

    productosDocumento.push(nuevoProducto);

    mostrarProductosDocumento();

    alert("Producto agregado al documento correctamente.");
}


function mostrarProductosDocumento() {

    const lista = document.getElementById("listaProductosDocumento");
    const total = document.getElementById("totalDocumento");

    if (!lista || !total) return;

    if (productosDocumento.length === 0) {
        lista.innerHTML = "<p>No hay productos agregados todavía.</p>";
        total.textContent = formatoColones(0);
        actualizarResumenPagoDocumento();
        return;
    }

    lista.innerHTML = productosDocumento.map((producto, indice) => `
        <div class="producto-documento" style="
            border:1px solid #d1d5db;
            padding:12px;
            border-radius:8px;
            margin-bottom:12px;
        ">

            <strong>${escaparHTML(producto.nombre)}</strong>

            <p>Modalidad: ${producto.modalidad}</p>

            ${producto.porcentajeDescuento > 0
    ? '<p>Precio normal: ' +
        formatoColones(producto.precioNormal) +
      '</p>' +
      '<p style="color:#dc2626;">Descuento (' +
        producto.porcentajeDescuento +
        '%): -' +
        formatoColones(producto.montoDescuento) +
      '</p>' +
      '<p>Precio unitario con descuento: <strong>' +
        formatoColones(producto.precioUnitario) +
      '</strong></p>'
    : '<p>Precio unitario: <strong>' +
        formatoColones(producto.precioUnitario) +
      '</strong></p>'
}

            <div style="
                display:flex;
                align-items:center;
                gap:10px;
                margin:10px 0;
            ">

                <button
                    type="button"
                    data-accion="restar"
                    data-indice="${indice}"
                >−</button>

                <strong>${producto.cantidad}</strong>

                <button
                    type="button"
                    data-accion="sumar"
                    data-indice="${indice}"
                >+</button>

            </div>

            <p><strong>
                Subtotal: ${formatoColones(
                    producto.precioUnitario * producto.cantidad
                )}
            </strong></p>

            <button
                type="button"
                data-accion="eliminar"
                data-indice="${indice}"
                style="
                    background:#dc2626;
                    color:white;
                    border:none;
                    padding:7px 12px;
                    border-radius:5px;
                    cursor:pointer;
                "
            >
                Eliminar producto
            </button>

        </div>
    `).join("");

    const suma = productosDocumento.reduce(
        (acumulado, producto) =>
            acumulado + producto.precioUnitario * producto.cantidad,
        0
    );

    total.textContent = formatoColones(suma);
    actualizarResumenPagoDocumento();

    // ACTIVAR BOTONES DE CANTIDAD Y ELIMINACIÓN

    lista.querySelectorAll("button[data-accion]").forEach(boton => {

        boton.addEventListener("click", () => {

            const indice = Number(boton.dataset.indice);
            const accion = boton.dataset.accion;

            if (accion === "sumar") {
                productosDocumento[indice].cantidad++;
            }

            if (accion === "restar") {
                if (productosDocumento[indice].cantidad > 1) {
                    productosDocumento[indice].cantidad--;
                }
            }

            if (accion === "eliminar") {

                if (!confirm("¿Deseas eliminar este producto del documento?")) {
                    return;
                }

                productosDocumento.splice(indice, 1);
            }

            mostrarProductosDocumento();

        });

    });

}

const precioUSD = document.getElementById("precioUSD");
const tipoCambio = document.getElementById("tipoCambio");
const envio = document.getElementById("envio");
const ganancia = document.getElementById("ganancia");
const descuento = document.getElementById("descuento");
const btnCalcular = document.getElementById("btnCalcular");
const resultado = document.getElementById("resultado");

// ELEMENTOS PROVEEDOR EN COLONES

const nombreProductoCRC = document.getElementById("nombreProductoCRC");
const precioCRC = document.getElementById("precioCRC");
const envioCRC = document.getElementById("envioCRC");
const gananciaCRC = document.getElementById("gananciaCRC");
const descuentoCRC = document.getElementById("descuentoCRC");
const btnCalcularCRC = document.getElementById("btnCalcularCRC");
const resultadoCRC = document.getElementById("resultadoCRC");

// ELEMENTOS IMPORTACIONES USA

const nombreProductoUSA = document.getElementById("nombreProductoUSA");
const precioUSA = document.getElementById("precioUSA");
const pesoUSA = document.getElementById("pesoUSA");
const tarifaLibraUSA = document.getElementById("tarifaLibraUSA");
const cambioUSA = document.getElementById("cambioUSA");
const envioLocalUSA = document.getElementById("envioLocalUSA");
const gananciaUSA = document.getElementById("gananciaUSA");
const descuentoUSA = document.getElementById("descuentoUSA");
const btnCalcularUSA = document.getElementById("btnCalcularUSA");
const resultadoUSA = document.getElementById("resultadoUSA");

const nombreProducto = document.getElementById("nombreProducto");


// ==========================================
// 2. CONFIGURACIÓN
// ==========================================

const valoresPredeterminados = {
    cambio: 510,
    impuesto: 13,
    envio: 1500,
    ganancia: 30,
    tarifaLibraUSA: 5.67,
    envioLocalUSA: 1500,
    gananciaUSA: 30
};

function cargarConfiguracion() {

    let config;

    try {
        config = JSON.parse(
            localStorage.getItem("configSolucionesSegura") || "null"
        );
    } catch {
        config = null;
    }

    config = {
        ...valoresPredeterminados,
        ...(config || {})
    };

    // CONFIGURACIÓN GENERAL

    document.getElementById("configCambio").value = config.cambio;
    document.getElementById("configImpuesto").value = config.impuesto;
    document.getElementById("configEnvio").value = config.envio;
    document.getElementById("configGanancia").value = config.ganancia;

    // PROVEEDOR USD

    tipoCambio.value = config.cambio;
    envio.value = config.envio;
    ganancia.value = config.ganancia;

    // IMPORTACIONES USA

    tarifaLibraUSA.value = config.tarifaLibraUSA;
    cambioUSA.value = config.cambio;
    envioLocalUSA.value = config.envioLocalUSA;
    gananciaUSA.value = config.gananciaUSA;
}

function guardarConfiguracion() {

    const config = {
        cambio: Number(document.getElementById("configCambio").value),
        impuesto: Number(document.getElementById("configImpuesto").value),
        envio: Number(document.getElementById("configEnvio").value),
        ganancia: Number(document.getElementById("configGanancia").value),

        tarifaLibraUSA: Number(tarifaLibraUSA.value),
        envioLocalUSA: Number(envioLocalUSA.value),
        gananciaUSA: gananciaUSA.value.trim() === ""
            ? 0
            : Number(gananciaUSA.value)
    };

    if (
        Object.values(config).some(v => !Number.isFinite(v)) ||
        config.cambio <= 0 ||
        config.impuesto < 0 ||
        config.envio < 0 ||
        config.ganancia < 0 ||
        config.tarifaLibraUSA <= 0 ||
        config.envioLocalUSA < 0 ||
        config.gananciaUSA < 0
    ) {
        alert("Verifica los valores de configuración.");
        return;
    }

    localStorage.setItem(
        "configSolucionesSegura",
        JSON.stringify(config)
    );

    tipoCambio.value = config.cambio;
    envio.value = config.envio;
    ganancia.value = config.ganancia;

    cambioUSA.value = config.cambio;
    tarifaLibraUSA.value = config.tarifaLibraUSA;
    envioLocalUSA.value = config.envioLocalUSA;
    gananciaUSA.value = config.gananciaUSA;

    document.getElementById("mensajeConfig").textContent =
        "¡Configuración guardada correctamente!";
}

// ==========================================
// 3. HISTORIAL DE PRECIOS
// ==========================================

let historial = [];
let productoEnEdicionHistorialId = null;
const productosCalculadosPendientes = { USD: null, CRC: null, USA: null };

try {
    historial = JSON.parse(
        localStorage.getItem("historialSolucionesSegura") || "[]"
    );

    if (!Array.isArray(historial)) {
        historial = [];
    }
} catch {
    historial = [];
}

// ==========================================
// ALMACENAMIENTO DE IMÁGENES DEL HISTORIAL
// ==========================================

let baseDatosHistorial;

function abrirBaseDatosHistorial() {
    return new Promise((resolve, reject) => {
        const solicitud = indexedDB.open("SolucionesSeguraHistorial", 1);

        solicitud.onupgradeneeded = function (evento) {
            const db = evento.target.result;

            if (!db.objectStoreNames.contains("imagenes")) {
                db.createObjectStore("imagenes", { keyPath: "id" });
            }
        };

        solicitud.onsuccess = function (evento) {
            baseDatosHistorial = evento.target.result;
            resolve(baseDatosHistorial);
        };

        solicitud.onerror = function () {
            reject(solicitud.error);
        };
    });
}

// Guardar una fotografía
async function guardarImagenHistorial(id, imagen) {
    if (!imagen) return;

    const db = baseDatosHistorial || await abrirBaseDatosHistorial();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction("imagenes", "readwrite");
        const almacen = transaccion.objectStore("imagenes");

        almacen.put({ id: id, imagen: imagen });

        transaccion.oncomplete = () => resolve();
        transaccion.onerror = () => reject(transaccion.error);
    });
}

// Recuperar una fotografía

async function obtenerImagenHistorial(id) {

    // Evitar consultas sin identificador
    if (id === undefined || id === null || id === "") {
        return null;
    }

    const db = baseDatosHistorial || await abrirBaseDatosHistorial();

    return new Promise((resolve, reject) => {

        const transaccion = db.transaction("imagenes", "readonly");
        const almacen = transaccion.objectStore("imagenes");
        const solicitud = almacen.get(id);

        solicitud.onsuccess = () => {
            resolve(solicitud.result ? solicitud.result.imagen : null);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

    });
}


// Eliminar una fotografía
async function eliminarImagenHistorial(id) {
    const db = baseDatosHistorial || await abrirBaseDatosHistorial();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction("imagenes", "readwrite");
        const almacen = transaccion.objectStore("imagenes");

        almacen.delete(id);

        transaccion.oncomplete = () => resolve();
        transaccion.onerror = () => reject(transaccion.error);
    });
}

// Eliminar todas las fotografías
async function limpiarImagenesHistorial() {
    const db = baseDatosHistorial || await abrirBaseDatosHistorial();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction("imagenes", "readwrite");
        const almacen = transaccion.objectStore("imagenes");

        almacen.clear();

        transaccion.oncomplete = () => resolve();
        transaccion.onerror = () => reject(transaccion.error);
    });
}

function guardarHistorial() {

    localStorage.setItem(
        "historialSolucionesSegura",
        JSON.stringify(historial)
    );

}


function formatoColones(valor) {

    return new Intl.NumberFormat("es-CR", {
        style: "currency",
        currency: "CRC",
        maximumFractionDigits: 0
    }).format(Number(valor) || 0);

}


function escaparHTML(texto) {

    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);

}


// ==========================================
// 4. MOSTRAR HISTORIAL DETALLADO
// ==========================================

function normalizarTextoBusqueda(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es-CR");
}

function filtrarHistorialProductos() {
    const entrada = document.getElementById("buscarHistorialProductos");
    const lista = document.getElementById("listaHistorial");
    const contador = document.getElementById("contadorHistorialProductos");
    if (!entrada || !lista) return;

    const busqueda = normalizarTextoBusqueda(entrada.value.trim());
    const tarjetas = Array.from(lista.querySelectorAll(".registro-historial"));
    let visibles = 0;
    tarjetas.forEach(tarjeta => {
        const coincide = !busqueda || tarjeta.dataset.busqueda.includes(busqueda);
        tarjeta.style.display = coincide ? "" : "none";
        if (coincide) visibles++;
    });

    if (contador) {
        contador.textContent = busqueda
            ? (visibles
                ? `Se muestran ${visibles} de ${tarjetas.length} productos.`
                : "No hay productos que coincidan con la búsqueda.")
            : (tarjetas.length ? `${tarjetas.length} productos en el historial.` : "");
    }
}

async function mostrarHistorial() {

    const lista = document.getElementById("listaHistorial");

    if (!lista) return;

    if (historial.length === 0) {
        lista.innerHTML =
            "<p>No hay productos guardados todavía.</p>";
        return;
    }

    const registros = await Promise.all(
        historial.map(async (producto, indice) => {

            const modalidad = producto.modalidad || "USD";

            const nombre = escaparHTML(
                producto.nombre || "Producto sin nombre"
            );
            const textoBusqueda = escaparHTML(normalizarTextoBusqueda(
                `${JSON.stringify(producto)} ${modalidad}`
            ));

            const porcentaje = Number(producto.porcentaje) || 0;
            const utilidad = Number(producto.utilidad) || 0;
            const precioNormal = Number(producto.precioFinal) || 0;

            const porcentajeDescuento =
                Number(producto.porcentajeDescuento) || 0;

            const montoDescuento =
                Number(producto.montoDescuento) || 0;

            const precioConDescuento =
                producto.precioConDescuento !== undefined
                    ? Number(producto.precioConDescuento)
                    : precioNormal;

            // RECUPERAR FOTOGRAFÍA DEL PRODUCTO
            let imagenHTML = "";

            try {
                const imagen = await obtenerImagenHistorial(producto.id);

                if (imagen) {
                    imagenHTML = `
                        <div style="
    text-align:center;
    margin:12px 0 18px;
    width:100%;
    flex:0 0 100%;
">
                            <img
                                src="${imagen}"
                                alt="${nombre}"
                                style="
                                    max-width:100%;
                                    width:260px;
                                    max-height:220px;
                                    object-fit:contain;
                                    border-radius:10px;
                                    background:#f8fafc;
                                    padding:5px;
                                "
                            >
                        </div>
                    `;
                }
            } catch (error) {
                console.error(
                    "Error al recuperar imagen del historial:",
                    error
                );
            }

            let datosCompra = "";

            // MODALIDAD USD
            if (modalidad === "USD") {

                const dolares = Number(producto.dolares) || 0;
                const cambio = Number(producto.cambio) || 0;

                const porcentajeImpuesto =
                    Number(producto.porcentajeImpuesto ?? 13);

                const impuesto = Number(producto.impuesto) || 0;
                const envio = Number(producto.envio) || 0;

                const costoTotal = Number(producto.costoTotal) ||
                    (dolares * (1 + porcentajeImpuesto / 100) *
                    cambio + envio);

                datosCompra = `
                    <p>
                        Precio proveedor:
                        <strong>$${dolares.toFixed(2)}</strong>
                    </p>

                    <p>
                        Tipo de cambio:
                        <strong>₡${cambio.toLocaleString("es-CR")}</strong>
                    </p>

                    <p>
                        Impuesto (${porcentajeImpuesto}%):
                        <strong>
                            ${producto.impuesto !== undefined
                                ? "$" + impuesto.toFixed(2)
                                : "Registro anterior"}
                        </strong>
                    </p>

                    <p>
                        Envío:
                        <strong>${formatoColones(envio)}</strong>
                    </p>

                    <p>
                        Costo total:
                        <strong>${formatoColones(costoTotal)}</strong>
                    </p>
                `;
            }

            // MODALIDAD CRC
            else if (modalidad === "CRC") {

                const precioProveedor =
                    Number(producto.precioProveedorCRC) || 0;

                const envio = Number(producto.envio) || 0;

                const costoTotal = Number(producto.costoTotal) ||
                    (precioProveedor + envio);

                datosCompra = `
                    <p>
                        Precio proveedor:
                        <strong>${formatoColones(precioProveedor)}</strong>
                    </p>

                    <p>
                        Envío:
                        <strong>${formatoColones(envio)}</strong>
                    </p>

                    <p>
                        Costo total:
                        <strong>${formatoColones(costoTotal)}</strong>
                    </p>
                `;
            }

            // MODALIDAD USA
            else if (modalidad === "USA") {

                const precioCompraUSD =
                    Number(producto.precioCompraUSD) || 0;

                const peso = Number(producto.peso) || 0;

                const tarifa =
                    Number(producto.tarifaLibraUSD) || 0;

                const costoCasilleroUSD =
                    Number(producto.costoCasilleroUSD) || 0;

                const costoTotalUSD =
                    Number(producto.costoTotalUSD) || 0;

                const cambio = Number(producto.cambio) || 0;

                const costoCompraCRC =
                    Number(producto.costoCompraCRC) || 0;

                const envio = Number(producto.envio) || 0;

                const costoTotal = Number(producto.costoTotal) ||
                    (costoCompraCRC + envio);

                datosCompra = `
                    <p>
                        Precio de compra:
                        <strong>$${precioCompraUSD.toFixed(2)}</strong>
                    </p>

                    <p>
                        Peso:
                        <strong>${peso} lb</strong>
                    </p>

                    <p>
                        Tarifa por libra:
                        <strong>$${tarifa.toFixed(2)}</strong>
                    </p>

                    <p>
                        Costo de casillero:
                        <strong>$${costoCasilleroUSD.toFixed(2)}</strong>
                    </p>

                    <p>
                        Costo total en dólares:
                        <strong>$${costoTotalUSD.toFixed(2)}</strong>
                    </p>

                    <p>
                        Tipo de cambio:
                        <strong>₡${cambio.toLocaleString("es-CR")}</strong>
                    </p>

                    <p>
                        Costo de compra en colones:
                        <strong>${formatoColones(costoCompraCRC)}</strong>
                    </p>

                    <p>
                        Envío:
                        <strong>${formatoColones(envio)}</strong>
                    </p>

                    <p>
                        Costo total:
                        <strong>${formatoColones(costoTotal)}</strong>
                    </p>
                `;
            }

            // GANANCIA Y DESCUENTOS
            const datosPrecio = `
                <p>
                    Ganancia (${porcentaje}%):
                    <strong>${formatoColones(utilidad)}</strong>
                </p>

                <p style="
                    color:#173b67;
                    font-weight:bold;
                    font-size:19px;
                    margin-top:12px;
                ">
                    PRECIO NORMAL:
                    ${formatoColones(precioNormal)}
                </p>

                ${
                    porcentajeDescuento > 0
                    ? `
                        <p style="color:#187a45; font-weight:bold;">
                            Descuento aplicado: ${porcentajeDescuento}%
                        </p>

                        <p>
                            Ahorro:
                            <strong>${formatoColones(montoDescuento)}</strong>
                        </p>

                        <p style="
                            color:#187a45;
                            font-weight:bold;
                            font-size:19px;
                        ">
                            PRECIO FINAL CON DESCUENTO:
                            ${formatoColones(precioConDescuento)}
                        </p>
                    `
                    : ""
                }
            `;

            return `
                <div class="registro-historial" data-busqueda="${textoBusqueda}">
                    <h3 style="color:#173b67;margin-bottom:0;width:100%;flex:0 0 100%;">${nombre}</h3>
                    ${imagenHTML}
                    <button type="button" class="btn-toggle-historial" aria-expanded="false">Ver más</button>

                    <div class="contenido-detalles-historial" hidden>
                        <p style="font-weight:bold; color:#555;">Modalidad: ${modalidad}</p>
                        <div class="detalles-precio-historial" style="line-height:1.9; text-align:left;">
                            ${datosCompra}
                            ${datosPrecio}
                            <p style="font-size:12px; color:#777;">${escaparHTML(producto.fecha || "")}</p>
                        </div>

                        <div class="acciones-historial-producto" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;">
                            <button type="button" class="btn-calcular" data-accion-historial="editar" data-producto-id="${escaparHTML(producto.id)}">EDITAR PRODUCTO</button>
                            <button type="button" class="btn-calcular" data-accion-historial="descargar" data-producto-id="${escaparHTML(producto.id)}">DESCARGAR FICHA PDF</button>
                            <button type="button" class="btn-calcular" data-accion-historial="compartir" data-producto-id="${escaparHTML(producto.id)}">COMPARTIR POR WHATSAPP</button>
                            <button type="button" class="btn-calcular" data-accion-historial="publicidad" data-producto-id="${escaparHTML(producto.id)}">GENERAR PUBLICIDAD</button>
                        </div>

                        <button type="button" class="btn-eliminar" data-indice="${indice}">ELIMINAR PRODUCTO</button>
                    </div>
                </div>
            `;
        })
    );

    lista.innerHTML = registros.join("");
    filtrarHistorialProductos();

    lista.querySelectorAll(".btn-toggle-historial").forEach(boton => {
        boton.addEventListener("click", () => {
            const detalles = boton.nextElementSibling;
            const expandido = boton.getAttribute("aria-expanded") === "true";
            boton.setAttribute("aria-expanded", String(!expandido));
            detalles.hidden = expandido;
            boton.textContent = expandido ? "Ver más" : "Ver menos";
        });
    });
    // ACTIVAR BOTONES PARA ELIMINAR REGISTROS
    lista.querySelectorAll(".btn-eliminar").forEach(boton => {

        boton.addEventListener("click", () => {
            eliminarRegistro(Number(boton.dataset.indice));
        });

    });

    lista.querySelectorAll("[data-accion-historial]").forEach(boton => {
        boton.addEventListener("click", () => {
            const id = boton.dataset.productoId;
            const accion = boton.dataset.accionHistorial;
            if (accion === "editar") cargarProductoHistorial(id);
            if (accion === "descargar") descargarFichaProductoHistorial(id);
            if (accion === "compartir") compartirProductoHistorial(id);
            if (accion === "publicidad") generarPublicidadProductoHistorial(id);
        });
    });

}

function botonesVerHistorial() {
    ["btnVerHistorialUSD", "btnVerHistorialCRC", "btnVerHistorialUSA"].forEach(id => {
        document.getElementById(id)?.addEventListener("click", () => {
            cambiarSeccion("historial");
            mostrarHistorial();
        });
    });
}


function eliminarRegistro(indice) {

    if (!confirm("¿Deseas eliminar este producto del historial?")) {
        return;
    }

    historial.splice(indice, 1);

    guardarHistorial();
    mostrarHistorial();

}


function limpiarHistorial() {

    if (!confirm("¿Deseas eliminar todo el historial?")) {
        return;
    }

    historial = [];

    guardarHistorial();
    mostrarHistorial();

}

async function guardarProductoCalculado(modalidad) {
    const producto = productosCalculadosPendientes[modalidad];
    if (!producto) {
        alert("Primero calculá el precio del producto.");
        return;
    }

    const indiceExistente = historial.findIndex(item => item.id === producto.id);
    if (indiceExistente >= 0) historial[indiceExistente] = producto;
    else historial.unshift(producto);

    guardarHistorial();
    try {
        if (imagenesProducto[modalidad]) await guardarImagenHistorial(producto.id, imagenesProducto[modalidad]);
        else if (productoEnEdicionHistorialId) await eliminarImagenHistorial(producto.id);
    } catch (error) {
        console.error("No se pudo guardar la imagen del producto:", error);
    }

    const eraEdicion = indiceExistente >= 0;
    productoEnEdicionHistorialId = null;
    productosCalculadosPendientes[modalidad] = null;
    const boton = document.getElementById(`btnGuardarProducto${modalidad}`);
    if (boton) {
        boton.textContent = "PRODUCTO GUARDADO";
        boton.disabled = true;
    }
    await mostrarHistorial();
    alert(eraEdicion ? "El producto guardado se actualizó correctamente." : "El producto se guardó en el historial.");
}

function compartirProductoHistorial(id) {
    const producto = historial.find(item => item.id === id);
    if (!producto) return alert("No se encontró el producto del historial.");
    const descuento = Number(producto.porcentajeDescuento) || 0;
    const precioNormal = Number(producto.precioFinal) || 0;
    const precioFinal = Number(producto.precioACobrar ?? (descuento > 0 ? producto.precioConDescuento : precioNormal)) || precioNormal;
    compartirWhatsApp(
        producto.nombre,
        precioFinal,
        precioNormal,
        descuento,
        Number(producto.montoDescuento) || 0
    );
}

async function descargarFichaProductoHistorial(id) {
    const producto = historial.find(item => item.id === id);
    if (!producto) return alert("No se encontró el producto del historial.");
    if (!window.jspdf?.jsPDF) return alert("No se encuentra cargada la librería PDF.");

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    registrarFuentePDF(pdf);
    const margen = 18;
    const ancho = pdf.internal.pageSize.getWidth();
    const moneda = valor => "₡" + Number(valor || 0).toLocaleString("es-CR");
    pdf.setFillColor(23, 59, 103);
    pdf.rect(0, 0, ancho, 32, "F");
    pdf.setFont("DejaVuSans", "bold");
    pdf.setFontSize(18);
    pdf.setTextColor(255, 255, 255);
    pdf.text("SOLUCIONES SEGURA", margen, 15);
    pdf.setFontSize(11);
    pdf.text("FICHA DE PRODUCTO", margen, 24);

    let y = 43;
    pdf.setTextColor(23, 59, 103);
    pdf.setFontSize(15);
    pdf.text(String(producto.nombre || "Producto"), margen, y);
    y += 8;
    pdf.setFont("DejaVuSans", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(55, 65, 80);
    pdf.text("Modalidad: " + (producto.modalidad || "USD"), margen, y);
    pdf.text("Fecha: " + String(producto.fecha || ""), margen, y + 6);

    try {
        const imagen = await obtenerImagenHistorial(producto.id);
        if (imagen) {
            const formato = imagen.startsWith("data:image/png") ? "PNG" : "JPEG";
            pdf.addImage(imagen, formato, ancho - margen - 48, 40, 48, 42, undefined, "FAST");
        }
    } catch (error) {
        console.warn("No se pudo incorporar la imagen a la ficha:", error);
    }

    const filas = [
        ["Precio normal", moneda(producto.precioFinal)],
        ["Descuento", `${Number(producto.porcentajeDescuento) || 0}% · ${moneda(producto.montoDescuento)}`],
        ["Precio final", moneda(producto.precioACobrar ?? (producto.porcentajeDescuento > 0 ? producto.precioConDescuento : producto.precioFinal))],
        ["Costo total", moneda(producto.costoTotal)],
        ["Ganancia", moneda(producto.utilidad)]
    ];
    if (producto.modalidad === "USD") {
        filas.push(["Precio proveedor", "$" + Number(producto.dolares || 0).toFixed(2)]);
        filas.push(["Tipo de cambio", moneda(producto.cambio)]);
    } else if (producto.modalidad === "CRC") {
        filas.push(["Precio proveedor", moneda(producto.precioProveedorCRC)]);
    } else if (producto.modalidad === "USA") {
        filas.push(["Precio de compra", "$" + Number(producto.precioCompraUSD || 0).toFixed(2)]);
        filas.push(["Peso", Number(producto.peso || 0) + " lb"]);
        filas.push(["Tipo de cambio", moneda(producto.cambio)]);
    }

    pdf.autoTable({
        startY: 88,
        margin: { left: margen, right: margen },
        body: filas,
        theme: "grid",
        styles: { font: "DejaVuSans", fontSize: 10, cellPadding: 4, textColor: [55, 65, 80] },
        columnStyles: { 0: { cellWidth: 65, fontStyle: "bold", fillColor: [235, 241, 248] }, 1: { cellWidth: "auto" } }
    });
    let cierreY = pdf.lastAutoTable.finalY + 7;
    if (cierreY + 19 + 21 > pdf.internal.pageSize.getHeight() - 5) {
        pdf.addPage();
        cierreY = 14;
    }
    cierreY = agregarMetodosPagoPDF(pdf, margen, cierreY, ancho - margen * 2, true) + 3;
    agregarCierreClientePDF(pdf, margen, cierreY, ancho - margen * 2, true);
    const nombreSeguro = String(producto.nombre || "producto").replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]+/g, "_");
    pdf.save(`Soluciones-Segura-Ficha-${nombreSeguro}.pdf`);
}

async function cargarProductoHistorial(id) {
    const producto = historial.find(item => item.id === id);
    if (!producto) return alert("No se encontró el producto del historial.");
    const modalidad = producto.modalidad || "USD";
    const mapaModalidad = { USD: "dolares", CRC: "colones", USA: "usa" };
    cambiarSeccion("calculadora");
    cambiarModalidad(mapaModalidad[modalidad], false);
    productoEnEdicionHistorialId = producto.id;
    productosCalculadosPendientes[modalidad] = null;

    const poner = (idCampo, valor) => {
        const campo = document.getElementById(idCampo);
        if (campo && valor !== undefined && valor !== null) campo.value = valor;
    };
    if (modalidad === "USD") {
        poner("nombreProducto", producto.nombre); poner("precioUSD", producto.dolares);
        poner("tipoCambio", producto.cambio); poner("configImpuesto", producto.porcentajeImpuesto ?? 13);
        poner("envio", producto.envio); poner("ganancia", producto.porcentaje); poner("descuento", producto.porcentajeDescuento);
    } else if (modalidad === "CRC") {
        poner("nombreProductoCRC", producto.nombre); poner("precioCRC", producto.precioProveedorCRC);
        poner("envioCRC", producto.envio); poner("gananciaCRC", producto.porcentaje); poner("descuentoCRC", producto.porcentajeDescuento);
    } else {
        poner("nombreProductoUSA", producto.nombre); poner("precioUSA", producto.precioCompraUSD);
        poner("pesoUSA", producto.peso); poner("tarifaLibraUSA", producto.tarifaLibraUSD);
        poner("cambioUSA", producto.cambio); poner("envioLocalUSA", producto.envio);
        poner("gananciaUSA", producto.porcentaje); poner("descuentoUSA", producto.porcentajeDescuento);
    }

    try {
        const imagen = await obtenerImagenHistorial(producto.id);
        imagenesProducto[modalidad] = imagen || null;
        const vista = document.getElementById(`vistaImagen${modalidad}`);
        const contenido = document.getElementById(`contenidoImagen${modalidad}`);
        if (vista && contenido) {
            vista.src = imagen || "";
            vista.style.display = imagen ? "block" : "none";
            contenido.style.display = imagen ? "none" : "block";
        }
    } catch (error) {
        console.warn("No se pudo recuperar la imagen del producto:", error);
    }

    if (modalidad === "USD") calcularPrecio();
    else if (modalidad === "CRC") calcularPrecioCRC();
    else calcularPrecioUSA();
    const botonGuardar = document.getElementById(`btnGuardarProducto${modalidad}`);
    if (botonGuardar) {
        botonGuardar.textContent = "ACTUALIZAR PRODUCTO GUARDADO";
        botonGuardar.disabled = false;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function generarPublicidadProductoHistorial(id) {
    const producto = historial.find(item => item.id === id);
    if (!producto) return alert("No se encontró el producto del historial.");
    await cargarProductoHistorial(id);
    document.getElementById(`btnGenerarPublicidad${producto.modalidad || "USD"}`)?.click();
}


// ==========================================
// 5. CALCULADORA DE PRECIOS
// ==========================================

// DATOS PARA GENERAR PUBLICIDAD
let datosPublicidadUSD = null;

function calcularPrecio() {

    const nombre = nombreProducto.value.trim();

    const dolares = Number(precioUSD.value);
    const cambio = Number(tipoCambio.value);
    const costoEnvio = Number(envio.value);
    const porcentaje = Number(ganancia.value);
    const porcentajeDescuento = Number(descuento.value);
    const porcentajeImpuesto = Number(
        document.getElementById("configImpuesto").value
    );


    // VALIDACIONES

    // VALIDACIONES

if (
    nombre === "" ||
    precioUSD.value.trim() === "" ||
    tipoCambio.value.trim() === "" ||
    envio.value.trim() === "" ||
    ganancia.value.trim() === "" ||
    descuento.value.trim() === "" ||
    porcentajeDescuento < 0 ||
    porcentajeDescuento > 100
) {

    resultado.innerHTML = `
        <p style="color:#dc2626;">
            Completa todos los campos, incluido el nombre del producto.
        </p>
    `;

    return;
}


    if (
        !Number.isFinite(dolares) ||
        !Number.isFinite(cambio) ||
        !Number.isFinite(costoEnvio) ||
        !Number.isFinite(porcentaje) ||
        !Number.isFinite(porcentajeImpuesto) ||
        !Number.isFinite(porcentajeDescuento) ||
        dolares <= 0 ||
        cambio <= 0 ||
        costoEnvio < 0 ||
        porcentaje < 0 ||
        porcentajeImpuesto < 0
    ) {

        resultado.innerHTML = `
            <p style="color:#dc2626;">
                Verifica los valores ingresados.
            </p>
        `;

        return;
    }


    // 1. IMPUESTO

    const impuesto = dolares * (porcentajeImpuesto / 100);

    const precioConImpuesto = dolares + impuesto;


    // 2. CONVERSIÓN A COLONES

    const precioEnColones = precioConImpuesto * cambio;


    // 3. COSTO DE ENVÍO

    const costoTotal = precioEnColones + costoEnvio;


    // 4. GANANCIA

    const utilidad = costoTotal * (porcentaje / 100);


    // 5. PRECIO FINAL

    const precioSinRedondear = costoTotal + utilidad;


    // 6. PRECIO NORMAL REDONDEADO A ₡100

const precioFinal = Math.round(precioSinRedondear / 100) * 100;


// 7. CÁLCULO DEL DESCUENTO

const montoDescuento = precioFinal * (porcentajeDescuento / 100);

const precioConDescuento = precioFinal - montoDescuento;


    const producto = {
        id: productoEnEdicionHistorialId || Date.now().toString() + Math.random().toString(16).slice(2),
        modalidad: "USD",
        nombre: nombre,
        dolares: dolares,
        cambio: cambio,
        porcentajeImpuesto: porcentajeImpuesto,
        impuesto: impuesto,
        precioConImpuesto: precioConImpuesto,
        precioEnColones: precioEnColones,
        envio: costoEnvio,
        costoTotal: costoTotal,
        porcentaje: porcentaje,
        utilidad: utilidad,
        precioSinRedondear: precioSinRedondear,
        precioFinal: precioFinal,
        porcentajeDescuento: porcentajeDescuento,
        montoDescuento: montoDescuento,
        precioConDescuento: precioConDescuento,
        tieneDescuento: porcentajeDescuento > 0,
        fecha: new Date().toLocaleString("es-CR")

    };
    productosCalculadosPendientes.USD = producto;


    // 8. MOSTRAR RESULTADO

    resultado.innerHTML = `

        <h3 style="color:#173b67; margin-bottom:18px;">
            RESULTADO DEL CÁLCULO
        </h3>

        <div style="text-align:left; line-height:2;">

            <p>
                Producto:
                <strong>${escaparHTML(nombre)}</strong>
            </p>

            <p>
                Precio del proveedor:
                <strong>$${dolares.toFixed(2)}</strong>
            </p>

            <p>
                Impuesto (${porcentajeImpuesto}%):
                <strong>$${impuesto.toFixed(2)}</strong>
            </p>

            <p>
                Precio con impuesto:
                <strong>$${precioConImpuesto.toFixed(2)}</strong>
            </p>

            <p>
                Conversión a colones:
                <strong>${formatoColones(precioEnColones)}</strong>
            </p>

            <p>
                Costo de envío:
                <strong>${formatoColones(costoEnvio)}</strong>
            </p>

            <hr style="margin:12px 0;">

            <p>
                Costo total:
                <strong>${formatoColones(costoTotal)}</strong>
            </p>

            <p>
                Ganancia (${porcentaje}%):
                <strong>${formatoColones(utilidad)}</strong>
            </p>

        </div>


        <div style="
    background:#173b67;
    color:white;
    padding:20px;
    border-radius:10px;
    margin-top:20px;
">

    <p style="font-size:13px;">
        PRECIO NORMAL DE VENTA
    </p>

    <h2 style="font-size:30px; margin-top:8px;">
        ${formatoColones(precioFinal)}
    </h2>

    ${
        porcentajeDescuento > 0
        ? `
            <hr style="margin:15px 0; border-color:#ffffff55;">

            <p style="font-size:14px;">
                Descuento aplicado: ${porcentajeDescuento}%
            </p>

            <p style="font-size:14px;">
                Ahorro: ${formatoColones(montoDescuento)}
            </p>

            <p style="font-size:13px; margin-top:15px;">
                PRECIO FINAL CON DESCUENTO
            </p>

            <h2 style="font-size:32px; margin-top:8px; color:#a7f3d0;">
                ${formatoColones(precioConDescuento)}
            </h2>
        `
        : `
            <p style="font-size:12px; margin-top:8px;">
                Precio redondeado a ₡100
            </p>
        `
    }

</div>

<button type="button" id="btnGuardarProductoUSD" class="btn-calcular">
    ${productoEnEdicionHistorialId ? "ACTUALIZAR PRODUCTO GUARDADO" : "GUARDAR PRODUCTO EN EL HISTORIAL"}
</button>

<button
    type="button"
    id="btnAgregarDocumentoUSD"
    style="
        width:100%;
        padding:13px;
        margin-top:15px;
        background:#173b67;
        color:white;
        border:none;
        border-radius:8px;
        cursor:pointer;
        font-weight:bold;
    "
>
    + AGREGAR AL DOCUMENTO
</button>

        <button
            type="button"
            id="btnCopiarPrecio"
            style="
                width:100%;
                padding:13px;
                margin-top:15px;
                background:#285b91;
                color:white;
                border:none;
                border-radius:8px;
                cursor:pointer;
                font-weight:bold;
            "
        >
            COPIAR PRECIO FINAL
        </button>


        <button
            type="button"
            id="btnCompartirWhatsApp"
            style="
                width:100%;
                padding:13px;
                margin-top:10px;
                background:#187a45;
                color:white;
                border:none;
                border-radius:8px;
                cursor:pointer;
                font-weight:bold;
            "
        >
            COMPARTIR POR WHATSAPP
        </button>

    `;

    document.getElementById("btnGuardarProductoUSD")
        .addEventListener("click", () => guardarProductoCalculado("USD"));

    // Mostrar botón para generar publicidad
    document.getElementById("btnGenerarPublicidadUSD").style.display = "block";

    // PRECIO QUE SE COBRARÁ AL CLIENTE

const precioACobrar = porcentajeDescuento > 0
    ? precioConDescuento
    : precioFinal;

    // Guardar información para la publicidad
datosPublicidadUSD = {
    nombre: nombre,
    precioFinal: precioFinal,
    porcentajeDescuento: porcentajeDescuento,
    montoDescuento: montoDescuento,
    precioACobrar: precioACobrar,
    imagen: imagenesProducto.USD
};

document.getElementById("btnAgregarDocumentoUSD")
    .addEventListener("click", () => {

        agregarProductoDocumento(
    nombre,
    "USD",
    precioACobrar,
    imagenesProducto.USD,
    precioFinal,
    porcentajeDescuento,
    montoDescuento
);

}); // ESTE CIERRE ES EL QUE FALTA

    // Activar botones del resultado

    document.getElementById("btnCopiarPrecio")
    .addEventListener("click", () => {

        copiarPrecio(precioACobrar);

    });


    document.getElementById("btnCompartirWhatsApp")
    .addEventListener("click", () => {

        compartirWhatsApp(
            nombre,
            precioACobrar,
            precioFinal,
            porcentajeDescuento,
            montoDescuento
        );

    });

}


 // ==========================================
 // CALCULADORA PROVEEDOR EN COLONES
 // ==========================================

// DATOS PARA GENERAR PUBLICIDAD - PROVEEDOR CRC
let datosPublicidadCRC = null;

// DATOS PARA GENERAR PUBLICIDAD - IMPORTACIONES USA
let datosPublicidadUSA = null;

function calcularPrecioCRC() {

    const nombre = nombreProductoCRC.value.trim();
    const precio = Number(precioCRC.value);
    const envio = Number(envioCRC.value);
    
    // La ganancia vacía se interpreta como 0%
    const ganancia = gananciaCRC.value.trim() === ""
        ? 0
        : Number(gananciaCRC.value);

    const descuento = descuentoCRC.value.trim() === ""
        ? 0
        : Number(descuentoCRC.value);

    // VALIDACIONES

    if (
        nombre === "" ||
        precioCRC.value.trim() === "" ||
        envioCRC.value.trim() === "" ||
        !Number.isFinite(precio) ||
        !Number.isFinite(envio) ||
        !Number.isFinite(ganancia) ||
        !Number.isFinite(descuento) ||
        precio <= 0 ||
        envio < 0 ||
        ganancia < 0 ||
        descuento < 0 ||
        descuento > 100
    ) {

        resultadoCRC.innerHTML = `
            <p style="color:#dc2626;">
                Verifica los datos ingresados. La ganancia puede ser 0%.
            </p>
        `;
        return;
    }

    // 1. COSTO TOTAL
    // El precio del proveedor ya incluye IVA.

    const costoTotal = precio + envio;

    // 2. GANANCIA

    const utilidad = costoTotal * (ganancia / 100);

    // 3. PRECIO NORMAL

    const precioSinRedondear = costoTotal + utilidad;

    const precioFinal = Math.round(precioSinRedondear / 100) * 100;

    // 4. DESCUENTO

    const montoDescuento = precioFinal * (descuento / 100);

    const precioConDescuento = precioFinal - montoDescuento;

    // 5. PRECIO A COBRAR

    const precioACobrar = descuento > 0
        ? precioConDescuento
        : precioFinal;

// GUARDAR DATOS PARA GENERAR PUBLICIDAD
datosPublicidadCRC = {
    nombre: nombre,
    precioFinal: precioFinal,
    porcentajeDescuento: descuento,
    montoDescuento: montoDescuento,
    precioACobrar: precioACobrar,
    imagen: imagenesProducto.CRC
};

const productoHistorialCRC = {
    id: productoEnEdicionHistorialId || Date.now().toString() + Math.random().toString(16).slice(2),
    modalidad: "CRC",
    nombre: nombre,
    precioProveedorCRC: precio,
    envio: envio,
    costoTotal: costoTotal,
    porcentaje: ganancia,
    utilidad: utilidad,
    precioSinRedondear: precioSinRedondear,
    precioFinal: precioFinal,
    porcentajeDescuento: descuento,
    montoDescuento: montoDescuento,
    precioConDescuento: precioConDescuento,
    precioACobrar: precioACobrar,
    fecha: new Date().toISOString()
};
productosCalculadosPendientes.CRC = productoHistorialCRC;

 // MOSTRAR BOTÓN GENERAR PUBLICIDAD CRC
document.getElementById("btnGenerarPublicidadCRC").style.display = "block";

    // 6. MOSTRAR RESULTADO

    resultadoCRC.innerHTML = `

        <h3 style="color:#173b67; margin-bottom:18px;">
            RESULTADO DEL CÁLCULO
        </h3>

        <div style="text-align:left; line-height:2;">

            <p>
                Producto:
                <strong>${escaparHTML(nombre)}</strong>
            </p>

            <p>
                Precio del proveedor:
                <strong>${formatoColones(precio)}</strong>
            </p>

            <p>
                Envío:
                <strong>${formatoColones(envio)}</strong>
            </p>

            <p>
                Costo total:
                <strong>${formatoColones(costoTotal)}</strong>
            </p>

            <p>
                Ganancia (${ganancia}%):
                <strong>${formatoColones(utilidad)}</strong>
            </p>

        </div>

        <div style="
            background:#173b67;
            color:white;
            padding:20px;
            border-radius:10px;
            margin-top:20px;
        ">

            <p>PRECIO NORMAL DE VENTA</p>

            <h2 style="font-size:30px; margin-top:8px;">
                ${formatoColones(precioFinal)}
            </h2>

            ${
                descuento > 0
                ? `
                    <hr style="margin:15px 0; border-color:#ffffff55;">

                    <p>Descuento aplicado: ${descuento}%</p>

                    <p>Ahorro: ${formatoColones(montoDescuento)}</p>

                    <p style="margin-top:15px;">
                        PRECIO FINAL CON DESCUENTO
                    </p>

                    <h2 style="font-size:30px; color:#a7f3d0;">
                        ${formatoColones(precioConDescuento)}
                    </h2>
                `
                : ""
            }

        </div>

<button type="button" id="btnGuardarProductoCRC" class="btn-calcular">
    ${productoEnEdicionHistorialId ? "ACTUALIZAR PRODUCTO GUARDADO" : "GUARDAR PRODUCTO EN EL HISTORIAL"}
</button>

<button
    type="button"
    id="btnAgregarDocumentoCRC"
    style="
        width:100%;
        padding:13px;
        margin-top:15px;
        background:#173b67;
        color:white;
        border:none;
        border-radius:8px;
        cursor:pointer;
        font-weight:bold;
    "
>
    + AGREGAR AL DOCUMENTO
</button>

        <button
            type="button"
            id="btnCopiarPrecioCRC"
            style="
                width:100%;
                padding:13px;
                margin-top:15px;
                background:#285b91;
                color:white;
                border:none;
                border-radius:8px;
                cursor:pointer;
                font-weight:bold;
            "
        >
            COPIAR PRECIO FINAL
        </button>

        <button
            type="button"
            id="btnWhatsAppCRC"
            style="
                width:100%;
                padding:13px;
                margin-top:10px;
                background:#25D366;
                color:white;
                border:none;
                border-radius:8px;
                cursor:pointer;
                font-weight:bold;
            "
        >
            COMPARTIR POR WHATSAPP
        </button>
    `;

document.getElementById("btnGuardarProductoCRC")
    .addEventListener("click", () => guardarProductoCalculado("CRC"));

document.getElementById("btnAgregarDocumentoCRC")
    .addEventListener("click", () => {

        agregarProductoDocumento(
    nombre,
    "CRC",
    precioACobrar,
    imagenesProducto.CRC,
    precioFinal,
    descuento,
    montoDescuento
);

});

    document.getElementById("btnCopiarPrecioCRC")
        .addEventListener("click", () => {
            copiarPrecio(precioACobrar);
        });
    document.getElementById("btnWhatsAppCRC")
        .addEventListener("click", () => {

            let mensaje = `Hola, te compartimos la información del producto:

Producto: ${nombre}

Precio normal: ${formatoColones(precioFinal)}`;

            if (descuento > 0) {
                mensaje += `

Descuento: ${descuento}%
Ahorro: ${formatoColones(montoDescuento)}
Precio final con descuento: ${formatoColones(precioConDescuento)}`;
            }

            mensaje += `

Gracias por preferir Soluciones Segura.
Mantenimiento Confiable y Tecnología al Mejor Precio.`;

            const url = "https://wa.me/?text=" + encodeURIComponent(mensaje);

            window.open(url, "_blank");

        });

}


function calcularPrecioUSA() {

    const nombre = nombreProductoUSA.value.trim();
    const precio = Number(precioUSA.value);
    const peso = Number(pesoUSA.value);
    const tarifa = Number(tarifaLibraUSA.value);
    const cambio = Number(cambioUSA.value);
    const envio = Number(envioLocalUSA.value);

    // La ganancia y el descuento pueden ser 0%

    const ganancia = gananciaUSA.value.trim() === ""
        ? 0
        : Number(gananciaUSA.value);

    const descuento = descuentoUSA.value.trim() === ""
        ? 0
        : Number(descuentoUSA.value);

    // VALIDACIONES

    if (
        nombre === "" ||
        precioUSA.value.trim() === "" ||
        pesoUSA.value.trim() === "" ||
        tarifaLibraUSA.value.trim() === "" ||
        cambioUSA.value.trim() === "" ||
        envioLocalUSA.value.trim() === "" ||
        !Number.isFinite(precio) ||
        !Number.isFinite(peso) ||
        !Number.isFinite(tarifa) ||
        !Number.isFinite(cambio) ||
        !Number.isFinite(envio) ||
        !Number.isFinite(ganancia) ||
        !Number.isFinite(descuento) ||
        precio <= 0 ||
        peso <= 0 ||
        tarifa <= 0 ||
        cambio <= 0 ||
        envio < 0 ||
        ganancia < 0 ||
        descuento < 0 ||
        descuento > 100
    ) {

        resultadoUSA.innerHTML = `
            <p style="color:#dc2626;">
                Verifica los datos ingresados.
                La ganancia puede ser 0%.
            </p>
        `;

        return;
    }

    // 1. COSTO DEL CASILLERO EN DÓLARES

    const costoCasilleroUSD = peso * tarifa;

    // 2. COSTO TOTAL EN DÓLARES

    const costoTotalUSD = precio + costoCasilleroUSD;

    // 3. CONVERSIÓN A COLONES

    const costoCompraCRC = costoTotalUSD * cambio;

    // 4. SUMAR ENVÍO LOCAL

    const costoTotal = costoCompraCRC + envio;

    // 5. GANANCIA

    const utilidad = costoTotal * (ganancia / 100);

    // 6. PRECIO NORMAL

    const precioSinRedondear = costoTotal + utilidad;

    const precioFinal = Math.round(precioSinRedondear / 100) * 100;

    // 7. DESCUENTO

    const montoDescuento = precioFinal * (descuento / 100);

    const precioConDescuento = precioFinal - montoDescuento;

    // 8. PRECIO A COBRAR

    const precioACobrar = descuento > 0
        ? precioConDescuento
        : precioFinal;

const productoHistorialUSA = {
    id: productoEnEdicionHistorialId || Date.now().toString() + Math.random().toString(16).slice(2),
    modalidad: "USA",
    nombre: nombre,
    precioCompraUSD: precio,
    peso: peso,
    tarifaLibraUSD: tarifa,
    costoCasilleroUSD: costoCasilleroUSD,
    costoTotalUSD: costoTotalUSD,
    cambio: cambio,
    costoCompraCRC: costoCompraCRC,
    envio: envio,
    costoTotal: costoTotal,
    porcentaje: ganancia,
    utilidad: utilidad,
    precioSinRedondear: precioSinRedondear,
    precioFinal: precioFinal,
    porcentajeDescuento: descuento,
    montoDescuento: montoDescuento,
    precioConDescuento: precioConDescuento,
    precioACobrar: precioACobrar,
    fecha: new Date().toLocaleString("es-CR")
};
productosCalculadosPendientes.USA = productoHistorialUSA;

// GUARDAR DATOS PARA GENERAR PUBLICIDAD USA
datosPublicidadUSA = {
    nombre: nombre,
    precioFinal: precioFinal,
    porcentajeDescuento: descuento,
    montoDescuento: montoDescuento,
    precioACobrar: precioACobrar,
    imagen: imagenesProducto.USA
};

 
    // 9. MOSTRAR RESULTADO

    resultadoUSA.innerHTML = `

        <h3 style="color:#173b67; margin-bottom:18px;">
            RESULTADO DEL CÁLCULO
        </h3>

        <div style="text-align:left; line-height:2;">

            <p>
                Producto:
                <strong>${escaparHTML(nombre)}</strong>
            </p>

            <p>
                Precio de compra:
                <strong>$${precio.toFixed(2)}</strong>
            </p>

            <p>
                Peso:
                <strong>${peso} lb</strong>
            </p>

            <p>
                Tarifa por libra:
                <strong>$${tarifa.toFixed(2)}</strong>
            </p>

            <p>
                Costo del casillero:
                <strong>$${costoCasilleroUSD.toFixed(2)}</strong>
            </p>

            <p>
                Costo total en dólares:
                <strong>$${costoTotalUSD.toFixed(2)}</strong>
            </p>

            <p>
                Tipo de cambio:
                <strong>${formatoColones(cambio)}</strong>
            </p>

            <p>
                Compra convertida a colones:
                <strong>${formatoColones(costoCompraCRC)}</strong>
            </p>

            <p>
                Envío local:
                <strong>${formatoColones(envio)}</strong>
            </p>

            <p>
                Costo total:
                <strong>${formatoColones(costoTotal)}</strong>
            </p>

            <p>
                Ganancia (${ganancia}%):
                <strong>${formatoColones(utilidad)}</strong>
            </p>

        </div>

        <div style="
            background:#173b67;
            color:white;
            padding:20px;
            border-radius:10px;
            margin-top:20px;
        ">

            <p>PRECIO NORMAL DE VENTA</p>

            <h2 style="font-size:30px; margin-top:8px;">
                ${formatoColones(precioFinal)}
            </h2>

            ${
                descuento > 0
                ? `
                    <hr style="margin:15px 0; border-color:#ffffff55;">

                    <p>Descuento aplicado: ${descuento}%</p>

                    <p>Ahorro: ${formatoColones(montoDescuento)}</p>

                    <p style="margin-top:15px;">
                        PRECIO FINAL CON DESCUENTO
                    </p>

                    <h2 style="font-size:30px; color:#a7f3d0;">
                        ${formatoColones(precioConDescuento)}
                    </h2>
                `
                : ""
            }

       
        </div>

<button type="button" id="btnGuardarProductoUSA" class="btn-calcular">
    ${productoEnEdicionHistorialId ? "ACTUALIZAR PRODUCTO GUARDADO" : "GUARDAR PRODUCTO EN EL HISTORIAL"}
</button>

<button
    type="button"
    id="btnAgregarDocumentoUSA"
    style="
        width:100%;
        padding:13px;
        margin-top:15px;
        background:#173b67;
        color:white;
        border:none;
        border-radius:8px;
        cursor:pointer;
        font-weight:bold;
    "
>
    + AGREGAR AL DOCUMENTO
</button>

        <button
            type="button"
            id="btnCopiarPrecioUSA"
            style="
                width:100%;
                padding:13px;
                margin-top:15px;
                background:#285b91;
                color:white;
                border:none;
                border-radius:8px;
                cursor:pointer;
                font-weight:bold;
            "
        >
            COPIAR PRECIO FINAL
        </button>

        <button
            type="button"
            id="btnWhatsAppUSA"
            style="
                width:100%;
                padding:13px;
                margin-top:10px;
                background:#25D366;
                color:white;
                border:none;
                border-radius:8px;
                cursor:pointer;
                font-weight:bold;
            "
        >
            COMPARTIR POR WHATSAPP
        </button>

    `;

document.getElementById("btnGuardarProductoUSA")
    .addEventListener("click", () => guardarProductoCalculado("USA"));


    // MOSTRAR BOTÓN GENERAR PUBLICIDAD USA
    document.getElementById("btnGenerarPublicidadUSA").style.display = "block";

    // ACTIVAR BOTÓN COPIAR PRECIO
    document.getElementById("btnCopiarPrecioUSA")
        .addEventListener("click", () => {
            copiarPrecio(precioACobrar);
        });

// ACTIVAR BOTÓN AGREGAR AL DOCUMENTO
document.getElementById("btnAgregarDocumentoUSA")
    .addEventListener("click", () => {

        agregarProductoDocumento(
    nombre,
    "USA",
    precioACobrar,
    imagenesProducto.USA,
    precioFinal,
    descuento,
    montoDescuento
);

});

    // ACTIVAR BOTÓN WHATSAPP
    document.getElementById("btnWhatsAppUSA")
        .addEventListener("click", () => {

            let mensaje = `Hola, te compartimos la información del producto:

Producto: ${nombre}

Precio normal: ${formatoColones(precioFinal)}`;

            if (descuento > 0) {
                mensaje += `

Descuento: ${descuento}%
Ahorro: ${formatoColones(montoDescuento)}
Precio final con descuento: ${formatoColones(precioConDescuento)}`;
            }

            mensaje += `

Gracias por preferir Soluciones Segura.
Mantenimiento Confiable y Tecnología al Mejor Precio.`;

            const url = "https://wa.me/?text=" + encodeURIComponent(mensaje);

            window.open(url, "_blank");

        });
}
// ==========================================
// 6. COPIAR PRECIO
// ==========================================

async function copiarPrecio(precio) {

    const texto = `Precio de venta: ${formatoColones(precio)}`;

    try {

        if (navigator.clipboard && window.isSecureContext) {

            await navigator.clipboard.writeText(texto);

        } else {

            const temporal = document.createElement("textarea");

            temporal.value = texto;
            temporal.style.position = "fixed";
            temporal.style.opacity = "0";

            document.body.appendChild(temporal);

            temporal.select();

            const copiado = document.execCommand("copy");

            temporal.remove();

            if (!copiado) {
                throw new Error("No se pudo copiar");
            }

        }

        alert("¡Precio copiado correctamente!");

    } catch (error) {

        alert("No se pudo copiar el precio. Puedes copiarlo manualmente.");

    }

}


// ==========================================
// COMPARTIR ARCHIVOS Y TEXTO POR WHATSAPP
// Fallback compatible con navegadores de escritorio
// ==========================================
function crearVentanaWhatsApp(texto) {
    const url = "https://wa.me/?text=" + encodeURIComponent(texto || "Hola, te comparto un documento de Soluciones Segura.");
    const ventana = window.open("about:blank", "_blank");
    if (ventana) ventana.location.href = url;
    else window.location.href = url;
    return ventana;
}

function descargarArchivo(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// ==========================================
// 7. COMPARTIR POR WHATSAPP
// ==========================================

// ==========================================
// COMPARTIR POR WHATSAPP
// ==========================================

function compartirWhatsApp(
    nombre,
    precio,
    precioNormal,
    porcentajeDescuento,
    montoDescuento
) {

    let mensaje = `Hola, te comparto el precio de ${nombre}.\n\n`;

    if (porcentajeDescuento > 0) {

        mensaje +=
            `Precio normal: ${formatoColones(precioNormal)}\n` +
            `Descuento aplicado: ${porcentajeDescuento}%\n` +
            `Ahorro: ${formatoColones(montoDescuento)}\n` +
            `PRECIO FINAL CON DESCUENTO: ${formatoColones(precio)}\n\n`;

    } else {

        mensaje +=
            `Precio final: ${formatoColones(precio)}\n\n`;

    }

    mensaje +=
        `Soluciones Segura\n` +
        `Mantenimiento Confiable y Tecnología al Mejor Precio.`;

    const url = "https://wa.me/?text=" + encodeURIComponent(mensaje);

    window.open(url, "_blank", "noopener,noreferrer");

}


// ==========================================
// 8. ACTIVAR CALCULADORA
// ==========================================

btnCalcular.addEventListener("click", calcularPrecio);
btnCalcularCRC.addEventListener("click", calcularPrecioCRC);
btnCalcularUSA.addEventListener("click", calcularPrecioUSA);

// ==========================================
// 9. NAVEGACIÓN ENTRE SECCIONES
// ==========================================

const botonesNav = document.querySelectorAll(".nav-item");

const secciones = {
    calculadora: document.getElementById("seccion-calculadora"),
    recepcion: document.getElementById("seccion-recepcion"),
    encomiendas: document.getElementById("seccion-encomiendas"),
    garantia: document.getElementById("seccion-garantia"),
    historial: document.getElementById("seccion-historial"),
    documentos: document.getElementById("seccion-documentos"),
    configuracion: document.getElementById("seccion-configuracion")
};

function cambiarSeccion(nombre) {

    if (!secciones[nombre]) {
        console.error("Sección no encontrada:", nombre);
        return;
    }

    Object.entries(secciones).forEach(([clave, elemento]) => {

        if (elemento) {
            elemento.style.display =
                clave === nombre ? "block" : "none";
        }

    });

    botonesNav.forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === nombre
        );

    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

botonesNav.forEach(boton => {

    boton.addEventListener("click", () => {
        cambiarSeccion(boton.dataset.seccion);
    });

});

botonesVerHistorial();

// ==========================================
// 10. SELECCIÓN DE MODALIDADES
// ==========================================

const botonesModalidad = document.querySelectorAll(".btn-modalidad");

const formulariosModalidad = {
    dolares: document.getElementById("formulario-dolares"),
    colones: document.getElementById("formulario-colones"),
    usa: document.getElementById("formulario-usa"),
    servicios: document.getElementById("formulario-servicios")
};

function limpiarFormularioModalidad(nombre) {
    const formulario = formulariosModalidad[nombre];
    if (!formulario) return;

    const modalidadProducto = { dolares: "USD", colones: "CRC", usa: "USA" }[nombre];
    if (modalidadProducto) {
        productoEnEdicionHistorialId = null;
        productosCalculadosPendientes[modalidadProducto] = null;
    }

    formulario.querySelectorAll("input, textarea, select").forEach(campo => {
        if (campo instanceof HTMLInputElement && campo.type === "file") {
            campo.value = "";
        } else if (campo instanceof HTMLSelectElement) {
            campo.selectedIndex = 0;
        } else {
            campo.value = campo.defaultValue || "";
        }
    });

    const resultadoId = {
        dolares: "resultado",
        colones: "resultadoCRC",
        usa: "resultadoUSA",
        servicios: "resultadoServicio"
    }[nombre];
    const resultado = document.getElementById(resultadoId);
    if (resultado) {
        resultado.innerHTML = nombre === "servicios"
            ? "<p>El total del servicio aparecerá aquí.</p>"
            : "<p>El precio de venta aparecerá aquí.</p>";
    }

    const claveImagen = {
        dolares: "USD",
        colones: "CRC",
        usa: "USA"
    }[nombre];

    if (claveImagen) {
        imagenesProducto[claveImagen] = null;

        const vista = document.getElementById(`vistaImagen${claveImagen}`);
        const contenido = document.getElementById(`contenidoImagen${claveImagen}`);
        const archivo = document.getElementById(`archivoImagen${claveImagen}`);
        if (vista) {
            vista.removeAttribute("src");
            vista.style.display = "none";
        }
        if (contenido) contenido.style.display = "block";
        if (archivo) archivo.value = "";

        const botonPublicidad = document.getElementById(`btnGenerarPublicidad${claveImagen}`);
        if (botonPublicidad) botonPublicidad.style.display = "none";

        const publicidadAnterior = document.getElementById(`vistaPublicidad${claveImagen}`);
        if (publicidadAnterior) publicidadAnterior.remove();
    }

    if (nombre === "servicios") {
        numeroServicioEnEdicion = null;
        numeroRecepcionServicioSeleccionada = null;
        reiniciarLineasServicio();
        const recepcionSeleccionada = document.getElementById("recepcionSeleccionadaServicio");
        if (recepcionSeleccionada) {
            recepcionSeleccionada.textContent = "No se ha seleccionado ninguna boleta de recepción.";
        }
    }

    // Reaplicar tipos de cambio, tarifas, envío y márgenes de configuración.
    if (nombre === "dolares" || nombre === "usa") {
        cargarConfiguracion();
    }
}

function cambiarModalidad(nombre, limpiar = true) {

    if (!formulariosModalidad[nombre]) {
        console.error("Modalidad no encontrada:", nombre);
        return;
    }

    if (limpiar) {
        limpiarFormularioModalidad(nombre);
    }

    Object.entries(formulariosModalidad).forEach(([clave, formulario]) => {

        if (formulario) {
            formulario.style.display =
                clave === nombre ? "block" : "none";
        }

    });

    botonesModalidad.forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.modalidad === nombre
        );

    });

}

botonesModalidad.forEach(boton => {

    boton.addEventListener("click", () => {
        cambiarModalidad(boton.dataset.modalidad);
    });

});

cambiarModalidad("dolares", false);

// ==========================================
// 10. INICIALIZAR APLICACIÓN
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    cargarConfiguracion();

    mostrarHistorial();
    document.getElementById("buscarHistorialProductos")
        ?.addEventListener("input", filtrarHistorialProductos);

    // PLANTILLAS DE OBSERVACIONES
    const selectorObservaciones = document.getElementById("plantillaObservaciones");
    const campoObservaciones = document.getElementById("docObservaciones");

    if (selectorObservaciones && campoObservaciones) {

        selectorObservaciones.addEventListener("change", function() {

            if (this.value !== "") {
                campoObservaciones.value = this.value;
            }

        });

    }


    document
        .getElementById("btnLimpiarHistorial")
        .addEventListener("click", limpiarHistorial);


    document
        .getElementById("btnGuardarConfig")
        .addEventListener("click", guardarConfiguracion);


    cambiarSeccion("calculadora");

});

// ==========================================
// 12. GESTIÓN DE IMÁGENES DE PRODUCTOS
// ==========================================


const imagenesProducto = {
    USD: null,
    CRC: null,
    USA: null
};

function configurarImagenProducto(modalidad) {

    const zona = document.getElementById(`zonaImagen${modalidad}`);
    const contenido = document.getElementById(`contenidoImagen${modalidad}`);
    const vista = document.getElementById(`vistaImagen${modalidad}`);
    const archivo = document.getElementById(`archivoImagen${modalidad}`);
    const btnSeleccionar = document.getElementById(`btnSeleccionarImagen${modalidad}`);
    const btnEliminar = document.getElementById(`btnEliminarImagen${modalidad}`);

    if (!zona || !contenido || !vista || !archivo || !btnSeleccionar || !btnEliminar) {
        return;
    }

    function mostrarImagen(file) {

        if (!file || !file.type.startsWith("image/")) {
            alert("Seleccioná un archivo de imagen válido.");
            return;
        }

        const lector = new FileReader();

        lector.onload = function(evento) {

            imagenesProducto[modalidad] = evento.target.result;

            vista.src = evento.target.result;
            vista.style.display = "block";
            contenido.style.display = "none";

        };

        lector.readAsDataURL(file);
    }

    // SELECCIONAR IMAGEN

    btnSeleccionar.addEventListener("click", () => {
        archivo.click();
    });

    
    archivo.addEventListener("change", () => {

        if (archivo.files.length > 0) {
            mostrarImagen(archivo.files[0]);
        }

    });

    // PEGAR IMAGEN DESDE EL PORTAPAPELES

zona.addEventListener("click", () => {
    zona.focus();
});

zona.addEventListener("paste", (evento) => {

    evento.preventDefault();

    const portapapeles = evento.clipboardData;

    if (!portapapeles) {
        alert("No se pudo acceder al portapapeles.");
        return;
    }

    // Revisar archivos del portapapeles
    const archivos = Array.from(portapapeles.files || []);

    let imagen = archivos.find(archivo =>
        archivo.type.startsWith("image/")
    );

    // Si no hay archivos, revisar los elementos
    if (!imagen && portapapeles.items) {

        for (const elemento of portapapeles.items) {

            if (elemento.type.startsWith("image/")) {
                imagen = elemento.getAsFile();
                break;
            }

        }

    }

    if (imagen) {
        mostrarImagen(imagen);
    } else {
        alert("El portapapeles no contiene una imagen compatible.");
    }

});

    // ELIMINAR IMAGEN

    btnEliminar.addEventListener("click", () => {

        imagenesProducto[modalidad] = null;

        vista.src = "";
        vista.style.display = "none";
        contenido.style.display = "block";

        archivo.value = "";

    });

}

// ACTIVAR IMAGEN DE PROVEEDOR USD

configurarImagenProducto("USD");
// BOTÓN GENERAR PUBLICIDAD - PROVEEDOR USD
document.getElementById("btnGenerarPublicidadUSD")
.addEventListener("click", async () => {

    try {
        await generarPublicidadUSD();
    } catch (error) {
        console.error("Error al generar publicidad:", error);
        alert("No se pudo generar la publicidad. Verifica el logo y la fotografía.");
    }

});
configurarImagenProducto("CRC");
// BOTÓN GENERAR PUBLICIDAD - PROVEEDOR CRC
document.getElementById("btnGenerarPublicidadCRC")
.addEventListener("click", async () => {

    try {
        await generarPublicidadCRC();
    } catch (error) {
        console.error("Error al generar publicidad CRC:", error);
        alert("No se pudo generar la publicidad. Verifica el logo y la fotografía.");
    }

});
configurarImagenProducto("USA");
// BOTÓN GENERAR PUBLICIDAD - IMPORTACIONES USA
document.getElementById("btnGenerarPublicidadUSA")
.addEventListener("click", async () => {
    try {
        await generarPublicidadUSA();
    } catch (error) {
        console.error("Error al generar publicidad USA:", error);
        alert("No se pudo generar la publicidad. Verifica el logo y la fotografía.");
    }
});
// ==========================================
// GENERADOR DE PUBLICIDAD - DISEÑO UNIFICADO
// Soluciones Segura | USD, CRC e importaciones USA
// ==========================================

function cargarImagenPublicidad(src) {
    return new Promise((resolve, reject) => {
        const imagen = new Image();
        imagen.onload = () => resolve(imagen);
        imagen.onerror = () => reject(new Error("No se pudo cargar una imagen de la publicidad."));
        imagen.src = src;
    });
}

// Elimina únicamente el fondo blanco/gris muy claro conectado a los bordes.
// Conserva las zonas blancas internas del producto que no tocan los bordes.
function prepararFotoPublicidad(imagen) {
    const lienzo = document.createElement("canvas");
    lienzo.width = imagen.naturalWidth || imagen.width;
    lienzo.height = imagen.naturalHeight || imagen.height;
    const contexto = lienzo.getContext("2d", { willReadFrequently: true });
    contexto.drawImage(imagen, 0, 0);

    const ancho = lienzo.width, alto = lienzo.height;
    const datos = contexto.getImageData(0, 0, ancho, alto);
    const pixeles = datos.data;
    const visitados = new Uint8Array(ancho * alto);
    const cola = new Int32Array(ancho * alto);
    let inicio = 0, fin = 0;

    const esFondoClaro = (indice) => {
        const pos = indice * 4;
        const r = pixeles[pos], g = pixeles[pos + 1], b = pixeles[pos + 2];
        return Math.min(r, g, b) >= 220 && (Math.max(r, g, b) - Math.min(r, g, b)) <= 28;
    };
    const agregar = (indice) => {
        if (!visitados[indice] && esFondoClaro(indice)) {
            visitados[indice] = 1;
            cola[fin++] = indice;
        }
    };

    for (let x = 0; x < ancho; x++) {
        agregar(x); agregar((alto - 1) * ancho + x);
    }
    for (let y = 0; y < alto; y++) {
        agregar(y * ancho); agregar(y * ancho + ancho - 1);
    }
    while (inicio < fin) {
        const indice = cola[inicio++];
        const x = indice % ancho, y = (indice / ancho) | 0;
        if (x > 0) agregar(indice - 1);
        if (x < ancho - 1) agregar(indice + 1);
        if (y > 0) agregar(indice - ancho);
        if (y < alto - 1) agregar(indice + ancho);
    }
    for (let i = 0; i < fin; i++) {
        const pos = cola[i] * 4;
        const claridad = Math.min(pixeles[pos], pixeles[pos + 1], pixeles[pos + 2]);
        pixeles[pos + 3] = Math.max(0, Math.min(255, Math.round((245 - claridad) * 10.2)));
    }
    contexto.putImageData(datos, 0, 0);
    return lienzo;
}

function dibujarCajaRedondeada(ctx, x, y, ancho, alto, radio, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, ancho, alto, radio);
    ctx.fillStyle = color;
    ctx.fill();
}

function dibujarNombreProducto(ctx, nombre) {
    const texto = String(nombre || "Producto").trim();
    const anchoMaximo = 900;
    let lineas = [];
    let tamanoFuente = 48;

    for (let tamano = 48; tamano >= 30; tamano -= 1) {
        ctx.font = `800 ${tamano}px Arial`;
        const palabras = texto.split(/\s+/);
        const resultado = [];
        let linea = "";

        for (const palabra of palabras) {
            const prueba = linea ? `${linea} ${palabra}` : palabra;
            if (ctx.measureText(prueba).width <= anchoMaximo || !linea) {
                linea = prueba;
            } else {
                resultado.push(linea);
                linea = palabra;
            }
        }
        if (linea) resultado.push(linea);
        lineas = resultado;
        tamanoFuente = tamano;
        if (lineas.length <= 2) break;
    }

    ctx.font = `800 ${tamanoFuente}px Arial`;
    if (lineas.length > 2) {
        let segunda = lineas.slice(1).join(" ");
        while (segunda && ctx.measureText(`${segunda}…`).width > anchoMaximo) {
            segunda = segunda.slice(0, -1);
        }
        lineas = [lineas[0], `${segunda.trim()}…`];
    }

    ctx.fillStyle = "#102b4e";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    if (lineas.length === 1) {
        ctx.fillText(lineas[0], 540, 405);
    } else {
        ctx.fillText(lineas[0], 540, 385);
        ctx.fillText(lineas[1], 540, 430);
    }
}

async function generarPublicidadUnificada(datos, modulo) {
    if (!datos || !datos.imagen) {
        alert("Primero calcula el precio y agrega una fotografía.");
        return;
    }

    try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 1080;
        canvas.height = 1350;

        // Fondo corporativo azul profundo con acento tecnológico.
        const fondo = ctx.createLinearGradient(0, 0, 1080, 1350);
        fondo.addColorStop(0, "#102f55");
        fondo.addColorStop(0.55, "#0b1d34");
        fondo.addColorStop(1, "#071525");
        ctx.fillStyle = fondo;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Panel principal y detalle superior.
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,.22)";
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 12;
        dibujarCajaRedondeada(ctx, 42, 42, 996, 1266, 38, "#ffffff");
        ctx.restore();
        dibujarCajaRedondeada(ctx, 42, 42, 996, 15, 8, "#1598e8");

        // Logo de la marca.
        const logo = await cargarImagenPublicidad("logo.png");
        const logoEscala = Math.min(790 / logo.width, 225 / logo.height);
        const logoAncho = logo.width * logoEscala;
        const logoAlto = logo.height * logoEscala;
        ctx.drawImage(logo, (1080 - logoAncho) / 2, 65 + (225 - logoAlto) / 2, logoAncho, logoAlto);

        // Etiqueta de categoría: el contenedor se ajusta al texto completo.
        const textoCategoria = "TECNOLOGÍA  •  CALIDAD  •  PRECIO JUSTO";
        ctx.font = "bold 20px Arial";
        const anchoCategoria = Math.min(850, Math.ceil(ctx.measureText(textoCategoria).width + 56));
        dibujarCajaRedondeada(ctx, (1080 - anchoCategoria) / 2, 302, anchoCategoria, 42, 21, "#e8f4fc");
        ctx.fillStyle = "#1478bd";
        ctx.textAlign = "center";
        ctx.fillText(textoCategoria, 540, 330);
        dibujarNombreProducto(ctx, datos.nombre);

        // Fotografía dentro de un marco limpio, manteniendo su proporción.
        ctx.save();
        ctx.shadowColor = "rgba(16,43,78,.12)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 5;
        dibujarCajaRedondeada(ctx, 105, 455, 870, 455, 26, "#f5f8fb");
        ctx.restore();
        const fotoOriginal = await cargarImagenPublicidad(datos.imagen);
        const foto = prepararFotoPublicidad(fotoOriginal);
        const escala = Math.min(850 / foto.width, 430 / foto.height);
        const fotoAncho = foto.width * escala;
        const fotoAlto = foto.height * escala;
        ctx.drawImage(foto, (1080 - fotoAncho) / 2, 480 + (405 - fotoAlto) / 2, fotoAncho, fotoAlto);

        // Separador visual.
        ctx.fillStyle = "#e5edf5";
        ctx.fillRect(130, 935, 820, 2);
        ctx.textAlign = "center";

        const tieneDescuento = Number(datos.porcentajeDescuento) > 0;
        if (tieneDescuento) {
            ctx.fillStyle = "#64748b";
            ctx.font = "bold 25px Arial";
            ctx.fillText("PRECIO REGULAR", 540, 985);
            ctx.fillStyle = "#64748b";
            ctx.font = "bold 46px Arial";
            ctx.fillText(formatoColones(datos.precioFinal), 540, 1035);

            dibujarCajaRedondeada(ctx, 330, 1055, 420, 55, 27, "#fff0f0");
            ctx.fillStyle = "#d52d36";
            ctx.font = "bold 32px Arial";
            ctx.fillText(`${datos.porcentajeDescuento}% DE DESCUENTO`, 540, 1092);

            ctx.fillStyle = "#16834a";
            ctx.font = "bold 24px Arial";
            ctx.fillText(`AHORRÁS ${formatoColones(datos.montoDescuento)}`, 540, 1140);

            ctx.fillStyle = "#102f55";
            ctx.font = "bold 27px Arial";
            ctx.fillText("PRECIO ESPECIAL", 540, 1180);
            dibujarCajaRedondeada(ctx, 245, 1192, 590, 78, 22, "#eaf5fc");
            ctx.fillStyle = "#075b9b";
            ctx.font = "800 62px Arial";
            ctx.fillText(formatoColones(datos.precioACobrar), 540, 1250);
        } else {
            ctx.fillStyle = "#64748b";
            ctx.font = "bold 29px Arial";
            ctx.fillText("PRECIO FINAL", 540, 1065);
            dibujarCajaRedondeada(ctx, 225, 1085, 630, 112, 25, "#eaf5fc");
            ctx.fillStyle = "#075b9b";
            ctx.font = "800 78px Arial";
            ctx.fillText(formatoColones(datos.precioACobrar), 540, 1165);
        }

        // Pie de marca.
        ctx.fillStyle = "#52677d";
        ctx.font = "bold 22px Arial";
        ctx.fillText("Mantenimiento Confiable y Tecnología al Mejor Precio", 540, 1300);

        const imagenGenerada = canvas.toDataURL("image/png");
        const zonaId = `vistaPublicidad${modulo}`;
        let zona = document.getElementById(zonaId);
        if (!zona) {
            zona = document.createElement("div");
            zona.id = zonaId;
            const boton = document.getElementById(`btnGenerarPublicidad${modulo}`);
            if (!boton) throw new Error("No se encontró el botón para mostrar la publicidad.");
            boton.insertAdjacentElement("afterend", zona);
        }

        const nombreArchivo = `Publicidad-Soluciones-Segura-${modulo}.png`;
        zona.innerHTML = `
            <div class="publicidad-generada" style="margin:24px auto 0;max-width:560px;text-align:center;padding:20px;background:#f4f7fb;border:1px solid #dce6f0;border-radius:18px;box-shadow:0 8px 24px rgba(16,43,78,.08);">
                <h3 style="margin:0 0 16px;color:#102f55;font-size:1.15rem;">PUBLICIDAD GENERADA</h3>
                <img src="${imagenGenerada}" alt="Publicidad de ${String(datos.nombre || "producto").replace(/[<>]/g, "")}" style="display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,.12);">
                <a href="${imagenGenerada}" download="${nombreArchivo}" style="display:block;padding:15px;margin-top:16px;background:#126eae;color:#fff;border-radius:10px;text-decoration:none;font-weight:700;">DESCARGAR PUBLICIDAD</a>
                <button type="button" id="btnCompartirImagen${modulo}" style="width:100%;padding:15px;margin-top:10px;background:#16834a;color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer;">COMPARTIR IMAGEN POR WHATSAPP</button>
            </div>`;

        document.getElementById(`btnCompartirImagen${modulo}`).addEventListener("click", async () => {
            const botonCompartir = document.getElementById(`btnCompartirImagen${modulo}`);
            botonCompartir.disabled = true;
            const textoWhatsApp = `¡Conocé este producto de Soluciones Segura! ${datos.nombre || ""}`.trim();
            try {
                // Convertir el dataURL ya generado de forma síncrona. No usar toBlob()
                // ni ningún await antes de invocar navigator.share().
                const blob = dataURLaBlob(imagenGenerada);
                const archivo = new File([blob], nombreArchivo, { type: "image/png" });

                // En móviles y navegadores compatibles se comparte el archivo real.
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [archivo] })) {
                    // Compartir solo el archivo: algunos destinos de Web Share
                    // en Windows descartan files cuando también reciben text.
                    await navigator.share({ files: [archivo] });
                    return;
                }

                // En escritorio se descarga la imagen y se abre WhatsApp con el texto.
                // WhatsApp Web no permite adjuntar automáticamente archivos desde otra página.
                const urlTemporal = URL.createObjectURL(blob);
                const enlace = document.createElement("a");
                enlace.href = urlTemporal;
                enlace.download = nombreArchivo;
                document.body.appendChild(enlace);
                enlace.click();
                enlace.remove();
                const urlWhatsApp = `https://web.whatsapp.com/send?text=${encodeURIComponent(textoWhatsApp)}`;
                window.open(urlWhatsApp, "_blank");
                alert("La imagen se descargó y WhatsApp se abrió con el mensaje preparado. Adjuntá la imagen descargada en el chat.");
                setTimeout(() => URL.revokeObjectURL(urlTemporal), 60000);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Error al compartir publicidad:", error);
                    alert("No se pudo compartir automáticamente. Usá DESCARGAR PUBLICIDAD y adjuntá el archivo en WhatsApp.");
                }
            } finally {
                botonCompartir.disabled = false;
            }
        });
    } catch (error) {
        console.error(`Error al generar publicidad ${modulo}:`, error);
        alert("No se pudo generar la publicidad. Verifica que el logo y la fotografía estén disponibles.");
    }
}

// Se conservan los nombres de función que ya utiliza cada módulo y sus botones.
async function generarPublicidadUSD() {
    return generarPublicidadUnificada(datosPublicidadUSD, "USD");
}

async function generarPublicidadCRC() {
    return generarPublicidadUnificada(datosPublicidadCRC, "CRC");
}

async function generarPublicidadUSA() {
    return generarPublicidadUnificada(datosPublicidadUSA, "USA");
}


// ==========================================
// 11. REGISTRO PWA
// ==========================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./service-worker.js")

            .then(() => {

                console.log("PWA activada correctamente");

            })

            .catch(error => {

                console.error("Error PWA:", error);

            });

    });

}


// ==========================================
// DOCUMENTOS: GENERAR COTIZACIÓN
// ==========================================

function generarCotizacion() {

    if (productosDocumento.length === 0) {
        alert("Agregá al menos un producto para generar la cotización.");
        return;
    }

    const nombreCliente = document.getElementById("docNombreCliente").value.trim();
    const telefonoCliente = document.getElementById("docTelefonoCliente").value.trim();
    const garantia = document.getElementById("docGarantia").value.trim();
    const vigencia = Number(document.getElementById("docVigencia").value);
    const observaciones = document.getElementById("docObservaciones").value.trim();

    if (!nombreCliente) {
        alert("Ingresá el nombre del cliente.");
        return;
    }

    if (!Number.isFinite(vigencia) || vigencia < 1) {
        alert("Ingresá una vigencia válida para la cotización.");
        return;
    }

    // CONSEcutivo independiente de cotizaciones

    let consecutivo = Number(localStorage.getItem("consecutivoCotizacion")) || 0;
    const numeroDocumento = numeroCotizacionEnEdicion || (() => {
        consecutivo++;
        return "COT-" + String(consecutivo).padStart(4, "0");
    })();

    // Calcular fechas

    const fecha = new Date();
    const fechaVencimiento = new Date(fecha);
    fechaVencimiento.setDate(fechaVencimiento.getDate() + vigencia);

    const fechaTexto = fecha.toLocaleDateString("es-CR");
    const vencimientoTexto = fechaVencimiento.toLocaleDateString("es-CR");

    // Construir productos

    const filasProductos = productosDocumento.map((producto, indice) => {

        const subtotal = producto.precioUnitario * producto.cantidad;

        const descuentoHTML = producto.porcentajeDescuento > 0
            ? `
                <br><small>Precio normal: ${formatoColones(producto.precioNormal)}</small>
                <br><small>Descuento (${producto.porcentajeDescuento}%): -${formatoColones(producto.montoDescuento)}</small>
            `
            : "";

        return `
            <tr>
                <td>${indice + 1}</td>
                <td>${escaparHTML(producto.nombre)}${descuentoHTML}</td>
                <td>${producto.cantidad}</td>
                <td>${formatoColones(producto.precioUnitario)}</td>
                <td>${formatoColones(subtotal)}</td>
            </tr>
        `;
    }).join("");

    const total = productosDocumento.reduce(
        (suma, producto) =>
            suma + producto.precioUnitario * producto.cantidad,
        0
    );

    // Generar documento

    document.getElementById("contenidoDocumento").innerHTML = `
        <div style="font-family:Arial,sans-serif;color:#222;">

            <h2 style="color:#173b67;">SOLUCIONES SEGURA</h2>
            <p>Mantenimiento Confiable y Tecnología al Mejor Precio</p>

            <hr>

            <h2 style="text-align:center;">COTIZACIÓN</h2>

            <p><strong>Número:</strong> ${numeroDocumento}</p>
            <p><strong>Fecha:</strong> ${fechaTexto}</p>
            <p><strong>Válida hasta:</strong> ${vencimientoTexto}</p>

            <hr>

            <h3>Datos del cliente</h3>
            <p><strong>Nombre:</strong> ${escaparHTML(nombreCliente)}</p>
            <p><strong>Teléfono:</strong> ${escaparHTML(telefonoCliente)}</p>

            <h3>Detalle de productos</h3>

            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr>
                        <th style="border:1px solid #ccc;padding:7px;">#</th>
                        <th style="border:1px solid #ccc;padding:7px;">Producto</th>
                        <th style="border:1px solid #ccc;padding:7px;">Cant.</th>
                        <th style="border:1px solid #ccc;padding:7px;">Precio unitario</th>
                        <th style="border:1px solid #ccc;padding:7px;">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${filasProductos}
                </tbody>
            </table>

            <h2 style="text-align:right;color:#173b67;">
                TOTAL: ${formatoColones(total)}
            </h2>

            <hr>

            <p><strong>Garantía:</strong> ${escaparHTML(garantia)}</p>
            <p><strong>Observaciones:</strong> ${escaparHTML(observaciones)}</p>

            ${bloqueMetodosPagoHTML()}
            ${bloqueCierreClienteHTML()}

            <hr>

            <p style="text-align:center;font-size:12px;">
                Este documento es una cotización comercial interna.
                No constituye una factura electrónica tributaria.
            </p>

        </div>
    `;

    if (!numeroCotizacionEnEdicion) localStorage.setItem("consecutivoCotizacion", consecutivo);

    const historialCotizaciones = obtenerHistorialCotizacionesComerciales();
    const cotizacionActualizada = {
        numeroDocumento,
        fechaRegistro: historialCotizaciones.find(item => item.numeroDocumento === numeroDocumento)?.fechaRegistro || new Date().toISOString(),
        fechaActualizacion: new Date().toISOString(),
        cliente: nombreCliente,
        telefono: telefonoCliente,
        garantia,
        vigencia,
        observaciones,
        total,
        productos: productosDocumento.map(producto => ({ ...producto, imagen: null }))
    };
    const indiceCotizacion = historialCotizaciones.findIndex(item => item.numeroDocumento === numeroDocumento);
    if (indiceCotizacion >= 0) historialCotizaciones[indiceCotizacion] = cotizacionActualizada;
    else historialCotizaciones.push(cotizacionActualizada);
    guardarHistorialCotizacionesComerciales(historialCotizaciones);
    numeroCotizacionEnEdicion = null;

    document.getElementById("modalDocumento").style.display = "block";
}

// ACTIVAR BOTÓN DE COTIZACIÓN Y CERRAR VISTA PREVIA

document.getElementById("btnGenerarCotizacion")
    .addEventListener("click", generarCotizacion);

document.getElementById("btnCerrarDocumento")
    .addEventListener("click", () => {
        document.getElementById("modalDocumento").style.display = "none";
    });

   // ==========================================
// IMPRIMIR O GENERAR PDF SEGÚN DOCUMENTO
// ==========================================

document.getElementById("btnImprimirDocumento")
    .addEventListener("click", async () => {

        const contenido = document.getElementById("contenidoDocumento");

        if (!contenido || !contenido.innerText.trim()) {
            alert("Primero debés generar un documento.");
            return;
        }

        const texto = contenido.innerText;

        const coincidencia = texto.match(/(COT|VEN|CRE|SER|REC)-\d+/);

        if (!coincidencia) {
            alert("No se encontró el número del documento.");
            return;
        }

        // SERVICIOS TÉCNICOS: GENERAR PDF CON JSPDF

        if (coincidencia[1] === "REC") {
            await generarBoletaRecepcion(coincidencia[0], "imprimir");
            return;
        }

        if (coincidencia[1] === "SER") {

    const nombreCliente = texto.match(/Nombre:\s*([^\n]+)/);

    const cliente = nombreCliente
        ? nombreCliente[1].trim().replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]+/g, "_")
        : "Cliente";

    const tituloOriginal = document.title;

    document.title =
        "Soluciones-Segura-" + coincidencia[0] + "_" + cliente;

    window.addEventListener("afterprint", () => {
        document.title = tituloOriginal;
    }, { once: true });

    window.print();

    return;
}

        // COTIZACIONES Y VENTAS: CONSERVAR IMPRESIÓN ACTUAL

        const nombreCliente = texto.match(/Nombre:\s*([^\n]+)/);

        const cliente = nombreCliente
            ? nombreCliente[1].trim().replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]+/g, "_")
            : "Cliente";

        const nombreArchivo =
            "Soluciones-Segura-" + coincidencia[0] + "_" + cliente;

        const tituloOriginal = document.title;

        document.title = nombreArchivo;

        window.addEventListener("afterprint", () => {
            document.title = tituloOriginal;
        }, { once: true });

        window.print();

    });


 // ==========================================
 // DOCUMENTOS: GENERAR COMPROBANTE DE VENTA
 // ==========================================

function generarComprobanteVenta() {

    if (productosDocumento.length === 0) {
        alert("Agregá al menos un producto para generar el comprobante.");
        return;
    }

    const nombreCliente = document.getElementById("docNombreCliente").value.trim();
    const telefonoCliente = document.getElementById("docTelefonoCliente").value.trim();
    const garantia = document.getElementById("docGarantia").value.trim();
    const observaciones = document.getElementById("docObservaciones").value.trim();

    if (!nombreCliente) {
        alert("Ingresá el nombre del cliente.");
        return;
    }

    const total = productosDocumento.reduce(
        (suma, producto) =>
            suma + producto.precioUnitario * producto.cantidad,
        0
    );

    const recibido = total;
    const saldo = 0;
    const estadoPago = "CANCELADO";

    // CONSECUTIVO INDEPENDIENTE DE VENTAS

    let consecutivo = Number(localStorage.getItem("consecutivoVenta")) || 0;
    consecutivo++;

    const numeroDocumento = "VEN-" + String(consecutivo).padStart(4, "0");

    const fechaTexto = new Date().toLocaleDateString("es-CR");

    // CONSTRUIR PRODUCTOS

    const filasProductos = productosDocumento.map((producto, indice) => {

        const subtotal = producto.precioUnitario * producto.cantidad;

        const descuentoHTML = producto.porcentajeDescuento > 0
            ? `
                <br><small>Precio normal: ${formatoColones(producto.precioNormal)}</small>
                <br><small>Descuento (${producto.porcentajeDescuento}%): -${formatoColones(producto.montoDescuento)}</small>
            `
            : "";

        return `
            <tr>
                <td>${indice + 1}</td>
                <td>${escaparHTML(producto.nombre)}${descuentoHTML}</td>
                <td>${producto.cantidad}</td>
                <td>${formatoColones(producto.precioUnitario)}</td>
                <td>${formatoColones(subtotal)}</td>
            </tr>
        `;
    }).join("");

    // GENERAR COMPROBANTE

    document.getElementById("contenidoDocumento").innerHTML = `

        <div style="font-family:Arial,sans-serif;color:#222;">

            <h2 style="color:#173b67;">SOLUCIONES SEGURA</h2>
            <p>Mantenimiento Confiable y Tecnología al Mejor Precio</p>

            <hr>

            <h2 style="text-align:center;">COMPROBANTE DE VENTA DE CONTADO</h2>

            <p><strong>Número:</strong> ${numeroDocumento}</p>
            <p><strong>Fecha:</strong> ${fechaTexto}</p>

            <hr>

            <h3>Datos del cliente</h3>
            <p><strong>Nombre:</strong> ${escaparHTML(nombreCliente)}</p>
            <p><strong>Teléfono:</strong> ${escaparHTML(telefonoCliente)}</p>

            <h3>Detalle de productos</h3>

            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr>
                        <th style="border:1px solid #ccc;padding:7px;">#</th>
                        <th style="border:1px solid #ccc;padding:7px;">Producto</th>
                        <th style="border:1px solid #ccc;padding:7px;">Cant.</th>
                        <th style="border:1px solid #ccc;padding:7px;">Precio unitario</th>
                        <th style="border:1px solid #ccc;padding:7px;">Subtotal</th>
                    </tr>
                </thead>

                <tbody>
                    ${filasProductos}
                </tbody>
            </table>

            <h2 style="text-align:right;color:#173b67;">
                TOTAL: ${formatoColones(total)}
            </h2>

            <hr>

            <h3>Información del pago</h3>

            <p><strong>Monto recibido:</strong> ${formatoColones(recibido)}</p>
            <p><strong>Saldo pendiente:</strong> ${formatoColones(saldo)}</p>

            <h3 style="color:#173b67;">
                ESTADO: ${estadoPago}
            </h3>

            ${bloqueMetodosPagoHTML()}
            ${bloqueCierreClienteHTML()}

            <hr>

            <p><strong>Garantía:</strong> ${escaparHTML(garantia)}</p>
            <p><strong>Observaciones:</strong> ${escaparHTML(observaciones)}</p>

            <hr>

            <p style="text-align:center;font-size:12px;">
                Este documento es un comprobante comercial interno.
                No constituye una factura electrónica tributaria.
            </p>

        </div>
    `;

    localStorage.setItem("consecutivoVenta", consecutivo);

    document.getElementById("modalDocumento").style.display = "block";
}


// ACTIVAR BOTÓN DE COMPROBANTE DE VENTA

document.getElementById("btnGenerarVenta")
    .addEventListener("click", () => generarComprobanteVenta());

function generarComprobanteCredito() {
    if (!productosDocumento.length) {
        alert("Agregá al menos un producto para generar el comprobante de crédito.");
        return;
    }
    const cliente = document.getElementById("docNombreCliente").value.trim();
    const telefono = document.getElementById("docTelefonoCliente").value.trim();
    const garantia = document.getElementById("docGarantia").value;
    const observaciones = document.getElementById("docObservaciones").value.trim();
    const campoAbono = document.getElementById("docMontoRecibido");
    const abono = campoAbono.value.trim() === "" ? 0 : Number(campoAbono.value);
    if (!cliente) {
        alert("Ingresá el nombre del cliente.");
        return;
    }
    if (!Number.isFinite(abono) || abono < 0) {
        alert("Ingresá un monto de abono válido.");
        return;
    }

    const total = productosDocumento.reduce((suma, producto) =>
        suma + Number(producto.precioUnitario) * Number(producto.cantidad), 0);
    const historial = obtenerHistorialCreditosComerciales();
    const anterior = numeroCreditoEnEdicion
        ? historial.find(item => item.numeroDocumento === numeroCreditoEnEdicion)
        : null;
    if (numeroCreditoEnEdicion && !anterior) {
        alert("No se encontró el crédito seleccionado. Abrilo nuevamente desde el historial.");
        numeroCreditoEnEdicion = null;
        return;
    }
    const recibidoAnterior = Number(anterior?.recibido) || 0;
    const saldoAnterior = Math.max(0, (Number(anterior?.total) || total) - recibidoAnterior);
    const detalleActual = productosDocumento.map(producto => [
        producto.nombre,
        Number(producto.precioUnitario),
        Number(producto.cantidad)
    ]);
    const detalleAnterior = (anterior?.productos || []).map(producto => [
        producto.nombre,
        Number(producto.precioUnitario),
        Number(producto.cantidad)
    ]);
    if (anterior && (
        Math.abs(total - Number(anterior.total)) > 0.01 ||
        JSON.stringify(detalleActual) !== JSON.stringify(detalleAnterior)
    )) {
        alert("El total no puede cambiar al registrar un abono. Recuperá el crédito con sus productos originales.");
        return;
    }
    if (abono > saldoAnterior) {
        alert(`El abono supera el saldo pendiente de ${formatoColones(saldoAnterior)}.`);
        return;
    }

    let numeroDocumento = anterior?.numeroDocumento;
    let consecutivo = Number(localStorage.getItem("consecutivoCreditoComercial")) || 0;
    if (!anterior) {
        consecutivo++;
        numeroDocumento = "CRE-" + String(consecutivo).padStart(4, "0");
    }
    const recibido = recibidoAnterior + abono;
    const saldo = Math.max(0, total - recibido);
    const estado = saldo <= 0.01 ? "CANCELADO" : recibido > 0 ? "ABONO" : "PENDIENTE";
    const pagos = Array.isArray(anterior?.pagos) ? [...anterior.pagos] : [];
    if (abono > 0) pagos.push({ fecha: new Date().toISOString(), monto: abono });

    const registro = {
        numeroDocumento,
        fechaRegistro: anterior?.fechaRegistro || new Date().toISOString(),
        fechaActualizacion: new Date().toISOString(),
        cliente,
        telefono,
        garantia,
        observaciones,
        productos: productosDocumento.map(producto => ({ ...producto, imagen: null })),
        total,
        recibido,
        saldo,
        estado,
        pagos
    };
    const indice = historial.findIndex(item => item.numeroDocumento === numeroDocumento);
    if (indice >= 0) historial[indice] = registro;
    else historial.push(registro);
    guardarHistorialCreditosComerciales(historial);
    if (!anterior) localStorage.setItem("consecutivoCreditoComercial", consecutivo);
    numeroCreditoEnEdicion = numeroDocumento;

    const filas = registro.productos.map((producto, indiceProducto) => `
        <tr><td>${indiceProducto + 1}</td><td>${escaparHTML(producto.nombre)}</td>
        <td>${producto.cantidad}</td><td>${formatoColones(producto.precioUnitario)}</td>
        <td>${formatoColones(producto.precioUnitario * producto.cantidad)}</td></tr>`).join("");
    const movimientos = pagos.length
        ? pagos.map((pago, i) => `<p><strong>Abono ${i + 1}:</strong> ${formatoColones(pago.monto)} — ${new Date(pago.fecha).toLocaleDateString("es-CR")}</p>`).join("")
        : "<p>No se han registrado abonos.</p>";
    document.getElementById("contenidoDocumento").innerHTML = `
        <div style="font-family:Arial,sans-serif;color:#222;">
            <h2 style="color:#173b67;">SOLUCIONES SEGURA</h2>
            <p>Mantenimiento Confiable y Tecnología al Mejor Precio</p><hr>
            <h2 style="text-align:center;color:#173b67;">COMPROBANTE DE CRÉDITO</h2>
            <p><strong>Número:</strong> ${numeroDocumento}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleDateString("es-CR")}</p><hr>
            <h3>Datos del cliente</h3><p><strong>Nombre:</strong> ${escaparHTML(cliente)}</p>
            <p><strong>Teléfono:</strong> ${escaparHTML(telefono || "No indicado")}</p>
            <h3>Detalle de productos</h3><table style="width:100%;border-collapse:collapse;">
            <thead><tr><th>#</th><th>Producto</th><th>Cant.</th><th>Precio unitario</th><th>Subtotal</th></tr></thead>
            <tbody>${filas}</tbody></table>
            <h2 style="text-align:right;color:#173b67;">TOTAL: ${formatoColones(total)}</h2>
            <hr><h3>Información del pago</h3>
            <p><strong>Total abonado:</strong> ${formatoColones(recibido)}</p>
            <p><strong>Saldo pendiente:</strong> ${formatoColones(saldo)}</p>
            <h3 style="color:#173b67;">ESTADO: ${estado}</h3>
            <h3>Historial de abonos</h3>${movimientos}
            <p><strong>Garantía:</strong> ${escaparHTML(garantia)}</p>
            <p><strong>Observaciones:</strong> ${escaparHTML(observaciones || "Sin observaciones")}</p>
            ${bloqueMetodosPagoHTML()}
            ${bloqueCierreClienteHTML()}
            <hr><p style="text-align:center;font-size:12px;">Comprobante comercial interno; no constituye una factura electrónica tributaria.</p>
        </div>`;
    campoAbono.value = "0";
    actualizarResumenPagoDocumento();
    document.getElementById("modalDocumento").style.display = "block";
}

document.getElementById("btnGenerarCredito")
    .addEventListener("click", generarComprobanteCredito);

function mostrarHistorialDocumentosComerciales() {
    const cotizaciones = [...obtenerHistorialCotizacionesComerciales()].reverse();
    const creditos = [...obtenerHistorialCreditosComerciales()].reverse();
    const tarjeta = (registro, esCredito) => `
        <article style="border:1px solid #d5e0eb;border-radius:10px;padding:12px;margin:10px 0;">
            <strong>${escaparHTML(registro.numeroDocumento)}</strong> · ${escaparHTML(registro.cliente || "Sin cliente")}
            <p>Total: ${formatoColones(registro.total || 0)}${esCredito ? ` · Abonado: ${formatoColones(registro.recibido || 0)} · Saldo: ${formatoColones(registro.saldo || 0)} · ${escaparHTML(registro.estado || "PENDIENTE")}` : ""}</p>
            <button type="button" class="btn-calcular" data-ver-doc-comercial="${escaparHTML(registro.numeroDocumento)}" data-tipo-doc-comercial="${esCredito ? "credito" : "cotizacion"}">VER COMPROBANTE</button>
            <button type="button" class="btn-calcular" data-cargar-doc-comercial="${escaparHTML(registro.numeroDocumento)}" data-tipo-doc-comercial="${esCredito ? "credito" : "cotizacion"}">
                ${esCredito ? "RECUPERAR / REGISTRAR ABONO" : "CARGAR PARA EDITAR"}
            </button>
            <button type="button" class="btn-calcular" data-eliminar-doc-comercial="${escaparHTML(registro.numeroDocumento)}" data-tipo-doc-comercial="${esCredito ? "credito" : "cotizacion"}" style="background:#a52834;margin-top:8px;">ELIMINAR</button>
        </article>`;
    document.getElementById("contenidoDocumento").innerHTML = `
        <div style="padding:15px;">
            <h2>HISTORIAL DE COTIZACIONES Y CRÉDITOS</h2>
            <h3>Cotizaciones (${cotizaciones.length})</h3>
            ${cotizaciones.length ? cotizaciones.map(registro => tarjeta(registro, false)).join("") : "<p>No hay cotizaciones guardadas.</p>"}
            <hr><h3>Créditos (${creditos.length})</h3>
            ${creditos.length ? creditos.map(registro => tarjeta(registro, true)).join("") : "<p>No hay créditos guardados.</p>"}
        </div>`;
    document.getElementById("modalDocumento").style.display = "block";
    document.querySelectorAll("[data-cargar-doc-comercial]").forEach(boton => {
        boton.addEventListener("click", () => {
            cargarDocumentoComercialDesdeHistorial(boton.dataset.tipoDocComercial, boton.dataset.cargarDocComercial);
        });
    });
    document.querySelectorAll("[data-eliminar-doc-comercial]").forEach(boton => {
        boton.addEventListener("click", () => eliminarDocumentoComercialDesdeHistorial(boton.dataset.tipoDocComercial, boton.dataset.eliminarDocComercial));
    });
    document.querySelectorAll("[data-ver-doc-comercial]").forEach(boton => {
        boton.addEventListener("click", () => verDocumentoComercialDesdeHistorial(boton.dataset.tipoDocComercial, boton.dataset.verDocComercial));
    });
}

function verDocumentoComercialDesdeHistorial(tipo, numeroDocumento) {
    const registro = tipo === "credito"
        ? obtenerHistorialCreditosComerciales().find(item => item.numeroDocumento === numeroDocumento)
        : obtenerHistorialCotizacionesComerciales().find(item => item.numeroDocumento === numeroDocumento);
    if (!registro) return alert("No se encontró el documento seleccionado.");
    const filas = (registro.productos || []).map((producto, i) => `
        <tr><td style="border:1px solid #ccd6e0;padding:8px;">${i + 1}</td>
        <td style="border:1px solid #ccd6e0;padding:8px;">${escaparHTML(producto.nombre || "Producto")}</td>
        <td style="border:1px solid #ccd6e0;padding:8px;text-align:center;">${Number(producto.cantidad) || 1}</td>
        <td style="border:1px solid #ccd6e0;padding:8px;text-align:right;">${formatoColones(producto.precioUnitario || 0)}</td>
        <td style="border:1px solid #ccd6e0;padding:8px;text-align:right;">${formatoColones((Number(producto.precioUnitario) || 0) * (Number(producto.cantidad) || 1))}</td></tr>`).join("");
    const esCredito = tipo === "credito";
    document.getElementById("contenidoDocumento").innerHTML = `
        <div style="font-family:Arial,sans-serif;color:#26364a;padding:20px;">
            <h2 style="color:#173b67;">SOLUCIONES SEGURA</h2><p>Mantenimiento Confiable y Tecnología al Mejor Precio</p><hr>
            <h2 style="text-align:center;">${esCredito ? "COMPROBANTE DE CRÉDITO" : "COTIZACIÓN"}</h2>
            <p><b>Número:</b> ${escaparHTML(registro.numeroDocumento)} &nbsp; <b>Fecha:</b> ${new Date(registro.fechaRegistro || Date.now()).toLocaleDateString("es-CR")}</p>
            <p><b>Cliente:</b> ${escaparHTML(registro.cliente || "")}</p><p><b>Teléfono:</b> ${escaparHTML(registro.telefono || "No indicado")}</p>
            <table style="width:100%;border-collapse:collapse;margin:18px 0;"><thead><tr><th>#</th><th>Producto</th><th>Cant.</th><th>Precio unitario</th><th>Subtotal</th></tr></thead><tbody>${filas}</tbody></table>
            <h2 style="text-align:right;">TOTAL: ${formatoColones(registro.total || 0)}</h2>
            ${esCredito ? `<p><b>Abonado:</b> ${formatoColones(registro.recibido || 0)} &nbsp; <b>Saldo:</b> ${formatoColones(registro.saldo || 0)} &nbsp; <b>Estado:</b> ${escaparHTML(registro.estado || "PENDIENTE")}</p>` : `<p><b>Vigencia:</b> ${Number(registro.vigencia) || 0} días</p>`}
            <p><b>Garantía:</b> ${escaparHTML(registro.garantia || "")}</p><p><b>Observaciones:</b> ${escaparHTML(registro.observaciones || "")}</p>
        </div>
        <div style="text-align:center;"><button type="button" class="btn-calcular" id="btnVolverHistorialComercial">VOLVER AL HISTORIAL</button></div>`;
    document.getElementById("modalDocumento").style.display = "block";
    document.getElementById("btnVolverHistorialComercial").addEventListener("click", mostrarHistorialDocumentosComerciales);
}

function eliminarDocumentoComercialDesdeHistorial(tipo, numeroDocumento) {
    if (!confirm(`¿Eliminar ${numeroDocumento} del historial? Esta acción no se puede deshacer.`)) return;
    const obtener = tipo === "credito" ? obtenerHistorialCreditosComerciales : obtenerHistorialCotizacionesComerciales;
    const guardar = tipo === "credito" ? guardarHistorialCreditosComerciales : guardarHistorialCotizacionesComerciales;
    guardar(obtener().filter(item => item.numeroDocumento !== numeroDocumento));
    if (numeroCreditoEnEdicion === numeroDocumento) numeroCreditoEnEdicion = null;
    if (numeroCotizacionEnEdicion === numeroDocumento) numeroCotizacionEnEdicion = null;
    mostrarHistorialDocumentosComerciales();
}

function cargarDocumentoComercialDesdeHistorial(tipo, numeroDocumento) {
    const registro = tipo === "credito"
        ? obtenerHistorialCreditosComerciales().find(item => item.numeroDocumento === numeroDocumento)
        : obtenerHistorialCotizacionesComerciales().find(item => item.numeroDocumento === numeroDocumento);
    if (!registro) {
        alert("No se encontró el documento seleccionado.");
        return;
    }
    productosDocumento = (registro.productos || []).map(producto => ({
        ...producto,
        id: producto.id || Date.now().toString() + Math.random().toString(16).slice(2),
        imagen: null
    }));
    document.getElementById("docNombreCliente").value = registro.cliente || "";
    document.getElementById("docTelefonoCliente").value = registro.telefono || "";
    document.getElementById("docGarantia").value = registro.garantia || "1 mes";
    document.getElementById("docObservaciones").value = registro.observaciones || "";
    if (registro.vigencia) document.getElementById("docVigencia").value = registro.vigencia;
    numeroCreditoEnEdicion = tipo === "credito" ? registro.numeroDocumento : null;
    numeroCotizacionEnEdicion = tipo === "cotizacion" ? registro.numeroDocumento : null;
    document.getElementById("docMontoRecibido").value = "0";
    mostrarProductosDocumento();
    document.getElementById("modalDocumento").style.display = "none";
    document.getElementById("seccion-documentos").scrollIntoView({ behavior: "smooth", block: "start" });
    if (tipo === "credito") {
        alert(`Crédito ${numeroDocumento} cargado. Escribí el nuevo abono y confirmá para actualizar el historial y generar el comprobante.`);
    } else {
        alert(`Cotización ${numeroDocumento} cargada. Al generar la cotización se guardarán los cambios con el mismo número.`);
    }
}

document.getElementById("btnHistorialDocumentosComerciales")
    .addEventListener("click", mostrarHistorialDocumentosComerciales);


// ==========================================
// GENERADOR PDF Y COMPARTIR POR WHATSAPP
// SOLUCIONES SEGURA - jsPDF
// ==========================================

async function compartirDocumentoWhatsApp() {

    // No abrir ventanas antes de navigator.share(): preserva la activación del clic.

    // VERIFICAR DOCUMENTO

    if (!productosDocumento || productosDocumento.length === 0) {
        alert("Primero debés agregar productos al documento.");
        return;
    }

    const contenido = document.getElementById("contenidoDocumento");

    if (!contenido || !contenido.innerText.trim()) {
        alert("Primero debés generar la cotización o el comprobante.");
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("No se encuentra cargada la librería jsPDF.");
        return;
    }

    const { jsPDF } = window.jspdf;

    // IDENTIFICAR DOCUMENTO

    const textoDocumento = contenido.innerText;

    const coincidencia = textoDocumento.match(/(COT|VEN|CRE)-\d+/);

    if (!coincidencia) {
        alert("No se pudo identificar el número del documento.");
        return;
    }

    const numeroDocumento = coincidencia[0];

    const esCotizacion = numeroDocumento.startsWith("COT");
    const esCredito = numeroDocumento.startsWith("CRE");
    const creditoGuardado = esCredito
        ? obtenerHistorialCreditosComerciales().find(item => item.numeroDocumento === numeroDocumento)
        : null;
    if (esCredito && !creditoGuardado) {
        alert("No se encontró el crédito guardado para generar el PDF.");
        return;
    }
    const productosPDF = creditoGuardado?.productos || productosDocumento;
    const nombreClientePDF = creditoGuardado?.cliente || document.getElementById("docNombreCliente").value.trim();
    const telefonoPDF = creditoGuardado?.telefono || document.getElementById("docTelefonoCliente").value.trim();
    const garantiaPDF = creditoGuardado?.garantia || document.getElementById("docGarantia").value.trim();
    const observacionesPDF = creditoGuardado?.observaciones || document.getElementById("docObservaciones").value.trim();
    const tituloDocumento = esCredito
        ? "COMPROBANTE DE CRÉDITO"
        : esCotizacion
            ? "COTIZACIÓN"
            : "COMPROBANTE DE VENTA DE CONTADO";

    // DATOS DEL CLIENTE

    const nombreCliente = nombreClientePDF;
    const telefonoCliente = telefonoPDF;
    const garantia = garantiaPDF;
    const observaciones = observacionesPDF;

    if (!nombreCliente) {
        alert("No se encontró el nombre del cliente.");
        return;
    }

    // DATOS DEL DOCUMENTO

    const fecha = new Date().toLocaleDateString("es-CR");

    const vigencia = Number(
        document.getElementById("docVigencia").value
    );

    let fechaVencimiento = "";

    if (esCotizacion && Number.isFinite(vigencia) && vigencia > 0) {
        const vencimiento = new Date();
        vencimiento.setDate(vencimiento.getDate() + vigencia);
        fechaVencimiento = vencimiento.toLocaleDateString("es-CR");
    }

    // FORMATO MONETARIO

    const moneda = valor =>
        "₡" + Number(valor).toLocaleString("es-CR", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });

    // CALCULAR TOTAL

    const total = creditoGuardado?.total ?? productosPDF.reduce(
        (suma, producto) =>
            suma + producto.precioUnitario * producto.cantidad,
        0
    );

    // DATOS DE PAGO

    let recibido = 0;
    let saldo = 0;
    let estadoPago = "";

    if (esCredito) {
        recibido = Number(creditoGuardado.recibido) || 0;
        saldo = Number(creditoGuardado.saldo) || 0;
        estadoPago = creditoGuardado.estado || "PENDIENTE";
    } else if (!esCotizacion) {

        recibido = total;

        if (!Number.isFinite(recibido) || recibido < 0 || recibido > total) {
            alert("El monto recibido no es válido.");
            return;
        }

        saldo = total - recibido;

        estadoPago = recibido >= total
            ? "CANCELADO"
            : recibido > 0
                ? "ABONO"
                : "PENDIENTE";
    }

    try {

        // CREAR PDF A4

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });

        // Fuente precargada: no hacer await antes de compartir.
        registrarFuentePDF(pdf);

        const ancho = pdf.internal.pageSize.getWidth();
        const margen = 15;

        // ENCABEZADO

        pdf.setTextColor(23, 59, 103);
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(19);

        pdf.text("SOLUCIONES SEGURA", margen, 20);

        pdf.setTextColor(50, 50, 50);
        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(10);

        pdf.text(
            "Mantenimiento Confiable y Tecnología al Mejor Precio",
            margen,
            27
        );

        pdf.setDrawColor(160, 160, 160);
        pdf.line(margen, 31, ancho - margen, 31);

        // TÍTULO

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(16);
        pdf.setTextColor(23, 59, 103);

        pdf.text(
            tituloDocumento,
            ancho / 2,
            42,
            { align: "center" }
        );

        // INFORMACIÓN GENERAL

        pdf.setTextColor(40, 40, 40);
        pdf.setFontSize(10);
        pdf.setFont("DejaVuSans", "normal");

        let y = 52;

        pdf.text("Número: " + numeroDocumento, margen, y);
        y += 6;

        pdf.text("Fecha: " + fecha, margen, y);
        y += 6;

        if (esCotizacion) {
            pdf.text("Válida hasta: " + fechaVencimiento, margen, y);
            y += 6;
        }

        pdf.line(margen, y, ancho - margen, y);
        y += 8;

        // DATOS DEL CLIENTE

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(12);
        pdf.text("Datos del cliente", margen, y);

        y += 7;

        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(10);

        pdf.text("Nombre: " + nombreCliente, margen, y);
        y += 6;

        pdf.text("Teléfono: " + (telefonoCliente || "No indicado"), margen, y);
        y += 9;

        // TABLA DE PRODUCTOS

        const filas = productosPDF.map((producto, indice) => {

            let detalle = producto.nombre;

            if (producto.porcentajeDescuento > 0) {
                detalle +=
                    "\nPrecio normal: " + moneda(producto.precioNormal) +
                    "\nDescuento (" + producto.porcentajeDescuento +
                    "%): -" + moneda(producto.montoDescuento);
            }

            return [
                String(indice + 1),
                detalle,
                String(producto.cantidad),
                moneda(producto.precioUnitario),
                moneda(producto.precioUnitario * producto.cantidad)
            ];
        });

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(12);
        pdf.text("Detalle de productos", margen, y);

        y += 4;

        
pdf.autoTable({
    startY: y,
    margin: {
        left: margen,
        right: margen
    },
    head: [[
        "#",
        "Producto",
        "Cant.",
        "Precio unitario",
        "Subtotal"
    ]],
    body: filas,
    theme: "grid",
    tableWidth: "auto",
    styles: {
        font: "DejaVuSans",
        fontSize: 7.5,
        cellPadding: 1.5,
        minCellWidth: 0,
        textColor: [40, 40, 40],
        overflow: "linebreak",
        valign: "middle"
    },
    headStyles: {
        font: "DejaVuSans",
        fillColor: [23, 59, 103],
        textColor: [255, 255, 255],
        fontStyle: "bold"
    },
    columnStyles: {
    0: { cellWidth: 10, halign: "center" },
    1: { cellWidth: "auto" },
    2: { cellWidth: 15, halign: "center" },
    3: { cellWidth: 35, halign: "right" },
    4: { cellWidth: 35, halign: "right" }
}
});


        // TOTAL

        y = pdf.lastAutoTable.finalY + 10;

        if (y > 255) {
            pdf.addPage();
            y = 20;
        }

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(16);
        pdf.setTextColor(23, 59, 103);

        pdf.text(
            "TOTAL: " + moneda(total),
            ancho - margen,
            y,
            { align: "right" }
        );

        y += 12;

        // INFORMACIÓN DEL PAGO

        if (!esCotizacion) {

            pdf.setTextColor(40, 40, 40);
            pdf.setFontSize(11);

            pdf.text("Información del pago", margen, y);
            y += 7;

            pdf.setFont("DejaVuSans", "normal");
            pdf.setFontSize(10);

            pdf.text("Monto recibido: " + moneda(recibido), margen, y);
            y += 6;

            pdf.text("Saldo pendiente: " + moneda(saldo), margen, y);
            y += 7;

            pdf.setFont("DejaVuSans", "bold");
            pdf.setTextColor(23, 59, 103);

            pdf.text("ESTADO: " + estadoPago, margen, y);
            y += 10;

            if (esCredito) {
                const pagos = Array.isArray(creditoGuardado.pagos) ? creditoGuardado.pagos : [];
                pdf.setFont("DejaVuSans", "bold");
                pdf.setTextColor(40, 40, 40);
                pdf.text("Historial de abonos", margen, y);
                y += 5;
                pdf.autoTable({
                    startY: y,
                    margin: { left: margen, right: margen },
                    head: [["Movimiento", "Fecha", "Monto"]],
                    body: pagos.length
                        ? pagos.map((pago, indice) => ["Abono " + (indice + 1), new Date(pago.fecha).toLocaleDateString("es-CR"), moneda(pago.monto)])
                        : [["Sin abonos registrados", "-", moneda(0)]],
                    theme: "grid",
                    styles: { font: "DejaVuSans", fontSize: 8, cellPadding: 2 },
                    headStyles: { fillColor: [23, 59, 103], textColor: [255, 255, 255] }
                });
                y = pdf.lastAutoTable.finalY + 6;
            }
        }

        // GARANTÍA Y OBSERVACIONES

        if (y > 265) {
            pdf.addPage();
            y = 20;
        }

        pdf.setTextColor(40, 40, 40);
        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(10);

        pdf.text("Garantía: " + garantia, margen, y);
        y += 7;

        pdf.setFont("DejaVuSans", "bold");
        pdf.text("Observaciones:", margen, y);
        y += 6;

        pdf.setFont("DejaVuSans", "normal");

        const observacionesLineas = pdf.splitTextToSize(
            observaciones || "Sin observaciones.",
            ancho - margen * 2
        );

        pdf.text(observacionesLineas, margen, y);

        y += observacionesLineas.length * 5 + 10;

        // MÉTODOS DE PAGO Y AVISO COMERCIAL

        if (y + 45 > 278) {
            pdf.addPage();
            y = 20;
        }

        y = agregarMetodosPagoPDF(pdf, margen, y, ancho - margen * 2) + 7;

        pdf.setDrawColor(180, 180, 180);
        pdf.line(margen, y, ancho - margen, y);

        y += 7;

        pdf.setFontSize(8);
        pdf.setTextColor(90, 90, 90);

        const aviso = esCotizacion
            ? "Este documento es una cotización comercial interna. No constituye una factura electrónica tributaria."
            : "Este documento es un comprobante comercial interno. No constituye una factura electrónica tributaria.";

        const avisoLineas = pdf.splitTextToSize(aviso, ancho - margen * 2);
        pdf.text(
            avisoLineas,
            ancho / 2,
            y,
            { align: "center" }
        );
        const yCierreCliente = y + avisoLineas.length * 4 + 6;
        agregarCierreClientePDF(pdf, margen, yCierreCliente, ancho - margen * 2, true);

        // GENERAR ARCHIVO PDF

        const nombreArchivo =
            "Soluciones-Segura-" + numeroDocumento + ".pdf";

        const archivoPDF = pdf.output("blob");

        const archivo = new File(
            [archivoPDF],
            nombreArchivo,
            { type: "application/pdf" }
        );

        if (!archivoPDF.size) {
            throw new Error("El archivo PDF está vacío.");
        }

        // COMPARTIR ARCHIVO EN DISPOSITIVOS COMPATIBLES

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [archivo] })) {
            await navigator.share({ files: [archivo] });
        } else {
            // En PC el navegador no permite adjuntar el PDF automáticamente a WhatsApp.
            pdf.save(nombreArchivo);
            const mensaje = `${tituloDocumento} ${numeroDocumento}\n\nTe comparto el documento de Soluciones Segura. Adjunto el PDF descargado.\n\nMantenimiento Confiable y Tecnología al Mejor Precio.`;
            const urlWhatsApp = "https://wa.me/?text=" + encodeURIComponent(mensaje);
            window.open(urlWhatsApp, "_blank");
            alert("El PDF se descargó y WhatsApp se abrió con el mensaje preparado. Adjuntá el PDF descargado en ese chat.");
        }

    } catch (error) {

        if (error.name !== "AbortError") {
            console.error("Error al generar el PDF:", error);

            alert(
                "No se pudo generar o compartir el PDF. Revisá la consola para más detalles."
            );
        }
    }
}

// COMPARTIR COMPROBANTE DE SERVICIO POR WHATSAPP

async function compartirServicioWhatsApp() {

    try {

        await generarPDFServicio(true);

    } catch (error) {

        console.error("Error al compartir comprobante de servicio:", error);

        alert("No se pudo compartir el comprobante de servicio.");

    }

}

// ACTIVAR BOTÓN DE COMPARTIR

document.getElementById("btnCompartirDocumento")
    .addEventListener("click", () => {

        const contenido = document.getElementById("contenidoDocumento");
        const texto = contenido.innerText;

        const numeroRecepcion = texto.match(/REC-\d+/);
        if (numeroRecepcion) {
            generarBoletaRecepcion(numeroRecepcion[0], "whatsapp");
        } else if (texto.includes("SER-")) {
            compartirServicioWhatsApp();
        } else {
            compartirDocumentoWhatsApp();
        }

    });

    // ACTIVAR GENERACIÓN DEL COMPROBANTE DE SERVICIO

document.getElementById("btnGenerarComprobanteServicio")
    ?.addEventListener("click", () => generarComprobanteServicio(false));

document.getElementById("btnGuardarServicio")
    ?.addEventListener("click", () => generarComprobanteServicio(true));

// ACTIVAR BOTÓN HISTORIAL DE SERVICIOS

document.getElementById("btnHistorialServicios")
    ?.addEventListener("click", mostrarHistorialServicios);

// ==========================================
// GENERAR COMPROBANTE DE SERVICIO TÉCNICO
// SOLUCIONES SEGURA
// ==========================================

function generarComprobanteServicio(soloGuardar = false) {

    // Solo el botón de guardado puede activar este modo; los eventos de clic
    // del navegador no deben interpretarse como una orden para guardar.
    soloGuardar = soloGuardar === true;

    // DATOS DEL CLIENTE

    const nombre = document.getElementById("clienteServicio").value.trim();
    const telefono = document.getElementById("telefonoServicio").value.trim();
    const fechaRecepcion = document.getElementById("fechaServicio").value;

    // VALIDAR DATOS DEL CLIENTE

    if (!nombre || !telefono || !fechaRecepcion) {
        alert("Completá el nombre, teléfono y fecha de recepción.");
        return;
    }

    // DATOS ECONÓMICOS

    let servicios;
    try {
        servicios = leerLineasServicio();
    } catch (error) {
        alert(error.message);
        return;
    }
    const { precio, descuento, montoDescuento, total } = resumirLineasServicio(servicios);
    const nuevoAbono = Number(document.getElementById("recibidoServicioDocumento").value) || 0;

    if (!Number.isFinite(nuevoAbono) || nuevoAbono < 0) {
        alert("Ingresá un monto de abono válido.");
        return;
    }

    // RECUPERAR REGISTRO EXISTENTE

    const historialServicios = obtenerHistorialServicios();

    const servicioAnterior = numeroServicioEnEdicion
        ? historialServicios.find(
            item => item.numeroDocumento === numeroServicioEnEdicion
        )
        : null;

    if (numeroServicioEnEdicion && !servicioAnterior) {
        alert("No se encontró el servicio que se intenta actualizar.");
        numeroServicioEnEdicion = null;
        return;
    }

    // Generar comprobante es una acción de vista/impresión/compartir; no debe
    // crear ni actualizar registros. El guardado y los abonos se confirman con
    // el botón independiente "Guardar servicio técnico".
    if (!soloGuardar) {
        if (!servicioAnterior) {
            alert("Primero guardá el servicio técnico en el historial y luego generá el comprobante.");
            return;
        }
        if (nuevoAbono > 0) {
            alert("Hay un abono nuevo sin guardar. Presioná “Guardar servicio técnico” antes de generar el comprobante.");
            return;
        }
        const detalleGuardado = Array.isArray(servicioAnterior.servicios) && servicioAnterior.servicios.length
            ? servicioAnterior.servicios
            : [{
                nombre: servicioAnterior.trabajo?.servicio || "Servicio técnico",
                precio: Number(servicioAnterior.precio) || 0,
                descuento: Number(servicioAnterior.descuento) || 0
            }];
        const serviciosGuardados = detalleGuardado.map(item => ({
                nombre: item.nombre || item.servicio || "Servicio técnico",
                precio: Number(item.precio) || 0,
                descuento: Number(item.descuento) || 0
            }));
        const serviciosActuales = servicios.map(item => ({
            nombre: item.nombre,
            precio: Number(item.precio) || 0,
            descuento: Number(item.descuento) || 0
        }));
        if (JSON.stringify(serviciosActuales) !== JSON.stringify(serviciosGuardados)) {
            alert("Los servicios o sus precios cambiaron después del último guardado. Guardá los cambios antes de generar el comprobante.");
            return;
        }
    }
    // EXIGIR RECEPCIÓN PARA SERVICIOS NUEVOS

    if (!servicioAnterior && !numeroRecepcionServicioSeleccionada) {
        alert("Primero debés seleccionar una boleta de recepción.");
        return;
    }

    // RECUPERAR PAGOS ANTERIORES

    let pagos = servicioAnterior && Array.isArray(servicioAnterior.pagos)
        ? [...servicioAnterior.pagos]
        : [];

    const recibidoAnterior = servicioAnterior
        ? Number(servicioAnterior.recibido) || 0
        : 0;

    // COMPATIBILIDAD CON SERVICIOS ANTERIORES

    if (servicioAnterior && pagos.length === 0 && recibidoAnterior > 0) {
        pagos.push({
            fecha: servicioAnterior.fechaRegistro || new Date().toISOString(),
            monto: recibidoAnterior
        });
    }

    // CALCULAR EL NUEVO ABONO Y EL ACUMULADO

    if (recibidoAnterior > total) {
        alert("El total del servicio no puede ser menor que los pagos ya recibidos.");
        return;
    }

    const saldoAnterior = total - recibidoAnterior;

    if (nuevoAbono > saldoAnterior) {
        alert(
            "El abono supera el saldo pendiente.\n\n" +
            "Saldo disponible: " + formatoColones(saldoAnterior)
        );
        return;
    }

    const recibido = recibidoAnterior + nuevoAbono;
    const saldo = total - recibido;

    const estado = saldo === 0
        ? "CANCELADO"
        : recibido > 0
            ? "ABONO"
            : "PENDIENTE";

    // REGISTRAR EL NUEVO MOVIMIENTO

    if (nuevoAbono > 0) {
        pagos.push({
            fecha: new Date().toISOString(),
            monto: nuevoAbono
        });
    }

    // NÚMERO DEL COMPROBANTE

    let consecutivo = Number(
        localStorage.getItem("consecutivoServicio")
    ) || 0;

    let numeroDocumento;

    if (servicioAnterior) {

        numeroDocumento = servicioAnterior.numeroDocumento;

    } else {

        consecutivo++;

        numeroDocumento = "SER-" + String(consecutivo).padStart(4, "0");

    }

    // FECHA DEL COMPROBANTE

    const fechaTexto = new Date(
        fechaRecepcion + "T12:00:00"
    ).toLocaleDateString("es-CR");

    // FUNCIÓN PARA LEER Y PROTEGER LOS DATOS

    const valor = id => {

        const elemento = document.getElementById(id);

        if (!elemento) return "";

        return escaparHTML(elemento.value.trim())
            .replace(/\n/g, "<br>");

    };

    // CONSTRUIR COMPROBANTE

    document.getElementById("contenidoDocumento").innerHTML = `

        <div style="font-family:Arial,sans-serif;color:#222;">

            <h2 style="color:#173b67;">SOLUCIONES SEGURA</h2>

            <p>Mantenimiento Confiable y Tecnología al Mejor Precio</p>

            <hr>

            <h2 style="text-align:center;color:#173b67;">
                COMPROBANTE DE SERVICIO TÉCNICO
            </h2>

            <p><strong>Número:</strong> ${numeroDocumento}</p>
            <p><strong>Fecha de recepción:</strong> ${fechaTexto}</p>

            <hr>

            <h3>Datos del cliente</h3>

            <p><strong>Nombre:</strong> ${escaparHTML(nombre)}</p>
            <p><strong>Teléfono:</strong> ${escaparHTML(telefono || "No indicado")}</p>

            <h3>Información del equipo</h3>

            <p><strong>Tipo:</strong> ${valor("tipoEquipoServicio")}</p>
            <p><strong>Marca:</strong> ${valor("marcaEquipoServicio")}</p>
            <p><strong>Modelo:</strong> ${valor("modeloEquipoServicio")}</p>
            <p><strong>Número de serie:</strong> ${valor("serieEquipoServicio")}</p>
            <p><strong>Procesador:</strong> ${valor("procesadorEquipoServicio")}</p>
            <p><strong>Memoria RAM:</strong> ${valor("ramEquipoServicio")}</p>
            <p><strong>Almacenamiento:</strong> ${valor("almacenamientoEquipoServicio")}</p>
            <p><strong>Sistema operativo:</strong> ${valor("sistemaEquipoServicio")}</p>

            <hr>

            <h3>Diagnóstico y recepción</h3>

            <p><strong>Problema reportado:</strong><br>${valor("problemaReportadoServicio")}</p>
            <p><strong>Diagnóstico técnico:</strong><br>${valor("diagnosticoTecnicoServicio")}</p>
            <p><strong>Estado físico al recibir:</strong><br>${valor("estadoFisicoServicio")}</p>
            <p><strong>Accesorios recibidos:</strong><br>${valor("accesoriosServicio")}</p>
            <p><strong>Observaciones iniciales:</strong><br>${valor("observacionesInicialesServicio")}</p>

            <hr>

            <h3>Trabajo técnico realizado</h3>

            <p><strong>Descripción del trabajo:</strong><br>${valor("descripcionTrabajoServicio")}</p>
            <p><strong>Componentes reemplazados:</strong><br>${valor("componentesReemplazadosServicio")}</p>
            <p><strong>Resultado:</strong><br>${valor("resultadoTrabajoServicio")}</p>
            <p><strong>Observaciones técnicas:</strong><br>${valor("observacionesTecnicasServicio")}</p>
    
                        <hr>

            <h3>Información económica</h3>
            <table style="width:100%;border-collapse:collapse;">
                <thead><tr style="background:#e8f2fa;">
                    <th style="padding:7px;text-align:left;">Servicio realizado</th>
                    <th style="padding:7px;text-align:right;">Precio</th>
                    <th style="padding:7px;text-align:right;">Descuento</th>
                    <th style="padding:7px;text-align:right;">Total</th>
                </tr></thead>
                <tbody>${servicios.map(item => `<tr>
                    <td style="padding:7px;border-bottom:1px solid #ddd;">${escaparHTML(item.nombre)}</td>
                    <td style="padding:7px;text-align:right;border-bottom:1px solid #ddd;">${formatoColones(item.precio)}</td>
                    <td style="padding:7px;text-align:right;border-bottom:1px solid #ddd;">${item.descuento}% (-${formatoColones(item.montoDescuento)})</td>
                    <td style="padding:7px;text-align:right;border-bottom:1px solid #ddd;">${formatoColones(item.total)}</td>
                </tr>`).join("")}</tbody>
            </table>
            <p><strong>Subtotal:</strong> ${formatoColones(precio)} · <strong>Descuentos:</strong> -${formatoColones(montoDescuento)}</p>

            <h2 style="text-align:right;color:#173b67;">
                TOTAL: ${formatoColones(total)}
            </h2>

            <p><strong>Total recibido:</strong> ${formatoColones(recibido)}</p>
            <p><strong>Saldo pendiente:</strong> ${formatoColones(saldo)}</p>

            <h3 style="color:#173b67;">ESTADO: ${estado}</h3>

            <h3>Historial de pagos</h3>

            ${
                pagos.length > 0
                    ? pagos.map((pago, indice) => `
                        <p>
                            <strong>Pago ${indice + 1}:</strong>
                            ${formatoColones(pago.monto)}
                            - ${new Date(pago.fecha).toLocaleDateString("es-CR")}
                        </p>
                    `).join("")
                    : "<p>No se han registrado pagos.</p>"
            }

            <p><strong>Garantía:</strong><br>${valor("garantiaServicioDocumento")}</p>

            ${bloqueMetodosPagoHTML()}
            ${bloqueCierreClienteHTML()}
        
                        <hr>

            <p style="text-align:center;font-size:12px;">
                Este documento es un comprobante comercial interno.
                No constituye una factura electrónica tributaria.
            </p>

        </div>
    `;

    // En modo comprobante, mostrar el documento sin tocar el historial.
    if (!soloGuardar) {
        document.getElementById("modalDocumento").style.display = "block";
        return;
    }

    // CONSTRUIR REGISTRO ACTUALIZADO

    const nuevoServicio = {

        numeroDocumento: numeroDocumento,

        numeroRecepcion:
            numeroRecepcionServicioSeleccionada ||
            servicioAnterior?.numeroRecepcion ||
            null,

        fechaRegistro: servicioAnterior
            ? servicioAnterior.fechaRegistro
            : new Date().toISOString(),

        cliente: nombre,
        telefono: telefono,
        fechaRecepcion: fechaRecepcion,

        equipo: {
            tipo: document.getElementById("tipoEquipoServicio").value,
            marca: document.getElementById("marcaEquipoServicio").value,
            modelo: document.getElementById("modeloEquipoServicio").value,
            serie: document.getElementById("serieEquipoServicio").value,
            procesador: document.getElementById("procesadorEquipoServicio").value,
            ram: document.getElementById("ramEquipoServicio").value,
            almacenamiento: document.getElementById("almacenamientoEquipoServicio").value,
            sistema: document.getElementById("sistemaEquipoServicio").value
        },

        diagnostico: {
            problema: document.getElementById("problemaReportadoServicio").value,
            tecnico: document.getElementById("diagnosticoTecnicoServicio").value,
            estadoFisico: document.getElementById("estadoFisicoServicio").value,
            accesorios: document.getElementById("accesoriosServicio").value,
            observaciones: document.getElementById("observacionesInicialesServicio").value
        },

        trabajo: {
            servicio: servicios.map(item => item.nombre).join(" · "),
            descripcion: document.getElementById("descripcionTrabajoServicio").value,
            componentes: document.getElementById("componentesReemplazadosServicio").value,
            resultado: document.getElementById("resultadoTrabajoServicio").value,
            observaciones: document.getElementById("observacionesTecnicasServicio").value
        },

        servicios: servicios,
        precio: precio,
        descuento: descuento,
        montoDescuento: montoDescuento,
        total: total,
        recibido: recibido,
        saldo: saldo,
        estado: estado,

        garantia: document.getElementById("garantiaServicioDocumento").value,

        pagos: pagos

    };

        // ACTUALIZAR O AGREGAR AL HISTORIAL

    const indiceServicio = historialServicios.findIndex(
        item => item.numeroDocumento === numeroDocumento
    );

    if (indiceServicio >= 0) {

        historialServicios[indiceServicio] = nuevoServicio;

    } else {

        historialServicios.push(nuevoServicio);

    }

    guardarHistorialServicios(historialServicios);

    // GUARDAR CONSECUTIVO SOLO SI ES UN SERVICIO NUEVO

    if (!servicioAnterior) {

        localStorage.setItem("consecutivoServicio", consecutivo);

    }

    // Mantener el registro activo para que los siguientes abonos actualicen
    // este mismo servicio. El abono recién guardado ya forma parte del saldo.
    numeroServicioEnEdicion = numeroDocumento;
    document.getElementById("recibidoServicioDocumento").value = 0;
    document.getElementById("totalServicioDocumento").value = total;
    document.getElementById("saldoServicioDocumento").value = saldo;
    document.getElementById("estadoServicioDocumento").value = estado;

    alert(`El servicio técnico ${numeroDocumento} se guardó en el historial.`);

}

// ==========================================
// GENERADOR PDF DE SERVICIOS TÉCNICOS
// SOLUCIONES SEGURA
// ==========================================

async function generarPDFServicio(compartir = false) {

    // No abrir pestañas antes de compartir: conserva el gesto del usuario.

    const contenido = document.getElementById("contenidoDocumento");

    if (!contenido || !contenido.innerText.trim()) {
        alert("Primero debés generar el comprobante de servicio.");
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("No se encuentra cargada la librería jsPDF.");
        return;
    }

    const texto = contenido.innerText;

    const coincidencia = texto.match(/SER-\d+/);

    if (!coincidencia) {
        alert("No se encontró el consecutivo del servicio.");
        return;
    }

    const numeroDocumento = coincidencia[0];

    const nombreCliente = document
        .getElementById("clienteServicio").value.trim();

    if (!nombreCliente) {
        alert("No se encontró el nombre del cliente.");
        return;
    }

    const limpiarNombre = nombreCliente
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

    const nombreArchivo =
        "Soluciones-Segura-" +
        numeroDocumento + "_" +
        (limpiarNombre || "Cliente") +
        ".pdf";

    const valor = id => {
        const campo = document.getElementById(id);
        return campo ? campo.value.trim() : "";
    };

    // RECUPERAR LOS DATOS ECONÓMICOS GUARDADOS

const historialServicios = obtenerHistorialServicios();

const servicioGuardado = historialServicios.find(
    servicio => servicio.numeroDocumento === numeroDocumento
);

if (!servicioGuardado) {
    alert("No se encontró el servicio guardado para generar el PDF.");
    return;
}

const serviciosPDF = Array.isArray(servicioGuardado.servicios) && servicioGuardado.servicios.length
    ? servicioGuardado.servicios
    : [{
        nombre: servicioGuardado.trabajo?.servicio || "Servicio técnico",
        precio: Number(servicioGuardado.precio) || 0,
        descuento: Number(servicioGuardado.descuento) || 0
    }];
const serviciosPDFNormalizados = serviciosPDF.map(item => {
    const precioItem = Number(item.precio) || 0;
    const descuentoItem = Number(item.descuento) || 0;
    const montoItem = Number.isFinite(Number(item.montoDescuento))
        ? Number(item.montoDescuento)
        : Math.round(precioItem * descuentoItem / 100);
    return {
        nombre: item.nombre || item.servicio || "Servicio técnico",
        precio: precioItem,
        descuento: descuentoItem,
        montoDescuento: montoItem,
        total: Number.isFinite(Number(item.total)) ? Number(item.total) : precioItem - montoItem
    };
});
const precio = Number(servicioGuardado.precio) || serviciosPDFNormalizados.reduce((suma, item) => suma + item.precio, 0);
const montoDescuento = Number.isFinite(Number(servicioGuardado.montoDescuento))
    ? Number(servicioGuardado.montoDescuento)
    : serviciosPDFNormalizados.reduce((suma, item) => suma + item.montoDescuento, 0);
const descuento = precio ? montoDescuento / precio * 100 : 0;

const total = Number(servicioGuardado.total) || serviciosPDFNormalizados.reduce((suma, item) => suma + item.total, 0);
const recibido = Number(servicioGuardado.recibido) || 0;
const saldo = Number(servicioGuardado.saldo) || 0;
const estado = servicioGuardado.estado || "PENDIENTE";

    const moneda = cantidad =>
        "₡" + Number(cantidad).toLocaleString("es-CR");

    try {

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });

        // Fuente precargada: no hacer await antes de compartir.
        registrarFuentePDF(pdf);

        const ancho = pdf.internal.pageSize.getWidth();
        const margen = 15;
        const anchoUtil = ancho - margen * 2;

        const azul = [23, 59, 103];
        const gris = [80, 80, 80];
        const claro = [235, 241, 248];

        let y = 20;

        // ENCABEZADO

        pdf.setFillColor(...azul);
        pdf.rect(0, 0, ancho, 35, "F");

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(19);
        pdf.setTextColor(255, 255, 255);
        pdf.text("SOLUCIONES SEGURA", margen, 15);

        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(8);
        pdf.text(
            "Mantenimiento Confiable y Tecnología al Mejor Precio",
            margen,
            23
        );

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(12);
        pdf.text("SERVICIO TÉCNICO", ancho - margen, 14, {
            align: "right"
        });

        pdf.setFontSize(10);
        pdf.text(numeroDocumento, ancho - margen, 23, {
            align: "right"
        });

        y = 45;

        // INFORMACIÓN DEL CLIENTE

        const encabezado = (titulo, posicion) => {
            pdf.setFillColor(...claro);
            pdf.rect(margen, posicion - 5, anchoUtil, 8, "F");

            pdf.setFont("DejaVuSans", "bold");
            pdf.setFontSize(10);
            pdf.setTextColor(...azul);
            pdf.text(titulo, margen + 2, posicion);
        };

        encabezado("INFORMACIÓN DEL CLIENTE", y);
        y += 10;

        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(9);
        pdf.setTextColor(...gris);

        pdf.text("Cliente: " + nombreCliente, margen, y);
        pdf.text("Teléfono: " + (valor("telefonoServicio") || "No indicado"),
            ancho / 2, y);

        y += 7;

        const fecha = valor("fechaServicio")
            ? new Date(valor("fechaServicio") + "T12:00:00").toLocaleDateString("es-CR")
            : new Date().toLocaleDateString("es-CR");

        pdf.text("Fecha de recepción: " + fecha, margen, y);
        pdf.text("Estado: " + estado, ancho / 2, y);

        y += 12;

        // INFORMACIÓN DEL EQUIPO

        encabezado("INFORMACIÓN DEL EQUIPO", y);
        y += 5;

        pdf.autoTable({
            startY: y,
            margin: { left: margen, right: margen },
            theme: "grid",
            head: [["Característica", "Información", "Característica", "Información"]],
            body: [
                ["Tipo", valor("tipoEquipoServicio"), "Marca", valor("marcaEquipoServicio")],
                ["Modelo", valor("modeloEquipoServicio"), "Serie", valor("serieEquipoServicio")],
                ["Procesador", valor("procesadorEquipoServicio"), "RAM", valor("ramEquipoServicio")],
                ["Almacenamiento", valor("almacenamientoEquipoServicio"), "Sistema operativo", valor("sistemaEquipoServicio")]
            ],
            styles: {
                font: "DejaVuSans",
                fontSize: 7.5,
                cellPadding: 2,
                overflow: "linebreak"
            },
            headStyles: {
                fillColor: azul,
                textColor: [255, 255, 255],
                fontStyle: "bold"
            },
            columnStyles: {
                0: { cellWidth: 27, fontStyle: "bold" },
                1: { cellWidth: 60 },
                2: { cellWidth: 27, fontStyle: "bold" },
                3: { cellWidth: "auto" }
            }
        });

        y = pdf.lastAutoTable.finalY + 10;

        // DIAGNÓSTICO Y RECEPCIÓN

        encabezado("DIAGNÓSTICO Y RECEPCIÓN", y);
        y += 8;

        const diagnosticos = [
            ["Problema reportado", valor("problemaReportadoServicio")],
            ["Diagnóstico técnico", valor("diagnosticoTecnicoServicio")],
            ["Estado físico", valor("estadoFisicoServicio")],
            ["Accesorios recibidos", valor("accesoriosServicio")],
            ["Observaciones iniciales", valor("observacionesInicialesServicio")]
        ];

        pdf.autoTable({
            startY: y,
            margin: { left: margen, right: margen },
            body: diagnosticos,
            theme: "grid",
            styles: {
                font: "DejaVuSans",
                fontSize: 8,
                cellPadding: 2.5,
                overflow: "linebreak"
            },
            columnStyles: {
                0: { cellWidth: 48, fontStyle: "bold", fillColor: claro },
                1: { cellWidth: "auto" }
            }
        });

        y = pdf.lastAutoTable.finalY + 10;

        // TRABAJO TÉCNICO

        encabezado("TRABAJO TÉCNICO REALIZADO", y);
        y += 8;

        const trabajos = [
            ["Descripción del trabajo", valor("descripcionTrabajoServicio")],
            ["Componentes reemplazados", valor("componentesReemplazadosServicio")],
            ["Resultado", valor("resultadoTrabajoServicio")],
            ["Observaciones técnicas", valor("observacionesTecnicasServicio")]
        ];

        pdf.autoTable({
            startY: y,
            margin: { left: margen, right: margen },
            body: trabajos,
            theme: "grid",
            styles: {
                font: "DejaVuSans",
                fontSize: 8,
                cellPadding: 2.5,
                overflow: "linebreak"
            },
            columnStyles: {
                0: { cellWidth: 48, fontStyle: "bold", fillColor: claro },
                1: { cellWidth: "auto" }
            }
        });

        y = pdf.lastAutoTable.finalY + 8;

        encabezado("DETALLE DE SERVICIOS Y COSTOS", y);
        y += 8;
        pdf.autoTable({
            startY: y,
            margin: { left: margen, right: margen },
            head: [["Servicio realizado", "Precio", "Descuento", "Total"]],
            body: serviciosPDFNormalizados.map(item => [
                item.nombre,
                moneda(item.precio),
                `${item.descuento}% (-${moneda(item.montoDescuento)})`,
                moneda(item.total)
            ]),
            theme: "grid",
            styles: { font: "DejaVuSans", fontSize: 7.5, cellPadding: 2, overflow: "linebreak" },
            headStyles: { fillColor: azul, textColor: [255, 255, 255], fontStyle: "bold" },
            columnStyles: { 0: { cellWidth: 65 }, 1: { cellWidth: 34, halign: "right" }, 2: { cellWidth: 47, halign: "right" }, 3: { cellWidth: "auto", halign: "right" } }
        });
        y = pdf.lastAutoTable.finalY + 8;

        // RESUMEN ECONÓMICO

        if (y > 235) {
            pdf.addPage();
            y = 20;
        }

        encabezado("RESUMEN ECONÓMICO", y);
        y += 10;

        const filasEconomicas = [
            ["Subtotal de servicios", moneda(precio)],
            ["Descuentos totales", "-" + moneda(montoDescuento)],
            ["TOTAL", moneda(total)],
            ["Monto recibido", moneda(recibido)],
            ["Saldo pendiente", moneda(saldo)],
            ["Estado del pago", estado]
        ];

        pdf.autoTable({
            startY: y,
            margin: { left: ancho / 2, right: margen },
            body: filasEconomicas,
            theme: "grid",
            styles: {
                font: "DejaVuSans",
                fontSize: 9,
                cellPadding: 3
            },
            columnStyles: {
                0: { cellWidth: 48 },
                1: { cellWidth: "auto", halign: "right" }
            },
            didParseCell: function(data) {
                if (data.row.index === 2) {
                    data.cell.styles.fillColor = azul;
                    data.cell.styles.textColor = [255, 255, 255];
                    data.cell.styles.fontStyle = "bold";
                }
            }
        });

        y = pdf.lastAutoTable.finalY + 10;

// HISTORIAL DE PAGOS

if (y > 235) {
    pdf.addPage();
    y = 20;
}

encabezado("HISTORIAL DE PAGOS", y);
y += 5;

const pagosPDF = Array.isArray(servicioGuardado.pagos)
    ? servicioGuardado.pagos
    : [];

const filasPagos = pagosPDF.length > 0
    ? pagosPDF.map((pago, indice) => [
        "Pago " + (indice + 1),
        pago.fecha
            ? new Date(pago.fecha).toLocaleDateString("es-CR")
            : "Sin fecha",
        moneda(pago.monto)
    ])
    : [["Sin pagos registrados", "-", "-"]];

pdf.autoTable({
    startY: y,
    margin: {
        left: margen,
        right: margen
    },
    head: [["Movimiento", "Fecha", "Monto"]],
    body: filasPagos,
    theme: "grid",
    styles: {
        font: "DejaVuSans",
        fontSize: 8,
        cellPadding: 3
    },
    headStyles: {
        fillColor: azul,
        textColor: [255, 255, 255],
        fontStyle: "bold"
    },
    columnStyles: {
        0: { cellWidth: 55 },
        1: { cellWidth: 55 },
        2: { cellWidth: "auto", halign: "right" }
    }
});

y = pdf.lastAutoTable.finalY + 10;

        // GARANTÍA Y FIRMAS

        if (y > 255) {
            pdf.addPage();
            y = 20;
        }

        encabezado("GARANTÍA Y CONDICIONES", y);
        y += 10;

        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(9);
        pdf.setTextColor(...gris);

        const garantia = pdf.splitTextToSize(
            valor("garantiaServicioDocumento") || "No especificada",
            anchoUtil
        );

        pdf.text(garantia, margen, y);

        y += garantia.length * 5 + 18;

        pdf.setDrawColor(120, 120, 120);

        pdf.line(margen, y, margen + 65, y);
        pdf.line(ancho - margen - 65, y, ancho - margen, y);

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(8);
        pdf.text("Erick A. Segura Paniagua", ancho - margen - 32, y - 2, {
            align: "center"
        });

        pdf.setFontSize(8);
        pdf.text("Firma del cliente", margen + 32, y + 5, {
            align: "center"
        });

        pdf.text("Firma del técnico", ancho - margen - 32, y + 5, {
            align: "center"
        });

        y += 15;
        if (y + 25 + 21 > pdf.internal.pageSize.getHeight() - 8) {
            pdf.addPage();
            y = 20;
        }
        y = agregarMetodosPagoPDF(pdf, margen, y, anchoUtil) + 3;
        agregarCierreClientePDF(pdf, margen, y, anchoUtil, true);

       // PREPARAR ARCHIVO PDF

const archivoPDF = pdf.output("blob");

const archivo = new File(
    [archivoPDF],
    nombreArchivo,
    { type: "application/pdf" }
);

// COMPARTIR POR WHATSAPP

if (
    compartir &&
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [archivo] })
) {

    await navigator.share({ files: [archivo] });

} else {
    pdf.save(nombreArchivo);
    if (compartir) {
        const mensaje = `Comprobante de Servicio Técnico ${numeroDocumento}\n\nTe comparto el comprobante de servicio técnico de Soluciones Segura. Adjunto el PDF descargado.`;
        const urlWhatsApp = "https://wa.me/?text=" + encodeURIComponent(mensaje);
        window.open(urlWhatsApp, "_blank");
        alert("El comprobante se descargó y WhatsApp se abrió con el mensaje preparado. Adjuntá el PDF descargado.");
    } else {
        alert("El comprobante PDF se descargó correctamente.");
    }
}

} catch (error) {

        if (error.name !== "AbortError") {
            console.error("Error al generar o compartir PDF:", error);

            alert(
                "No se pudo generar o compartir el PDF. Revisá la consola para más detalles."
            );
        }
    }
}

// ==========================================
// AGREGAR PRODUCTOS DESDE EL HISTORIAL
// ==========================================

async function mostrarSelectorHistorialDocumentos() {

    const selector = document.getElementById("selectorHistorialDocumentos");
    const lista = document.getElementById("listaSeleccionHistorial");

    if (!selector || !lista) return;

    const boton = document.getElementById("btnAbrirHistorialDocumentos");
    if (selector.style.display === "block") {
        selector.style.display = "none";
        boton?.setAttribute("aria-expanded", "false");
        return;
    }

    selector.style.display = "block";
    boton?.setAttribute("aria-expanded", "true");
    const busqueda = document.getElementById("buscarHistorialDocumentos");
    if (busqueda) busqueda.value = "";

    if (!historial || historial.length === 0) {
        lista.innerHTML = "<p>No hay productos guardados en el historial.</p>";
        return;
    }

    lista.innerHTML = historial.map((producto, indice) => {

        const nombre = escaparHTML(producto.nombre || "Producto sin nombre");
        const modalidad = producto.modalidad || "USD";

        const precioNormal = Number(producto.precioFinal) || 0;
        const descuento = Number(producto.porcentajeDescuento) || 0;
        const montoDescuento = Number(producto.montoDescuento) || 0;

        const precioFinal = descuento > 0
            ? Number(producto.precioConDescuento ?? precioNormal)
            : precioNormal;

        return `
            <div data-busqueda-historial="${escaparHTML(`${producto.nombre || ""} ${modalidad}`.toLocaleLowerCase("es"))}" style="
                border:1px solid #d1d5db;
                padding:12px;
                border-radius:8px;
                margin:10px 0;
            ">

                <label style="display:flex; gap:10px; align-items:flex-start;">

                    <input
                        type="checkbox"
                        class="check-historial-documento"
                        value="${indice}"
                    >

                    <span>
                        <strong>${nombre}</strong>

                        <br>
                        <small>Modalidad: ${modalidad}</small>

                        <br>
                        Precio normal: ${formatoColones(precioNormal)}

                        ${
                            descuento > 0
                            ? `
                                <br>
                                <span style="color:#187a45;">
                                    Descuento: ${descuento}%
                                    (${formatoColones(montoDescuento)})
                                </span>

                                <br>
                                <strong style="color:#187a45;">
                                    Precio final: ${formatoColones(precioFinal)}
                                </strong>
                            `
                            : `
                                <br>
                                <strong>
                                    Precio final: ${formatoColones(precioFinal)}
                                </strong>
                            `
                        }

                    </span>

                </label>

            </div>
        `;

    }).join("");

    if (busqueda) {
        busqueda.oninput = () => {
            const termino = busqueda.value.trim().toLocaleLowerCase("es");
            lista.querySelectorAll("[data-busqueda-historial]").forEach(elemento => {
                elemento.style.display = elemento.dataset.busquedaHistorial.includes(termino) ? "" : "none";
            });
        };
    }

}


// ABRIR SELECTOR DEL HISTORIAL

document.getElementById("btnAbrirHistorialDocumentos")
    ?.addEventListener("click", mostrarSelectorHistorialDocumentos);


// AGREGAR PRODUCTOS SELECCIONADOS AL DOCUMENTO

document.getElementById("btnAgregarHistorialDocumento")
    ?.addEventListener("click", async () => {

        const seleccionados = document.querySelectorAll(
            ".check-historial-documento:checked"
        );

        if (seleccionados.length === 0) {
            alert("Seleccioná al menos un producto del historial.");
            return;
        }

        // Ocultar el selector inmediatamente después de confirmar la selección.
        document.getElementById("selectorHistorialDocumentos").style.display = "none";
        document.getElementById("btnAbrirHistorialDocumentos")?.setAttribute("aria-expanded", "false");

        for (const casilla of seleccionados) {

            const producto = historial[Number(casilla.value)];

            if (!producto) continue;

            const precioNormal = Number(producto.precioFinal) || 0;
            const descuento = Number(producto.porcentajeDescuento) || 0;
            const montoDescuento = Number(producto.montoDescuento) || 0;

            const precioFinal = descuento > 0
                ? Number(producto.precioConDescuento ?? precioNormal)
                : precioNormal;

            let imagen = null;

            try {
                imagen = await obtenerImagenHistorial(producto.id);
            } catch (error) {
                console.error("Error al recuperar imagen:", error);
            }

            productosDocumento.push({
                id: Date.now().toString() + Math.random().toString(16).slice(2),
                nombre: producto.nombre,
                modalidad: producto.modalidad || "USD",
                precioUnitario: precioFinal,
                precioNormal: precioNormal,
                porcentajeDescuento: descuento,
                montoDescuento: montoDescuento,
                cantidad: 1,
                imagen: imagen
            });

        }

        mostrarProductosDocumento();

        document.getElementById("selectorHistorialDocumentos").style.display = "none";
        document.getElementById("btnAbrirHistorialDocumentos")?.setAttribute("aria-expanded", "false");

        alert("Productos agregados al documento correctamente.");

    });

// ==========================================
// CÁLCULO DE SERVICIOS TÉCNICOS
// ==========================================

function agregarLineaServicio(datos = {}) {
    const contenedor = document.getElementById("listaServiciosRealizados");
    if (!contenedor) return;
    const fila = document.createElement("div");
    fila.className = "linea-servicio";
    fila.innerHTML = `
        <div class="campo"><label>Servicio realizado</label><input type="text" class="servicio-linea-nombre" placeholder="Ejemplo: Formateo completo"></div>
        <div class="campo"><label>Precio (₡)</label><input type="number" class="servicio-linea-precio" min="0" step="1" placeholder="25000"></div>
        <div class="campo"><label>Descuento (%)</label><input type="number" class="servicio-linea-descuento" min="0" max="100" step="0.01" value="0"></div>
        <button type="button" class="btn-quitar-servicio" aria-label="Quitar servicio">Quitar</button>`;
    fila.querySelector(".servicio-linea-nombre").value = datos.nombre || datos.servicio || "";
    fila.querySelector(".servicio-linea-precio").value = datos.precio ?? "";
    fila.querySelector(".servicio-linea-descuento").value = datos.descuento ?? 0;
    fila.querySelector(".btn-quitar-servicio").addEventListener("click", () => {
        if (contenedor.children.length > 1) fila.remove();
        else {
            fila.querySelector(".servicio-linea-nombre").value = "";
            fila.querySelector(".servicio-linea-precio").value = "";
            fila.querySelector(".servicio-linea-descuento").value = "0";
        }
        actualizarTotalServicioVisual();
    });
    contenedor.appendChild(fila);
    return fila;
}

function reiniciarLineasServicio(servicios = [{}]) {
    const contenedor = document.getElementById("listaServiciosRealizados");
    if (!contenedor) return;
    contenedor.innerHTML = "";
    (servicios.length ? servicios : [{}]).forEach(agregarLineaServicio);
}

function leerLineasServicio() {
    const filas = Array.from(document.querySelectorAll("#listaServiciosRealizados .linea-servicio"));
    const servicios = [];
    for (let indice = 0; indice < filas.length; indice++) {
        const fila = filas[indice];
        const nombre = fila.querySelector(".servicio-linea-nombre").value.trim();
        const precioTexto = fila.querySelector(".servicio-linea-precio").value.trim();
        const descuentoTexto = fila.querySelector(".servicio-linea-descuento").value.trim();
        const descuento = descuentoTexto === "" ? 0 : Number(descuentoTexto);
        if (!nombre && precioTexto === "" && (!descuentoTexto || descuento === 0)) continue;
        if (!nombre) throw new Error(`Escribí el nombre del servicio ${indice + 1}.`);
        const precio = Number(precioTexto);
        if (!Number.isFinite(precio) || precio <= 0) throw new Error(`Ingresá un precio válido para “${nombre}”.`);
        if (!Number.isFinite(descuento) || descuento < 0 || descuento > 100) throw new Error(`El descuento de “${nombre}” debe estar entre 0 y 100%.`);
        const montoDescuento = Math.round(precio * descuento / 100);
        servicios.push({ nombre, precio, descuento, montoDescuento, total: precio - montoDescuento });
    }
    if (!servicios.length) throw new Error("Agregá al menos un servicio con nombre y precio.");
    return servicios;
}

function resumirLineasServicio(servicios) {
    const precio = servicios.reduce((suma, item) => suma + item.precio, 0);
    const montoDescuento = servicios.reduce((suma, item) => suma + item.montoDescuento, 0);
    const total = servicios.reduce((suma, item) => suma + item.total, 0);
    return { precio, montoDescuento, total, descuento: precio ? montoDescuento / precio * 100 : 0 };
}

function actualizarTotalServicioVisual() {
    try {
        document.getElementById("totalServicioDocumento").value = resumirLineasServicio(leerLineasServicio()).total;
    } catch {
        document.getElementById("totalServicioDocumento").value = "";
    }
}

function calcularPrecioServicio() {
    try {
        const servicios = leerLineasServicio();
        const resumen = resumirLineasServicio(servicios);
        document.getElementById("totalServicioDocumento").value = resumen.total;
        document.getElementById("resultadoServicio").innerHTML = `
            <h3>Servicios agregados</h3>
            ${servicios.map(item => `<p><strong>${escaparHTML(item.nombre)}</strong>: ${formatoColones(item.total)}${item.descuento > 0 ? ` <small>(descuento ${item.descuento}%: -${formatoColones(item.montoDescuento)})</small>` : ""}</p>`).join("")}
            <hr><h3>Total de los servicios: ${formatoColones(resumen.total)}</h3>`;
    } catch (error) {
        alert(error.message);
    }
}

// ACTIVAR BOTÓN DE CÁLCULO

document.getElementById("btnCalcularServicio")
    ?.addEventListener("click", calcularPrecioServicio);

// Delegación para que el botón siga funcionando aunque el formulario se
// oculte, se vuelva a mostrar o cambie durante la navegación entre módulos.
document.addEventListener("click", evento => {
    const botonAgregar = evento.target.closest("#btnAgregarServicioRealizado");
    if (!botonAgregar) return;
    evento.preventDefault();
    const nuevaFila = agregarLineaServicio();
    nuevaFila?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    nuevaFila?.querySelector(".servicio-linea-nombre")?.focus({ preventScroll: true });
});

reiniciarLineasServicio();

// ==========================================
// CÁLCULO ECONÓMICO DEL COMPROBANTE DE SERVICIO
// ==========================================

function calcularTotalServicioDocumento() {

    let resumen;
    try {
        resumen = resumirLineasServicio(leerLineasServicio());
    } catch (error) {
        alert(error.message);
        return;
    }
    const total = resumen.total;
    const nuevoAbono = Number(document.getElementById("recibidoServicioDocumento").value) || 0;

    if (!Number.isFinite(nuevoAbono) || nuevoAbono < 0) {
        alert("Ingresá un monto recibido válido.");
        return;
    }

    // Al recuperar un servicio, el campo de abono contiene solamente el pago
    // nuevo. El saldo y el estado deben considerar también los pagos previos.
    const historial = obtenerHistorialServicios();
    const servicioAnterior = numeroServicioEnEdicion
        ? historial.find(item => item.numeroDocumento === numeroServicioEnEdicion)
        : null;

    if (numeroServicioEnEdicion && !servicioAnterior) {
        alert("No se encontró el servicio que se está actualizando. Recuperalo nuevamente desde el historial.");
        return;
    }

    const recibidoAnterior = servicioAnterior
        ? Number(servicioAnterior.recibido) || 0
        : 0;

    if (recibidoAnterior > total) {
        alert("El total del servicio no puede ser menor que los pagos ya registrados.");
        return;
    }

    const saldoAnterior = total - recibidoAnterior;
    if (nuevoAbono > saldoAnterior) {
        alert(
            "El abono supera el saldo pendiente.\n\n" +
            "Saldo disponible: " + formatoColones(saldoAnterior)
        );
        return;
    }

    const recibidoAcumulado = recibidoAnterior + nuevoAbono;
    const saldo = Math.max(0, total - recibidoAcumulado);

    let estado = "PENDIENTE";

    if (saldo <= 0.01) {
        estado = "CANCELADO";
    } else if (recibidoAcumulado > 0) {
        estado = "ABONO";
    }

    document.getElementById("totalServicioDocumento").value = total;

    document.getElementById("saldoServicioDocumento").value = saldo;

    document.getElementById("estadoServicioDocumento").value = estado;

}

// ACTIVAR BOTÓN DE CÁLCULO ECONÓMICO

document.getElementById("btnCalcularTotalServicioDocumento")
    ?.addEventListener("click", calcularTotalServicioDocumento);


// ==========================================
// HISTORIAL DE SERVICIOS TÉCNICOS
// ==========================================

function obtenerHistorialServicios() {

    return JSON.parse(
        localStorage.getItem("historialServiciosTecnicos")
    ) || [];

}


// GUARDAR HISTORIAL DE SERVICIOS

function guardarHistorialServicios(historial) {

    localStorage.setItem(
        "historialServiciosTecnicos",
        JSON.stringify(historial)
    );

}

// ==========================================
// MOSTRAR HISTORIAL DE SERVICIOS
// ==========================================

function mostrarHistorialServicios() {

    const historial = obtenerHistorialServicios();

    if (historial.length === 0) {
        document.getElementById("contenidoDocumento").innerHTML = `
            <div style="padding:15px;">
                <h2>HISTORIAL DE SERVICIOS TÉCNICOS</h2>
                <p>Todavía no hay servicios técnicos registrados.</p>
            </div>`;
        document.getElementById("modalDocumento").style.display = "block";
        return;
    }

    let contenido = `
        <div style="padding:15px;">

            <h2>HISTORIAL DE SERVICIOS TÉCNICOS</h2>

            <input
                type="text"
                id="buscarServicioHistorial"
                placeholder="Buscar por número SER o nombre del cliente..."
                style="width:100%;padding:12px;margin-bottom:15px;box-sizing:border-box;"
            >

            <div id="listaHistorialServicios">
    `;

    historial.slice().reverse().forEach(servicio => {

        contenido += `
            <div style="
                border:1px solid #ccc;
                padding:12px;
                border-radius:8px;
                margin-bottom:10px;
            ">

                <strong>${escaparHTML(servicio.numeroDocumento || "")}</strong>

                <p>Cliente: ${escaparHTML(servicio.cliente || "")}</p>

                <p>Servicios: ${escaparHTML(Array.isArray(servicio.servicios) && servicio.servicios.length
                    ? servicio.servicios.map(item => item.nombre).join(", ")
                    : servicio.trabajo?.servicio || "Servicio técnico")}</p>

                <p>Fecha: ${escaparHTML(servicio.fechaRecepcion || "No indicada")}</p>

                <p>Total: ${formatoColones(servicio.total || 0)}</p>

                <p>Recibido: ${formatoColones(servicio.recibido || 0)}</p>

                <p>Saldo: ${formatoColones(servicio.saldo || 0)}</p>

                <strong>Estado: ${escaparHTML(servicio.estado || "PENDIENTE")}</strong>

                <br><br>

                <button
                    type="button"
                    onclick="recuperarServicio('${servicio.numeroDocumento}')"
                    class="btn-calcular"
                >
                    RECUPERAR SERVICIO
                </button>

                <button
                    type="button"
                    onclick="eliminarServicio('${servicio.numeroDocumento}')"
                    style="background:#b42318;color:#fff;border:0;border-radius:8px;padding:10px 14px;margin-left:8px;font-weight:700;cursor:pointer;"
                >
                    ELIMINAR SERVICIO
                </button>

            </div>
        `;
    });

    contenido += `
            </div>
        </div>
    `;

    const modal = document.getElementById("modalDocumento");

    document.getElementById("contenidoDocumento").innerHTML = contenido;

    modal.style.display = "block";

    // BUSCADOR DEL HISTORIAL

    document.getElementById("buscarServicioHistorial")
        .addEventListener("input", function() {

            const busqueda = this.value.toLowerCase().trim();

            document.querySelectorAll("#listaHistorialServicios > div")
                .forEach(elemento => {

                    elemento.style.display =
                        elemento.innerText.toLowerCase().includes(busqueda)
                            ? "block"
                            : "none";

                });

        });

}

function eliminarServicio(numeroDocumento) {
    const historial = obtenerHistorialServicios();
    const servicio = historial.find(item => item.numeroDocumento === numeroDocumento);

    if (!servicio) {
        alert("No se encontró el servicio que querés eliminar.");
        mostrarHistorialServicios();
        return;
    }

    const recepcionVinculada = servicio.numeroRecepcion
        ? `\n\nLa recepción ${servicio.numeroRecepcion} se conservará en su historial.`
        : "";
    const confirmar = confirm(
        `¿Eliminar el servicio ${numeroDocumento} de ${servicio.cliente || "este cliente"}?\n\nSe eliminarán también los pagos y abonos registrados dentro de este servicio.${recepcionVinculada}\n\nEsta acción no se puede deshacer.`
    );
    if (!confirmar) return;

    guardarHistorialServicios(
        historial.filter(item => item.numeroDocumento !== numeroDocumento)
    );
    if (numeroServicioEnEdicion === numeroDocumento) {
        numeroServicioEnEdicion = null;
    }
    mostrarHistorialServicios();
}

// ==========================================
// RECUPERAR DATOS DE UN SERVICIO ANTERIOR
// ==========================================

function recuperarServicio(numeroDocumento) {

    const historial = obtenerHistorialServicios();

    const servicio = historial.find(
        item => item.numeroDocumento === numeroDocumento
    );

    if (!servicio) {
        alert("No se encontró el servicio solicitado.");
        return;
    // CERRAR EL HISTORIAL Y VOLVER A SERVICIOS TÉCNICOS

const modal = document.getElementById("modalDocumento");

if (modal) {
    modal.style.display = "none";
}

// MOSTRAR LA MODALIDAD DE SERVICIOS TÉCNICOS

cambiarSeccion("calculadora");
cambiarModalidad("servicios");

// DESPLAZARSE HASTA EL FORMULARIO

document.getElementById("formulario-servicios")
    .scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    }

// IDENTIFICAR EL SERVICIO QUE SE ESTÁ RECUPERANDO

numeroServicioEnEdicion = servicio.numeroDocumento;
console.log("SERVICIO RECUPERADO:", numeroServicioEnEdicion);

// RECUPERAR BOLETA DE RECEPCIÓN VINCULADA

numeroRecepcionServicioSeleccionada =
    servicio.numeroRecepcion || null;

document.getElementById("recepcionSeleccionadaServicio").textContent =
    numeroRecepcionServicioSeleccionada
        ? "Boleta vinculada: " + numeroRecepcionServicioSeleccionada
        : "Este servicio no tiene una boleta de recepción vinculada.";

    // DATOS DEL CLIENTE

    document.getElementById("clienteServicio").value = servicio.cliente || "";
    document.getElementById("telefonoServicio").value = servicio.telefono || "";
    document.getElementById("fechaServicio").value = servicio.fechaRecepcion || "";

    // DATOS DEL EQUIPO

    document.getElementById("tipoEquipoServicio").value = servicio.equipo?.tipo || "";
    document.getElementById("marcaEquipoServicio").value = servicio.equipo?.marca || "";
    document.getElementById("modeloEquipoServicio").value = servicio.equipo?.modelo || "";
    document.getElementById("serieEquipoServicio").value = servicio.equipo?.serie || "";
    document.getElementById("procesadorEquipoServicio").value = servicio.equipo?.procesador || "";
    document.getElementById("ramEquipoServicio").value = servicio.equipo?.ram || "";
    document.getElementById("almacenamientoEquipoServicio").value = servicio.equipo?.almacenamiento || "";
    document.getElementById("sistemaEquipoServicio").value = servicio.equipo?.sistema || "";

    // DIAGNÓSTICO

    document.getElementById("problemaReportadoServicio").value = servicio.diagnostico?.problema || "";
    document.getElementById("diagnosticoTecnicoServicio").value = servicio.diagnostico?.tecnico || "";
    document.getElementById("estadoFisicoServicio").value = servicio.diagnostico?.estadoFisico || "";
    document.getElementById("accesoriosServicio").value = servicio.diagnostico?.accesorios || "";
    document.getElementById("observacionesInicialesServicio").value = servicio.diagnostico?.observaciones || "";

    // TRABAJO TÉCNICO

    document.getElementById("descripcionTrabajoServicio").value = servicio.trabajo?.descripcion || "";
    document.getElementById("componentesReemplazadosServicio").value = servicio.trabajo?.componentes || "";
    document.getElementById("resultadoTrabajoServicio").value = servicio.trabajo?.resultado || "";
    document.getElementById("observacionesTecnicasServicio").value = servicio.trabajo?.observaciones || "";

    // RECUPERAR DATOS ECONÓMICOS DEL SERVICIO

const serviciosGuardados = Array.isArray(servicio.servicios) && servicio.servicios.length
    ? servicio.servicios
    : [{
        nombre: servicio.trabajo?.servicio || "Servicio técnico",
        precio: Number(servicio.precio) || 0,
        descuento: Number(servicio.descuento) || 0
    }];
reiniciarLineasServicio(serviciosGuardados);

const resumenGuardado = resumirLineasServicio(serviciosGuardados.map(item => {
    const precioItem = Number(item.precio) || 0;
    const descuentoItem = Number(item.descuento) || 0;
    const montoItem = Number.isFinite(Number(item.montoDescuento))
        ? Number(item.montoDescuento)
        : Math.round(precioItem * descuentoItem / 100);
    return {
        nombre: item.nombre || item.servicio || "Servicio técnico",
        precio: precioItem,
        descuento: descuentoItem,
        montoDescuento: montoItem,
        total: Number.isFinite(Number(item.total)) ? Number(item.total) : precioItem - montoItem
    };
}));

const totalGuardado = Number(servicio.total) || resumenGuardado.total;

const recibidoGuardado = Number(servicio.recibido) || 0;

const saldoGuardado = Math.max(
    0,
    totalGuardado - recibidoGuardado
);

let estadoGuardado = "PENDIENTE";

if (saldoGuardado <= 0.01) {
    estadoGuardado = "CANCELADO";
} else if (recibidoGuardado > 0) {
    estadoGuardado = "ABONO";
}

// CARGAR TOTAL, SALDO Y ESTADO REAL

document.getElementById("totalServicioDocumento").value =
    totalGuardado;

document.getElementById("saldoServicioDocumento").value =
    saldoGuardado;

document.getElementById("estadoServicioDocumento").value =
    estadoGuardado;

// EL NUEVO ABONO SIEMPRE INICIA EN CERO

document.getElementById("recibidoServicioDocumento").value = 0;

}

// ==========================================
// MÓDULO DE RECEPCIÓN DE EQUIPOS
// SOLUCIONES SEGURA
// ==========================================

// OBTENER HISTORIAL DE RECEPCIONES

function obtenerHistorialRecepciones() {

    return JSON.parse(
        localStorage.getItem("historialRecepciones") || "[]"
    );

}


// GUARDAR HISTORIAL DE RECEPCIONES

function guardarHistorialRecepciones(historial) {

    localStorage.setItem(
        "historialRecepciones",
        JSON.stringify(historial)
    );

}


// GENERAR NÚMERO CONSECUTIVO REC

function generarNumeroRecepcion() {

    let consecutivo = Number(
        localStorage.getItem("consecutivoRecepcion")
    ) || 0;

    consecutivo++;

    localStorage.setItem(
        "consecutivoRecepcion",
        consecutivo
    );

    return "REC-" + String(consecutivo).padStart(4, "0");

}


// GUARDAR UNA RECEPCIÓN

function guardarRecepcion() {

    const cliente = document.getElementById("clienteRecepcion").value.trim();
    const telefono = document.getElementById("telefonoRecepcion").value.trim();
    const tipoEquipo = document.getElementById("tipoEquipoRecepcion").value;
    const problema = document.getElementById("problemaRecepcion").value.trim();

    if (!cliente || !telefono || !tipoEquipo || !problema) {

        alert("Completá el nombre del cliente, teléfono, tipo de equipo y problema reportado.");

        return;

    }

    const numeroDocumento = generarNumeroRecepcion();

    const recepcion = {

        numeroDocumento: numeroDocumento,

        fechaRegistro: new Date().toISOString(),

        cliente: cliente,

        telefono: telefono,

        direccion: document.getElementById("direccionRecepcion").value.trim(),

        correo: document.getElementById("correoRecepcion").value.trim(),

        fechaRecepcion: document.getElementById("fechaRecepcion").value,

        equipo: {

            tipo: tipoEquipo,

            marca: document.getElementById("marcaRecepcion").value.trim(),

            modelo: document.getElementById("modeloRecepcion").value.trim(),

            serie: document.getElementById("serieRecepcion").value.trim(),

            procesador: document.getElementById("procesadorRecepcion").value.trim(),

            ram: document.getElementById("ramRecepcion").value.trim(),

            almacenamiento: document.getElementById("almacenamientoRecepcion").value.trim(),

            sistema: document.getElementById("sistemaRecepcion").value.trim()

        },

        estadoFisico: document.getElementById("estadoFisicoRecepcion").value.trim(),

        accesorios: document.getElementById("accesoriosRecepcion").value.trim(),

        problema: problema,

        observaciones: document.getElementById("observacionesRecepcion").value.trim(),

        estado: document.getElementById("estadoRecepcion").value

    };

    const historial = obtenerHistorialRecepciones();

    historial.push(recepcion);

    guardarHistorialRecepciones(historial);

    localStorage.setItem(
    "ultimaRecepcionGuardada",
    numeroDocumento
);

    alert(
        "Recepción guardada correctamente.\n\nNúmero de recepción: " +
        numeroDocumento
    );

    limpiarFormularioRecepcion();

}


// LIMPIAR FORMULARIO

function limpiarFormularioRecepcion() {

    const campos = [

        "clienteRecepcion",
        "telefonoRecepcion",
        "direccionRecepcion",
        "correoRecepcion",
        "fechaRecepcion",
        "tipoEquipoRecepcion",
        "marcaRecepcion",
        "modeloRecepcion",
        "serieRecepcion",
        "procesadorRecepcion",
        "ramRecepcion",
        "almacenamientoRecepcion",
        "sistemaRecepcion",
        "estadoFisicoRecepcion",
        "accesoriosRecepcion",
        "problemaRecepcion",
        "observacionesRecepcion"

    ];

    campos.forEach(id => {

        document.getElementById(id).value = "";

    });

    document.getElementById("estadoRecepcion").value = "RECIBIDO";

}


// ACTIVAR BOTÓN GUARDAR RECEPCIÓN

document.getElementById("btnGuardarRecepcion")
    ?.addEventListener("click", guardarRecepcion);

// ==========================================
// BOLETA PDF DE RECEPCIÓN
// SOLUCIONES SEGURA
// ==========================================

async function generarBoletaRecepcion(numeroSeleccionado, accion = "imprimir") {
    if (!numeroSeleccionado) {
        alert("Seleccioná una recepción del historial.");
        return;
    }

    const historial = obtenerHistorialRecepciones();
    const recepcion = historial.find(item => item.numeroDocumento === numeroSeleccionado);
    if (!recepcion) {
        alert("No se encontró la recepción seleccionada.");
        return;
    }

    const numero = recepcion.numeroDocumento;
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("No se encuentra cargada la librería PDF.");
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
        registrarFuentePDF(pdf);

        const ancho = pdf.internal.pageSize.getWidth();
        const alto = pdf.internal.pageSize.getHeight();
        const margen = 10;
        const anchoUtil = ancho - margen * 2;
        const separacion = 7;
        const anchoColumna = (anchoUtil - separacion) / 2;
        const xIzquierda = margen;
        const xDerecha = margen + anchoColumna + separacion;
        const azul = [23, 59, 103];
        const gris = [65, 72, 82];
        const claro = [235, 241, 248];

        // Encabezado compacto para reservar espacio al contenido del reporte.
        pdf.setFillColor(...azul);
        pdf.rect(0, 0, ancho, 23, "F");
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(15);
        pdf.setTextColor(255, 255, 255);
        pdf.text("SOLUCIONES SEGURA", margen, 10.5);
        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(6.8);
        pdf.text("Mantenimiento Confiable y Tecnología al Mejor Precio", margen, 17);
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(11);
        pdf.text("BOLETA DE RECEPCIÓN", ancho - margen, 10.5, { align: "right" });
        pdf.setFontSize(9);
        pdf.text(String(numero), ancho - margen, 17, { align: "right" });

        function dibujarSeccion(titulo, x, y, anchoBloque) {
            pdf.setFillColor(...claro);
            pdf.roundedRect(x, y, anchoBloque, 6, 1, 1, "F");
            pdf.setFont("DejaVuSans", "bold");
            pdf.setFontSize(7.2);
            pdf.setTextColor(...azul);
            pdf.text(titulo, x + 2, y + 4.1);
            return y + 8;
        }

        function dibujarTabla(filas, x, y, anchoBloque, tamano = 6.5) {
            pdf.autoTable({
                startY: y,
                margin: {
                    left: x,
                    right: ancho - x - anchoBloque
                },
                tableWidth: anchoBloque,
                theme: "grid",
                body: filas.map(([etiqueta, valor]) => [String(etiqueta), String(valor ?? "No indicado")]),
                styles: {
                    font: "DejaVuSans",
                    fontSize: tamano,
                    cellPadding: 1.15,
                    overflow: "linebreak",
                    textColor: gris,
                    valign: "middle",
                    lineWidth: 0.12,
                    minCellHeight: 4.2
                },
                columnStyles: {
                    0: {
                        cellWidth: 34,
                        fontStyle: "bold",
                        fillColor: claro
                    },
                    1: {
                        cellWidth: anchoBloque - 34
                    }
                }
            });
            return pdf.lastAutoTable.finalY + 2;
        }

        const equipo = recepcion.equipo || {};
        let yIzquierda = dibujarSeccion("INFORMACIÓN DEL CLIENTE", xIzquierda, 28, anchoColumna);
        yIzquierda = dibujarTabla([
            ["Nombre completo", recepcion.cliente],
            ["Teléfono", recepcion.telefono],
            ["Dirección", recepcion.direccion || "No indicada"],
            ["Correo electrónico", recepcion.correo || "No indicado"],
            ["Fecha de recepción", recepcion.fechaRecepcion
                ? new Date(recepcion.fechaRecepcion + "T12:00:00").toLocaleDateString("es-CR")
                : "No indicada"]
        ], xIzquierda, yIzquierda, anchoColumna);

        yIzquierda = dibujarSeccion("INFORMACIÓN DEL EQUIPO", xIzquierda, yIzquierda + 1, anchoColumna);
        yIzquierda = dibujarTabla([
            ["Tipo de equipo", equipo.tipo],
            ["Marca", equipo.marca || "No indicada"],
            ["Modelo", equipo.modelo || "No indicado"],
            ["Número de serie", equipo.serie || "No indicado"],
            ["Procesador", equipo.procesador || "No indicado"],
            ["Memoria RAM", equipo.ram || "No indicada"],
            ["Almacenamiento", equipo.almacenamiento || "No indicado"],
            ["Sistema operativo", equipo.sistema || "No indicado"]
        ], xIzquierda, yIzquierda, anchoColumna, 6.3);

        let yDerecha = dibujarSeccion("CONDICIONES DE RECEPCIÓN", xDerecha, 28, anchoColumna);
        yDerecha = dibujarTabla([
            ["Estado físico", recepcion.estadoFisico || "Sin observaciones"],
            ["Accesorios recibidos", recepcion.accesorios || "Ninguno indicado"],
            ["Problema reportado", recepcion.problema || "No indicado"],
            ["Observaciones iniciales", recepcion.observaciones || "Sin observaciones"]
        ], xDerecha, yDerecha, anchoColumna, 6.2);

        pdf.setFillColor(244, 248, 252);
        pdf.setDrawColor(203, 217, 232);
        pdf.roundedRect(xDerecha, yDerecha, anchoColumna, 9, 1.5, 1.5, "FD");
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(7);
        pdf.setTextColor(...azul);
        pdf.text("ESTADO DEL EQUIPO", xDerecha + 3, yDerecha + 3.6);
        pdf.setFontSize(7.4);
        pdf.text(String(recepcion.estado || "RECIBIDO"), xDerecha + anchoColumna - 3, yDerecha + 6.8, { align: "right" });
        yDerecha += 12;

        yDerecha = dibujarSeccion("CONSTANCIA DE RECEPCIÓN", xDerecha, yDerecha, anchoColumna);
        const condiciones = "El cliente declara que la información del equipo y los accesorios indicados en esta boleta corresponden a lo entregado para revisión técnica. La presente boleta acredita únicamente la recepción del equipo y no constituye un diagnóstico técnico ni una garantía de reparación.";
        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(6.2);
        pdf.setTextColor(...gris);
        const textoCondiciones = pdf.splitTextToSize(condiciones, anchoColumna - 4);
        pdf.text(textoCondiciones, xDerecha + 2, yDerecha + 1.5, { lineHeightFactor: 1.15 });
        yDerecha += textoCondiciones.length * 2.8 + 5;

        const firmaY = yDerecha + 8;
        const anchoFirma = (anchoColumna - 10) / 2;
        const firmaClienteX = xDerecha + 2;
        const firmaTecnicoX = xDerecha + anchoColumna - 2 - anchoFirma;
        pdf.setDrawColor(100, 100, 100);
        pdf.setLineWidth(0.25);
        pdf.line(firmaClienteX, firmaY, firmaClienteX + anchoFirma, firmaY);
        pdf.line(firmaTecnicoX, firmaY, firmaTecnicoX + anchoFirma, firmaY);
        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(5.8);
        pdf.setTextColor(...gris);
        pdf.text("Firma del cliente", firmaClienteX + anchoFirma / 2, firmaY + 3.5, { align: "center" });
        pdf.text("Firma de Soluciones Segura", firmaTecnicoX + anchoFirma / 2, firmaY + 3.5, { align: "center" });
        pdf.setFont("DejaVuSans", "bold");
        pdf.text("Erick A. Segura Paniagua", firmaTecnicoX + anchoFirma / 2, firmaY - 1.5, { align: "center" });

        // Los bloques finales siguen el contenido para evitar una zona vacía grande.
        const finMetodosPago = agregarMetodosPagoPDF(pdf, xIzquierda, yIzquierda + 4, anchoColumna, true);
        const yCierre = Math.max(finMetodosPago, firmaY + 6) + 3;
        agregarCierreClientePDF(pdf, margen, yCierre, anchoUtil, true);

        const nombreArchivo = "Soluciones-Segura-" + numero + ".pdf";
        const archivoPDF = pdf.output("blob");

        if (accion === "imprimir") {
            const urlPDF = URL.createObjectURL(archivoPDF);
            const ventana = window.open(urlPDF, "_blank");
            if (!ventana) {
                URL.revokeObjectURL(urlPDF);
                alert("El navegador bloqueó la ventana de impresión. Permití las ventanas emergentes.");
                return;
            }
            ventana.addEventListener("load", () => ventana.print());
            return;
        }

        if (accion === "whatsapp") {
            const archivo = new File([archivoPDF], nombreArchivo, { type: "application/pdf" });
            if (navigator.share && navigator.canShare && navigator.canShare({ files: [archivo] })) {
                await navigator.share({ files: [archivo] });
            } else {
                pdf.save(nombreArchivo);
                const mensaje = `Boleta de Recepción ${numero}\n\nTe comparto el comprobante de recepción de Soluciones Segura. Adjunto el PDF descargado.`;
                const urlWhatsApp = "https://wa.me/?text=" + encodeURIComponent(mensaje);
                window.open(urlWhatsApp, "_blank");
                alert("La boleta se descargó y WhatsApp se abrió con el mensaje preparado. Adjuntá el PDF descargado.");
            }
        }
    } catch (error) {
        console.error("Error al generar boleta:", error);
        alert("Ocurrió un error al generar la boleta PDF. Revisá la consola para más información.");
    }
}
// ==========================================
// HISTORIAL DE RECEPCIONES
// SOLUCIONES SEGURA
// ==========================================

function eliminarRecepcion(numeroDocumento) {
    const historial = obtenerHistorialRecepciones();
    const recepcion = historial.find(
        item => item.numeroDocumento === numeroDocumento
    );

    if (!recepcion) {
        alert("No se encontró la recepción que querés eliminar.");
        mostrarHistorialRecepciones();
        return;
    }

    const serviciosVinculados = obtenerHistorialServicios().filter(
        servicio => servicio.numeroRecepcion === numeroDocumento
    ).length;

    const avisoVinculo = serviciosVinculados > 0
        ? `\n\nHay ${serviciosVinculados} servicio(s) técnico(s) vinculado(s). Se conservarán en el historial de servicios.`
        : "";

    if (!confirm(`¿Eliminar la recepción ${numeroDocumento} de ${recepcion.cliente}?${avisoVinculo}\n\nEsta acción no se puede deshacer.`)) {
        return;
    }

    guardarHistorialRecepciones(
        historial.filter(item => item.numeroDocumento !== numeroDocumento)
    );
    mostrarHistorialRecepciones();
}

function mostrarHistorialRecepciones() {

    const historial = obtenerHistorialRecepciones();

    const contenido = document.getElementById("contenidoDocumento");

    if (!historial.length) {

        contenido.innerHTML = `
            <h2>Historial de recepciones</h2>
            <p>No hay equipos registrados todavía.</p>
        `;

        document.getElementById("modalDocumento").style.display = "block";

        return;
    }

    let html = `
        <h2>Historial de recepciones</h2>

        <input
            type="search"
            id="buscarRecepcion"
            placeholder="Buscar por número, cliente o equipo..."
            style="width:100%; padding:12px; margin:15px 0;"
        >

        <div id="listaRecepciones">
    `;

    historial.slice().reverse().forEach(recepcion => {

        html += `
            <div class="registro-recepcion"
                 data-busqueda="${(
                    recepcion.numeroDocumento + " " +
                    recepcion.cliente + " " +
                    recepcion.equipo.tipo + " " +
                    recepcion.equipo.marca + " " +
                    recepcion.equipo.modelo
                 ).toLowerCase()}"

                 style="border:1px solid #ccc; padding:12px; margin-bottom:12px; border-radius:8px;">

                <h3>${recepcion.numeroDocumento}</h3>

                <p><strong>Cliente:</strong> ${recepcion.cliente}</p>

                <p><strong>Equipo:</strong>
                    ${recepcion.equipo.tipo}
                    ${recepcion.equipo.marca}
                    ${recepcion.equipo.modelo}
                </p>

                <p><strong>Fecha:</strong> ${recepcion.fechaRecepcion || "No indicada"}</p>

                <p><strong>Estado:</strong> ${recepcion.estado}</p>

                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">

    <button
        type="button"
        class="btn-calcular"
        onclick="verRecepcion('${recepcion.numeroDocumento}')">

        VER RECEPCIÓN

    </button>

    <button
        type="button"
        class="btn-calcular"
        onclick="generarBoletaRecepcion('${recepcion.numeroDocumento}', 'imprimir')">

        IMPRIMIR

    </button>

    <button
        type="button"
        class="btn-calcular"
        onclick="generarBoletaRecepcion('${recepcion.numeroDocumento}', 'whatsapp')">

        WHATSAPP

    </button>

    <button
        type="button"
        onclick="eliminarRecepcion('${recepcion.numeroDocumento}')"
        style="background:#b42318;color:#fff;border:0;border-radius:8px;padding:10px 14px;font-weight:700;cursor:pointer;">

        ELIMINAR RECEPCIÓN

    </button>

</div>

            </div>
        `;

    });

    html += `
        </div>
    `;

    contenido.innerHTML = html;

    document.getElementById("modalDocumento").style.display = "block";

    document.getElementById("buscarRecepcion")
        .addEventListener("input", function () {

            const busqueda = this.value.toLowerCase();

            document.querySelectorAll(".registro-recepcion")
                .forEach(registro => {

                    registro.style.display =
                        registro.dataset.busqueda.includes(busqueda)
                            ? "block"
                            : "none";

                });

        });

}


// CONSULTAR UNA RECEPCIÓN

function verRecepcion(numero) {

    const historial = obtenerHistorialRecepciones();

    const recepcion = historial.find(
        item => item.numeroDocumento === numero
    );

    if (!recepcion) {

        alert("No se encontró la recepción.");

        return;
    }

    const contenido = document.getElementById("contenidoDocumento");

    contenido.innerHTML = `

        <h2>Recepción ${recepcion.numeroDocumento}</h2>

        <h3>Datos del cliente</h3>

        <p><strong>Nombre:</strong> ${recepcion.cliente}</p>
        <p><strong>Teléfono:</strong> ${recepcion.telefono}</p>
        <p><strong>Dirección:</strong> ${recepcion.direccion || "No indicada"}</p>
        <p><strong>Correo:</strong> ${recepcion.correo || "No indicado"}</p>

        <h3>Información del equipo</h3>

        <p><strong>Tipo:</strong> ${recepcion.equipo.tipo}</p>
        <p><strong>Marca:</strong> ${recepcion.equipo.marca}</p>
        <p><strong>Modelo:</strong> ${recepcion.equipo.modelo}</p>
        <p><strong>Serie:</strong> ${recepcion.equipo.serie}</p>
        <p><strong>Procesador:</strong> ${recepcion.equipo.procesador}</p>
        <p><strong>RAM:</strong> ${recepcion.equipo.ram}</p>
        <p><strong>Almacenamiento:</strong> ${recepcion.equipo.almacenamiento}</p>
        <p><strong>Sistema:</strong> ${recepcion.equipo.sistema}</p>

        <h3>Condiciones de recepción</h3>

        <p><strong>Estado físico:</strong> ${recepcion.estadoFisico}</p>
        <p><strong>Accesorios:</strong> ${recepcion.accesorios}</p>
        <p><strong>Problema reportado:</strong> ${recepcion.problema}</p>
        <p><strong>Observaciones:</strong> ${recepcion.observaciones}</p>

        <p><strong>Estado:</strong> ${recepcion.estado}</p>

        <div class="campo" style="margin:16px 0;">
            <label for="estadoRecepcionDetalle"><strong>Actualizar estado del equipo</strong></label>
            <select id="estadoRecepcionDetalle" style="width:100%;padding:10px;margin-top:6px;">
                <option value="RECIBIDO">RECIBIDO</option>
                <option value="EN DIAGNÓSTICO">EN DIAGNÓSTICO</option>
                <option value="PENDIENTE DE AUTORIZACIÓN">PENDIENTE DE AUTORIZACIÓN</option>
                <option value="EN REPARACIÓN">EN REPARACIÓN</option>
                <option value="REPARADO">REPARADO</option>
                <option value="ENTREGADO">ENTREGADO</option>
            </select>
            <button
                type="button"
                class="btn-calcular"
                style="width:100%;margin-top:8px;"
                onclick="actualizarEstadoRecepcion('${recepcion.numeroDocumento}')">
                GUARDAR CAMBIO DE ESTADO
            </button>
        </div>

        <button
            type="button"
            class="btn-calcular"
            onclick="mostrarHistorialRecepciones()">

            VOLVER AL HISTORIAL

        </button>

    `;

    const selectorEstado = document.getElementById("estadoRecepcionDetalle");
    selectorEstado.value = recepcion.estado || "RECIBIDO";

}

function actualizarEstadoRecepcion(numero) {
    const selectorEstado = document.getElementById("estadoRecepcionDetalle");
    const nuevoEstado = selectorEstado?.value;
    const estadosPermitidos = [
        "RECIBIDO",
        "EN DIAGNÓSTICO",
        "PENDIENTE DE AUTORIZACIÓN",
        "EN REPARACIÓN",
        "REPARADO",
        "ENTREGADO"
    ];

    if (!estadosPermitidos.includes(nuevoEstado)) {
        alert("Seleccioná un estado válido para la recepción.");
        return;
    }

    const historial = obtenerHistorialRecepciones();
    const indice = historial.findIndex(
        item => item.numeroDocumento === numero
    );

    if (indice === -1) {
        alert("No se encontró la recepción que querés actualizar.");
        return;
    }

    historial[indice] = {
        ...historial[indice],
        estado: nuevoEstado
    };

    guardarHistorialRecepciones(historial);
    verRecepcion(numero);
    alert(`El estado de ${numero} se actualizó a ${nuevoEstado}.`);
}


// CONECTAR BOTÓN DEL HISTORIAL

document.getElementById("btnHistorialRecepciones")
    ?.addEventListener("click", mostrarHistorialRecepciones);

// ==========================================
// SELECCIONAR BOLETA DE RECEPCIÓN
// PARA SERVICIOS TÉCNICOS
// ==========================================

let numeroRecepcionServicioSeleccionada = null;
let numeroServicioEnEdicion = null;


// ABRIR VENTANA DE SELECCIÓN

function abrirSelectorRecepcionServicio() {

    const modal = document.getElementById("modalSeleccionRecepcion");

    modal.style.display = "block";
    modal.style.position = "fixed";
    modal.style.inset = "0";
    modal.style.zIndex = "3000";
    modal.style.background = "rgba(0,0,0,0.65)";
    modal.style.padding = "20px";
    modal.style.overflowY = "auto";

    const contenido = modal.querySelector(".contenido-modal-recepcion");

    contenido.style.maxWidth = "650px";
    contenido.style.margin = "30px auto";
    contenido.style.padding = "25px";
    contenido.style.background = "#ffffff";
    contenido.style.borderRadius = "12px";

    document.getElementById("buscarRecepcionServicio").value = "";

    mostrarRecepcionesDisponiblesServicio();

}


// MOSTRAR RECEPCIONES DISPONIBLES

function mostrarRecepcionesDisponiblesServicio() {

    const historial = obtenerHistorialRecepciones();

    const lista = document.getElementById("listaRecepcionesServicio");

    if (!historial.length) {

        lista.innerHTML = `
            <p>No hay boletas de recepción registradas.</p>
        `;

        return;
    }

    lista.innerHTML = "";

    historial.slice().reverse().forEach(recepcion => {

        const equipo = recepcion.equipo || {};

        const tarjeta = document.createElement("div");

        tarjeta.style.border = "1px solid #d1d5db";
        tarjeta.style.borderRadius = "8px";
        tarjeta.style.padding = "15px";
        tarjeta.style.marginBottom = "12px";

        tarjeta.dataset.busqueda = [
            recepcion.numeroDocumento,
            recepcion.cliente,
            equipo.tipo,
            equipo.marca,
            equipo.modelo
        ].join(" ").toLowerCase();

        tarjeta.innerHTML = `
            <h4>${escaparHTML(recepcion.numeroDocumento)}</h4>

            <p><strong>Cliente:</strong>
                ${escaparHTML(recepcion.cliente)}
            </p>

            <p><strong>Equipo:</strong>
                ${escaparHTML(equipo.tipo || "")}
                ${escaparHTML(equipo.marca || "")}
                ${escaparHTML(equipo.modelo || "")}
            </p>

            <p><strong>Fecha:</strong>
                ${escaparHTML(recepcion.fechaRecepcion || "No indicada")}
            </p>

            <button type="button" class="btn-calcular">
                SELECCIONAR ESTA RECEPCIÓN
            </button>
        `;

        tarjeta.querySelector("button").addEventListener("click", () => {

            cargarRecepcionEnServicio(recepcion.numeroDocumento);

        });

        lista.appendChild(tarjeta);

    });

}


// CARGAR DATOS DE LA RECEPCIÓN SELECCIONADA

function cargarRecepcionEnServicio(numero) {

    const historial = obtenerHistorialRecepciones();

    const recepcion = historial.find(
        item => item.numeroDocumento === numero
    );

    if (!recepcion) {

        alert("No se encontró la boleta de recepción seleccionada.");

        return;
    }

    const equipo = recepcion.equipo || {};

    numeroRecepcionServicioSeleccionada = recepcion.numeroDocumento;

    // DATOS DEL CLIENTE

    document.getElementById("clienteServicio").value =
        recepcion.cliente || "";

    document.getElementById("telefonoServicio").value =
        recepcion.telefono || "";

    document.getElementById("fechaServicio").value =
        recepcion.fechaRecepcion || "";

    // INFORMACIÓN DEL EQUIPO

    document.getElementById("tipoEquipoServicio").value =
        equipo.tipo || "";

    document.getElementById("marcaEquipoServicio").value =
        equipo.marca || "";

    document.getElementById("modeloEquipoServicio").value =
        equipo.modelo || "";

    document.getElementById("serieEquipoServicio").value =
        equipo.serie || "";

    document.getElementById("procesadorEquipoServicio").value =
        equipo.procesador || "";

    document.getElementById("ramEquipoServicio").value =
        equipo.ram || "";

    document.getElementById("almacenamientoEquipoServicio").value =
        equipo.almacenamiento || "";

    document.getElementById("sistemaEquipoServicio").value =
        equipo.sistema || "";

    // INFORMACIÓN ORIGINAL DE LA RECEPCIÓN

    document.getElementById("problemaReportadoServicio").value =
        recepcion.problema || "";

    document.getElementById("estadoFisicoServicio").value =
        recepcion.estadoFisico || "";

    document.getElementById("accesoriosServicio").value =
        recepcion.accesorios || "";

    document.getElementById("observacionesInicialesServicio").value =
        recepcion.observaciones || "";

    // IDENTIFICAR LA RECEPCIÓN SELECCIONADA

    document.getElementById("recepcionSeleccionadaServicio").textContent =
        "Boleta seleccionada: " + recepcion.numeroDocumento;

    // CERRAR VENTANA

    document.getElementById("modalSeleccionRecepcion").style.display =
        "none";

    alert(
        "Se cargaron correctamente los datos de la recepción " +
        recepcion.numeroDocumento
    );

}


// BUSCADOR DE RECEPCIONES

document.getElementById("buscarRecepcionServicio")
    ?.addEventListener("input", function () {

        const busqueda = this.value.toLowerCase();

        document.querySelectorAll("#listaRecepcionesServicio > div")
            .forEach(tarjeta => {

                tarjeta.style.display =
                    tarjeta.dataset.busqueda.includes(busqueda)
                        ? "block"
                        : "none";

            });

    });


// CERRAR VENTANA

document.getElementById("btnCerrarModalRecepcion")
    ?.addEventListener("click", () => {

        document.getElementById("modalSeleccionRecepcion").style.display =
            "none";

    });


// ACTIVAR BOTÓN DE SELECCIÓN

document.getElementById("btnSeleccionarRecepcionServicio")
    ?.addEventListener("click", abrirSelectorRecepcionServicio);


// ==========================================
// REPORTES DE ENCOMIENDAS
// ==========================================

let encomiendaActual = null;

function obtenerHistorialEncomiendas() {
    try {
        const historial = JSON.parse(localStorage.getItem("historialEncomiendas") || "[]");
        return Array.isArray(historial) ? historial : [];
    } catch {
        return [];
    }
}

function fechaLocalISO() {
    const ahora = new Date();
    const zona = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
    return zona.toISOString().slice(0, 10);
}

function leerFormularioEncomienda() {
    const valor = id => document.getElementById(id)?.value.trim() || "";
    const tipoEnvio = valor("tipoEnvioEncomienda");
    const empaque = valor("empaqueEncomienda");
    return {
        destinatario: valor("destinatarioEncomienda"),
        telefono: valor("telefonoEncomienda"),
        direccion: valor("direccionEncomienda"),
        ciudad: valor("ciudadEncomienda"),
        fechaEnvio: valor("fechaEncomienda"),
        empresa: valor("empresaEncomienda"),
        cantidad: Math.max(1, Number(valor("cantidadEncomienda")) || 1),
        descripcion: valor("descripcionEncomienda"),
        marcaModelo: valor("marcaModeloEncomienda"),
        serie: valor("serieEncomienda"),
        observaciones: valor("observacionesEncomienda"),
        tipoEnvio: tipoEnvio === "Otro" ? valor("otroTipoEnvioEncomienda") || "Otro" : tipoEnvio,
        condicion: valor("condicionEncomienda"),
        accesorios: valor("accesoriosEncomienda"),
        empaque: empaque === "Otro" ? valor("otroEmpaqueEncomienda") || "Otro" : empaque
    };
}

function guardarEncomienda(silencioso = false) {
    const datos = leerFormularioEncomienda();
    if (!datos.destinatario || !datos.fechaEnvio || !datos.empresa || !datos.descripcion) {
        if (!silencioso) alert("Completá el destinatario, la fecha, la empresa de encomienda y la descripción del producto.");
        return null;
    }

    const historial = obtenerHistorialEncomiendas();
    const referencia = encomiendaActual || (() => {
        const consecutivo = (Number(localStorage.getItem("consecutivoEncomienda")) || 0) + 1;
        localStorage.setItem("consecutivoEncomienda", String(consecutivo));
        return "ENC-" + String(consecutivo).padStart(4, "0");
    })();
    const anterior = historial.find(item => item.numeroDocumento === referencia);
    const registro = {
        ...datos,
        numeroDocumento: referencia,
        fechaRegistro: anterior?.fechaRegistro || new Date().toISOString(),
        remitente: {
            nombre: "Erick A. Segura Paniagua",
            telefono: "6071-1827",
            web: "solucionesseguracr.com",
            correo: "soluciones.segura81@gmail.com",
            direccion: "Puerto Viejo de Sarapiquí, Heredia, Costa Rica"
        }
    };

    if (anterior) {
        historial[historial.findIndex(item => item.numeroDocumento === referencia)] = registro;
    } else {
        historial.push(registro);
    }
    localStorage.setItem("historialEncomiendas", JSON.stringify(historial));
    encomiendaActual = referencia;
    document.getElementById("referenciaEncomienda").value = referencia;
    document.getElementById("mensajeEncomienda").textContent =
        `Encomienda ${referencia} guardada correctamente.`;
    return registro;
}

function nuevaEncomienda() {
    encomiendaActual = null;
    const formulario = document.getElementById("formularioEncomienda");
    formulario.querySelectorAll("input, textarea").forEach(campo => {
        if (campo.id === "cantidadEncomienda") campo.value = "1";
        else campo.value = "";
    });
    ["tipoEnvioEncomienda", "condicionEncomienda", "accesoriosEncomienda", "empaqueEncomienda"]
        .forEach(id => { document.getElementById(id).selectedIndex = 0; });
    document.getElementById("fechaEncomienda").value = fechaLocalISO();
    document.getElementById("otroTipoEnvioEncomiendaCampo").style.display = "none";
    document.getElementById("otroEmpaqueEncomiendaCampo").style.display = "none";
    document.getElementById("mensajeEncomienda").textContent = "";
    document.getElementById("formularioEncomienda").style.display = "block";
    document.getElementById("historialEncomiendas").style.display = "none";
}

function mostrarFormularioEncomienda() {
    document.getElementById("historialEncomiendas").style.display = "none";
    document.getElementById("formularioEncomienda").style.display = "block";
}

function cargarEncomienda(numeroDocumento) {
    const registro = obtenerHistorialEncomiendas().find(
        item => item.numeroDocumento === numeroDocumento
    );
    if (!registro) {
        alert("No se encontró el reporte de encomienda.");
        mostrarHistorialEncomiendas();
        return;
    }

    nuevaEncomienda();
    encomiendaActual = registro.numeroDocumento;
    const poner = (id, valor) => { document.getElementById(id).value = valor ?? ""; };
    poner("destinatarioEncomienda", registro.destinatario);
    poner("telefonoEncomienda", registro.telefono);
    poner("direccionEncomienda", registro.direccion);
    poner("ciudadEncomienda", registro.ciudad);
    poner("fechaEncomienda", registro.fechaEnvio);
    poner("empresaEncomienda", registro.empresa);
    poner("cantidadEncomienda", registro.cantidad || 1);
    poner("descripcionEncomienda", registro.descripcion);
    poner("marcaModeloEncomienda", registro.marcaModelo);
    poner("serieEncomienda", registro.serie);
    poner("observacionesEncomienda", registro.observaciones);
    poner("condicionEncomienda", registro.condicion);
    poner("accesoriosEncomienda", registro.accesorios);
    poner("referenciaEncomienda", registro.numeroDocumento);

    const opcionesTipo = ["Encomienda por pagar (cliente)", "Encomienda prepagada (Soluciones Segura)"];
    poner("tipoEnvioEncomienda", opcionesTipo.includes(registro.tipoEnvio) ? registro.tipoEnvio : "Otro");
    if (!opcionesTipo.includes(registro.tipoEnvio)) {
        poner("otroTipoEnvioEncomienda", registro.tipoEnvio);
        document.getElementById("otroTipoEnvioEncomiendaCampo").style.display = "block";
    }
    const opcionesEmpaque = ["Caja original", "Caja de seguridad"];
    poner("empaqueEncomienda", opcionesEmpaque.includes(registro.empaque) ? registro.empaque : "Otro");
    if (!opcionesEmpaque.includes(registro.empaque)) {
        poner("otroEmpaqueEncomienda", registro.empaque);
        document.getElementById("otroEmpaqueEncomiendaCampo").style.display = "block";
    }

    document.getElementById("mensajeEncomienda").textContent =
        `Editando encomienda ${registro.numeroDocumento}.`;
    mostrarFormularioEncomienda();
}

function mostrarHistorialEncomiendas() {
    const historial = obtenerHistorialEncomiendas();
    const panel = document.getElementById("historialEncomiendas");
    document.getElementById("formularioEncomienda").style.display = "none";
    panel.style.display = "block";

    if (!historial.length) {
        panel.innerHTML = `
            <h2>Historial de encomiendas</h2>
            <p>No hay reportes de encomienda guardados.</p>
            <button type="button" class="btn-calcular" onclick="mostrarFormularioEncomienda()">VOLVER AL FORMULARIO</button>`;
        return;
    }

    panel.innerHTML = `
        <h2>Historial de encomiendas</h2>
        <input type="search" id="buscarHistorialEncomiendas" placeholder="Buscar por número, destinatario, empresa o ciudad" style="width:100%;padding:12px;margin:10px 0 16px;">
        <div id="listaHistorialEncomiendas">${historial.slice().reverse().map(registro => {
            const buscar = [registro.numeroDocumento, registro.destinatario, registro.empresa, registro.ciudad, registro.descripcion].join(" ").toLowerCase();
            return `
                <article class="registro-recepcion" data-busqueda="${escaparHTML(buscar)}" style="border:1px solid #d1dbe7;padding:14px;margin-bottom:12px;border-radius:10px;">
                    <h3>${escaparHTML(registro.numeroDocumento)}</h3>
                    <p><strong>Destinatario:</strong> ${escaparHTML(registro.destinatario)}</p>
                    <p><strong>Empresa:</strong> ${escaparHTML(registro.empresa)} · <strong>Fecha:</strong> ${escaparHTML(registro.fechaEnvio)}</p>
                    <p><strong>Producto:</strong> ${escaparHTML(registro.descripcion)}</p>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                        <button type="button" class="btn-calcular" onclick="cargarEncomienda('${registro.numeroDocumento}')">VER / EDITAR</button>
                        <button type="button" class="btn-calcular" onclick="generarPDFEncomienda('${registro.numeroDocumento}','imprimir')">IMPRIMIR / PDF</button>
                        <button type="button" class="btn-calcular" onclick="generarPDFEncomienda('${registro.numeroDocumento}','whatsapp')">WHATSAPP</button>
                    </div>
                </article>`;
        }).join("")}</div>
        <button type="button" class="btn-calcular" onclick="mostrarFormularioEncomienda()">VOLVER AL FORMULARIO</button>`;

    document.getElementById("buscarHistorialEncomiendas").addEventListener("input", function () {
        const busqueda = this.value.trim().toLowerCase();
        panel.querySelectorAll("#listaHistorialEncomiendas [data-busqueda]").forEach(tarjeta => {
            tarjeta.style.display = tarjeta.dataset.busqueda.includes(busqueda) ? "block" : "none";
        });
    });
}

function crearPDFEncomienda(registro) {
    const { jsPDF } = window.jspdf;
    // Formato horizontal para conservar todo el reporte en una página.
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    registrarFuentePDF(pdf);
    const ancho = pdf.internal.pageSize.getWidth();
    const alto = pdf.internal.pageSize.getHeight();
    const margen = 9;
    const util = ancho - margen * 2;
    const azul = [23, 59, 103];
    const azulClaro = [232, 242, 250];
    const rojo = [190, 35, 45];
    const logo = document.querySelector(".logo img");

    pdf.setFillColor(...azul);
    pdf.rect(0, 0, ancho, 34, "F");
    if (logo?.complete && logo.naturalWidth) {
        const escala = Math.min(61 / logo.naturalWidth, 27 / logo.naturalHeight);
        const logoAncho = logo.naturalWidth * escala;
        const logoAlto = logo.naturalHeight * escala;
        pdf.addImage(logo, "PNG", margen, 3.5 + (27 - logoAlto) / 2, logoAncho, logoAlto);
    }
    pdf.setFont("DejaVuSans", "bold");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(13);
    pdf.text("REPORTE DE ENCOMIENDA", ancho - margen, 10, { align: "right" });
    pdf.setFontSize(9);
    pdf.text(registro.numeroDocumento, ancho - margen, 18, { align: "right" });
    pdf.setFont("DejaVuSans", "normal");
    pdf.setFontSize(7);
    pdf.text("Soluciones Segura · Mantenimiento Confiable y Tecnología al Mejor Precio", ancho - margen, 25, { align: "right" });

    // Aviso de fragilidad visible en el reporte.
    pdf.setFillColor(...rojo);
    pdf.roundedRect(ancho - margen - 54, 27, 54, 5, 1.5, 1.5, "F");
    pdf.setFont("DejaVuSans", "bold");
    pdf.setFontSize(7);
    pdf.setTextColor(255, 255, 255);
    pdf.text("FRÁGIL · MANEJAR CON CUIDADO", ancho - margen - 27, 30.5, { align: "center" });

    const tituloSeccion = (texto, x, y, w, color = azul) => {
        pdf.setFillColor(...color);
        pdf.roundedRect(x, y, w, 6.5, 1.2, 1.2, "F");
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(7.5);
        pdf.setTextColor(255, 255, 255);
        pdf.text(texto, x + 2, y + 4.5);
    };
    const tablaDatos = (filas, x, y, w, etiquetaW = 28) => {
        pdf.autoTable({
            startY: y,
            tableWidth: w,
            margin: { left: x, right: ancho - x - w, top: 0, bottom: 0 },
            body: filas,
            theme: "grid",
            styles: { font: "DejaVuSans", fontSize: 6.5, cellPadding: 1.35, overflow: "linebreak", textColor: [40, 50, 65], lineColor: [200, 212, 226], minCellHeight: 4.1 },
            columnStyles: { 0: { cellWidth: etiquetaW, fontStyle: "bold", fillColor: azulClaro } },
            pageBreak: "avoid",
            rowPageBreak: "avoid"
        });
        return pdf.lastAutoTable.finalY;
    };

    // Remitente y destinatario en columnas paralelas para ahorrar altura.
    const mitad = (util - 5) / 2;
    const xIzq = margen;
    const xDer = margen + mitad + 5;
    const yTitulo = 38;
    tituloSeccion("DATOS DEL REMITENTE · SOLUCIONES SEGURA", xIzq, yTitulo, mitad);
    tituloSeccion("DATOS DEL DESTINATARIO Y DEL ENVÍO", xDer, yTitulo, mitad);
    const finRemitente = tablaDatos([
        ["Nombre", "Erick A. Segura Paniagua"],
        ["Teléfono", "6071-1827"],
        ["Sitio web", "solucionesseguracr.com"],
        ["Correo", "soluciones.segura81@gmail.com"],
        ["Dirección", "Puerto Viejo de Sarapiquí, Heredia, Costa Rica"]
    ], xIzq, yTitulo + 7, mitad, 25);
    const finDestinatario = tablaDatos([
        ["Destinatario", registro.destinatario],
        ["Teléfono", registro.telefono || "No indicado"],
        ["Dirección", registro.direccion || "No indicada"],
        ["Ciudad / cantón", registro.ciudad || "No indicada"],
        ["Fecha del envío", registro.fechaEnvio],
        ["Empresa", registro.empresa]
    ], xDer, yTitulo + 7, mitad, 29);
    let y = Math.max(finRemitente, finDestinatario) + 3;

    // Título y distintivo de frágil a la misma altura.
    const anchoAvisoFragil = 75;
    tituloSeccion("DETALLE DEL PRODUCTO", margen, y, util - anchoAvisoFragil - 3);
    pdf.setFillColor(...rojo);
    pdf.roundedRect(ancho - margen - anchoAvisoFragil, y, anchoAvisoFragil, 6.5, 1.2, 1.2, "F");
    pdf.setFont("DejaVuSans", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text("FRÁGIL · MANEJAR CON CUIDADO", ancho - margen - anchoAvisoFragil / 2, y + 4.5, { align: "center" });
    pdf.autoTable({
        startY: y + 7,
        tableWidth: util,
        head: [["CANT.", "DESCRIPCIÓN", "MARCA / MODELO", "SERIE / REFERENCIA", "OBSERVACIONES"]],
        body: [[registro.cantidad, registro.descripcion, registro.marcaModelo || "-", registro.serie || "-", registro.observaciones || "-"]],
        theme: "grid",
        styles: { font: "DejaVuSans", fontSize: 6.5, cellPadding: 1.5, overflow: "linebreak", textColor: [40, 50, 65], lineColor: [180, 198, 218], minCellHeight: 7 },
        headStyles: { fillColor: azul, textColor: [255, 255, 255], fontStyle: "bold", halign: "center" },
        columnStyles: { 0: { cellWidth: 13, halign: "center" }, 1: { cellWidth: 62 }, 2: { cellWidth: 52 }, 3: { cellWidth: 48 }, 4: { cellWidth: "auto" } },
        margin: { left: margen, right: margen, top: 0, bottom: 0 },
        pageBreak: "avoid",
        rowPageBreak: "avoid"
    });
    y = pdf.lastAutoTable.finalY + 4;

    tituloSeccion("DETALLES DEL ENVÍO", margen, y, util);
    pdf.autoTable({
        startY: y + 7,
        tableWidth: util,
        head: [["TIPO DE ENVÍO", "CONDICIÓN DEL PRODUCTO", "ACCESORIOS", "EMPAQUE", "REFERENCIA INTERNA"]],
        body: [[registro.tipoEnvio, registro.condicion, registro.accesorios, registro.empaque, registro.numeroDocumento]],
        theme: "grid",
        styles: { font: "DejaVuSans", fontSize: 6.5, cellPadding: 1.5, overflow: "linebreak", halign: "center", textColor: [40, 50, 65], lineColor: [180, 198, 218], minCellHeight: 7 },
        headStyles: { fillColor: azulClaro, textColor: azul, fontStyle: "bold", halign: "center" },
        margin: { left: margen, right: margen, top: 0, bottom: 0 },
        pageBreak: "avoid",
        rowPageBreak: "avoid"
    });
    y = pdf.lastAutoTable.finalY + 5;

    // Bloque compacto para conservar el formato horizontal de una página.
    const finMetodosPago = agregarMetodosPagoPDF(pdf, margen, y, util, true);

    // Firmas al pie, con el remitente identificado sobre su línea.
    pdf.setDrawColor(120, 135, 150);
    const firmaY = Math.min(Math.max(finMetodosPago + 7, 154), 171);
    pdf.setFont("DejaVuSans", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(70, 80, 95);
    pdf.text("Erick A. Segura Paniagua", margen + 55, firmaY - 1.5, { align: "center" });
    pdf.setDrawColor(100, 110, 125);
    pdf.line(margen + 18, firmaY + 1, margen + 92, firmaY + 1);
    pdf.line(ancho - margen - 92, firmaY + 1, ancho - margen - 18, firmaY + 1);
    pdf.setFont("DejaVuSans", "normal");
    pdf.setFontSize(7);
    pdf.text("Entregado por: Soluciones Segura", margen + 55, firmaY + 6, { align: "center" });
    pdf.text("Recibido por: Nombre y firma", ancho - margen - 55, firmaY + 6, { align: "center" });
    agregarCierreClientePDF(pdf, margen, alto - 24, util, true);
    return pdf;
}

async function generarPDFEncomienda(numeroDocumento = null, accion = "imprimir") {
    if (!window.jspdf?.jsPDF) {
        alert("No se encuentra cargada la librería PDF.");
        return;
    }
    let registro = numeroDocumento
        ? obtenerHistorialEncomiendas().find(item => item.numeroDocumento === numeroDocumento)
        : guardarEncomienda(true);
    if (!registro) {
        if (numeroDocumento) alert("No se encontró el reporte de encomienda.");
        else alert("Completá los datos obligatorios y guarda la encomienda antes de generar el PDF.");
        return;
    }

    try {
        const pdf = crearPDFEncomienda(registro);
        const blob = pdf.output("blob");
        const nombreCliente = (registro.destinatario || "destinatario").replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]+/g, "_");
        const nombreArchivo = `Soluciones-Segura-${registro.numeroDocumento}_${nombreCliente}.pdf`;

        if (accion === "imprimir") {
            const url = URL.createObjectURL(blob);
            const ventana = window.open(url, "_blank");
            if (!ventana) {
                descargarArchivo(blob, nombreArchivo);
                alert("El navegador bloqueó la vista de impresión. El PDF se descargó para que puedas imprimirlo.");
                setTimeout(() => URL.revokeObjectURL(url), 60000);
                return;
            }
            ventana.addEventListener("load", () => ventana.print());
            return;
        }

        const mensaje = `Reporte de encomienda ${registro.numeroDocumento} de Soluciones Segura.`;
        const archivo = new File([blob], nombreArchivo, { type: "application/pdf" });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [archivo] })) {
            try {
                await navigator.share({ files: [archivo] });
                return;
            } catch (error) {
                if (error.name === "AbortError") return;
                console.warn("No se pudo compartir el PDF desde el menú del dispositivo:", error);
            }
        }
        descargarArchivo(blob, nombreArchivo);
        window.open("https://wa.me/?text=" + encodeURIComponent(mensaje), "_blank");
        alert("El PDF se descargó y WhatsApp se abrió con el mensaje. Adjuntá el archivo descargado en el chat.");
    } catch (error) {
        console.error("Error al crear el reporte de encomienda:", error);
        alert("No se pudo generar el reporte. Revisá la consola para más detalles.");
    }
}

document.getElementById("tipoEnvioEncomienda").addEventListener("change", evento => {
    document.getElementById("otroTipoEnvioEncomiendaCampo").style.display = evento.target.value === "Otro" ? "block" : "none";
});
document.getElementById("empaqueEncomienda").addEventListener("change", evento => {
    document.getElementById("otroEmpaqueEncomiendaCampo").style.display = evento.target.value === "Otro" ? "block" : "none";
});
document.getElementById("btnGuardarEncomienda").addEventListener("click", () => guardarEncomienda());
document.getElementById("btnImprimirEncomienda").addEventListener("click", () => generarPDFEncomienda(null, "imprimir"));
document.getElementById("btnWhatsAppEncomienda").addEventListener("click", () => generarPDFEncomienda(null, "whatsapp"));
document.getElementById("btnNuevaEncomienda").addEventListener("click", nuevaEncomienda);
document.getElementById("btnHistorialEncomiendas").addEventListener("click", mostrarHistorialEncomiendas);
document.getElementById("fechaEncomienda").value = fechaLocalISO();


// ==========================================
// SOLICITUDES DE GARANTÍA
// ==========================================

let garantiaActual = null;

function obtenerHistorialGarantias() {
    try {
        const historial = JSON.parse(localStorage.getItem("historialSolicitudesGarantia") || "[]");
        return Array.isArray(historial) ? historial : [];
    } catch {
        return [];
    }
}

function leerFormularioGarantia() {
    const valor = id => document.getElementById(id)?.value.trim() || "";
    const checks = nombre => Array.from(document.querySelectorAll(`input[name="${nombre}"]:checked`)).map(campo => campo.value);
    return {
        proveedor: valor("proveedorGarantia"),
        contactoProveedor: valor("contactoProveedorGarantia"),
        telefonoProveedor: valor("telefonoProveedorGarantia"),
        correoProveedor: valor("correoProveedorGarantia"),
        factura: valor("facturaGarantia"),
        fechaCompra: valor("fechaCompraGarantia"),
        pedido: valor("pedidoGarantia"),
        fechaSolicitud: valor("fechaSolicitudGarantia"),
        tipoProducto: valor("tipoProductoGarantia"),
        marca: valor("marcaGarantia"),
        modelo: valor("modeloGarantia"),
        serie: valor("serieGarantia"),
        parte: valor("parteGarantia"),
        imei: valor("imeiGarantia"),
        cantidad: Math.max(1, Number(valor("cantidadGarantia")) || 1),
        garantiaFabrica: valor("garantiaFabrica"),
        tiempoGarantia: valor("tiempoGarantia"),
        falla: valor("fallaGarantia"),
        diagnostico: valor("diagnosticoGarantia"),
        estadoFisico: checks("estadoFisicoGarantia"),
        detalleEstado: valor("detalleEstadoGarantia"),
        accesorios: valor("accesoriosGarantia"),
        evidencia: valor("evidenciaGarantia"),
        solicitud: checks("solicitudGarantia"),
        otraSolicitud: valor("otraSolicitudGarantia"),
        observaciones: valor("observacionesGarantia"),
        resolucion: valor("resolucionGarantia"),
        fechaResolucion: valor("fechaResolucionGarantia"),
        recibidoProveedor: valor("recibidoProveedorGarantia"),
        responsable: "Erick Segura Paniagua"
    };
}

function guardarGarantia(silencioso = false) {
    const datos = leerFormularioGarantia();
    if (!datos.proveedor || !datos.factura || !datos.fechaCompra || !datos.tipoProducto) {
        if (!silencioso) alert("Completá la empresa proveedora, factura, fecha de compra y tipo de producto.");
        return null;
    }

    const historial = obtenerHistorialGarantias();
    const referencia = garantiaActual || (() => {
        const consecutivo = (Number(localStorage.getItem("consecutivoGarantia")) || 0) + 1;
        localStorage.setItem("consecutivoGarantia", String(consecutivo));
        return "GAR-" + String(consecutivo).padStart(4, "0");
    })();
    const indice = historial.findIndex(item => item.numeroDocumento === referencia);
    const registro = {
        ...datos,
        numeroDocumento: referencia,
        fechaRegistro: indice >= 0 ? historial[indice].fechaRegistro : new Date().toISOString()
    };

    if (indice >= 0) historial[indice] = registro;
    else historial.push(registro);

    localStorage.setItem("historialSolicitudesGarantia", JSON.stringify(historial));
    garantiaActual = referencia;
    document.getElementById("referenciaGarantia").value = referencia;
    document.getElementById("mensajeGarantia").textContent = `Solicitud ${referencia} guardada correctamente.`;
    return registro;
}

function nuevaGarantia() {
    garantiaActual = null;
    const formulario = document.getElementById("formularioGarantia");
    formulario.querySelectorAll("input, textarea").forEach(campo => {
        if (campo.type === "checkbox") campo.checked = false;
        else if (campo.id === "cantidadGarantia") campo.value = "1";
        else if (campo.id === "fechaSolicitudGarantia") campo.value = fechaLocalISO();
        else campo.value = "";
    });
    document.getElementById("garantiaFabrica").selectedIndex = 0;
    document.getElementById("resolucionGarantia").selectedIndex = 0;
    document.getElementById("mensajeGarantia").textContent = "";
    cambiarVistaOtroGarantia();
    document.getElementById("formularioGarantia").style.display = "block";
    document.getElementById("historialGarantia").style.display = "none";
}

function cargarGarantia(numeroDocumento) {
    const registro = obtenerHistorialGarantias().find(item => item.numeroDocumento === numeroDocumento);
    if (!registro) {
        alert("No se encontró la solicitud de garantía.");
        mostrarHistorialGarantia();
        return;
    }

    nuevaGarantia();
    garantiaActual = registro.numeroDocumento;
    const poner = (id, dato) => { document.getElementById(id).value = dato ?? ""; };
    const mapa = {
        proveedorGarantia: "proveedor", contactoProveedorGarantia: "contactoProveedor",
        telefonoProveedorGarantia: "telefonoProveedor", correoProveedorGarantia: "correoProveedor",
        facturaGarantia: "factura", fechaCompraGarantia: "fechaCompra", pedidoGarantia: "pedido",
        fechaSolicitudGarantia: "fechaSolicitud", tipoProductoGarantia: "tipoProducto", marcaGarantia: "marca",
        modeloGarantia: "modelo", serieGarantia: "serie", parteGarantia: "parte", imeiGarantia: "imei",
        cantidadGarantia: "cantidad", tiempoGarantia: "tiempoGarantia", fallaGarantia: "falla",
        diagnosticoGarantia: "diagnostico", detalleEstadoGarantia: "detalleEstado", accesoriosGarantia: "accesorios",
        evidenciaGarantia: "evidencia", otraSolicitudGarantia: "otraSolicitud", observacionesGarantia: "observaciones",
        resolucionGarantia: "resolucion", fechaResolucionGarantia: "fechaResolucion",
        recibidoProveedorGarantia: "recibidoProveedor", referenciaGarantia: "numeroDocumento"
    };
    Object.entries(mapa).forEach(([id, clave]) => poner(id, registro[clave]));
    poner("garantiaFabrica", registro.garantiaFabrica || "Sí");
    ["estadoFisicoGarantia", "solicitudGarantia"].forEach(nombre => {
        const seleccionados = registro[nombre === "estadoFisicoGarantia" ? "estadoFisico" : "solicitud"] || [];
        document.querySelectorAll(`input[name="${nombre}"]`).forEach(campo => {
            campo.checked = seleccionados.includes(campo.value);
        });
    });
    cambiarVistaOtroGarantia();
    document.getElementById("mensajeGarantia").textContent = `Editando solicitud ${registro.numeroDocumento}.`;
    mostrarFormularioGarantia();
}

function mostrarFormularioGarantia() {
    document.getElementById("historialGarantia").style.display = "none";
    document.getElementById("formularioGarantia").style.display = "block";
}

function mostrarHistorialGarantia() {
    const historial = obtenerHistorialGarantias();
    const panel = document.getElementById("historialGarantia");
    document.getElementById("formularioGarantia").style.display = "none";
    panel.style.display = "block";
    if (!historial.length) {
        panel.innerHTML = `<h2>Historial de solicitudes de garantía</h2><p>No hay solicitudes guardadas.</p><button type="button" class="btn-calcular" onclick="mostrarFormularioGarantia()">VOLVER AL FORMULARIO</button>`;
        return;
    }

    panel.innerHTML = `
        <h2>Historial de solicitudes de garantía</h2>
        <input type="search" id="buscarHistorialGarantia" placeholder="Buscar por número, proveedor, factura o producto" style="width:100%;padding:12px;margin:10px 0 16px;">
        <div id="listaHistorialGarantia">${historial.slice().reverse().map(registro => {
            const terminos = [registro.numeroDocumento, registro.proveedor, registro.factura, registro.tipoProducto, registro.marca, registro.modelo].join(" ").toLowerCase();
            return `<article data-busqueda="${escaparHTML(terminos)}" style="border:1px solid #d1dbe7;padding:14px;margin-bottom:12px;border-radius:10px;background:#f8fbfe;">
                <h3>${escaparHTML(registro.numeroDocumento)}</h3>
                <p><strong>Proveedor:</strong> ${escaparHTML(registro.proveedor)} · <strong>Factura:</strong> ${escaparHTML(registro.factura)}</p>
                <p><strong>Producto:</strong> ${escaparHTML([registro.tipoProducto, registro.marca, registro.modelo].filter(Boolean).join(" "))}</p>
                <p><strong>Resolución:</strong> ${escaparHTML(registro.resolucion || "Pendiente")}</p>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                    <button type="button" class="btn-calcular" onclick="cargarGarantia('${registro.numeroDocumento}')">VER / EDITAR</button>
                    <button type="button" class="btn-calcular" onclick="generarPDFGarantia('${registro.numeroDocumento}','imprimir')">IMPRIMIR / PDF</button>
                    <button type="button" class="btn-calcular" onclick="generarPDFGarantia('${registro.numeroDocumento}','whatsapp')">WHATSAPP</button>
                </div>
            </article>`;
        }).join("")}</div>
        <button type="button" class="btn-calcular" onclick="mostrarFormularioGarantia()">VOLVER AL FORMULARIO</button>`;

    document.getElementById("buscarHistorialGarantia").addEventListener("input", function () {
        const busqueda = this.value.trim().toLowerCase();
        panel.querySelectorAll("#listaHistorialGarantia [data-busqueda]").forEach(tarjeta => {
            tarjeta.style.display = tarjeta.dataset.busqueda.includes(busqueda) ? "block" : "none";
        });
    });
}

function crearPDFGarantia(registro) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
    registrarFuentePDF(pdf);
    const ancho = pdf.internal.pageSize.getWidth();
    const alto = pdf.internal.pageSize.getHeight();
    const margen = 8;
    const azul = [23, 59, 103];
    const azulClaro = [232, 242, 250];
    const gris = [55, 65, 80];
    const logo = document.querySelector(".logo img");

    pdf.setFillColor(...azul);
    pdf.rect(0, 0, ancho, 24, "F");
    if (logo?.complete && logo.naturalWidth) {
        const escala = Math.min(55 / logo.naturalWidth, 20 / logo.naturalHeight);
        pdf.addImage(logo, "PNG", margen, 2 + (20 - logo.naturalHeight * escala) / 2,
            logo.naturalWidth * escala, logo.naturalHeight * escala);
    }
    pdf.setFont("DejaVuSans", "bold");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(13);
    pdf.text("BOLETA DE SOLICITUD DE GARANTÍA", ancho - margen, 9, { align: "right" });
    pdf.setFontSize(8.5);
    pdf.text(`${registro.numeroDocumento}  ·  Fecha: ${registro.fechaSolicitud || "-"}`, ancho - margen, 17, { align: "right" });

    const panel = (titulo, x, y, w, h) => {
        pdf.setDrawColor(145, 175, 205);
        pdf.setLineWidth(0.25);
        pdf.setFillColor(255, 255, 255);
        pdf.roundedRect(x, y, w, h, 1.4, 1.4, "FD");
        pdf.setFillColor(...azul);
        pdf.roundedRect(x, y, w, 5.2, 1.4, 1.4, "F");
        pdf.rect(x, y + 3.2, w, 2, "F");
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(6.3);
        pdf.setTextColor(255, 255, 255);
        pdf.text(titulo.toUpperCase(), x + 2, y + 3.7);
    };
    const textoAjustado = (texto, x, y, w, h, tamano = 6.3, negrita = false) => {
        const valor = String(texto || "-");
        let lineas = [];
        let tamanoFinal = tamano;
        for (let fuente = tamano; fuente >= 4.8; fuente -= 0.3) {
            pdf.setFont("DejaVuSans", negrita ? "bold" : "normal");
            pdf.setFontSize(fuente);
            lineas = pdf.splitTextToSize(valor, w);
            if (lineas.length * (fuente * 0.42) <= h) {
                tamanoFinal = fuente;
                break;
            }
            tamanoFinal = fuente;
        }
        pdf.setFont("DejaVuSans", negrita ? "bold" : "normal");
        pdf.setFontSize(tamanoFinal);
        pdf.setTextColor(...gris);
        const altoLinea = tamanoFinal * 0.42;
        const maxLineas = Math.max(1, Math.floor(h / altoLinea));
        if (lineas.length > maxLineas) {
            lineas = lineas.slice(0, maxLineas);
            const ultima = lineas.length - 1;
            lineas[ultima] = lineas[ultima].replace(/\s+$/, "") + "…";
        }
        pdf.text(lineas, x, y);
    };
    const campo = (etiqueta, valor, x, y, w, h = 5.2) => {
        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(5.2);
        pdf.setTextColor(...azul);
        pdf.text(etiqueta, x, y + 1.8);
        textoAjustado(valor, x + 25, y + 1.8, w - 26, h - 1.6, 6.2);
    };
    const opciones = valores => valores?.length ? valores.join(" · ") : "No indicado";

    const margenInterior = 4;
    const anchoPanel = (ancho - margen * 2 - 4) / 2;
    const x2 = margen + anchoPanel + 4;
    let y = 27;
    panel("Datos del proveedor", margen, y, anchoPanel, 29);
    panel("Datos de compra", x2, y, anchoPanel, 29);
    [
        ["Empresa", registro.proveedor], ["Contacto", registro.contactoProveedor],
        ["Teléfono", registro.telefonoProveedor], ["Correo", registro.correoProveedor]
    ].forEach((fila, i) => campo(fila[0], fila[1], margen + margenInterior, y + 7 + i * 5.1, anchoPanel - margenInterior * 2, 4.8));
    [
        ["Factura", registro.factura], ["Fecha compra", registro.fechaCompra],
        ["Pedido / ref.", registro.pedido], ["Solicitud / N.°", `${registro.fechaSolicitud || "-"}  /  ${registro.numeroDocumento}`]
    ].forEach((fila, i) => campo(fila[0], fila[1], x2 + margenInterior, y + 7 + i * 5.1, anchoPanel - margenInterior * 2, 4.8));

    y = 59;
    panel("Datos del producto", margen, y, ancho - margen * 2, 38);
    const anchoCelda = (ancho - margen * 2 - 8) / 2;
    const filasProducto = [
        [["Tipo", registro.tipoProducto], ["Marca", registro.marca]],
        [["Modelo", registro.modelo], ["Serie (S/N)", registro.serie]],
        [["N.° de parte (P/N)", registro.parte], ["IMEI / MAC / Tag", registro.imei]],
        [["Cantidad", registro.cantidad], ["Garantía fábrica / tiempo", `${registro.garantiaFabrica || "-"} · ${registro.tiempoGarantia || "No indicado"}`]]
    ];
    filasProducto.forEach((fila, i) => fila.forEach((dato, j) => {
        campo(dato[0], dato[1], margen + 4 + j * (anchoCelda + 4), y + 7 + i * 7.2, anchoCelda, 6.8);
    }));

    y = 100;
    panel("Descripción de la falla", margen, y, ancho - margen * 2, 19);
    textoAjustado(registro.falla, margen + 3, y + 9, ancho - margen * 2 - 6, 9, 6.5);

    y = 122;
    panel("Diagnóstico y pruebas realizadas", margen, y, anchoPanel, 30);
    textoAjustado(registro.diagnostico, margen + 3, y + 9, anchoPanel - 6, 17, 6.2);
    panel("Estado físico del producto", x2, y, anchoPanel, 30);
    textoAjustado(opciones(registro.estadoFisico) + (registro.detalleEstado ? ` · ${registro.detalleEstado}` : ""), x2 + 3, y + 9, anchoPanel - 6, 17, 6.2);

    y = 155;
    panel("Accesorios entregados", margen, y, anchoPanel, 21);
    textoAjustado(registro.accesorios, margen + 3, y + 9, anchoPanel - 6, 9, 6.2);
    panel("Evidencia adjunta", x2, y, anchoPanel, 21);
    textoAjustado(registro.evidencia, x2 + 3, y + 9, anchoPanel - 6, 9, 6.2);

    y = 179;
    panel("Solicitud al proveedor", margen, y, anchoPanel, 25);
    const solicitudCompleta = [...(registro.solicitud || []), registro.otraSolicitud].filter(Boolean);
    textoAjustado(opciones(solicitudCompleta), margen + 3, y + 9, anchoPanel - 6, 13, 6.2);
    panel("Observaciones", x2, y, anchoPanel, 25);
    textoAjustado(registro.observaciones, x2 + 3, y + 9, anchoPanel - 6, 13, 6.2);

    y = 207;
    const anchoCol = (ancho - margen * 2 - 6) / 3;
    const xCol2 = margen + anchoCol + 3;
    const xCol3 = xCol2 + anchoCol + 3;
    panel("Responsable de Soluciones Segura", margen, y, anchoCol, 43);
    pdf.setFont("DejaVuSans", "bold");
    pdf.setFontSize(6.3);
    pdf.setTextColor(...gris);
    pdf.text("Erick Segura Paniagua", margen + anchoCol / 2, y + 14, { align: "center" });
    pdf.setDrawColor(100, 110, 125);
    pdf.line(margen + 5, y + 18, margen + anchoCol - 5, y + 18);
    pdf.setFont("DejaVuSans", "normal");
    pdf.setFontSize(5.7);
    pdf.text("Nombre y firma", margen + anchoCol / 2, y + 22, { align: "center" });
    pdf.text(`Fecha: ${registro.fechaSolicitud || "____ / ____ / ______"}`, margen + 3, y + 34);

    panel("Recibido por el proveedor", xCol2, y, anchoCol, 43);
    textoAjustado(registro.recibidoProveedor || "Nombre: __________________", xCol2 + 3, y + 12, anchoCol - 6, 6, 5.8);
    pdf.setDrawColor(100, 110, 125);
    pdf.line(xCol2 + 5, y + 26, xCol2 + anchoCol - 5, y + 26);
    pdf.setFont("DejaVuSans", "normal");
    pdf.setFontSize(5.7);
    pdf.text("Firma", xCol2 + anchoCol / 2, y + 30, { align: "center" });
    pdf.text("Fecha: ____ / ____ / ______", xCol2 + 3, y + 37);

    panel("Resolución de garantía", xCol3, y, anchoCol, 43);
    textoAjustado(`${registro.resolucion || "Pendiente"} · Fecha: ${registro.fechaResolucion || "-"}`, xCol3 + 3, y + 12, anchoCol - 6, 8, 5.8, true);
    textoAjustado(registro.observaciones || "Observaciones: __________________", xCol3 + 3, y + 23, anchoCol - 6, 13, 5.5);

    agregarCierreClientePDF(pdf, margen, 253, ancho - margen * 2, true, true);
    return pdf;
}

async function generarPDFGarantia(numeroDocumento = null, accion = "imprimir") {
    if (!window.jspdf?.jsPDF) {
        alert("No se encuentra cargada la librería PDF.");
        return;
    }
    const registro = numeroDocumento
        ? obtenerHistorialGarantias().find(item => item.numeroDocumento === numeroDocumento)
        : guardarGarantia(true);
    if (!registro) {
        if (numeroDocumento) alert("No se encontró la solicitud de garantía.");
        else alert("Completá los campos obligatorios y guarda la solicitud antes de generar el PDF.");
        return;
    }

    try {
        const pdf = crearPDFGarantia(registro);
        const blob = pdf.output("blob");
        const nombreProveedor = (registro.proveedor || "proveedor").replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]+/g, "_");
        const nombreArchivo = `Soluciones-Segura-${registro.numeroDocumento}_${nombreProveedor}.pdf`;
        if (accion === "imprimir") {
            const url = URL.createObjectURL(blob);
            const ventana = window.open(url, "_blank");
            if (!ventana) {
                descargarArchivo(blob, nombreArchivo);
                alert("El PDF se descargó. Puedes abrirlo e imprimirlo.");
                setTimeout(() => URL.revokeObjectURL(url), 60000);
            } else {
                ventana.addEventListener("load", () => ventana.print());
            }
            return;
        }

        const archivo = new File([blob], nombreArchivo, { type: "application/pdf" });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [archivo] })) {
            try {
                await navigator.share({ files: [archivo] });
                return;
            } catch (error) {
                if (error.name === "AbortError") return;
                console.warn("No se pudo compartir el PDF:", error);
            }
        }
        descargarArchivo(blob, nombreArchivo);
        const mensaje = `Solicitud de garantía ${registro.numeroDocumento} de Soluciones Segura.`;
        window.open("https://wa.me/?text=" + encodeURIComponent(mensaje), "_blank");
        alert("El PDF se descargó y WhatsApp se abrió con el mensaje. Adjuntá el archivo en el chat.");
    } catch (error) {
        console.error("Error al generar la solicitud de garantía:", error);
        alert("No se pudo generar el PDF de garantía. Revisá la consola para más detalles.");
    }
}

function cambiarVistaOtroGarantia() {
    const otro = document.querySelector('input[name="estadoFisicoGarantia"][value="Otro"]')?.checked;
    document.getElementById("detalleEstadoGarantia").disabled = !otro;
}

document.querySelectorAll('input[name="estadoFisicoGarantia"]').forEach(campo => campo.addEventListener("change", cambiarVistaOtroGarantia));
document.getElementById("btnGuardarGarantia").addEventListener("click", () => guardarGarantia());
document.getElementById("btnImprimirGarantia").addEventListener("click", () => generarPDFGarantia(null, "imprimir"));
document.getElementById("btnWhatsAppGarantia").addEventListener("click", () => generarPDFGarantia(null, "whatsapp"));
document.getElementById("btnNuevaGarantia").addEventListener("click", nuevaGarantia);
document.getElementById("btnHistorialGarantia").addEventListener("click", mostrarHistorialGarantia);
document.getElementById("fechaSolicitudGarantia").value = fechaLocalISO();
cambiarVistaOtroGarantia();
