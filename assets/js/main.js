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

/* ========== Hero intro: words meet, travel to the corners, photo opens ========== */
const root = document.documentElement;
const hero = document.querySelector(".hero");

const playIntro = async () => {
  const estia = hero.querySelector(".hero__word--estia");
  const bar = hero.querySelector(".hero__word--bar");
  const photo = hero.querySelector(".hero__photo");
  const fades = [
    hero.querySelector(".hero__side"),
    document.querySelector(".header"),
  ];

  await photo.decode().catch(() => {});

  const box = hero.getBoundingClientRect();
  const gap = box.width * 0.04;
  const small = box.width > 768 ? 0.42 : 0.55;
  const a = estia.getBoundingClientRect();
  const b = bar.getBoundingClientRect();
  const rowWidth = a.width * small + gap + b.width * small;
  const rowStart = box.left + (box.width - rowWidth) / 2;
  const middle = box.top + box.height / 2;

  // transform that brings a word from its corner to the centred row
  const toCentre = (rect, x) =>
    `translate(${x - rect.left - (rect.width * (1 - small)) / 2}px, ` +
    `${middle - rect.top - rect.height / 2}px) scale(${small})`;

  const words = [
    [estia, toCentre(a, rowStart), 50],
    [bar, toCentre(b, rowStart + a.width * small + gap), 200],
  ];

  words.forEach(([word, from, delay]) => {
    word.animate(
      [
        { opacity: 0, transform: `${from} translateY(40px)` },
        { opacity: 1, transform: from },
      ],
      {
        duration: 500,
        delay,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both",
      },
    );
    word.animate(
      [
        { opacity: 1, transform: from },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: 900,
        delay: 850,
        easing: "cubic-bezier(0.87, 0, 0.13, 1)",
        fill: "forwards",
      },
    );
  });

  photo.animate(
    [
      { opacity: 0, scale: 1.15 },
      { opacity: 1, scale: 1 },
    ],
    {
      duration: 1300,
      delay: 1100,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      fill: "both",
    },
  );

  fades.forEach((element) => {
    element.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 500,
      delay: 1600,
      fill: "both",
    });
  });
};

/* the header is see through only while the photo is behind it */
const header = document.querySelector(".header");

// only the home page has a hero
if (hero) {
  new IntersectionObserver(
    ([entry]) => header.classList.toggle("is-over", entry.isIntersecting),
    { rootMargin: "-80px 0px 0px 0px" },
  ).observe(hero);
}

if (hero && root.classList.contains("has-intro")) {
  playIntro();
}

/* ========== Motion: titles, photos, handwriting and dancers ========== */
const reveals = {
  title:
    ".restaurant-teaser__title, .kitchen__title, .oysters-bubbles__title, .steak-lobsters__title, .wines-bar__title, .book__title, .visit__title, .split__title, .terrace__title, .banner__title, .book-line__title",
  photo:
    ".restaurant-teaser__img, .kitchen__image, .steak-lobsters__img, .wines-bar__img, .book__img, .visit__img, .split__img, .terrace__img",
  write: ".kicker, .footer__title",
  pop: ".restaurant-teaser__dancer",
};

if (
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  "IntersectionObserver" in window
) {
  // which elements to reveal when the watched one comes into view
  const targets = new Map();

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }, index) => {
          // things that arrive together follow one another
          targets.get(target).forEach((element) => {
            element.style.setProperty("--reveal-delay", `${index * 0.12}s`);
            element.classList.add("is-in");
          });
          revealObserver.unobserve(target);
        });
    },
    // the top margin also catches what a fast scroll has already passed
    { rootMargin: "9999px 0px -8% 0px" },
  );

  Object.entries(reveals).forEach(([type, selector]) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.dataset.reveal = type;
      // a clipped photo is hard to "see", so watch the box around it
      const watched = type === "photo" ? element.parentElement : element;
      targets.set(watched, [...(targets.get(watched) ?? []), element]);
      revealObserver.observe(watched);
    });
  });

  document.documentElement.classList.add("has-motion");
}

/* ========== Menu page: mark the category you are reading ========== */
const menuNav = document.querySelector(".menu-nav");

if (menuNav) {
  const navLinks = menuNav.querySelectorAll(".menu-nav__link");

  const setCurrent = (id) => {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") !== `#${id}`) {
        link.removeAttribute("aria-current");
        return;
      }

      link.setAttribute("aria-current", "true");

      // on small screens slide the nav so the current link is in the middle
      const linkBox = link.getBoundingClientRect();
      const navBox = menuNav.getBoundingClientRect();
      menuNav.scrollBy({
        left:
          linkBox.left + linkBox.width / 2 - (navBox.left + navBox.width / 2),
        behavior: "smooth",
      });
    });
  };

  // a category is "current" while it crosses a thin line near the middle of the screen
  const categoryObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    },
    { rootMargin: "-40% 0px -59% 0px" },
  );

  document
    .querySelectorAll(".menu-group")
    .forEach((group) => categoryObserver.observe(group));
}
