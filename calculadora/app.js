
// ==========================================
// SOLUCIONES SEGURA
// CALCULADORA DE PRECIOS
// ==========================================

// Obtener los elementos de la pantalla

const precioUSD = document.getElementById("precioUSD");
const tipoCambio = document.getElementById("tipoCambio");
const envio = document.getElementById("envio");
const ganancia = document.getElementById("ganancia");
const btnCalcular = document.getElementById("btnCalcular");
const resultado = document.getElementById("resultado");


// ==========================================
// CONFIGURACIÓN DE SOLUCIONES SEGURA
// ==========================================

const valoresPredeterminados = {
    cambio: 510,
    impuesto: 13,
    envio: 1500,
    ganancia: 30
};

function cargarConfiguracion() {

    const config = JSON.parse(
        localStorage.getItem("configSolucionesSegura") || "null"
    ) || valoresPredeterminados;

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
        nombre === "" ||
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
// HISTORIAL DE PRECIOS
// ==========================================

let historial = JSON.parse(
    localStorage.getItem("historialSolucionesSegura") || "[]"
);

function guardarHistorial() {
    localStorage.setItem(
        "historialSolucionesSegura",
        JSON.stringify(historial)
    );
}

function mostrarHistorial() {

    const lista = document.getElementById("listaHistorial");

    if (!lista) return;

    if (historial.length === 0) {
        lista.innerHTML = "<p>No hay productos guardados todavía.</p>";
        return;
    }

    lista.innerHTML = historial.map((producto, indice) => `
        <div class="registro-historial">
            <div>
                <strong>${producto.nombre}</strong>
<p style="color:#173b67;font-weight:bold;">
    ${formatoColones(producto.precioFinal)}
</p>
                <p>Proveedor: $${producto.dolares.toFixed(2)}</p>
                <p>Ganancia: ${producto.porcentaje}%</p>
                <p>${producto.fecha}</p>
            </div>

            <button
                type="button"
                onclick="eliminarRegistro(${indice})"
                class="btn-eliminar"
            >
                Eliminar
            </button>
        </div>
    `).join("");
}

function eliminarRegistro(indice) {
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


// Formato de moneda costarricense

function formatoColones(valor) {
    return new Intl.NumberFormat("es-CR", {
        style: "currency",
        currency: "CRC",
        maximumFractionDigits: 0
    }).format(valor);
}

// Función principal de cálculo

function calcularPrecio() {

    // Obtener los valores ingresados

    const dolares = Number(precioUSD.value);
    const nombre = document.getElementById("nombreProducto").value.trim();
    const cambio = Number(tipoCambio.value);
    const costoEnvio = Number(envio.value);
    const porcentaje = Number(ganancia.value);

    // Validar los datos

    if (
        precioUSD.value.trim() === "" ||
        tipoCambio.value.trim() === "" ||
        envio.value.trim() === "" ||
        ganancia.value.trim() === ""
    ) {
        resultado.innerHTML = `
            <p style="color:#dc2626;">
                Por favor, completa todos los campos.
            </p>
        `;
        return;
    }

    if (
        !Number.isFinite(dolares) ||
        !Number.isFinite(cambio) ||
        !Number.isFinite(costoEnvio) ||
        !Number.isFinite(porcentaje) ||
        dolares <= 0 ||
        cambio <= 0 ||
        costoEnvio < 0 ||
        porcentaje < 0
    ) {
        resultado.innerHTML = `
            <p style="color:#dc2626;">
                Verifica los valores ingresados.
            </p>
        `;
        return;
    }

    // 1. Aplicar impuesto del 13%

    const porcentajeImpuesto = Number(
    document.getElementById("configImpuesto").value
);

const impuesto = dolares * (porcentajeImpuesto / 100);

    const precioConImpuesto = dolares + impuesto;

    // 2. Convertir a colones

    const precioEnColones = precioConImpuesto * cambio;

    // 3. Agregar el costo de envío

    const costoTotal = precioEnColones + costoEnvio;

    // 4. Calcular la ganancia sobre el costo

    const utilidad = costoTotal * (porcentaje / 100);

    // 5. Obtener precio de venta

    const precioSinRedondear = costoTotal + utilidad;

    // 6. Redondear al múltiplo de ₡100 más cercano

    const precioFinal = Math.round(precioSinRedondear / 100) * 100;

    // Guardar cálculo en el historial

    historial.unshift({
        nombre: nombre,
        dolares: dolares,
        cambio: cambio,
        envio: costoEnvio,
        porcentaje: porcentaje,
        precioFinal: precioFinal,
        fecha: new Date().toLocaleString("es-CR")
    });

    guardarHistorial();
    mostrarHistorial();

    // 7. Mostrar resultados

    resultado.innerHTML = `

        <h3 style="color:#173b67; margin-bottom:18px;">
            RESULTADO DEL CÁLCULO
        </h3>

        <div style="text-align:left; line-height:2;">

            <p>Precio del proveedor:
                <strong>$${dolares.toFixed(2)}</strong>
            </p>

            <p>Impuesto (13%):
                <strong>$${impuesto.toFixed(2)}</strong>
            </p>

            <p>Precio con impuesto:
                <strong>$${precioConImpuesto.toFixed(2)}</strong>
            </p>

            <p>Conversión a colones:
                <strong>${formatoColones(precioEnColones)}</strong>
            </p>

            <p>Costo de envío:
                <strong>${formatoColones(costoEnvio)}</strong>
            </p>

            <hr style="margin:12px 0;">

            <p>Costo total:
                <strong>${formatoColones(costoTotal)}</strong>
            </p>

            <p>Ganancia (${porcentaje}%):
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
                PRECIO FINAL DE VENTA
            </p>

            <h2 style="font-size:30px; margin-top:8px;">
                ${formatoColones(precioFinal)}
            </h2>

            <p style="font-size:12px; margin-top:8px;">
                Precio redondeado a ₡100
            </p>

        </div>

        <button
            type="button"
            onclick="copiarPrecio(${precioFinal})"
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

    `;
}

// Botón para copiar el resultado

function copiarPrecio(precio) {

    const texto = `Precio de venta: ${formatoColones(precio)}`;

    navigator.clipboard.writeText(texto)
        .then(() => {
            alert("¡Precio copiado correctamente!");
        })
        .catch(() => {
            alert("No se pudo copiar. Puedes copiarlo manualmente.");
        });
}

// Activar el botón de cálculo

btnCalcular.addEventListener("click", calcularPrecio);


// Activar historial al abrir la aplicación


document.addEventListener("DOMContentLoaded", () => {

    cargarConfiguracion();

    mostrarHistorial();

    document
        .getElementById("btnLimpiarHistorial")
        .addEventListener("click", limpiarHistorial);

    document
        .getElementById("btnGuardarConfig")
        .addEventListener("click", guardarConfiguracion);


// ==========================================
// NAVEGACIÓN ENTRE SECCIONES
// ==========================================


// ==========================================
// NAVEGACIÓN ENTRE SECCIONES
// ==========================================

const botonesNav = document.querySelectorAll(".nav-item");

const secciones = {
    calculadora: document.getElementById("seccion-calculadora"),
    historial: document.getElementById("seccion-historial"),
    configuracion: document.getElementById("seccion-configuracion")
};

// Comprobar que todas las secciones existen

Object.entries(secciones).forEach(([nombre, elemento]) => {

    if (!elemento) {
        console.error(
            "No se encontró la sección: " + nombre
        );
    }

});

function cambiarSeccion(nombre) {

    if (!secciones[nombre]) {
        console.error("Sección no encontrada: " + nombre);
        return;
    }

    // Mostrar y ocultar secciones

    Object.entries(secciones).forEach(([clave, elemento]) => {

        if (elemento) {
            elemento.style.display =
                clave === nombre ? "block" : "none";
        }

    });

    // Actualizar botón seleccionado

    botonesNav.forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === nombre
        );

    });

    // Regresar al inicio

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// Activar navegación

botonesNav.forEach(boton => {

    boton.addEventListener("click", () => {

        cambiarSeccion(boton.dataset.seccion);

    });

});

// Mostrar calculadora inicialmente

cambiarSeccion("calculadora");
});

// REGISTRO DE LA APLICACIÓN PWA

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