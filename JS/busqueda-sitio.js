(() => {
  const form = document.getElementById("siteSearchForm");
  const input = document.getElementById("siteSearchInput");
  const clearButton = document.getElementById("siteSearchClear");
  const status = document.getElementById("siteSearchStatus");
  const results = document.getElementById("siteSearchResults");
  if (!form || !input || !clearButton || !status || !results) return;

  const destinations = [
    { title: "Mantenimiento preventivo", type: "Servicio", href: "mantenimiento.html", description: "Limpieza interna, revisión y optimización para computadoras y laptops.", keywords: "mantenimiento limpiar limpieza pasta térmica computadora pc laptop prevención servicio" , icon: "fa-screwdriver-wrench" },
    { title: "Reemplazo de componentes", type: "Servicio", href: "reemplazo.html", description: "Cambio de componentes para laptops y PC, como pantallas, teclados, baterías y puertos.", keywords: "reemplazo repuesto reparación pantalla teclado batería puertos componentes" , icon: "fa-screwdriver-wrench" },
    { title: "Instalación y configuración de software", type: "Servicio", href: "software.html", description: "Ayuda con instalación y configuración de programas para tu equipo.", keywords: "software programas aplicaciones configuración instalación windows office drivers" , icon: "fa-download" },
    { title: "Formateo completo", type: "Servicio", href: "formateo.html", description: "Instalación limpia de Windows, Office y controladores, con respaldo cuando aplica.", keywords: "formateo formatear windows office drivers sistema operativo reinstalar" , icon: "fa-rotate" },
    { title: "Eliminación de virus y malware", type: "Servicio", href: "virus.html", description: "Revisión y limpieza de amenazas que afectan el funcionamiento de tu computadora.", keywords: "virus malware antivirus seguridad computadora pc laptop" , icon: "fa-shield-virus" },
    { title: "Respaldo y recuperación de información", type: "Servicio", href: "respaldo.html", description: "Opciones para proteger o recuperar archivos y documentos importantes.", keywords: "respaldo recuperar recuperación datos archivos documentos información" , icon: "fa-hard-drive" },
    { title: "Configuración inicial de computadoras nuevas", type: "Servicio", href: "equipos-nuevos.html", description: "Dejamos el equipo listo con ajustes, actualizaciones y programas esenciales.", keywords: "computadora nueva equipo configuración inicial actualización programas" , icon: "fa-computer" },
    { title: "Actualización de hardware", type: "Servicio", href: "actualizacion-hardware.html", description: "Mejora tu equipo con opciones de SSD, memoria RAM y otros componentes.", keywords: "actualizar hardware ssd ram memoria disco velocidad componentes" , icon: "fa-microchip" },
    { title: "Asesoría para armar una PC", type: "Asesoría", href: "index.html#asesoria-pc", description: "Cuéntanos si buscas una computadora para estudio, trabajo o gaming.", keywords: "armar pc computadora escritorio gamer gaming estudio trabajo asesoría componentes" , icon: "fa-computer" },
    { title: "Importaciones", type: "Servicio", href: "index.html#importaciones", description: "Consulta por componentes, repuestos o partes de computadora.", keywords: "importación importar componente repuesto parte computadora" , icon: "fa-box-open" },
    { title: "Teclados", type: "Productos tecnológicos", href: "teclados.html", description: "Explora los teclados disponibles para trabajo, estudio y entretenimiento.", keywords: "teclado teclado gamer inalámbrico accesorios" , icon: "fa-keyboard" },
    { title: "Mouse", type: "Productos tecnológicos", href: "mouse.html", description: "Encuentra mouse para computadora, oficina, estudio y gaming.", keywords: "mouse ratón gamer inalámbrico accesorios" , icon: "fa-computer-mouse" },
    { title: "Auriculares", type: "Productos tecnológicos", href: "auriculares.html", description: "Revisa opciones de audio para tu computadora y dispositivos.", keywords: "auriculares audífonos headset sonido audio" , icon: "fa-headphones" },
    { title: "Parlantes", type: "Productos tecnológicos", href: "parlantes.html", description: "Revisa parlantes para computadora, hogar, música y entretenimiento.", keywords: "parlante parlantes bocina bocinas altavoz altavoces sonido audio speaker", icon: "fa-volume-high" },
    { title: "Hubs USB", type: "Productos tecnológicos", href: "hubs.html", description: "Amplía las conexiones disponibles para tu computadora.", keywords: "hub hubs usb adaptador puertos conexión" , icon: "fa-ethernet" },
    { title: "Impresoras", type: "Productos tecnológicos", href: "impresoras.html", description: "Impresoras de etiquetas, fotográficas y multifuncionales.", keywords: "impresora impresoras imprimir etiquetas fotografía multifuncional escáner tinta" , icon: "fa-print" },
    { title: "Punto de venta", type: "Productos tecnológicos", href: "punto-venta.html", description: "Impresoras térmicas, lectores de código, gavetas, rollos y monitores para negocios.", keywords: "punto de venta pos caja registradora impresora térmica lector código barras gaveta dinero rollos recibos comercio negocio" , icon: "fa-cash-register" },
    { title: "Monitores", type: "Productos tecnológicos", href: "monitores.html", description: "Consulta los monitores disponibles para trabajo, estudio o entretenimiento.", keywords: "monitor pantalla display" , icon: "fa-display" },
    { title: "Laptops y computadoras", type: "Productos tecnológicos", href: "laptops.html", description: "Consulta equipos disponibles para trabajo, estudio y uso diario.", keywords: "laptop laptops computadora computadoras notebook portátiles" , icon: "fa-laptop" },
    { title: "Bases y Soportes", type: "Productos tecnológicos", href: "bases-soportes-laptop.html", description: "Bases enfriadoras y soportes ajustables para laptops, tablets y monitores.", keywords: "bases soporte soportes stand base enfriadora coolerpad laptop tablet monitor holder" , icon: "fa-laptop" },
    { title: "Componentes de PC", type: "Componentes", href: "componentes-pc.html", description: "Explora categorías de piezas para armar o actualizar tu PC.", keywords: "componentes piezas armar pc computadora almacenamiento abanicos case enfriamiento fuentes procesadores tarjetas memorias ram" , icon: "fa-microchip" },
    { title: "Almacenamiento", type: "Componentes de PC", href: "componentes-almacenamiento.html", description: "Unidades y opciones para ampliar almacenamiento de PC.", keywords: "ssd disco duro nvme m2 almacenamiento" , icon: "fa-hard-drive" },
    { title: "Abanicos", type: "Componentes de PC", href: "componentes-abanicos.html", description: "Ventiladores para el flujo de aire de tu computadora.", keywords: "fan ventilador cooler abanicos refrigeración" , icon: "fa-fan" },
    { title: "Case", type: "Componentes de PC", href: "componentes-case.html", description: "Gabinetes para organizar y proteger componentes de PC.", keywords: "case gabinete chasis torre" , icon: "fa-computer" },
    { title: "Enfriamiento de aire", type: "Componentes de PC", href: "componentes-enfriamiento-aire.html", description: "Disipadores y enfriamiento por aire para procesadores.", keywords: "disipador aire cpu cooler heatsink" , icon: "fa-wind" },
    { title: "Enfriamiento líquido", type: "Componentes de PC", href: "componentes-enfriamiento-liquido.html", description: "Sistemas de refrigeración líquida para PC.", keywords: "liquid cooling aio radiador bomba cpu" , icon: "fa-droplet" },
    { title: "Fuentes de poder", type: "Componentes de PC", href: "componentes-fuentes-poder.html", description: "Fuentes de alimentación para distintas configuraciones.", keywords: "fuente poder psu alimentación watts" , icon: "fa-plug" },
    { title: "Procesadores", type: "Componentes de PC", href: "componentes-procesadores.html", description: "Procesadores para computadoras de estudio, trabajo y gaming.", keywords: "cpu amd intel ryzen core" , icon: "fa-microchip" },
    { title: "Tarjetas de red", type: "Componentes de PC", href: "componentes-tarjetas-red.html", description: "Tarjetas y adaptadores de red para PC.", keywords: "wifi ethernet lan red pci" , icon: "fa-network-wired" },
    { title: "Tarjetas de video", type: "Componentes de PC", href: "componentes-tarjetas-video.html", description: "Tarjetas gráficas para trabajo, creación de contenido y gaming.", keywords: "gpu video gráfica rtx geforce radeon" , icon: "fa-display" },
    { title: "Tarjetas madres", type: "Componentes de PC", href: "componentes-tarjetas-madres.html", description: "Placas madre para distintas plataformas y configuraciones.", keywords: "motherboard placa base chipset" , icon: "fa-server" },
    { title: "Memorias RAM", type: "Componentes de PC", href: "componentes-memorias-ram.html", description: "Memoria RAM para ampliar o configurar el rendimiento de tu PC.", keywords: "ram ddr4 ddr5 memoria" , icon: "fa-memory" },
    { title: "Consolas", type: "Productos tecnológicos", href: "consolas.html", description: "Explora consolas disponibles para entretenimiento y gaming.", keywords: "consola consolas videojuegos playstation xbox nintendo" , icon: "fa-gamepad" },
    { title: "Controles", type: "Productos tecnológicos", href: "controles.html", description: "Encuentra controles y accesorios para jugar.", keywords: "control controles mando gamepad gaming videojuegos" , icon: "fa-gamepad" },
    { title: "Regletas", type: "Productos tecnológicos", href: "regletas.html", description: "Opciones para conectar y proteger tus dispositivos.", keywords: "regleta regletas extensión corriente electricidad protector" , icon: "fa-plug" },
    { title: "UPS y respaldo de energía", type: "Productos tecnológicos", href: "ups.html", description: "UPS para respaldo y protección de computadoras y equipos de red.", keywords: "ups no break respaldo energía batería voltaje protección regulador" , icon: "fa-car-battery" },
    { title: "Cables", type: "Productos tecnológicos", href: "cables.html", description: "Busca cables y conexiones para tus equipos y accesorios.", keywords: "cable cables hdmi usb carga conexión adaptador" , icon: "fa-plug" },
    { title: "Memorias USB y almacenamiento", type: "Productos tecnológicos", href: "memorias-usb.html", description: "Memorias USB y almacenamiento portátil para tus documentos y proyectos.", keywords: "memoria usb almacenamiento disco externo pendrive archivos" , icon: "fa-usb" },
    { title: "Sillas", type: "Productos tecnológicos", href: "sillas.html", description: "Consulta las sillas disponibles para tu espacio de trabajo o juego.", keywords: "silla sillas gamer oficina escritorio" , icon: "fa-chair" },
    { title: "Promociones de temporada", type: "Promociones", href: "promociones.html", description: "Revisa las categorías y ofertas tecnológicas de temporada.", keywords: "promoción promociones ofertas verano regreso clases descuento" , icon: "fa-tags" },
    { title: "Servicios técnicos", type: "Sección", href: "index.html#servicios", description: "Mira todos los servicios de soporte técnico disponibles.", keywords: "servicios soporte técnico arreglo ayuda reparación" , icon: "fa-screwdriver-wrench" },
    { title: "Productos tecnológicos", type: "Sección", href: "index.html#productos-tech", description: "Explora las categorías de productos de la tienda virtual.", keywords: "productos tienda tecnología tecnológicos accesorios" , icon: "fa-bag-shopping" }
  ];

  const sources = [
    ["teclados.html", "Teclados"], ["mouse.html", "Mouse"], ["auriculares.html", "Auriculares"],
    ["parlantes.html", "Parlantes"],
    ["hubs.html", "Hubs USB"], ["impresoras.html", "Impresoras"], ["monitores.html", "Monitores"], ["laptops.html", "Laptops y computadoras"], ["bases-soportes-laptop.html", "Bases y Soportes"],
    ["consolas.html", "Consolas"], ["controles.html", "Controles"], ["regletas.html", "Regletas"],
    ["componentes-almacenamiento.html", "Almacenamiento"], ["componentes-abanicos.html", "Abanicos"], ["componentes-case.html", "Case"], ["componentes-enfriamiento-aire.html", "Enfriamiento de aire"], ["componentes-enfriamiento-liquido.html", "Enfriamiento líquido"], ["componentes-fuentes-poder.html", "Fuentes de poder"], ["componentes-procesadores.html", "Procesadores"], ["componentes-tarjetas-red.html", "Tarjetas de red"], ["componentes-tarjetas-video.html", "Tarjetas de video"], ["componentes-tarjetas-madres.html", "Tarjetas madres"], ["componentes-memorias-ram.html", "Memorias RAM"],
    ["cables.html", "Cables"], ["memorias-usb.html", "Memorias USB"], ["sillas.html", "Sillas"], ["ups.html", "UPS"], ["punto-venta.html", "Punto de venta"],
    ["maletines-verano.html", "Mochilas y maletines"], ["laptops-verano.html", "Laptops de temporada"],
    ["tablets-verano.html", "Tablets de temporada"], ["memorias-usb-verano.html", "Memorias USB de temporada"],
    ["parlantes-verano.html", "Parlantes de temporada"], ["controles-verano.html", "Controles de temporada"]
  ];

  const normalize = (value) => String(value || "")
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const readPrice = (value) => {
    const digits = String(value || "").replace(/[^0-9]/g, "");
    return digits ? Number(digits) : Number.POSITIVE_INFINITY;
  };

  const loadProducts = async () => {
    const requests = await Promise.allSettled(sources.map(async ([page, category]) => {
      const pageUrl = new URL(page, window.location.href);
      const response = await fetch(pageUrl);
      if (!response.ok) throw new Error(`No se pudo cargar ${page}`);
      const sourceDocument = new DOMParser().parseFromString(await response.text(), "text/html");
      return Array.from(sourceDocument.querySelectorAll(".producto-card")).map((card, index) => {
        const title = card.querySelector("h2");
        const description = card.querySelector(".producto-card__features, .producto-card__descripcion");
        const image = card.querySelector(".producto-card__img img, img");
        const price = card.querySelector(".producto-card__precio");
        const whatsapp = card.querySelector("a.producto-card__btn");
        const productName = title?.textContent.trim() || "Producto";
        const anchor = `producto-${normalize(productName).replace(/\s+/g, "-")}-${index + 1}`;
        return {
          title: productName,
          type: category,
          href: page,
          description: description?.textContent.replace(/\s+/g, " ").trim() || `Consulta detalles y disponibilidad de ${title?.textContent.trim() || "este producto"}.`,
          keywords: category,
          icon: "fa-box-open",
          image: image ? new URL(image.getAttribute("src"), pageUrl).href : "",
          priceText: price?.textContent.trim() || "",
          priceValue: readPrice(price?.textContent),
          whatsapp: whatsapp?.getAttribute("href") || "",
          anchor,
          product: true
        };
      });
    }));
    return requests.filter((result) => result.status === "fulfilled").flatMap((result) => result.value);
  };

  let productPromise;
  const getProducts = () => {
    if (!productPromise) productPromise = loadProducts().catch(() => []);
    return productPromise;
  };

  const makeLink = (href, label, icon, extraClass = "") => {
    const link = document.createElement("a");
    link.className = `site-search__link ${extraClass}`.trim();
    link.href = href;
    const iconClass = icon.startsWith("fa-brands ") ? icon : `fa-solid ${icon}`;
    link.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i> ${label}`;
    return link;
  };

  const renderResult = (item) => {
    const card = document.createElement("article");
    card.className = "site-search__card";
    if (item.image) {
      const imageWrap = document.createElement("div");
      imageWrap.className = "site-search__card-image";
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.title;
      image.loading = "lazy";
      imageWrap.append(image);
      card.append(imageWrap);
    } else {
      const icon = document.createElement("span");
      icon.className = "site-search__card-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = `<i class="fa-solid ${item.icon || "fa-circle-info"}"></i>`;
      card.append(icon);
    }

    const body = document.createElement("div");
    body.className = "site-search__card-content";
    const type = document.createElement("span");
    type.className = "site-search__card-type";
    type.textContent = item.type;
    const title = document.createElement("h4");
    title.textContent = item.title;
    const description = document.createElement("p");
    const plainDescription = String(item.description || "").replace(/\s+/g, " ").trim();
    description.textContent = plainDescription.length > 190 ? `${plainDescription.slice(0, 187)}…` : plainDescription;
    body.append(type, title, description);

    if (item.priceText) {
      const price = document.createElement("strong");
      price.className = "site-search__card-price";
      price.textContent = item.priceText;
      body.append(price);
    }
    const actions = document.createElement("div");
    actions.className = "site-search__card-actions";
    const destination = item.product ? `${item.href}#${item.anchor}` : item.href;
    actions.append(makeLink(destination, item.product ? "Ver producto" : (item.type === "Servicio" || item.type === "Asesoría" ? "Ver servicio" : "Ir a la sección"), "fa-arrow-right"));
    if (item.whatsapp) actions.append(makeLink(item.whatsapp, "Consultar", "fa-brands fa-whatsapp", "site-search__link--whatsapp"));
    body.append(actions);
    card.append(body);
    return card;
  };

  const scoreItem = (item, query, words) => {
    const title = normalize(item.title);
    const searchable = normalize(`${item.title} ${item.type} ${item.description} ${item.keywords || ""}`);
    if (!words.every((word) => searchable.includes(word))) return -1;
    let score = 10;
    if (title === query) score += 100;
    else if (title.startsWith(query)) score += 80;
    else if (title.includes(query)) score += 55;
    words.forEach((word) => {
      if (title.includes(word)) score += 12;
      else if (normalize(item.keywords).includes(word)) score += 6;
      else if (normalize(item.type).includes(word)) score += 4;
    });
    if (!item.product) score += 2;
    return score;
  };

  let searchTimer = 0;
  let searchVersion = 0;
  const search = async () => {
    const thisVersion = ++searchVersion;
    const query = normalize(input.value);
    clearButton.hidden = query.length === 0;
    if (!query) {
      results.hidden = true;
      results.replaceChildren();
      status.textContent = "Escribí un servicio, producto o categoría para buscar.";
      return;
    }
    results.hidden = false;
    results.replaceChildren();
    if (query.length < 2) {
      status.textContent = "Escribí al menos dos caracteres para buscar.";
      return;
    }
    status.textContent = "Buscando en servicios, productos y promociones…";
    let products = [];
    try { products = await getProducts(); } catch { /* Las categorías estáticas siguen disponibles. */ }
    if (thisVersion !== searchVersion) return;
    const words = query.split(/\s+/).filter(Boolean);
    const matches = [...destinations, ...products]
      .map((item) => ({ item, score: scoreItem(item, query, words) }))
      .filter((match) => match.score >= 0)
      .sort((a, b) => b.score - a.score || (a.item.priceValue || 0) - (b.item.priceValue || 0) || a.item.title.localeCompare(b.item.title, "es"));

    const heading = document.createElement("h3");
    heading.className = "site-search__results-title";
    heading.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? "resultado encontrado" : "resultados encontrados"}` : "No encontramos resultados";
    const grid = document.createElement("div");
    grid.className = "site-search__grid";
    if (matches.length) {
      matches.slice(0, 12).forEach(({ item }) => grid.append(renderResult(item)));
      if (matches.length > 12) {
        const more = document.createElement("p");
        more.className = "site-search__empty";
        more.textContent = `Mostramos 12 de ${matches.length} resultados. Agregá otra palabra para acotar la búsqueda.`;
        grid.append(more);
      }
      status.textContent = `Mostrando los resultados más relacionados con “${input.value.trim()}”.`;
    } else {
      const empty = document.createElement("p");
      empty.className = "site-search__empty";
      empty.textContent = "Probá con palabras como mantenimiento, formateo, laptop, teclado, SSD, parlantes o promociones.";
      grid.append(empty);
      status.textContent = "Probá otra palabra o una categoría.";
    }
    results.append(heading, grid);
  };

  input.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(search, 140);
  });
  form.addEventListener("submit", (event) => { event.preventDefault(); window.clearTimeout(searchTimer); search(); });
  clearButton.addEventListener("click", () => { input.value = ""; input.focus(); search(); });
  document.querySelectorAll("[data-site-search-term]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.siteSearchTerm || "";
      search();
      input.focus();
    });
  });
})();
