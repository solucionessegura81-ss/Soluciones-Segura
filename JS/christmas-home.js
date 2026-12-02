(() => {
  const activeSeason = "christmas";

  if (activeSeason !== "christmas") return;

  document.body.classList.add("home-christmas-active");

  const decoration = document.createElement("div");
  decoration.className = "home-christmas-decoration";
  decoration.setAttribute("aria-hidden", "true");

  const isMobile = window.innerWidth <= 768;
  const snowflakeAmount = isMobile ? 14 : 26;
  const ornamentAmount = isMobile ? 7 : 15;
  const ornamentColors = ["#c62828", "#f6c945", "#167244", "#d63c3c"];

  for (let index = 0; index < snowflakeAmount; index += 1) {
    const snowflake = document.createElement("span");
    snowflake.className = "home-christmas-snowflake";
    snowflake.textContent = "❄";

    const size = isMobile
      ? 8 + Math.random() * 8
      : 10 + Math.random() * 12;

    snowflake.style.setProperty("--x", `${Math.random() * 100}%`);
    snowflake.style.setProperty("--size", `${size}px`);
    snowflake.style.setProperty("--duration", `${11 + Math.random() * 10}s`);
    snowflake.style.setProperty("--delay", `${Math.random() * -18}s`);
    snowflake.style.setProperty("--drift", `${-45 + Math.random() * 90}px`);

    decoration.append(snowflake);
  }

  for (let index = 0; index < ornamentAmount; index += 1) {
    const ornament = document.createElement("span");
    ornament.className = "home-christmas-ornament";

    const position = ((index + 0.5) / ornamentAmount) * 100;
    const size = isMobile
      ? 18 + Math.random() * 7
      : 26 + Math.random() * 13;

    ornament.style.setProperty("--x", `${position}%`);
    ornament.style.setProperty("--size", `${size}px`);
    ornament.style.setProperty(
      "--color",
      ornamentColors[index % ornamentColors.length]
    );
    ornament.style.setProperty("--delay", `${index * -0.3}s`);

    decoration.append(ornament);
  }

  document.body.prepend(decoration);
})();
