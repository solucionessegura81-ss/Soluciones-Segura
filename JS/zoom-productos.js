(() => {
  const imageSelector = [
    ".producto-card__img img",
    ".producto-tech-card__icon",
    ".site-search__card-image img",
    ".summer-search-card__image img",
    ".componentes-pc-search__image img"
  ].join(", ");

  const zoom = document.createElement("div");
  zoom.className = "product-image-zoom";
  zoom.hidden = true;
  zoom.setAttribute("role", "dialog");
  zoom.setAttribute("aria-modal", "true");
  zoom.setAttribute("aria-label", "Vista ampliada del producto");
  zoom.innerHTML = `
    <button class="product-image-zoom__close" type="button" aria-label="Cerrar imagen ampliada"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    <figure class="product-image-zoom__figure"><img class="product-image-zoom__image" alt=""><figcaption class="product-image-zoom__caption"></figcaption></figure>`;
  document.body.append(zoom);

  const enlargedImage = zoom.querySelector(".product-image-zoom__image");
  const caption = zoom.querySelector(".product-image-zoom__caption");
  const closeButton = zoom.querySelector(".product-image-zoom__close");
  let activeImage = null;
  let previousOverflow = "";

  const prepareImage = (image) => {
    if (!(image instanceof HTMLImageElement)) return;
    image.tabIndex = 0;
    image.title = "Selecciona para ampliar la imagen";
  };
  document.querySelectorAll(imageSelector).forEach(prepareImage);
  const observer = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (!(node instanceof Element)) return;
    if (node.matches?.(imageSelector)) prepareImage(node);
    node.querySelectorAll?.(imageSelector).forEach(prepareImage);
  })));
  observer.observe(document.body, { childList: true, subtree: true });

  const closeZoom = () => {
    if (zoom.hidden) return;
    zoom.hidden = true;
    enlargedImage.removeAttribute("src");
    enlargedImage.alt = "";
    caption.textContent = "";
    document.body.style.overflow = previousOverflow;
    const restore = activeImage;
    activeImage = null;
    restore?.focus?.({ preventScroll: true });
  };
  const openZoom = (image) => {
    activeImage = image;
    previousOverflow = document.body.style.overflow;
    enlargedImage.src = image.currentSrc || image.src;
    enlargedImage.alt = image.alt || "Imagen del producto";
    caption.textContent = image.alt || "";
    zoom.hidden = false;
    document.body.style.overflow = "hidden";
    closeButton.focus({ preventScroll: true });
  };

  document.addEventListener("click", (event) => {
    if (zoom.hidden) {
      const image = event.target.closest?.(imageSelector);
      if (!image) return;
      event.preventDefault();
      event.stopPropagation();
      openZoom(image);
      return;
    }
    if (event.target === zoom || event.target === enlargedImage) closeZoom();
  });
  closeButton.addEventListener("click", closeZoom);
  document.addEventListener("keydown", (event) => {
    if (zoom.hidden) {
      const image = event.target.closest?.(imageSelector);
      if (image && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        event.stopPropagation();
        openZoom(image);
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      closeZoom();
    } else if (event.key === "Tab") {
      event.preventDefault();
      closeButton.focus();
    }
  });
})();