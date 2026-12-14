// ==========================================
// SOLUCIONES SEGURA
// CALCULADORA DE PRECIOS
// ==========================================


// ==========================================
// 1. ELEMENTOS DE LA PANTALLA
// ==========================================

// ==========================================
// DOCUMENTOS: LISTA TEMPORAL DE PRODUCTOS
// ==========================================

let productosDocumento = [];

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
                <div class="registro-historial">

                    <h3 style="
    color:#173b67;
    margin-bottom:12px;
    width:100%;
    flex:0 0 100%;
">
    ${nombre}
</h3>

                    ${imagenHTML}

                    <p style="font-weight:bold; color:#555;">
                        Modalidad: ${modalidad}
                    </p>

                    <div style="line-height:1.9; text-align:left;">

                        ${datosCompra}

                        ${datosPrecio}

                        <p style="font-size:12px; color:#777;">
                            ${escaparHTML(producto.fecha || "")}
                        </p>

                    </div>

                    <button
                        type="button"
                        class="btn-eliminar"
                        data-indice="${indice}"
                    >
                        ELIMINAR PRODUCTO
                    </button>

                </div>
            `;
        })
    );

    lista.innerHTML = registros.join("");

    // ACTIVAR BOTONES PARA ELIMINAR REGISTROS
    lista.querySelectorAll(".btn-eliminar").forEach(boton => {

        boton.addEventListener("click", () => {
            eliminarRegistro(Number(boton.dataset.indice));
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


    // 7. GUARDAR HISTORIAL

    const producto = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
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

    historial.unshift(producto);
guardarHistorial();

guardarImagenHistorial(producto.id, imagenesProducto.USD)
    .catch(error => console.error("Error al guardar la imagen USD:", error));

mostrarHistorial();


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

// GUARDAR PRODUCTO EN EL HISTORIAL CRC
const productoHistorialCRC = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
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

historial.unshift(productoHistorialCRC);
guardarHistorial();
mostrarHistorial();

guardarImagenHistorial(productoHistorialCRC.id, imagenesProducto.CRC)
    .catch(error => console.error("Error al guardar la imagen CRC:", error));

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

// GUARDAR PRODUCTO EN EL HISTORIAL USA
const productoHistorialUSA = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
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

historial.unshift(productoHistorialUSA);
guardarHistorial();
mostrarHistorial();

guardarImagenHistorial(productoHistorialUSA.id, imagenesProducto.USA)
    .catch(error => console.error("Error al guardar la imagen USA:", error));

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

function cambiarModalidad(nombre) {

    if (!formulariosModalidad[nombre]) {
        console.error("Modalidad no encontrada:", nombre);
        return;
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

cambiarModalidad("dolares");

// ==========================================
// 10. INICIALIZAR APLICACIÓN
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    cargarConfiguracion();

    mostrarHistorial();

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
// GENERADOR DE PUBLICIDAD - PROVEEDOR USD
// ==========================================


function dibujarNombreProducto(ctx, nombre) {

    const anchoMaximo = 900;
    const maxLineas = 2;

    let lineas = [];
    let tamanoFuente = 38;

    // Buscar un tamaño de letra que permita mostrar
    // el nombre en un máximo de dos líneas.
    for (let tamano = 38; tamano >= 24; tamano--) {

        ctx.font = `bold ${tamano}px Arial`;

        const palabras = nombre.trim().split(/\s+/);
        const resultado = [];
        let linea = "";

        for (const palabra of palabras) {

            const prueba = linea
                ? linea + " " + palabra
                : palabra;

            if (
                ctx.measureText(prueba).width <= anchoMaximo ||
                linea === ""
            ) {
                linea = prueba;
            } else {
                resultado.push(linea);
                linea = palabra;
            }

        }

        if (linea) {
            resultado.push(linea);
        }

        lineas = resultado;
        tamanoFuente = tamano;

        if (lineas.length <= maxLineas) {
            break;
        }

    }

    ctx.font = `bold ${tamanoFuente}px Arial`;
    ctx.fillStyle = "#173b67";
    ctx.textAlign = "center";

    // Si el nombre supera dos líneas,
    // conservar la mayor cantidad posible de texto.
    if (lineas.length > 2) {

        let segundaLinea = lineas.slice(1).join(" ");

        while (
            segundaLinea.length > 0 &&
            ctx.measureText(segundaLinea + "…").width > anchoMaximo
        ) {
            segundaLinea = segundaLinea.slice(0, -1);
        }

        lineas = [
            lineas[0],
            segundaLinea.trim() + "…"
        ];

    }

    // Centrar el nombre según la cantidad de líneas.
    if (lineas.length === 1) {

        ctx.fillText(lineas[0], 540, 390);

    } else {

        ctx.fillText(lineas[0], 540, 372);
        ctx.fillText(lineas[1], 540, 405);

    }

}


async function generarPublicidadUSD() {

    if (!datosPublicidadUSD || !datosPublicidadUSD.imagen) {
        alert("Primero calcula el precio y agrega una fotografía.");
        return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 1080;
    canvas.height = 1350;

    // FONDO
    const fondo = ctx.createLinearGradient(0, 0, 1080, 1350);
    fondo.addColorStop(0, "#173b67");
    fondo.addColorStop(1, "#0b1e35");

    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, 1080, 1350);

    // PANEL PRINCIPAL
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(45, 45, 990, 1260, 35);
    ctx.fill();

    // CARGAR LOGO
    const logo = new Image();
    logo.src = "logo.png";

    await new Promise((resolve, reject) => {
        logo.onload = resolve;
        logo.onerror = reject;
    });

    // LOGO
    ctx.drawImage(logo, 100, 75, 880, 260);

    // NOMBRE DEL PRODUCTO
    dibujarNombreProducto(ctx, datosPublicidadUSD.nombre);

    // FOTOGRAFÍA DEL PRODUCTO
    const foto = new Image();
    foto.src = datosPublicidadUSD.imagen;

    await new Promise((resolve, reject) => {
        foto.onload = resolve;
        foto.onerror = reject;
    });

    const maxAncho = 800;
    const maxAlto = 480;

    const escala = Math.min(
        maxAncho / foto.width,
        maxAlto / foto.height
    );

    const ancho = foto.width * escala;
    const alto = foto.height * escala;

    ctx.drawImage(
        foto,
        (1080 - ancho) / 2,
        420 + (480 - alto) / 2,
        ancho,
        alto
    );

    // PRECIOS DE LA PUBLICIDAD
    ctx.textAlign = "center";

    if (datosPublicidadUSD.porcentajeDescuento > 0) {

        // PRECIO NORMAL
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 30px Arial";

        ctx.fillText("PRECIO NORMAL", 540, 955);

        ctx.font = "bold 48px Arial";
        ctx.fillText(
            formatoColones(datosPublicidadUSD.precioFinal),
            540,
            1015
        );

        // DESCUENTO
        ctx.fillStyle = "#dc2626";
        ctx.font = "bold 36px Arial";

        ctx.fillText(
            `${datosPublicidadUSD.porcentajeDescuento}% DE DESCUENTO`,
            540,
            1080
        );

        // AHORRO
        ctx.fillStyle = "#15803d";
        ctx.font = "bold 25px Arial";

        ctx.fillText(
            `AHORRÁS ${formatoColones(datosPublicidadUSD.montoDescuento)}`,
            540,
            1125
        );

        // PRECIO FINAL
        ctx.fillStyle = "#173b67";
        ctx.font = "bold 48px Arial";

        ctx.fillText("PRECIO FINAL", 540, 1170);

        // IMPORTE DEL PRECIO FINAL
        ctx.font = "bold 60px Arial";

        ctx.fillText(
            formatoColones(datosPublicidadUSD.precioACobrar),
            540,
            1240
        );

    } else {

        // SIN DESCUENTO: UN SOLO PRECIO
        ctx.fillStyle = "#173b67";
        ctx.font = "bold 38px Arial";

        ctx.fillText("PRECIO FINAL", 540, 1060);

        ctx.font = "bold 75px Arial";

        ctx.fillText(
            formatoColones(datosPublicidadUSD.precioACobrar),
            540,
            1150
        );

    }

    // ESLOGAN
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "Mantenimiento Confiable y Tecnología al Mejor Precio",
        540,
        1295
    );

    // MOSTRAR PUBLICIDAD
    let zonaPublicidad = document.getElementById("vistaPublicidadUSD");

    if (!zonaPublicidad) {

        zonaPublicidad = document.createElement("div");
        zonaPublicidad.id = "vistaPublicidadUSD";

        document.getElementById("btnGenerarPublicidadUSD")
            .insertAdjacentElement("afterend", zonaPublicidad);
    }

    const imagenGenerada = canvas.toDataURL("image/png");

    zonaPublicidad.innerHTML = `
    <div style="margin-top:20px; text-align:center;">

        <h3>PUBLICIDAD GENERADA</h3>

        <img
            src="${imagenGenerada}"
            alt="Publicidad del producto"
            style="width:100%; border-radius:10px;"
        />

        <a
            href="${imagenGenerada}"
            download="Publicidad-Soluciones-Segura.png"
            style="
                display:block;
                padding:15px;
                margin-top:12px;
                background:#173b67;
                color:white;
                border-radius:8px;
                text-decoration:none;
                font-weight:bold;
            "
        >
            DESCARGAR PUBLICIDAD
        </a>

        <button
            type="button"
            id="btnCompartirImagenUSD"
            style="
                width:100%;
                padding:15px;
                margin-top:10px;
                background:#187a45;
                color:white;
                border:none;
                border-radius:8px;
                font-weight:bold;
                cursor:pointer;
            "
        >
            COMPARTIR IMAGEN POR WHATSAPP
        </button>

    </div>
`;
// COMPARTIR IMAGEN POR WHATSAPP
document.getElementById("btnCompartirImagenUSD")
.addEventListener("click", async () => {

    canvas.toBlob(async (blob) => {

        if (!blob) {
            alert("No se pudo preparar la imagen.");
            return;
        }

        const archivo = new File(
            [blob],
            "Publicidad-Soluciones-Segura.png",
            { type: "image/png" }
        );

        // COMPARTIR DIRECTAMENTE SI EL NAVEGADOR LO PERMITE
        if (
            navigator.share &&
            navigator.canShare &&
            navigator.canShare({ files: [archivo] })
        ) {

            try {

                await navigator.share({
                    files: [archivo],
                    title: datosPublicidadUSD.nombre,
                    text: "¡Conocé este producto de Soluciones Segura!"
                });

            } catch (error) {

                if (error.name !== "AbortError") {
                    alert("No se pudo compartir la imagen.");
                }

            }

        } else {

            // ALTERNATIVA PARA NAVEGADORES SIN ENVÍO DE ARCHIVOS
            const enlace = document.createElement("a");

            enlace.href = URL.createObjectURL(blob);
            enlace.download = "Publicidad-Soluciones-Segura.png";
            enlace.click();

            setTimeout(() => {
                URL.revokeObjectURL(enlace.href);
            }, 1000);

            alert(
                "La imagen se descargó. Abrí WhatsApp, seleccioná el contacto y adjuntá la imagen descargada."
            );

        }

    }, "image/png");

});
}


// ==========================================
// GENERADOR DE PUBLICIDAD - PROVEEDOR CRC
// ==========================================

async function generarPublicidadCRC() {

    if (!datosPublicidadCRC || !datosPublicidadCRC.imagen) {
        alert("Primero calcula el precio y agrega una fotografía.");
        return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 1080;
    canvas.height = 1350;

    // FONDO
    const fondo = ctx.createLinearGradient(0, 0, 1080, 1350);
    fondo.addColorStop(0, "#173b67");
    fondo.addColorStop(1, "#0b1e35");

    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, 1080, 1350);

    // PANEL PRINCIPAL
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(45, 45, 990, 1260, 35);
    ctx.fill();

    // LOGO
    const logo = new Image();
    logo.src = "logo.png";

    await new Promise((resolve, reject) => {
        logo.onload = resolve;
        logo.onerror = reject;
    });

    ctx.drawImage(logo, 100, 75, 880, 260);

    // NOMBRE DEL PRODUCTO
    dibujarNombreProducto(ctx, datosPublicidadCRC.nombre);

    // FOTOGRAFÍA
    const foto = new Image();
    foto.src = datosPublicidadCRC.imagen;

    await new Promise((resolve, reject) => {
        foto.onload = resolve;
        foto.onerror = reject;
    });

    const escala = Math.min(
        800 / foto.width,
        480 / foto.height
    );

    const ancho = foto.width * escala;
    const alto = foto.height * escala;

    ctx.drawImage(
        foto,
        (1080 - ancho) / 2,
        420 + (480 - alto) / 2,
        ancho,
        alto
    );

    // PRECIOS
    ctx.textAlign = "center";

    if (datosPublicidadCRC.porcentajeDescuento > 0) {

        // PRECIO NORMAL
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 30px Arial";
        ctx.fillText("PRECIO NORMAL", 540, 955);

        ctx.font = "bold 48px Arial";
        ctx.fillText(
            formatoColones(datosPublicidadCRC.precioFinal),
            540,
            1015
        );

        // DESCUENTO
        ctx.fillStyle = "#dc2626";
        ctx.font = "bold 36px Arial";
        ctx.fillText(
            `${datosPublicidadCRC.porcentajeDescuento}% DE DESCUENTO`,
            540,
            1080
        );

        // AHORRO
        ctx.fillStyle = "#15803d";
        ctx.font = "bold 25px Arial";
        ctx.fillText(
            `AHORRÁS ${formatoColones(datosPublicidadCRC.montoDescuento)}`,
            540,
            1125
        );

        // PRECIO FINAL
        ctx.fillStyle = "#173b67";
        ctx.font = "bold 48px Arial";
        ctx.fillText("PRECIO FINAL", 540, 1170);

        // IMPORTE DEL PRECIO FINAL
        ctx.font = "bold 60px Arial";
        ctx.fillText(
            formatoColones(datosPublicidadCRC.precioACobrar),
            540,
            1240
        );

    } else {

        // SIN DESCUENTO: UN SOLO PRECIO
        ctx.fillStyle = "#173b67";
        ctx.font = "bold 38px Arial";
        ctx.fillText("PRECIO FINAL", 540, 1060);

        ctx.font = "bold 75px Arial";
        ctx.fillText(
            formatoColones(datosPublicidadCRC.precioACobrar),
            540,
            1150
        );

    }

    // ESLOGAN
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 22px Arial";

    ctx.fillText(
        "Mantenimiento Confiable y Tecnología al Mejor Precio",
        540,
        1290
    );

    // MOSTRAR PUBLICIDAD
    let zonaPublicidad = document.getElementById("vistaPublicidadCRC");

    if (!zonaPublicidad) {
        zonaPublicidad = document.createElement("div");
        zonaPublicidad.id = "vistaPublicidadCRC";

        document.getElementById("btnGenerarPublicidadCRC")
            .insertAdjacentElement("afterend", zonaPublicidad);
    }

    const imagenGenerada = canvas.toDataURL("image/png");

    zonaPublicidad.innerHTML = `
        <div style="margin-top:20px; text-align:center;">

            <h3>PUBLICIDAD GENERADA</h3>

            <img
                src="${imagenGenerada}"
                alt="Publicidad del producto"
                style="width:100%; border-radius:10px;"
            />

            <a
                href="${imagenGenerada}"
                download="Publicidad-Soluciones-Segura.png"
                style="
                    display:block;
                    padding:15px;
                    margin-top:12px;
                    background:#173b67;
                    color:white;
                    border-radius:8px;
                    text-decoration:none;
                    font-weight:bold;
                "
            >
                DESCARGAR PUBLICIDAD
            </a>

            <button
                type="button"
                id="btnCompartirImagenCRC"
                style="
                    width:100%;
                    padding:15px;
                    margin-top:10px;
                    background:#187a45;
                    color:white;
                    border:none;
                    border-radius:8px;
                    font-weight:bold;
                    cursor:pointer;
                "
            >
                COMPARTIR IMAGEN POR WHATSAPP
            </button>

        </div>
    `;

    // COMPARTIR IMAGEN
    document.getElementById("btnCompartirImagenCRC")
    .addEventListener("click", async () => {

        canvas.toBlob(async (blob) => {

            if (!blob) {
                alert("No se pudo preparar la imagen.");
                return;
            }

            const archivo = new File(
                [blob],
                "Publicidad-Soluciones-Segura.png",
                { type: "image/png" }
            );

            if (
                navigator.share &&
                navigator.canShare &&
                navigator.canShare({ files: [archivo] })
            ) {
                try {
                    await navigator.share({
                        files: [archivo],
                        title: datosPublicidadCRC.nombre,
                        text: "¡Conocé este producto de Soluciones Segura!"
                    });

                } catch (error) {
                    if (error.name !== "AbortError") {
                        alert("No se pudo compartir la imagen.");
                    }
                }

            } else {

                const enlace = document.createElement("a");
                enlace.href = URL.createObjectURL(blob);
                enlace.download = "Publicidad-Soluciones-Segura.png";
                enlace.click();

                setTimeout(() => {
                    URL.revokeObjectURL(enlace.href);
                }, 1000);

                alert(
                    "La imagen se descargó. Abrí WhatsApp y adjuntala manualmente."
                );
            }

        }, "image/png");

    });
}


// ==========================================
// GENERADOR DE PUBLICIDAD - IMPORTACIONES USA
// ==========================================

async function generarPublicidadUSA() {

    if (!datosPublicidadUSA || !datosPublicidadUSA.imagen) {
        alert("Primero calcula el precio y agrega una fotografía.");
        return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 1080;
    canvas.height = 1350;

    // FONDO
    const fondo = ctx.createLinearGradient(0, 0, 1080, 1350);
    fondo.addColorStop(0, "#173b67");
    fondo.addColorStop(1, "#0b1e35");

    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, 1080, 1350);

    // PANEL PRINCIPAL
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(45, 45, 990, 1260, 35);
    ctx.fill();

    // CARGAR LOGO
    const logo = new Image();
    logo.src = "logo.png";

    await new Promise((resolve, reject) => {
        logo.onload = resolve;
        logo.onerror = reject;
    });

    ctx.drawImage(logo, 100, 75, 880, 260);

    // NOMBRE DEL PRODUCTO
    dibujarNombreProducto(ctx, datosPublicidadUSA.nombre);

    // FOTOGRAFÍA DEL PRODUCTO
    const foto = new Image();
    foto.src = datosPublicidadUSA.imagen;

    await new Promise((resolve, reject) => {
        foto.onload = resolve;
        foto.onerror = reject;
    });

    const escala = Math.min(
        800 / foto.width,
        480 / foto.height
    );

    const ancho = foto.width * escala;
    const alto = foto.height * escala;

    ctx.drawImage(
        foto,
        (1080 - ancho) / 2,
        420 + (480 - alto) / 2,
        ancho,
        alto
    );

    // PRECIOS DE LA PUBLICIDAD
    ctx.textAlign = "center";

    if (datosPublicidadUSA.porcentajeDescuento > 0) {

        // PRECIO NORMAL
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 30px Arial";

        ctx.fillText("PRECIO NORMAL", 540, 955);

        ctx.font = "bold 48px Arial";

        ctx.fillText(
            formatoColones(datosPublicidadUSA.precioFinal),
            540,
            1015
        );

        // DESCUENTO
        ctx.fillStyle = "#dc2626";
        ctx.font = "bold 36px Arial";

        ctx.fillText(
            `${datosPublicidadUSA.porcentajeDescuento}% DE DESCUENTO`,
            540,
            1080
        );

        // AHORRO
        ctx.fillStyle = "#15803d";
        ctx.font = "bold 25px Arial";

        ctx.fillText(
            `AHORRÁS ${formatoColones(datosPublicidadUSA.montoDescuento)}`,
            540,
            1125
        );

        // PRECIO FINAL
        ctx.fillStyle = "#173b67";
        ctx.font = "bold 48px Arial";

        ctx.fillText("PRECIO FINAL", 540, 1170);

        // IMPORTE DEL PRECIO FINAL
        ctx.font = "bold 60px Arial";

        ctx.fillText(
            formatoColones(datosPublicidadUSA.precioACobrar),
            540,
            1240
        );

    } else {

        // SIN DESCUENTO: UN SOLO PRECIO
        ctx.fillStyle = "#173b67";
        ctx.font = "bold 38px Arial";

        ctx.fillText("PRECIO FINAL", 540, 1060);

        ctx.font = "bold 75px Arial";

        ctx.fillText(
            formatoColones(datosPublicidadUSA.precioACobrar),
            540,
            1150
        );
    }

    // ESLOGAN
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 22px Arial";

    ctx.fillText(
        "Mantenimiento Confiable y Tecnología al Mejor Precio",
        540,
        1290
    );

    // MOSTRAR PUBLICIDAD
    let zonaPublicidad = document.getElementById("vistaPublicidadUSA");

    if (!zonaPublicidad) {
        zonaPublicidad = document.createElement("div");
        zonaPublicidad.id = "vistaPublicidadUSA";

        document.getElementById("btnGenerarPublicidadUSA")
            .insertAdjacentElement("afterend", zonaPublicidad);
    }

    const imagenGenerada = canvas.toDataURL("image/png");

    zonaPublicidad.innerHTML = `
        <div style="margin-top:20px; text-align:center;">

            <h3>PUBLICIDAD GENERADA</h3>

            <img
                src="${imagenGenerada}"
                alt="Publicidad del producto"
                style="width:100%; border-radius:10px;"
            />

            <a
                href="${imagenGenerada}"
                download="Publicidad-Soluciones-Segura-USA.png"
                style="
                    display:block;
                    padding:15px;
                    margin-top:12px;
                    background:#173b67;
                    color:white;
                    border-radius:8px;
                    text-decoration:none;
                    font-weight:bold;
                "
            >
                DESCARGAR PUBLICIDAD
            </a>

            <button
                type="button"
                id="btnCompartirImagenUSA"
                style="
                    width:100%;
                    padding:15px;
                    margin-top:10px;
                    background:#187a45;
                    color:white;
                    border:none;
                    border-radius:8px;
                    font-weight:bold;
                    cursor:pointer;
                "
            >
                COMPARTIR IMAGEN POR WHATSAPP
            </button>

        </div>
    `;

    // COMPARTIR IMAGEN
    document.getElementById("btnCompartirImagenUSA")
    .addEventListener("click", async () => {

        canvas.toBlob(async (blob) => {

            if (!blob) {
                alert("No se pudo preparar la imagen.");
                return;
            }

            const archivo = new File(
                [blob],
                "Publicidad-Soluciones-Segura-USA.png",
                { type: "image/png" }
            );

            if (
                navigator.share &&
                navigator.canShare &&
                navigator.canShare({ files: [archivo] })
            ) {

                try {
                    await navigator.share({
                        files: [archivo],
                        title: datosPublicidadUSA.nombre,
                        text: "¡Conocé este producto de Soluciones Segura!"
                    });

                } catch (error) {
                    if (error.name !== "AbortError") {
                        alert("No se pudo compartir la imagen.");
                    }
                }

            } else {

                const enlace = document.createElement("a");

                enlace.href = URL.createObjectURL(blob);
                enlace.download = "Publicidad-Soluciones-Segura-USA.png";
                enlace.click();

                setTimeout(() => {
                    URL.revokeObjectURL(enlace.href);
                }, 1000);

                alert(
                    "La imagen se descargó. Abrí WhatsApp y adjuntala manualmente."
                );
            }

        }, "image/png");

    });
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
    consecutivo++;

    const numeroDocumento = "COT-" + String(consecutivo).padStart(4, "0");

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

            <hr>

            <p style="text-align:center;font-size:12px;">
                Este documento es una cotización comercial interna.
                No constituye una factura electrónica tributaria.
            </p>

        </div>
    `;

    localStorage.setItem("consecutivoCotizacion", consecutivo);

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

        const coincidencia = texto.match(/(COT|VEN|SER)-\d+/);

        if (!coincidencia) {
            alert("No se encontró el número del documento.");
            return;
        }

        // SERVICIOS TÉCNICOS: GENERAR PDF CON JSPDF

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
    const recibido = Number(document.getElementById("docMontoRecibido").value);

    if (!nombreCliente) {
        alert("Ingresá el nombre del cliente.");
        return;
    }

    if (
        document.getElementById("docMontoRecibido").value.trim() === "" ||
        !Number.isFinite(recibido) ||
        recibido < 0
    ) {
        alert("Ingresá un monto recibido válido.");
        return;
    }

    const total = productosDocumento.reduce(
        (suma, producto) =>
            suma + producto.precioUnitario * producto.cantidad,
        0
    );

    if (recibido > total) {
        alert("El monto recibido no puede superar el total del documento.");
        return;
    }

    const saldo = total - recibido;

let estadoPago = "PENDIENTE";

if (recibido >= total - 0.01) {
    estadoPago = "CANCELADO";
} else if (recibido > 0) {
    estadoPago = "ABONO";
}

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

            <h2 style="text-align:center;">COMPROBANTE DE VENTA</h2>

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
    .addEventListener("click", () => {

        const datosPago = document.getElementById("datosPagoDocumento");
        const boton = document.getElementById("btnGenerarVenta");

        if (datosPago.style.display === "none") {

            datosPago.style.display = "block";

            boton.textContent = "CONFIRMAR Y GENERAR COMPROBANTE";

            alert("Ingresá el monto recibido y presioná nuevamente el botón para generar el comprobante.");

            return;
        }

        generarComprobanteVenta();

    });


// ==========================================
// GENERADOR PDF Y COMPARTIR POR WHATSAPP
// SOLUCIONES SEGURA - jsPDF
// ==========================================

async function compartirDocumentoWhatsApp() {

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

    const coincidencia = textoDocumento.match(/(COT|VEN)-\d+/);

    if (!coincidencia) {
        alert("No se pudo identificar el número del documento.");
        return;
    }

    const numeroDocumento = coincidencia[0];

    const esCotizacion = numeroDocumento.startsWith("COT");

    const tituloDocumento = esCotizacion
        ? "COTIZACIÓN"
        : "COMPROBANTE DE VENTA";

    // DATOS DEL CLIENTE

    const nombreCliente = document
        .getElementById("docNombreCliente")
        .value.trim();

    const telefonoCliente = document
        .getElementById("docTelefonoCliente")
        .value.trim();

    const garantia = document
        .getElementById("docGarantia")
        .value.trim();

    const observaciones = document
        .getElementById("docObservaciones")
        .value.trim();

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

    const total = productosDocumento.reduce(
        (suma, producto) =>
            suma + producto.precioUnitario * producto.cantidad,
        0
    );

    // DATOS DE PAGO

    let recibido = 0;
    let saldo = 0;
    let estadoPago = "";

    if (!esCotizacion) {

        recibido = Number(
            document.getElementById("docMontoRecibido").value
        );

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

// REGISTRAR FUENTE UNICODE DEJAVU SANS

const respuestaFuente = await fetch("./DejaVuSans.ttf");

if (!respuestaFuente.ok) {
    throw new Error("No se pudo cargar la fuente DejaVuSans.ttf");
}

const fuenteBuffer = await respuestaFuente.arrayBuffer();

const bytesFuente = new Uint8Array(fuenteBuffer);

let fuenteBase64 = "";

for (let i = 0; i < bytesFuente.length; i++) {
    fuenteBase64 += String.fromCharCode(bytesFuente[i]);
}

fuenteBase64 = btoa(fuenteBase64);

pdf.addFileToVFS("DejaVuSans.ttf", fuenteBase64);

pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "bold");

pdf.setFont("DejaVuSans");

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

        const filas = productosDocumento.map((producto, indice) => {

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

        // AVISO COMERCIAL

        if (y > 275) {
            pdf.addPage();
            y = 20;
        }

        pdf.setDrawColor(180, 180, 180);
        pdf.line(margen, y, ancho - margen, y);

        y += 7;

        pdf.setFontSize(8);
        pdf.setTextColor(90, 90, 90);

        const aviso = esCotizacion
            ? "Este documento es una cotización comercial interna. No constituye una factura electrónica tributaria."
            : "Este documento es un comprobante comercial interno. No constituye una factura electrónica tributaria.";

        pdf.text(
            pdf.splitTextToSize(aviso, ancho - margen * 2),
            ancho / 2,
            y,
            { align: "center" }
        );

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

        if (
            navigator.share &&
            navigator.canShare &&
            navigator.canShare({ files: [archivo] })
        ) {

            await navigator.share({
                files: [archivo],
                title: tituloDocumento,
                text: "Documento de Soluciones Segura: " + numeroDocumento
            });

        } else {

            // DESCARGAR PDF EN WINDOWS U OTROS NAVEGADORES
            console.log("Nombre del PDF:", nombreArchivo);
            console.log("Número del documento:", numeroDocumento);

            pdf.save(
                "Soluciones-Segura-" + numeroDocumento + ".pdf"
            );

            alert(
                "El PDF se descargó correctamente. Ahora podés adjuntarlo manualmente en el chat de WhatsApp que elijas."
            );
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

        if (texto.includes("SER-")) {
            compartirServicioWhatsApp();
        } else {
            compartirDocumentoWhatsApp();
        }

    });

    // ACTIVAR GENERACIÓN DEL COMPROBANTE DE SERVICIO

document.getElementById("btnGenerarComprobanteServicio")
    ?.addEventListener("click", generarComprobanteServicio);

// ACTIVAR BOTÓN HISTORIAL DE SERVICIOS

document.getElementById("btnHistorialServicios")
    ?.addEventListener("click", mostrarHistorialServicios);

// ==========================================
// GENERAR COMPROBANTE DE SERVICIO TÉCNICO
// SOLUCIONES SEGURA
// ==========================================

function generarComprobanteServicio() {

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

    const precio = Number(document.getElementById("precioServicioDocumento").value);
    const descuento = Number(document.getElementById("descuentoServicioDocumento").value);
    const nuevoAbono = Number(document.getElementById("recibidoServicioDocumento").value) || 0;

    if (!Number.isFinite(precio) || precio <= 0) {
        alert("Ingresá un precio válido.");
        return;
    }

    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 100) {
        alert("El descuento debe estar entre 0% y 100%.");
        return;
    }

    if (!Number.isFinite(nuevoAbono) || nuevoAbono < 0) {
        alert("Ingresá un monto de abono válido.");
        return;
    }

    const montoDescuento = Math.round(precio * descuento / 100);
    const total = precio - montoDescuento;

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

            <p><strong>Servicio realizado:</strong><br>${valor("servicioRealizado")}</p>
            <p><strong>Descripción del trabajo:</strong><br>${valor("descripcionTrabajoServicio")}</p>
            <p><strong>Componentes reemplazados:</strong><br>${valor("componentesReemplazadosServicio")}</p>
            <p><strong>Resultado:</strong><br>${valor("resultadoTrabajoServicio")}</p>
            <p><strong>Observaciones técnicas:</strong><br>${valor("observacionesTecnicasServicio")}</p>
    
                        <hr>

            <h3>Información económica</h3>

            <p><strong>Precio del servicio:</strong> ${formatoColones(precio)}</p>
            <p><strong>Descuento (${descuento}%):</strong> -${formatoColones(montoDescuento)}</p>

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
        
                        <hr>

            <p style="text-align:center;font-size:12px;">
                Este documento es un comprobante comercial interno.
                No constituye una factura electrónica tributaria.
            </p>

        </div>
    `;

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
            servicio: document.getElementById("servicioRealizado").value,
            descripcion: document.getElementById("descripcionTrabajoServicio").value,
            componentes: document.getElementById("componentesReemplazadosServicio").value,
            resultado: document.getElementById("resultadoTrabajoServicio").value,
            observaciones: document.getElementById("observacionesTecnicasServicio").value
        },

        precio: precio,
        descuento: descuento,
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

    // LIMPIAR MODO DE EDICIÓN

    numeroServicioEnEdicion = null;

    // MOSTRAR DOCUMENTO

    document.getElementById("modalDocumento").style.display = "block";

}

// ==========================================
// GENERADOR PDF DE SERVICIOS TÉCNICOS
// SOLUCIONES SEGURA
// ==========================================

async function generarPDFServicio(compartir = false) {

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

const precio = Number(servicioGuardado.precio) || 0;
const descuento = Number(servicioGuardado.descuento) || 0;
const montoDescuento = Math.round(precio * descuento / 100);

const total = Number(servicioGuardado.total) || 0;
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

        // CARGAR FUENTE UNICODE

        const respuestaFuente = await fetch("./DejaVuSans.ttf");

        if (!respuestaFuente.ok) {
            throw new Error("No se pudo cargar DejaVuSans.ttf");
        }

        const buffer = await respuestaFuente.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        let base64 = "";

        for (let i = 0; i < bytes.length; i++) {
            base64 += String.fromCharCode(bytes[i]);
        }

        pdf.addFileToVFS("DejaVuSans.ttf", btoa(base64));
        pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
        pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "bold");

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
            ["Servicio realizado", valor("servicioRealizado")],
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

        y = pdf.lastAutoTable.finalY + 10;

        // RESUMEN ECONÓMICO

        if (y > 235) {
            pdf.addPage();
            y = 20;
        }

        encabezado("RESUMEN ECONÓMICO", y);
        y += 10;

        const filasEconomicas = [
            ["Precio del servicio", moneda(precio)],
            ["Descuento (" + descuento + "%)", "-" + moneda(montoDescuento)],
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

        pdf.setFontSize(8);
        pdf.text("Firma del cliente", margen + 32, y + 5, {
            align: "center"
        });

        pdf.text("Firma del técnico", ancho - margen - 32, y + 5, {
            align: "center"
        });

        // PIE DE PÁGINA

        pdf.setFontSize(7);
        pdf.setTextColor(100, 100, 100);

        pdf.text(
            "Comprobante comercial interno. No constituye una factura electrónica tributaria.",
            ancho / 2,
            285,
            { align: "center" }
        );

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

    await navigator.share({
        files: [archivo],
        title: "Comprobante de servicio técnico",
        text: "Adjunto el comprobante de servicio técnico de Soluciones Segura."
    });

} else {

    // DESCARGAR PDF

    pdf.save(nombreArchivo);

    if (compartir) {
        alert(
            "El PDF se descargó. Podés adjuntarlo manualmente en WhatsApp."
        );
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

    selector.style.display = "block";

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
            <div style="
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

        alert("Productos agregados al documento correctamente.");

    });

// ==========================================
// CÁLCULO DE SERVICIOS TÉCNICOS
// ==========================================

function calcularPrecioServicio() {

    const nombre = document.getElementById("servicioRealizado").value.trim();

const precio = Number(
    document.getElementById("precioServicioDocumento").value
);

const descuento = Number(
    document.getElementById("descuentoServicioDocumento").value
);

const resultado = document.getElementById("resultadoServicio");

    if (!nombre) {
        alert("Ingresá el servicio realizado.");
        return;
    }

    if (!Number.isFinite(precio) || precio <= 0) {
        alert("Ingresá un precio válido para el servicio.");
        return;
    }

    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 100) {
        alert("El descuento debe estar entre 0% y 100%.");
        return;
    }

    const montoDescuento = precio * (descuento / 100);

    const total = precio - montoDescuento;

    resultado.innerHTML = `
        <h3>Resultado del servicio</h3>

        <p><strong>Servicio:</strong> ${escaparHTML(nombre)}</p>

        <p>Precio del servicio: ${formatoColones(precio)}</p>

        <p>Descuento (${descuento}%): ${formatoColones(montoDescuento)}</p>

        <hr>

        <h3>Total a cobrar: ${formatoColones(total)}</h3>
    `;

}

// ACTIVAR BOTÓN DE CÁLCULO

document.getElementById("btnCalcularServicio")
    ?.addEventListener("click", calcularPrecioServicio);

// ==========================================
// CÁLCULO ECONÓMICO DEL COMPROBANTE DE SERVICIO
// ==========================================

function calcularTotalServicioDocumento() {

    const precio = Number(
        document.getElementById("precioServicioDocumento").value
    );

    const descuento = Number(
        document.getElementById("descuentoServicioDocumento").value
    );

    const recibido = Number(
        document.getElementById("recibidoServicioDocumento").value
    );

    if (!Number.isFinite(precio) || precio <= 0) {
        alert("Ingresá un precio válido para el servicio.");
        return;
    }

    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 100) {
        alert("El descuento debe estar entre 0% y 100%.");
        return;
    }

    if (!Number.isFinite(recibido) || recibido < 0) {
        alert("Ingresá un monto recibido válido.");
        return;
    }

    const montoDescuento = Math.round(precio * descuento / 100);

    const total = precio - montoDescuento;

    if (recibido > total) {
        alert("El monto recibido no puede ser mayor que el total del servicio.");
        return;
    }

    const saldo = total - recibido;

    let estado = "PENDIENTE";

    if (saldo === 0) {
        estado = "CANCELADO";
    } else if (recibido > 0) {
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
        alert("Todavía no hay servicios técnicos registrados.");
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

    document.getElementById("servicioRealizado").value = servicio.trabajo?.servicio || "";
    document.getElementById("descripcionTrabajoServicio").value = servicio.trabajo?.descripcion || "";
    document.getElementById("componentesReemplazadosServicio").value = servicio.trabajo?.componentes || "";
    document.getElementById("resultadoTrabajoServicio").value = servicio.trabajo?.resultado || "";
    document.getElementById("observacionesTecnicasServicio").value = servicio.trabajo?.observaciones || "";

    // RECUPERAR DATOS ECONÓMICOS DEL SERVICIO

const precioGuardado = Number(servicio.precio) || 0;
const descuentoGuardado = Number(servicio.descuento) || 0;

const montoDescuentoGuardado = Math.round(
    precioGuardado * descuentoGuardado / 100
);

const totalGuardado = Number(servicio.total) ||
    (precioGuardado - montoDescuentoGuardado);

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

// CARGAR PRECIO Y DESCUENTO

document.getElementById("precioServicioDocumento").value =
    precioGuardado;

document.getElementById("descuentoServicioDocumento").value =
    descuentoGuardado;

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

    const recepcion = historial.find(
        item => item.numeroDocumento === numeroSeleccionado
    );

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

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });

        // CARGAR FUENTE UNICODE

        const respuestaFuente = await fetch("./DejaVuSans.ttf");

        if (!respuestaFuente.ok) {
            throw new Error("No se pudo cargar la fuente.");
        }

        const buffer = await respuestaFuente.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        let base64 = "";

        for (let i = 0; i < bytes.length; i++) {
            base64 += String.fromCharCode(bytes[i]);
        }

        pdf.addFileToVFS("DejaVuSans.ttf", btoa(base64));
        pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
        pdf.addFont("DejaVuSans.ttf", "DejaVuSans", "bold");

        const ancho = pdf.internal.pageSize.getWidth();
        const margen = 15;
        const anchoUtil = ancho - margen * 2;

        const azul = [23, 59, 103];
        const gris = [75, 75, 75];
        const claro = [235, 241, 248];

        let y = 15;

        // ENCABEZADO

        pdf.setFillColor(...azul);
        pdf.rect(0, 0, ancho, 37, "F");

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
        pdf.setFontSize(13);

        pdf.text("BOLETA DE RECEPCIÓN", ancho - margen, 15, {
            align: "right"
        });

        pdf.setFontSize(11);

        pdf.text(numero, ancho - margen, 24, {
            align: "right"
        });

        y = 47;

        // FUNCIÓN PARA ENCABEZADOS

        function encabezado(titulo) {

            pdf.setFillColor(...claro);
            pdf.rect(margen, y - 5, anchoUtil, 8, "F");

            pdf.setFont("DejaVuSans", "bold");
            pdf.setFontSize(10);
            pdf.setTextColor(...azul);

            pdf.text(titulo, margen + 2, y);

            y += 7;
        }

        // FUNCIÓN PARA TABLAS

        function tabla(filas) {

            pdf.autoTable({

                startY: y,

                margin: {
                    left: margen,
                    right: margen
                },

                theme: "grid",

                body: filas,

                styles: {
                    font: "DejaVuSans",
                    fontSize: 8,
                    cellPadding: 2.5,
                    overflow: "linebreak",
                    textColor: gris
                },

                columnStyles: {
                    0: {
                        cellWidth: 45,
                        fontStyle: "bold",
                        fillColor: claro
                    },

                    1: {
                        cellWidth: "auto"
                    }
                }

            });

            y = pdf.lastAutoTable.finalY + 8;
        }

        // INFORMACIÓN DEL CLIENTE

        encabezado("INFORMACIÓN DEL CLIENTE");

        tabla([

            ["Nombre completo", recepcion.cliente],
            ["Teléfono", recepcion.telefono],
            ["Dirección", recepcion.direccion || "No indicada"],
            ["Correo electrónico", recepcion.correo || "No indicado"],
            [
                "Fecha de recepción",
                recepcion.fechaRecepcion
                    ? new Date(
                        recepcion.fechaRecepcion + "T12:00:00"
                    ).toLocaleDateString("es-CR")
                    : "No indicada"
            ]

        ]);

        // INFORMACIÓN DEL EQUIPO

        encabezado("INFORMACIÓN DEL EQUIPO");

        tabla([

            ["Tipo de equipo", recepcion.equipo.tipo],
            ["Marca", recepcion.equipo.marca || "No indicada"],
            ["Modelo", recepcion.equipo.modelo || "No indicado"],
            ["Número de serie", recepcion.equipo.serie || "No indicado"],
            ["Procesador", recepcion.equipo.procesador || "No indicado"],
            ["Memoria RAM", recepcion.equipo.ram || "No indicada"],
            ["Almacenamiento", recepcion.equipo.almacenamiento || "No indicado"],
            ["Sistema operativo", recepcion.equipo.sistema || "No indicado"]

        ]);

        // CONDICIONES DE RECEPCIÓN

        encabezado("CONDICIONES DE RECEPCIÓN");

        tabla([

            ["Estado físico", recepcion.estadoFisico || "Sin observaciones"],
            ["Accesorios recibidos", recepcion.accesorios || "Ninguno indicado"],
            ["Problema reportado", recepcion.problema],
            ["Observaciones iniciales", recepcion.observaciones || "Sin observaciones"]

        ]);

        // ESTADO DE LA RECEPCIÓN

        encabezado("ESTADO DEL EQUIPO");

        pdf.setFont("DejaVuSans", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor(...azul);

        pdf.text(
            recepcion.estado,
            margen,
            y + 2
        );

        y += 12;

        // CONDICIONES Y FIRMAS

        if (y > 245) {
            pdf.addPage();
            y = 25;
        }

        encabezado("CONSTANCIA DE RECEPCIÓN");

        pdf.setFont("DejaVuSans", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(...gris);

        const condiciones =
            "El cliente declara que la información del equipo y los accesorios indicados en esta boleta corresponden a lo entregado para revisión técnica. La presente boleta acredita únicamente la recepción del equipo y no constituye un diagnóstico técnico ni una garantía de reparación.";

        const textoCondiciones = pdf.splitTextToSize(
            condiciones,
            anchoUtil
        );

        pdf.text(textoCondiciones, margen, y);

        y += textoCondiciones.length * 4 + 22;

        // FIRMAS

        pdf.setDrawColor(100, 100, 100);

        pdf.line(margen, y, margen + 75, y);

        pdf.line(ancho - margen - 75, y, ancho - margen, y);

        pdf.setFontSize(8);

        pdf.text(
            "Firma del cliente",
            margen + 37.5,
            y + 5,
            { align: "center" }
        );

        pdf.text(
            "Firma de Soluciones Segura",
            ancho - margen - 37.5,
            y + 5,
            { align: "center" }
        );

        // PIE DE PÁGINA

        const paginas = pdf.getNumberOfPages();

        for (let i = 1; i <= paginas; i++) {

            pdf.setPage(i);

            pdf.setFontSize(7);
            pdf.setTextColor(120, 120, 120);

            pdf.text(
                "Soluciones Segura | Comprobante interno de recepción",
                ancho / 2,
                287,
                { align: "center" }
            );

            pdf.text(
                "Página " + i + " de " + paginas,
                ancho - margen,
                292,
                { align: "right" }
            );

        }

        // NOMBRE DEL ARCHIVO

        const nombreArchivo =
            "Soluciones-Segura-" +
            numero +
            ".pdf";

       // GENERAR ARCHIVO PDF

const archivoPDF = pdf.output("blob");

// IMPRIMIR

if (accion === "imprimir") {

    const urlPDF = URL.createObjectURL(archivoPDF);

    const ventana = window.open(urlPDF, "_blank");

    if (!ventana) {
        URL.revokeObjectURL(urlPDF);
        alert("El navegador bloqueó la ventana de impresión. Permití las ventanas emergentes.");
        return;
    }

    ventana.addEventListener("load", () => {
        ventana.print();
    });

    return;
}

// COMPARTIR POR WHATSAPP

if (accion === "whatsapp") {

    const archivo = new File(
        [archivoPDF],
        nombreArchivo,
        { type: "application/pdf" }
    );

    if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [archivo] })
    ) {

        await navigator.share({
            files: [archivo],
            title: "Boleta de recepción " + numero,
            text: "Soluciones Segura - Comprobante de recepción " + numero
        });

    } else {

        pdf.save(nombreArchivo);

        alert(
            "El PDF se descargó. Podés adjuntarlo manualmente en el chat de WhatsApp del cliente."
        );

    }

}

    } catch (error) {

        console.error("Error al generar boleta:", error);

        alert(
            "Ocurrió un error al generar la boleta PDF. Revisá la consola para más información."
        );

    }

}

// ==========================================
// HISTORIAL DE RECEPCIONES
// SOLUCIONES SEGURA
// ==========================================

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

        <button
            type="button"
            class="btn-calcular"
            onclick="mostrarHistorialRecepciones()">

            VOLVER AL HISTORIAL

        </button>

    `;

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
