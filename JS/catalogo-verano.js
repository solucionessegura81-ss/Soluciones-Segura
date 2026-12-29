(() => {
  document.querySelectorAll(".productos-grid").forEach((grid) => {
    const cards = Array.from(grid.querySelectorAll(".producto-card"));
    const readPrice = (card) => {
      const price = card.querySelector(".producto-card__precio");
      const digits = price ? price.textContent.replace(/[^0-9]/g, "") : "";
      return digits ? Number(digits) : Number.POSITIVE_INFINITY;
    };
    cards.sort((a, b) => readPrice(a) - readPrice(b));
    cards.forEach((card) => grid.append(card));
    const emptyState = grid.querySelector("[data-catalogo-vacio]");
    if (emptyState && cards.length) emptyState.remove();
  });
})();
