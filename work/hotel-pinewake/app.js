(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Header state ---------- */
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");

  if (header) {
    if (!hero) {
      header.classList.add("is-scrolled");
    } else {
      let ticking = false;

      const syncHeader = () => {
        const headerHeight = header.offsetHeight || 64;
        const heroBottom = hero.getBoundingClientRect().bottom;
        header.classList.toggle("is-scrolled", heroBottom <= headerHeight);
      };

      const requestHeaderSync = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          syncHeader();
          ticking = false;
        });
      };

      window.addEventListener("scroll", requestHeaderSync, { passive: true });
      window.addEventListener("resize", requestHeaderSync, { passive: true });
      syncHeader();
    }
  }

  /* ---------- Full-screen menu ---------- */
  const menu = document.getElementById("menu");
  const menuOpen = document.querySelector("[data-menu-open]");
  const menuClose = menu ? menu.querySelector("[data-menu-close]") : null;

  if (menu && menuOpen && typeof menu.showModal === "function") {
    const setExpanded = (expanded) => {
      menuOpen.setAttribute("aria-expanded", String(expanded));
    };

    let closeFromNav = false;

    menuOpen.addEventListener("click", () => {
      menu.showModal();
      setExpanded(true);
    });

    menuClose?.addEventListener("click", () => {
      closeFromNav = false;
      menu.close();
    });

    menu.addEventListener("click", (event) => {
      if (event.target === menu) {
        closeFromNav = false;
        menu.close();
      }
    });

    menu.addEventListener("close", () => {
      setExpanded(false);
      if (!closeFromNav) menuOpen.focus({ preventScroll: true });
      closeFromNav = false;
    });

    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", () => {
        if (menu.open) {
          closeFromNav = true;
          menu.close();
        }
      });
    });
  }

  /* ---------- Rooms: preview + selection ---------- */
  const rooms = {
    classic: { label: "Classic room", detail: "Garden view" },
    superior: { label: "Superior room", detail: "Sea view" },
    deluxe: { label: "Deluxe room", detail: "Sea-view balcony" },
    family: { label: "Family room", detail: "Park or sea view" },
    executive: { label: "Executive suite", detail: "Two bedrooms, private balcony" },
  };

  const roomCards = Array.from(document.querySelectorAll("[data-room]"));
  const roomShots = Array.from(document.querySelectorAll("[data-preview]"));
  const roomLabel = document.querySelector(".rooms__caption [data-room-label]");
  const roomDetail = document.querySelector(".rooms__caption [data-room-detail]");
  const roomSelect = document.getElementById("room");
  const roomSelection = document.getElementById("room-selection");
  let currentRoom = "classic";

  const showRoom = (key, announce) => {
    const room = rooms[key];
    if (!room) return;

    currentRoom = key;

    if (roomLabel) roomLabel.textContent = room.label;
    if (roomDetail) roomDetail.textContent = room.detail;

    roomShots.forEach((shot) => {
      shot.classList.toggle("is-active", shot.dataset.preview === key);
    });

    if (announce && roomSelect) {
      roomSelect.value = key;
    }

    if (announce && roomSelection) {
      roomSelection.textContent =
        room.label + " selected. Add your dates below to preview a concept request — nothing is sent.";
    }
  };

  roomCards.forEach((card) => {
    const key = card.dataset.room;
    if (!rooms[key]) return;

    card.addEventListener("pointerenter", () => showRoom(key, false));
    card.addEventListener("focus", () => showRoom(key, false));
    card.addEventListener("click", () => showRoom(key, true));
  });

  roomSelect?.addEventListener("change", () => {
    const key = roomSelect.value;

    if (key && rooms[key]) {
      showRoom(key, false);
      if (roomSelection) {
        roomSelection.textContent =
          rooms[key].label + " selected. Add your dates below to preview a concept request — nothing is sent.";
      }
    } else if (roomSelection) {
      roomSelection.textContent = "";
    }
  });

  if (roomLabel && rooms[currentRoom]) {
    roomLabel.textContent = rooms[currentRoom].label;
    roomDetail.textContent = rooms[currentRoom].detail;
  }

  /* ---------- Gallery ---------- */
  const track = document.querySelector("[data-gallery-track]");

  if (track) {
    const slides = Array.from(track.querySelectorAll(".gallery__slide"));
    const prevButton = document.querySelector("[data-gallery-prev]");
    const nextButton = document.querySelector("[data-gallery-next]");
    const currentOutput = document.querySelector("[data-gallery-current]");
    const totalOutput = document.querySelector("[data-gallery-total]");
    const progress = document.querySelector("[data-gallery-progress]");
    const buttons = document.querySelector(".gallery__buttons");

    if (slides.length > 1) {
      buttons?.removeAttribute("hidden");

      const pad = (number) => String(number).padStart(2, "0");
      let step = 0;
      let frame = 0;

      if (totalOutput) totalOutput.textContent = pad(slides.length);

      const measure = () => {
        if (slides.length < 2) {
          step = slides[0].getBoundingClientRect().width;
          return;
        }

        const trackLeft = track.getBoundingClientRect().left;
        const first = slides[0].getBoundingClientRect().left - trackLeft + track.scrollLeft;
        const second = slides[1].getBoundingClientRect().left - trackLeft + track.scrollLeft;
        step = Math.max(1, second - first);
      };

      const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);

      const activeIndex = () => {
        if (!step) return 0;
        const index = Math.round(track.scrollLeft / step);
        return Math.max(0, Math.min(slides.length - 1, index));
      };

      const update = () => {
        frame = 0;

        const max = maxScroll();
        const atStart = track.scrollLeft <= 1;
        const atEnd = track.scrollLeft >= max - 1;
        const index = atEnd ? slides.length - 1 : activeIndex();

        if (currentOutput) currentOutput.textContent = pad(index + 1);
        if (prevButton) prevButton.disabled = atStart;
        if (nextButton) nextButton.disabled = atEnd;

        if (progress) {
          const ratio = max > 0 ? track.scrollLeft / max : 1;
          progress.style.transform = "scaleX(" + ratio + ")";
        }
      };

      const requestUpdate = () => {
        if (frame) return;
        frame = window.requestAnimationFrame(update);
      };

      const goTo = (index) => {
        const target = Math.max(0, Math.min(slides.length - 1, index));
        const left = Math.min(maxScroll(), target * step);

        track.scrollTo({
          left,
          behavior: reducedMotion.matches ? "auto" : "smooth",
        });
      };

      prevButton?.addEventListener("click", () => goTo(activeIndex() - 1));
      nextButton?.addEventListener("click", () => goTo(activeIndex() + 1));

      track.addEventListener("scroll", requestUpdate, { passive: true });
      window.addEventListener(
        "resize",
        () => {
          measure();
          requestUpdate();
        },
        { passive: true }
      );

      measure();
      update();
    }
  }

  /* ---------- Booking form ---------- */
  const form = document.getElementById("booking-form");

  if (form) {
    const arrival = form.querySelector("#arrival");
    const departure = form.querySelector("#departure");
    const departureError = document.getElementById("departure-error");
    const status = document.getElementById("booking-status");

    const toISODate = (date) =>
      date.getFullYear() +
      "-" +
      String(date.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(date.getDate()).padStart(2, "0");

    const fromISODate = (value) => {
      const parts = value.split("-").map(Number);
      return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
    };

    const addDays = (date, days) => {
      const next = new Date(date.getTime());
      next.setDate(next.getDate() + days);
      return next;
    };

    const humanDate = (value) => {
      if (!value) return "";
      return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(fromISODate(value));
    };

    const today = new Date();
    const tomorrow = addDays(today, 1);

    if (arrival) arrival.min = toISODate(today);
    if (departure) departure.min = toISODate(tomorrow);

    const setDepartureValidity = () => {
      if (!arrival || !departure) return true;

      const invalid = Boolean(
        arrival.value && departure.value && departure.value <= arrival.value
      );

      departure.setCustomValidity(
        invalid && departureError ? departureError.textContent.trim() : ""
      );

      if (invalid) {
        departure.setAttribute("aria-invalid", "true");
      } else {
        departure.removeAttribute("aria-invalid");
      }

      if (departureError) departureError.hidden = !invalid;
      return !invalid;
    };

    const syncDepartureMinimum = () => {
      if (!arrival || !departure) return;

      const base = arrival.value ? fromISODate(arrival.value) : today;
      departure.min = toISODate(addDays(base, 1));
      setDepartureValidity();
    };

    arrival?.addEventListener("change", syncDepartureMinimum);
    arrival?.addEventListener("input", syncDepartureMinimum);
    departure?.addEventListener("change", setDepartureValidity);
    departure?.addEventListener("input", setDepartureValidity);

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const datesValid = setDepartureValidity();

      if (!form.checkValidity()) {
        if (!datesValid && departure) {
          departure.focus();
        } else if (typeof form.reportValidity === "function") {
          form.reportValidity();
        }
        return;
      }

      if (status) {
        status.textContent =
          "Concept demo — nothing was sent or stored. Hotel Pinewake is a fictional property; there is no live booking channel.";
      }
    });
  }
})();
