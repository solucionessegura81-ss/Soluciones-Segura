(() => {
  const form = document.getElementById("summerProductSearch");
  const input = document.getElementById("summerSearchInput");
  const clearButton = document.getElementById("summerSearchClear");
  const status = document.getElementById("summerSearchStatus");
  const results = document.getElementById("summerSearchResults");
  if (!form || !input || !clearButton || !status || !results) return;

  const sources = [
    { page: "maletines-verano.html", category: "Mochilas y maletines" },
    { page: "laptops-verano.html", category: "Laptops" },
    { page: "tablets-verano.html", category: "Tablets" },
    { page: "memorias-usb-verano.html", category: "Memorias USB" },
    { page: "parlantes-verano.html", category: "Parlantes" },
    { page: "controles-verano.html", category: "Controles" }
  ];

  const normalize = (value) => value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  const readPrice = (value) => {
    const digits = String(value || "").replace(/[^0-9]/g, "");
    return digits ? Number(digits) : Number.POSITIVE_INFINITY;
  };

  const loadCatalog = async () => {
    const responses = await Promise.allSettled(sources.map(async (source) => {
      const pageUrl = new URL(source.page, window.location.href);
      const response = await fetch(pageUrl);
      if (!response.ok) throw new Error(`No se pudo leer ${source.page}`);
      const text = await response.text();
      const documentPage = new DOMParser().parseFromString(text, "text/html");
      return Array.from(documentPage.querySelectorAll(".producto-card")).map((card, index) => {
        const image = card.querySelector(".producto-card__img img");
        const title = card.querySelector("h2");
        const price = card.querySelector(".producto-card__precio");
        const whatsapp = card.querySelector("a.producto-card__btn");
        const features = card.querySelector(".producto-card__features");
        const description = features
          ? Array.from(features.querySelectorAll("li")).map((item) => item.textContent.trim()).join(" ")
          : (card.querySelector(".producto-card__descripcion")?.textContent || "").trim();
        const productName = title?.textContent.trim() || "Producto";
        const normalizedName = productName.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, "-");
        return {
          category: source.category,
          page: source.page,
          name: productName,
          anchor: `producto-${normalizedName}-${index + 1}`,
          description,
          priceText: price?.textContent.trim() || "Consultar precio",
          priceValue: readPrice(price?.textContent),
          imageUrl: image ? new URL(image.getAttribute("src"), pageUrl).href : "",
          imageAlt: image?.getAttribute("alt") || title?.textContent.trim() || "",
          whatsappUrl: whatsapp?.getAttribute("href") || ""
        };
      });
    }));
    const failed = responses.filter((response) => response.status === "rejected");
    if (failed.length === sources.length) throw new Error("No se pudieron cargar las páginas de categorías.");
    return responses
      .filter((response) => response.status === "fulfilled")
      .flatMap((response) => response.value)
      .sort((a, b) => a.priceValue - b.priceValue);
  };

  let searchVersion = 0;
  const catalogPromise = loadCatalog();
  catalogPromise.then((catalog) => {
    status.textContent = `${catalog.length} productos disponibles en las categorías. Escribí para buscar.`;
  }).catch(() => {
    status.textContent = "No se pudo cargar el catálogo. Abrí esta página con Live Server para buscar productos.";
  });

  const renderCard = (product) => {
    const article = document.createElement("article");
    article.className = "summer-search-card";
    const imageWrap = document.createElement("div");
    imageWrap.className = "summer-search-card__image";
    if (product.imageUrl) {
      const image = document.createElement("img");
      image.src = product.imageUrl;
      image.alt = product.imageAlt;
      image.loading = "lazy";
      imageWrap.append(image);
    }
    const body = document.createElement("div");
    body.className = "summer-search-card__body";
    const category = document.createElement("span");
    category.className = "summer-search-card__category";
    category.textContent = product.category;
    const title = document.createElement("h3");
    title.textContent = product.name;
    const description = document.createElement("p");
    description.className = "summer-search-card__description";
    description.textContent = product.description;
    const price = document.createElement("p");
    price.className = "summer-search-card__price";
    price.textContent = product.priceText;
    const actions = document.createElement("div");
    actions.className = "summer-search-card__actions";
    if (product.whatsappUrl) {
      const whatsapp = document.createElement("a");
      whatsapp.className = "summer-search-card__whatsapp";
      whatsapp.href = product.whatsappUrl;
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener";
      whatsapp.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Consultar';
      actions.append(whatsapp);
    }
    const categoryLink = document.createElement("a");
    categoryLink.className = "summer-search-card__category-link";
    categoryLink.href = `${product.page}#${product.anchor}`;
    categoryLink.textContent = "Ir al producto";
    actions.append(categoryLink);
    body.append(category, title, description, price, actions);
    article.append(imageWrap, body);
    return article;
  };

  const search = async () => {
    const currentSearch = ++searchVersion;
    const query = normalize(input.value);
    clearButton.hidden = !query;
    if (!query) {
      results.hidden = true;
      results.replaceChildren();
      return;
    }
    results.hidden = false;
    results.replaceChildren();
    status.textContent = "Buscando…";
    let catalog;
    try {
      catalog = await catalogPromise;
    } catch {
      status.textContent = "No se pudo cargar el catálogo. Abrí esta página con Live Server para buscar productos.";
      return;
    }
    if (currentSearch !== searchVersion) return;
    const words = query.split(/\s+/).filter(Boolean);
    const matches = catalog.filter((product) => {
      const searchable = normalize(`${product.name} ${product.description} ${product.category}`);
      return words.every((word) => searchable.includes(word));
    });
    const heading = document.createElement("h3");
    heading.className = "summer-search-results__title";
    heading.textContent = matches.length === 1 ? "1 producto encontrado" : `${matches.length} productos encontrados`;
    results.append(heading);
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "summer-search-results__empty";
      empty.textContent = "No encontramos productos con esa búsqueda. Probá con otra palabra o consultá por categoría.";
      results.append(empty);
      status.textContent = "No se encontraron coincidencias.";
      return;
    }
    const grid = document.createElement("div");
    grid.className = "summer-search-results__grid";
    matches.forEach((product) => grid.append(renderCard(product)));
    results.append(grid);
    status.textContent = `${matches.length} ${matches.length === 1 ? "producto encontrado" : "productos encontrados"}.`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    search();
  });
  input.addEventListener("input", search);
  clearButton.addEventListener("click", () => {
    input.value = "";
    search();
    input.focus();
  });
})();



