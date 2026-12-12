(() => {
  "use strict";
  const root = document.documentElement;
  const themeButton = document.getElementById("themeToggle");
  const themeQuery = window.matchMedia("(prefers-color-scheme: light)");
  const mobileToggle = document.getElementById("mobileMenuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f0f2eb" : "#111411");
    if (themeButton) {
      const icon = themeButton.querySelector(".theme-icon");
      if (icon) icon.textContent = theme === "light" ? "☀" : "◐";
      themeButton.setAttribute("aria-pressed", String(theme === "light"));
      themeButton.title = theme === "light" ? "Светлая тема" : "Тёмная тема";
    }
  };
  let savedTheme = null;
  try { savedTheme = localStorage.getItem("gpd-theme"); } catch {}
  let manualTheme = savedTheme === "light" || savedTheme === "dark";
  applyTheme(savedTheme || (themeQuery.matches ? "light" : "dark"));
  themeButton?.addEventListener("click", () => {
    manualTheme = true;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    applyTheme(next);
    try { localStorage.setItem("gpd-theme", next); } catch {}
  });
  themeQuery.addEventListener?.("change", event => {
    if (!manualTheme) applyTheme(event.matches ? "light" : "dark");
  });

  document.getElementById("year")?.replaceChildren(String(new Date().getFullYear()));

  const closeMobileNav = () => {
    if (!mobileNav || !mobileToggle) return;
    mobileNav.hidden = true;
    mobileToggle.setAttribute("aria-expanded", "false");
    mobileToggle.setAttribute("aria-label", "Открыть навигацию");
  };
  mobileToggle?.addEventListener("click", () => {
    if (!mobileNav) return;
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileToggle.setAttribute("aria-label", open ? "Закрыть навигацию" : "Открыть навигацию");
  });
  mobileNav?.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", closeMobileNav));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMobileNav();
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const selector = link.getAttribute("href");
      if (!selector || selector === "#") return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", selector);
    });
  });

  const navLinks = [...document.querySelectorAll(".side-nav .side-link, .mobile-nav .side-link")];
  const navTargets = [...new Set(navLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean))];
  if ("IntersectionObserver" in window && navTargets.length) {
    const activeObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach(link => {
        const active = link.getAttribute("href") === "#" + visible.target.id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-18% 0px -65% 0px", threshold: [0, .1, .25, .5] });
    navTargets.forEach(target => activeObserver.observe(target));
  }

  // Book collection: keep a small editorial preview, expand to the full collection on demand.
  const library = document.getElementById("bookLibrary");
  const bookGrid = document.getElementById("bookGrid");
  if (library && bookGrid) {
    const books = [...bookGrid.querySelectorAll(".book-card")];
    const palette = ["mint", "violet", "amber", "blue", "rose", "cyan"];
    books.forEach((book, index) => {
      if (book.querySelector(".book-cover")) return;
      const category = book.querySelector(":scope > span")?.textContent?.trim() || "TECHNICAL BOOK";
      const title = book.querySelector("h4")?.textContent?.trim() || "Technical reference";
      const cover = document.createElement("div");
      cover.className = "book-cover";
      const code = document.createElement("span");
      code.className = "book-cover-code";
      code.textContent = String(index + 1).padStart(2, "0") + " / GPD LIBRARY";
      const mark = document.createElement("span");
      mark.className = "book-cover-mark";
      mark.textContent = category.split(/[ /]+/).filter(Boolean).slice(0, 2).map(word => word[0]).join("").toUpperCase();
      const name = document.createElement("strong");
      name.textContent = title;
      const foot = document.createElement("small");
      foot.textContent = category;
      cover.dataset.tone = palette[index % palette.length];
      cover.append(code, mark, name, foot);
      book.prepend(cover);
    });
    const shuffled = [...books];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const preview = new Set(shuffled.slice(0, 6));
    const renderBooks = () => books.forEach(book => { book.hidden = !library.open && !preview.has(book); });
    renderBooks();
    library.addEventListener("toggle", renderBooks);
  }

  // Draw the math graph when it enters the viewport.
  const plot = document.querySelector(".math-plot");
  if (plot) {
    const curves = [...plot.querySelectorAll(".math-curve")];
    curves.forEach(curve => {
      curve.setAttribute("pathLength", "1");
      curve.style.strokeDasharray = "1";
      curve.style.strokeDashoffset = reducedMotion ? "0" : "1";
    });
    const draw = () => curves.forEach((curve, index) => {
      curve.style.transition = reducedMotion ? "none" : "stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1) " + index * 150 + "ms";
      requestAnimationFrame(() => { curve.style.strokeDashoffset = "0"; });
    });
    if (reducedMotion || !("IntersectionObserver" in window)) draw();
    else {
      const graphObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          draw();
          graphObserver.disconnect();
        }
      }, { threshold: .2 });
      graphObserver.observe(plot);
    }
  }

  // Broken remote artwork never leaves an empty image frame.
  document.querySelectorAll(".gpd-game-art img, .wishlist-visual img").forEach(img => {
    img.addEventListener("error", () => {
      img.classList.add("is-broken");
      img.alt = img.alt || "Изображение недоступно";
    }, { once: true });
  });
})();