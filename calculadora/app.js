
// ==========================================
// SOLUCIONES SEGURA
// CALCULADORA DE PRECIOS
// ==========================================


// ==========================================
// 1. ELEMENTOS DE LA PANTALLA
// ==========================================

const precioUSD = document.getElementById("precioUSD");
const tipoCambio = document.getElementById("tipoCambio");
const envio = document.getElementById("envio");
const ganancia = document.getElementById("ganancia");
const descuento = document.getElementById("descuento");
const btnCalcular = document.getElementById("btnCalcular");
const resultado = document.getElementById("resultado");

const nombreProducto = document.getElementById("nombreProducto");


// ==========================================
// 2. CONFIGURACIÓN
// ==========================================

const valoresPredeterminados = {
    cambio: 510,
    impuesto: 13,
    envio: 1500,
    ganancia: 30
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

    document.getElementById("configCambio").value = config.cambio;
    document.getElementById("configImpuesto").value = config.impuesto;
    document.getElementById("configEnvio").value = config.envio;
    document.getElementById("configGanancia").value = config.ganancia;

    tipoCambio.value = config.cambio;
    envio.value = config.envio;
    ganancia.value = config.ganancia;
}


function guardarConfiguracion() {

    const config = {
        cambio: Number(document.getElementById("configCambio").value),
        impuesto: Number(document.getElementById("configImpuesto").value),
        envio: Number(document.getElementById("configEnvio").value),
        ganancia: Number(document.getElementById("configGanancia").value)
    };

    if (
        Object.values(config).some(v => !Number.isFinite(v)) ||
        config.cambio <= 0 ||
        config.impuesto < 0 ||
        config.envio < 0 ||
        config.ganancia < 0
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

function mostrarHistorial() {

    const lista = document.getElementById("listaHistorial");

    if (!lista) return;

    if (historial.length === 0) {

        lista.innerHTML =
            "<p>No hay productos guardados todavía.</p>";

        return;
    }

    lista.innerHTML = historial.map((producto, indice) => {

        const impuesto = producto.impuesto ?? 0;
        const porcentajeImpuesto = producto.porcentajeImpuesto ?? 13;

        const costoTotal = producto.costoTotal ??
            ((Number(producto.dolares) || 0) *
             (1 + porcentajeImpuesto / 100) *
             (Number(producto.cambio) || 0) +
             (Number(producto.envio) || 0));

        const utilidad = producto.utilidad ??
            (costoTotal * (Number(producto.porcentaje) || 0) / 100);

        const nombre = escaparHTML(producto.nombre || "Producto sin nombre");

// Datos del descuento (compatibilidad con registros anteriores)

const porcentajeDescuento = Number(producto.porcentajeDescuento) || 0;

const montoDescuento = Number(producto.montoDescuento) || 0;

const precioNormal = Number(producto.precioFinal) || 0;

const precioConDescuento = producto.precioConDescuento !== undefined
    ? Number(producto.precioConDescuento)
    : precioNormal;

        return `

            <div class="registro-historial">

                <h3 style="color:#173b67; margin-bottom:12px;">
                    ${nombre}
                </h3>

                <div style="line-height:1.9; text-align:left;">

                    <p>
                        Precio proveedor:
                        <strong>$${Number(producto.dolares || 0).toFixed(2)}</strong>
                    </p>

                    <p>
                        Tipo de cambio:
                        <strong>₡${Number(producto.cambio || 0).toLocaleString("es-CR")}</strong>
                    </p>

                    <p>
                        Impuesto (${porcentajeImpuesto}%):
                        <strong>
                            ${producto.impuesto !== undefined
                                ? "$" + Number(impuesto).toFixed(2)
                                : "Registro anterior"}
                        </strong>
                    </p>

                    <p>
                        Envío:
                        <strong>${formatoColones(producto.envio)}</strong>
                    </p>

                    <p>
                        Costo total:
                        <strong>${formatoColones(costoTotal)}</strong>
                    </p>

                    <p>
                        Ganancia (${producto.porcentaje || 0}%):
                        <strong>${formatoColones(utilidad)}</strong>
                    </p>

                    <p style="color:#173b67; font-weight:bold; font-size:19px; margin-top:12px;">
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

        <p style="color:#187a45; font-weight:bold; font-size:19px;">
            PRECIO FINAL CON DESCUENTO:
            ${formatoColones(precioConDescuento)}
        </p>
    `
    : ""
}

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

    }).join("");


    // Activar botones para eliminar registros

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

    // PRECIO QUE SE COBRARÁ AL CLIENTE

const precioACobrar = porcentajeDescuento > 0
    ? precioConDescuento
    : precioFinal;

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
        `Mantenimiento confiable y tecnología al mejor precio.`;

    const url = "https://wa.me/?text=" + encodeURIComponent(mensaje);

    window.open(url, "_blank", "noopener,noreferrer");

}


// ==========================================
// 8. ACTIVAR CALCULADORA
// ==========================================

btnCalcular.addEventListener("click", calcularPrecio);


// ==========================================
// 9. NAVEGACIÓN ENTRE SECCIONES
// ==========================================

const botonesNav = document.querySelectorAll(".nav-item");

const secciones = {

    calculadora: document.getElementById("seccion-calculadora"),

    historial: document.getElementById("seccion-historial"),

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
// 10. INICIALIZAR APLICACIÓN
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    cargarConfiguracion();

    mostrarHistorial();


    document
        .getElementById("btnLimpiarHistorial")
        .addEventListener("click", limpiarHistorial);


    document
        .getElementById("btnGuardarConfig")
        .addEventListener("click", guardarConfiguracion);


    cambiarSeccion("calculadora");

});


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
