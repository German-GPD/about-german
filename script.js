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

/* GPD / kinetic grid + scroll choreography */
(() => {
  "use strict";
  const canvas = document.getElementById("gpdGrid");
  if (!canvas) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const memory = Number(navigator.deviceMemory || 8);
  const cores = Number(navigator.hardwareConcurrency || 8);
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const lowPower = memory <= 4 || cores <= 4 || saveData;
  const cell = window.innerWidth < 700 ? 32 : (lowPower ? 42 : 38);
  const sampleStep = lowPower ? 18 : 13;
  const dprLimit = lowPower ? 1.15 : 1.5;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let lastDraw = 0;
  let visible = document.visibilityState === "visible";
  const cursor = { x: -1000, y: -1000, strength: 0 };
  const target = { x: -1000, y: -1000, strength: 0 };

  const warpPoint = (x, y) => {
    if (!finePointer || target.strength < 0.005) return [x, y];
    const dx = x - cursor.x;
    const dy = y - cursor.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.01 || distance > 310) return [x, y];

    const falloff = Math.exp(-(distance * distance) / (2 * 190 * 190));
    const ripple = Math.sin(distance * 0.036) * Math.exp(-distance / 180) * 3.2;
    const force = (10.5 * falloff + ripple) * cursor.strength;
    return [x + (dx / distance) * force, y + (dy / distance) * force];
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    const active = finePointer && cursor.strength > 0.015;
    const radius = 245;

    for (let x = 0; x <= width + cell; x += cell) {
      const near = active ? Math.max(0, 1 - Math.abs(x - cursor.x) / radius) : 0;
      context.beginPath();
      for (let y = 0; y <= height + sampleStep; y += sampleStep) {
        const point = warpPoint(x, y);
        if (y === 0) context.moveTo(point[0], point[1]);
        else context.lineTo(point[0], point[1]);
      }
      context.strokeStyle = near > 0
        ? "rgba(131, 201, 149, " + (0.075 + near * 0.105 * cursor.strength) + ")"
        : "rgba(177, 185, 178, 0.075)";
      context.lineWidth = near > 0 ? 0.9 : 0.7;
      context.stroke();
    }

    for (let y = 0; y <= height + cell; y += cell) {
      const near = active ? Math.max(0, 1 - Math.abs(y - cursor.y) / radius) : 0;
      context.beginPath();
      for (let x = 0; x <= width + sampleStep; x += sampleStep) {
        const point = warpPoint(x, y);
        if (x === 0) context.moveTo(point[0], point[1]);
        else context.lineTo(point[0], point[1]);
      }
      context.strokeStyle = near > 0
        ? "rgba(131, 201, 149, " + (0.075 + near * 0.105 * cursor.strength) + ")"
        : "rgba(177, 185, 178, 0.075)";
      context.lineWidth = near > 0 ? 0.9 : 0.7;
      context.stroke();
    }
  };

  const tick = (time) => {
    frame = 0;
    if (!visible) return;
    if (lowPower && time - lastDraw < 32) {
      frame = requestAnimationFrame(tick);
      return;
    }
    lastDraw = time;
    const ease = lowPower ? 0.19 : 0.14;
    cursor.x += (target.x - cursor.x) * ease;
    cursor.y += (target.y - cursor.y) * ease;
    cursor.strength += (target.strength - cursor.strength) * 0.16;
    draw();

    const settled = Math.abs(target.x - cursor.x) < 0.18 &&
      Math.abs(target.y - cursor.y) < 0.18 &&
      Math.abs(target.strength - cursor.strength) < 0.006;
    if (!settled) frame = requestAnimationFrame(tick);
    else {
      cursor.x = target.x;
      cursor.y = target.y;
      cursor.strength = target.strength;
      draw();
    }
  };

  const requestDraw = () => {
    if (!visible || frame) return;
    frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, dprLimit);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  if (finePointer && !reducedMotion) {
    window.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      target.x = event.clientX;
      target.y = event.clientY;
      target.strength = 1;
      requestDraw();
    }, { passive: true });

    window.addEventListener("pointerout", event => {
      if (event.relatedTarget) return;
      target.strength = 0;
      requestDraw();
    }, { passive: true });
  }

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    visible = document.visibilityState === "visible";
    if (visible) { resize(); requestDraw(); }
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  });

  resize();
  root.classList.add("motion-grid-ready");

  /* Scroll entrance choreography: one reveal per element, no replay loops. */
  if (!reducedMotion && "IntersectionObserver" in window) {
    const revealSelector = [
      ".gpd-section > .section-heading",
      ".gpd-section > .about-grid",
      ".gpd-section > .tags",
      ".gpd-section .project",
      ".gpd-section .skill-card",
      ".gpd-section .toolkit-grid > *",
      ".gpd-section .resource-picks",
      ".gpd-section .device-main",
      ".gpd-section .device-card",
      ".gpd-section .case-study",
      ".gpd-section .contact",
      ".gpd-section .profile-fold"
    ].join(",");
    const elements = [...document.querySelectorAll(revealSelector)];
    elements.forEach((element, index) => {
      element.classList.add("motion-reveal");
      element.style.setProperty("--reveal-delay", (index % 5) * 42 + "ms");
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    elements.forEach(element => observer.observe(element));
    root.classList.add("motion-ready");
  } else {
    document.querySelectorAll(".gpd-section .section-heading, .gpd-section .project, .gpd-section .skill-card").forEach(element => {
      element.classList.add("is-visible");
    });
  }

  /* A quiet reading-position indicator, driven only by scroll. */
  const progress = document.getElementById("scrollProgress");
  if (progress) {
    let progressFrame = 0;
    const updateProgress = () => {
      progressFrame = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const amount = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progress.style.transform = "scaleX(" + amount + ")";
    };
    window.addEventListener("scroll", () => {
      if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
    }, { passive: true });
    updateProgress();
  }
})();
