(() => {
  const openButton = document.getElementById("openPromotionRules");
  const closeButton = document.getElementById("closePromotionRules");
  const modal = document.getElementById("promotionRulesModal");

  if (!openButton || !closeButton || !modal) return;

  function openRules() {
    modal.hidden = false;
    document.body.classList.add("promotion-rules-open");
    closeButton.focus();
  }

  function closeRules() {
    modal.hidden = true;
    document.body.classList.remove("promotion-rules-open");
    openButton.focus();
  }

  openButton.addEventListener("click", openRules);
  closeButton.addEventListener("click", closeRules);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeRules();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeRules();
    }
  });
})();
