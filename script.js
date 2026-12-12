(() => {
  "use strict";
  const mobileToggle = document.getElementById("mobileMenuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMobileNav(); });

  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
    const selector = link.getAttribute("href");
    if (!selector || selector === "#") return;
    const target = document.querySelector(selector);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", selector);
    closeMobileNav();
  }));

  const navLinks = [...document.querySelectorAll(".topbar-nav .topbar-nav-link, .mobile-nav .side-link")];
  const navTargets = [...new Set([...navLinks.map(link => document.querySelector(link.getAttribute("href"))), document.getElementById("math-lab")].filter(Boolean))];
  if ("IntersectionObserver" in window && navTargets.length) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach(link => {
        const activeId = visible.target.id === "math-lab" ? "mini-game" : visible.target.id;
        const active = link.getAttribute("href") === "#" + activeId;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-18% 0px -65% 0px", threshold: [0, .1, .25, .5] });
    navTargets.forEach(target => observer.observe(target));
  }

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
      const code = document.createElement("span"); code.className = "book-cover-code";
      code.textContent = String(index + 1).padStart(2, "0") + " / GPD LIBRARY";
      const mark = document.createElement("span"); mark.className = "book-cover-mark";
      mark.textContent = category.split(/[ /]+/).filter(Boolean).slice(0, 2).map(word => word[0]).join("").toUpperCase();
      const name = document.createElement("strong"); name.textContent = title;
      const foot = document.createElement("small"); foot.textContent = category;
      cover.dataset.tone = palette[index % palette.length]; cover.append(code, mark, name, foot); book.prepend(cover);
    });
    const preview = new Set(books.slice(0, 6));
    const renderBooks = () => books.forEach(book => { book.hidden = !library.open && !preview.has(book); });
    renderBooks(); library.addEventListener("toggle", renderBooks);
  }

  // Keep the graph immediately readable; no decorative draw-on animation.
  document.querySelectorAll(".gpd-game-art img, .wishlist-visual img").forEach(img => {
    img.addEventListener("error", () => { img.classList.add("is-broken"); img.alt = img.alt || "Изображение недоступно"; }, { once: true });
  });
})();