/* ============================================================
   RV2 — main.js
   Small, dependency-free enhancements:
   reveal, active nav, mobile menu, palette proofs, plate pan,
   IST clock.
   ============================================================ */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var THEME_KEY = "rv2-remake-theme";
  var themeNames = { archive: "Archive", gallery: "Gallery", dusk: "Dusk" };
  var themeColors = { gallery: "#f2efe7", dusk: "#151612", archive: "#e6e8de" };
  // Optional: paste a Formspree form endpoint here to store contact briefs server-side.
  // Leave blank and the brief opens in the visitor's WhatsApp app instead.
  var CONTACT_ENDPOINT = "";

  function setThemeAssets(name) {
    var icon = document.getElementById("theme-favicon");
    var touch = document.getElementById("theme-touch");
    if (icon) {
      var iconHref = icon.getAttribute("href") || "";
      var nextIcon = iconHref.replace(/favicon-[a-z]+\.svg/, "favicon-" + name + ".svg");
      if (nextIcon !== iconHref) icon.setAttribute("href", nextIcon);
    }
    if (touch) {
      var touchHref = touch.getAttribute("href") || "";
      var nextTouch = touchHref.replace(/touch-[a-z]+\.png/, "touch-" + name + ".png");
      if (nextTouch !== touchHref) touch.setAttribute("href", nextTouch);
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealItems.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.06 }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Active nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var navSections = [];

  navLinks.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    var section = document.getElementById(id);
    if (section) navSections.push({ id: id, el: section, link: link });
  });

  if (navSections.length) {
    var navTick = false;

    function setActiveNav() {
      navTick = false;
      var marker = window.scrollY + window.innerHeight * 0.36;
      var active = null;

      navSections.forEach(function (item) {
        var top = item.el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) active = item;
      });

      navLinks.forEach(function (link) {
        link.removeAttribute("aria-current");
      });

      if (active) active.link.setAttribute("aria-current", "location");
    }

    function requestNavUpdate() {
      if (navTick) return;
      navTick = true;
      window.requestAnimationFrame(setActiveNav);
    }

    window.addEventListener("scroll", requestNavUpdate, { passive: true });
    window.addEventListener("resize", requestNavUpdate);
    setActiveNav();
  }

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var main = document.querySelector("main");
  var footer = document.querySelector(".footer");
  var menuLinks = menu ? Array.prototype.slice.call(menu.querySelectorAll("a")) : [];
  var menuOpen = false;

  function setMenu(open) {
    if (!burger || !menu) return;
    menuOpen = open;

    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");

    if (open) {
      menu.removeAttribute("inert");
      if (main) main.setAttribute("inert", "");
      if (footer) footer.setAttribute("inert", "");
      document.body.classList.add("menu-open");

      function focusFirstMenuLink() {
        if (menuLinks[0]) menuLinks[0].focus({ preventScroll: true });
      }

      focusFirstMenuLink();
      window.setTimeout(function () {
        if (menuOpen && !menu.contains(document.activeElement)) {
          focusFirstMenuLink();
        }
      }, 60);
    } else {
      menu.setAttribute("inert", "");
      if (main) main.removeAttribute("inert");
      if (footer) footer.removeAttribute("inert");
      document.body.classList.remove("menu-open");
    }
  }

  if (burger && menu) {
    menu.setAttribute("inert", "");
    menu.setAttribute("aria-hidden", "true");

    burger.addEventListener("click", function () {
      setMenu(!menuOpen);
    });

    menuLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen) {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1180 && menuOpen) setMenu(false);
    });
  }

  /* ---------- Palette proofs ---------- */
  var proofButtons = Array.prototype.slice.call(document.querySelectorAll("[data-set-theme]"));
  var resetTheme = document.getElementById("theme-reset");
  var themeStatus = document.getElementById("theme-status");
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  if (proofButtons.length) {
    var currentTheme = root.getAttribute("data-theme");
    if (themeNames[currentTheme] === undefined) currentTheme = "archive";
    var runningTransition = null;

    function setThemeState(name, announce) {
      currentTheme = name;
      root.setAttribute("data-theme", name);

      try {
        window.localStorage.setItem(THEME_KEY, name);
      } catch (e) {}

      if (metaTheme) metaTheme.setAttribute("content", themeColors[name]);
      setThemeAssets(name);

      proofButtons.forEach(function (button) {
        var isActive = button.getAttribute("data-set-theme") === name;
        var state = button.querySelector(".proof-state");

        button.setAttribute("aria-pressed", isActive ? "true" : "false");
        button.classList.toggle("is-active", isActive);

        if (state) state.textContent = isActive ? "In use" : "Use this";
      });

      if (resetTheme) resetTheme.hidden = name === "archive";

      if (announce && themeStatus) {
        themeStatus.textContent = themeNames[name] + " palette applied.";
      }
    }

    function eventPoint(event, anchor) {
      var x;
      var y;

      if (event && event.detail > 0 && typeof event.clientX === "number") {
        x = event.clientX;
        y = event.clientY;
      } else if (anchor) {
        var rect = anchor.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      return normalizePoint({ x: x, y: y });
    }

    function normalizePoint(point) {
      var x = point && typeof point.x === "number" ? point.x : window.innerWidth / 2;
      var y = point && typeof point.y === "number" ? point.y : window.innerHeight / 2;

      return {
        x: Math.min(Math.max(x, 0), window.innerWidth),
        y: Math.min(Math.max(y, 0), window.innerHeight),
      };
    }

    function cleanupSpread(transition) {
      if (runningTransition !== transition) return;
      runningTransition = null;
      root.style.removeProperty("--theme-x");
      root.style.removeProperty("--theme-y");
      root.style.removeProperty("--theme-r");
    }

    function applyTheme(name, announce, origin, instant) {
      if (themeNames[name] === undefined) name = "archive";

      var reduced = reduceMotion.matches;

      if (
        instant ||
        reduced ||
        root.classList.contains("is-snapshot") ||
        typeof document.startViewTransition !== "function"
      ) {
        setThemeState(name, announce);
        return;
      }

      var point = normalizePoint(origin);
      var radius = Math.ceil(
        Math.hypot(
          Math.max(point.x, window.innerWidth - point.x),
          Math.max(point.y, window.innerHeight - point.y)
        )
      );

      root.style.setProperty("--theme-x", point.x + "px");
      root.style.setProperty("--theme-y", point.y + "px");
      root.style.setProperty("--theme-r", radius + "px");

      var transition;

      try {
        transition = document.startViewTransition(function () {
          setThemeState(name, announce);
        });
      } catch (e) {
        cleanupSpread(runningTransition);
        setThemeState(name, announce);
        return;
      }

      runningTransition = transition;
      transition.finished.then(
        function () {
          cleanupSpread(transition);
        },
        function () {
          cleanupSpread(transition);
        }
      );
    }

    applyTheme(currentTheme, false, null, true);

    proofButtons.forEach(function (button) {
      button.addEventListener("click", function (event) {
        var next = button.getAttribute("data-set-theme");
        if (next === currentTheme) return;
        applyTheme(next, true, eventPoint(event, button), false);
      });
    });

    if (resetTheme) {
      resetTheme.addEventListener("click", function (event) {
        if (currentTheme === "archive") return;
        applyTheme("archive", true, eventPoint(event, resetTheme), false);
      });
    }

    window.addEventListener("storage", function (event) {
      if (event.key !== THEME_KEY) return;
      var next = event.newValue;
      if (themeNames[next] === undefined) next = "archive";
      if (next === currentTheme) return;
      applyTheme(next, true, null, false);
    });
  }

  /* ---------- Hover-scan tall plates ---------- */
  function setupPan() {
    if (!finePointer.matches || reduceMotion.matches) return;

    var plates = Array.prototype.slice.call(document.querySelectorAll(".plate-media"));

    plates.forEach(function (media) {
      var img = media.querySelector("img");
      if (!img) return;
      var hovering = false;

      function panDistance() {
        if (!img.naturalWidth || !img.naturalHeight) return 0;
        var shownHeight = media.clientHeight;
        var fullHeight = (img.naturalHeight / img.naturalWidth) * media.clientWidth;
        return Math.min(0, shownHeight - fullHeight);
      }

      function startPan() {
        var distance = panDistance();
        if (distance > -36) return;
        hovering = true;
        var duration = Math.min(12, Math.max(3.8, Math.abs(distance) / 150));
        media.style.setProperty("--pan-dur", duration.toFixed(2) + "s");
        media.style.setProperty("--pan", distance.toFixed(1) + "px");
        media.classList.add("is-panning");
      }

      function stopPan() {
        hovering = false;
        media.classList.remove("is-panning");
        media.style.setProperty("--pan", "0px");
      }

      media.addEventListener("pointerenter", startPan);
      media.addEventListener("pointerleave", stopPan);
      img.addEventListener("load", function () {
        if (hovering) startPan();
      });
    });
  }

  setupPan();
  if (finePointer.addEventListener) {
    finePointer.addEventListener("change", setupPan);
  }

  /* ---------- Contact brief ---------- */
  var contactForm = document.getElementById("contact-form");

  if (contactForm) {
    var contactStatus = document.getElementById("contact-status");

    // Keep the visible label truthful if a server endpoint is configured.
    if (CONTACT_ENDPOINT) {
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn && submitBtn.firstChild) submitBtn.firstChild.nodeValue = "Send the brief ";
      var contactNote = contactForm.querySelector(".contact-form__note");
      if (contactNote) contactNote.textContent = "Sent to RV2 Designs. Nothing is stored on this page.";
    }

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (typeof contactForm.checkValidity === "function" && !contactForm.checkValidity()) {
        if (contactStatus) contactStatus.textContent = "Add your name, business, budget range and what you sell first.";
        if (typeof contactForm.reportValidity === "function") contactForm.reportValidity();
        return;
      }

      var brief = {
        name: (contactForm.elements["name"].value || "").trim(),
        business: (contactForm.elements["business"].value || "").trim(),
        budget: (contactForm.elements["budget"].value || "").trim(),
        sell: (contactForm.elements["sell"].value || "").trim()
      };
      var message = "Hi Rishi, I'd like to talk about a website.\n"
        + "Name: " + brief.name + "\n"
        + "Business: " + brief.business + "\n"
        + "Budget: " + brief.budget + "\n"
        + "What we sell: " + brief.sell;

      if (CONTACT_ENDPOINT) {
        if (contactStatus) contactStatus.textContent = "Sending your brief…";
        fetch(CONTACT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(brief)
        }).then(function (response) {
          if (!response.ok) throw new Error("send failed");
          contactForm.reset();
          if (contactStatus) contactStatus.textContent = "Thanks — your brief was sent.";
        }).catch(function () {
          if (contactStatus) contactStatus.textContent = "That did not send. Please use WhatsApp or email above.";
        });
        return;
      }

      window.open("https://wa.me/919987279570?text=" + encodeURIComponent(message), "_blank", "noopener");
      if (contactStatus) contactStatus.textContent = "Opening WhatsApp with your brief — press send there. Nothing was stored on this site.";
    });
  }

  /* ---------- Mumbai clock ---------- */
  var clocks = Array.prototype.slice.call(document.querySelectorAll(".js-clock"));

  if (clocks.length) {
    var timeFormatter;

    try {
      timeFormatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    } catch (e) {
      timeFormatter = null;
    }

    function updateClock() {
      var value = timeFormatter
        ? timeFormatter.format(new Date())
        : new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          });

      clocks.forEach(function (clock) {
        clock.textContent = value;
      });
    }

    updateClock();
    window.setInterval(updateClock, 30000);
  }

  // Marks the enhancement layer as working. index.html watches for this flag
  // and reveals every .reveal on its own if this file never runs or throws.
  root.classList.add("rv2-ready");
})();
