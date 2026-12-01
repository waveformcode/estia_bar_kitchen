/* ========== Mobile menu ========== */
const menuButton = document.querySelector(".header__toggle");
const menu = document.querySelector(".header__menu");

const setMenuOpen = (isOpen) => {
  menuButton.setAttribute("aria-expanded", String(isOpen));
};

const isMenuOpen = () => menuButton.getAttribute("aria-expanded") === "true";

menuButton.addEventListener("click", () => setMenuOpen(!isMenuOpen()));

// close after choosing a link
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

// close with the Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isMenuOpen()) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

// close when the screen grows to desktop size (same breakpoint as the CSS)
window.matchMedia("(max-width: 1240px)").addEventListener("change", (event) => {
  if (!event.matches) setMenuOpen(false);
});

/* ========== Language toggle ========== */
const langButton = document.querySelector(".header__lang");

langButton.addEventListener("click", () => {
  const next = langButton.dataset.lang === "en" ? "el" : "en";

  langButton.dataset.lang = next;
  langButton.setAttribute(
    "aria-label",
    next === "en"
      ? "Language: English. Switch to Greek"
      : "Language: Greek. Switch to English",
  );
});
