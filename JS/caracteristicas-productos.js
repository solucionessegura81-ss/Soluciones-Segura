(() => {
  const normalize = (value) => String(value || "")
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, "-");

  document.querySelectorAll(".producto-card").forEach((card, index) => {
    const title = card.querySelector("h2");
    if (title && !card.id) card.id = `producto-${normalize(title.textContent)}-${index + 1}`;

    const details = card.querySelector(".producto-card__features, .producto-card__descripcion");
    if (!details || card.querySelector(".producto-card__features-toggle")) return;

    const button = document.createElement("button");
    button.className = "producto-card__features-toggle";
    button.type = "button";
    button.textContent = "Ver características";
    button.setAttribute("aria-expanded", "false");
    details.id ||= `${card.id || `producto-${index + 1}`}--caracteristicas`;
    button.setAttribute("aria-controls", details.id);
    details.hidden = true;
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      details.hidden = expanded;
      button.textContent = expanded ? "Ver características" : "Ver menos";
    });
    title?.insertAdjacentElement("afterend", button);
  });
})();
