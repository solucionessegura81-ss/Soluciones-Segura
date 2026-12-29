(() => {
  const normalize = (value) => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const slug = (value) => normalize(value).replace(/\s+/g, "-");
  const getProductId = (name, imageSource) => {
    const imageName = String(imageSource || "").split("/").pop().replace(/\.[^.]+$/, "");
    return `componente-${slug(name)}-${slug(imageName)}`;
  };

  const assignProductAnchors = () => {
    const cards = [...document.querySelectorAll(".productos-grid .producto-card")];
    cards.forEach((card) => {
      const name = card.querySelector("h2")?.textContent.trim() || "producto";
      const imageSource = card.querySelector(".producto-card__img img")?.getAttribute("src") || "";
      card.id = getProductId(name, imageSource);
    });
    if (location.hash.startsWith("#componente-")) {
      requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "smooth", block: "center" }));
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", assignProductAnchors);
  else assignProductAnchors();

  const form = document.getElementById("componentesSearchForm");
  const input = document.getElementById("componentesSearchInput");
  const clearButton = document.getElementById("componentesSearchClear");
  const status = document.getElementById("componentesSearchStatus");
  const results = document.getElementById("componentesSearchResults");
  if (!form || !input || !clearButton || !status || !results) return;

  const categoryLinks = [...document.querySelectorAll(".componentes-pc-card")];
  const categories = categoryLinks.map((link) => ({
    name: link.querySelector(".componentes-pc-card__name")?.childNodes[0]?.textContent.trim() || link.textContent.trim(),
    description: link.querySelector(".componentes-pc-card__description")?.textContent.trim() || "",
    href: link.getAttribute("href"),
    icon: link.querySelector(".componentes-pc-card__icon i")?.className || "fa-solid fa-microchip"
  }));

  let catalogPromise;
  let searchVersion = 0;
  const loadProducts = async () => {
    const pages = await Promise.all(categories.map(async (category) => {
      try {
        const url = new URL(category.href, document.baseURI);
        const response = await fetch(url.href, { cache: "no-cache" });
        if (!response.ok) return [];
        const source = new DOMParser().parseFromString(await response.text(), "text/html");
        return [...source.querySelectorAll(".productos-grid .producto-card")].map((card) => {
          const name = card.querySelector("h2")?.textContent.trim() || "Producto de PC";
          const imageElement = card.querySelector(".producto-card__img img");
          const imageSource = imageElement?.getAttribute("src") || "";
          const id = getProductId(name, imageSource);
          return {
            name,
            category: category.name,
            description: card.querySelector(".producto-card__features, .producto-card__descripcion")?.textContent.replace(/\s+/g, " ").trim() || "",
            price: card.querySelector(".producto-card__precio")?.textContent.trim() || "",
            image: imageSource ? new URL(imageSource, url.href).href : "",
            href: `${category.href}#${id}`,
            whatsapp: card.querySelector("a.producto-card__btn")?.getAttribute("href") || ""
          };
        });
      } catch {
        return [];
      }
    }));
    return pages.flat();
  };

  const makeCategoryCard = (category) => {
    const card = document.createElement("article");
    card.className = "componentes-pc-search__result";
    card.innerHTML = `<span class="componentes-pc-search__result-icon" aria-hidden="true"><i class="${category.icon}"></i></span>`;
    const body = document.createElement("div");
    body.className = "componentes-pc-search__result-body";
    const type = document.createElement("span");
    type.className = "componentes-pc-search__type";
    type.textContent = "Categoría";
    const title = document.createElement("h3");
    title.textContent = category.name;
    const description = document.createElement("p");
    description.textContent = category.description;
    const link = document.createElement("a");
    link.className = "componentes-pc-search__link";
    link.href = category.href;
    link.textContent = "Ver categoría";
    body.append(type, title, description, link);
    card.append(body);
    return card;
  };

  const makeProductCard = (product) => {
    const card = document.createElement("article");
    card.className = "componentes-pc-search__result componentes-pc-search__result--product";
    if (product.image) {
      const imageWrap = document.createElement("div");
      imageWrap.className = "componentes-pc-search__image";
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name;
      image.loading = "lazy";
      imageWrap.append(image);
      card.append(imageWrap);
    }
    const body = document.createElement("div");
    body.className = "componentes-pc-search__result-body";
    const type = document.createElement("span");
    type.className = "componentes-pc-search__type";
    type.textContent = product.category;
    const title = document.createElement("h3");
    title.textContent = product.name;
    const description = document.createElement("p");
    description.className = "componentes-pc-search__description";
    description.textContent = product.description;
    body.append(type, title, description);
    if (product.price) {
      const price = document.createElement("strong");
      price.className = "componentes-pc-search__price";
      price.textContent = product.price;
      body.append(price);
    }
    const actions = document.createElement("div");
    actions.className = "componentes-pc-search__actions";
    const viewLink = document.createElement("a");
    viewLink.className = "componentes-pc-search__link";
    viewLink.href = product.href;
    viewLink.textContent = "Ver producto";
    actions.append(viewLink);
    if (product.whatsapp) {
      const quoteLink = document.createElement("a");
      quoteLink.className = "componentes-pc-search__link componentes-pc-search__link--whatsapp";
      quoteLink.href = product.whatsapp;
      quoteLink.target = "_blank";
      quoteLink.rel = "noopener";
      quoteLink.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Cotizar';
      actions.append(quoteLink);
    }
    body.append(actions);
    card.append(body);
    return card;
  };

  const renderResults = async () => {
    const version = ++searchVersion;
    const query = normalize(input.value);
    clearButton.hidden = !query;
    results.hidden = !query;
    results.replaceChildren();
    if (!query) {
      status.textContent = "Escribí una categoría, producto o característica para buscar.";
      return;
    }

    status.textContent = "Buscando en categorías y productos…";
    catalogPromise ||= loadProducts();
    const products = await catalogPromise;
    if (version !== searchVersion) return;

    const words = query.split(/\s+/).filter(Boolean);
    const matches = (item) => {
      const searchable = normalize(`${item.name} ${item.description} ${item.category || ""}`);
      return words.every((word) => searchable.includes(word));
    };
    const categoryMatches = categories.filter(matches);
    const productMatches = products.filter(matches);
    const heading = document.createElement("h2");
    heading.className = "componentes-pc-search__results-title";
    heading.textContent = `${categoryMatches.length + productMatches.length} ${categoryMatches.length + productMatches.length === 1 ? "resultado" : "resultados"}`;
    results.append(heading);

    if (!categoryMatches.length && !productMatches.length) {
      const empty = document.createElement("p");
      empty.className = "componentes-pc-search__empty";
      empty.textContent = "No encontramos coincidencias. Prueba otro término o escríbenos para ayudarte a buscar una alternativa.";
      results.append(empty);
      status.textContent = "No encontramos coincidencias.";
      return;
    }

    if (categoryMatches.length) {
      const label = document.createElement("h3");
      label.className = "componentes-pc-search__group-title";
      label.textContent = "Categorías";
      const grid = document.createElement("div");
      grid.className = "componentes-pc-search__grid componentes-pc-search__grid--categories";
      categoryMatches.forEach((category) => grid.append(makeCategoryCard(category)));
      results.append(label, grid);
    }
    if (productMatches.length) {
      const label = document.createElement("h3");
      label.className = "componentes-pc-search__group-title";
      label.textContent = "Productos";
      const grid = document.createElement("div");
      grid.className = "componentes-pc-search__grid";
      productMatches.forEach((product) => grid.append(makeProductCard(product)));
      results.append(label, grid);
    }
    status.textContent = `${categoryMatches.length} ${categoryMatches.length === 1 ? "categoría" : "categorías"} y ${productMatches.length} ${productMatches.length === 1 ? "producto" : "productos"} encontrados.`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    renderResults();
  });
  input.addEventListener("input", renderResults);
  clearButton.addEventListener("click", () => {
    input.value = "";
    renderResults();
    input.focus();
  });
  document.querySelectorAll("[data-componentes-search-term]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.componentesSearchTerm || "";
      renderResults();
      input.focus();
    });
  });
})();