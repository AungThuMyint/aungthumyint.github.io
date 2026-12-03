/**
 * Aung Thu Myint — Portfolio interactions
 * No dependencies. Progressive enhancement only.
 */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ---------- Current year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Theme ---------- */
  const themeToggle = $("#theme-toggle");
  const themeMeta = $('meta[name="theme-color"]');
  const storedTheme = localStorage.getItem("theme");

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "dark" ? "#0b1220" : "#f5f7fb");
    }
  };

  applyTheme(storedTheme === "light" ? "light" : "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      applyTheme(next);
    });
  }

  /* ---------- Mobile navigation ---------- */
  const navToggle = $("#nav-toggle");
  const nav = $("#primary-nav");
  const body = document.body;

  const setNav = (open) => {
    body.classList.toggle("nav-open", open);
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      setNav(!body.classList.contains("nav-open"));
    });

    $$(".nav-link", nav).forEach((link) => {
      link.addEventListener("click", () => setNav(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && body.classList.contains("nav-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && body.classList.contains("nav-open")) {
        setNav(false);
      }
    });
  }

  /* ---------- Header & scroll-to-top state ---------- */
  const header = $("#site-header");
  const scrollTopBtn = $("#scroll-top");

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (scrollTopBtn) scrollTopBtn.classList.toggle("is-visible", y > 640);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealItems = $$(".reveal");

  $$(".card-grid, .cert-grid, .project-grid").forEach((group) => {
    $$(".reveal", group).forEach((item, index) => {
      item.style.setProperty("--delay", `${(index % 3) * 0.07}s`);
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ---------- Active navigation link ---------- */
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- Hero role typing ---------- */
  const typedEl = $(".typed");
  if (typedEl) {
    const roles = (typedEl.dataset.roles || "")
      .split("|")
      .map((role) => role.trim())
      .filter(Boolean);

    if (roles.length) {
      if (reduceMotion) {
        typedEl.textContent = roles[0];
      } else {
        let roleIndex = 0;
        let charIndex = 0;
        let deleting = false;

        const tick = () => {
          const role = roles[roleIndex];
          typedEl.textContent = role.slice(0, charIndex);

          if (!deleting && charIndex < role.length) {
            charIndex += 1;
            setTimeout(tick, 55);
            return;
          }

          if (!deleting) {
            deleting = true;
            setTimeout(tick, 1700);
            return;
          }

          if (charIndex > 0) {
            charIndex -= 1;
            setTimeout(tick, 28);
            return;
          }

          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 280);
        };

        tick();
      }
    }
  }

  /* ---------- Animated counters ---------- */
  const counters = $$("[data-count]");

  const animateCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";

    if (reduceMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );

      counters.forEach((counter) => counterObserver.observe(counter));
    }
  }

  /* ---------- Collapsible long responsibility lists ---------- */
  const VISIBLE_ITEMS = 5;

  $$(".bullets").forEach((list) => {
    const items = Array.from(list.children).filter((el) => el.tagName === "LI");
    if (items.length <= VISIBLE_ITEMS) return;

    list.classList.add("is-collapsed");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "bullets-toggle";
    button.setAttribute("aria-expanded", "false");
    button.innerHTML =
      `<span class="bullets-label">Show ${items.length - VISIBLE_ITEMS} more</span>` +
      '<svg class="icon" aria-hidden="true"><use href="#i-chevron-down"/></svg>';

    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      list.classList.toggle("is-collapsed", expanded);
      $(".bullets-label", button).textContent = expanded
        ? `Show ${items.length - VISIBLE_ITEMS} more`
        : "Show less";
    });

    list.insertAdjacentElement("afterend", button);
  });
})();
