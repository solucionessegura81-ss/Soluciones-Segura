(() => {
  const grid = document.querySelector(".summer-category-grid");
  if (!grid || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "summer-decoration";
  layer.setAttribute("aria-hidden", "true");
  ["✦", "✧", "☀", "•", "✦", "✧", "•", "☀", "✦", "•", "✧", "✦"].forEach((symbol, index) => {
    const item = document.createElement("span");
    item.className = "summer-decoration__item";
    item.textContent = symbol;
    item.style.setProperty("--x", `${(index * 37 + 8) % 100}%`);
    item.style.setProperty("--size", `${12 + (index % 4) * 5}px`);
    item.style.setProperty("--duration", `${15 + (index % 6) * 2}s`);
    item.style.setProperty("--delay", `${-index * 1.7}s`);
    item.style.setProperty("--drift", `${-42 + (index % 7) * 13}px`);
    layer.append(item);
  });
  document.body.prepend(layer);
})();
