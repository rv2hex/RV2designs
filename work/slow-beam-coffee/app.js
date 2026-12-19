/* Slow Beam Coffee — vanilla, classic script. No imports. */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── mobile nav ─────────────────────────────────────────── */
  var menuBtn = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".site-nav");
  var wideScreen = window.matchMedia("(min-width: 840px)");

  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  menuBtn.addEventListener("click", function () {
    setMenu(!nav.classList.contains("open"));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  /* dismiss: escape, tap outside, any scroll, or rotating to desktop */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener("pointerdown", function (e) {
    if (!nav.classList.contains("open")) return;
    if (nav.contains(e.target) || menuBtn.contains(e.target)) return;
    setMenu(false);
  });
  window.addEventListener("scroll", function () {
    if (nav.classList.contains("open")) setMenu(false);
  }, { passive: true });
  function closeOnWide() { if (wideScreen.matches) setMenu(false); }
  wideScreen.addEventListener("change", closeOnWide);

  /* ── reveal on scroll ───────────────────────────────────── */
  var revealables = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ── the tape: scroll drives video.currentTime ──────────── */
  var reel = document.querySelector(".reel");
  var video = document.getElementById("tape");
  var header = document.querySelector(".site-head");
  var reelHeading = document.querySelector(".reel-heading");
  var chapters = Array.prototype.slice.call(document.querySelectorAll(".chapter"));

  var ticking = false;
  var targetTime = -1;   // where scroll wants the playhead (seek-retry anchor)
  var lastActive = -1;
  var lastHeaderHidden = null;

  function scrub() {
    ticking = false;
    var rect = reel.getBoundingClientRect();
    var runway = reel.offsetHeight - window.innerHeight;
    // progress 0 → 1 across the section's travel
    var p = runway > 0 ? -rect.top / runway : 0;
    p = Math.max(0, Math.min(1, p));

    // Fade the title away early in the tape, then keep it out of the way.
    // The heading is fully gone after the first 12% of the scroll runway.
    var headingFade = Math.max(0, Math.min(1, p / 0.12));
    reelHeading.style.opacity = String(1 - headingFade);
    reelHeading.style.transform = reduceMotion
      ? "none"
      : "translate3d(0, " + (-24 * headingFade) + "px, 0)";
    reelHeading.style.pointerEvents = headingFade >= 0.98 ? "none" : "";

    // Keep the complete navigation visible at the top and bring it back as
    // soon as the shop reaches the viewport. While the tape is being scrubbed,
    // the whole header slides away instead of swapping its contents.
    var insideReel = rect.top < 0 && rect.bottom >= window.innerHeight;
    var headerHidden = insideReel && p >= 0.035;
    if (headerHidden !== lastHeaderHidden) {
      lastHeaderHidden = headerHidden;
      header.classList.toggle("is-scroll-hidden", headerHidden);
      header.inert = headerHidden;
      // Keep the mobile menu state and its aria-expanded value in sync.
      if (headerHidden && nav.classList.contains("open")) setMenu(false);
    }

    // Seek toward the scroll position, retrying until a 'seeked' landing
    // confirms it. Recording the target before the seek (the old pattern)
    // froze the tape whenever a fast flick's seek was coalesced or dropped
    // — the retry on 'seeked' below is what makes scroll-up track again.
    var dur = video.duration;
    if (isFinite(dur) && dur > 0) {
      var t = p * dur;
      targetTime = t;
      if (!video.seeking && Math.abs(t - video.currentTime) > 0.04) {
        try { video.currentTime = t; } catch (err) { /* metadata not ready yet */ }
      }
    }

    var active = 0;
    for (var i = 0; i < chapters.length; i++) {
      if (p >= parseFloat(chapters[i].dataset.at)) active = i;
    }
    if (active !== lastActive) {
      lastActive = active;
      chapters.forEach(function (ch, i) { ch.classList.toggle("active", i === active); });
    }
  }

  function requestScrub() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(scrub);
    }
  }

  // Pick the lighter encode on small screens, Save-Data or slow connections.
  // The file is chosen here (not in markup) so phones never fetch the 720p cut.
  var tapeSource = video.querySelector("source");
  if (tapeSource) {
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var slowNet = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")));
    var smallScreen = window.matchMedia("(max-width: 760px)").matches;
    tapeSource.src = (smallScreen || slowNet)
      ? tapeSource.getAttribute("data-src-mobile")
      : tapeSource.getAttribute("data-src-desktop");
    video.load();
  }

  video.addEventListener("loadedmetadata", function () {
    targetTime = -1; // force a seek with the now-known duration
    requestScrub();
  });

  // If a seek landed short of the target (dropped/coalesced mid-flick),
  // seek again. This is the scroll-up fix: reverse flicks no longer freeze.
  video.addEventListener("seeked", function () {
    if (targetTime >= 0 && !video.seeking && Math.abs(video.currentTime - targetTime) > 0.08) {
      try { video.currentTime = targetTime; } catch (err) { /* ignore */ }
    }
  });

  // Late buffer arrival (slow phones): re-scrub once frames are playable.
  video.addEventListener("canplay", function () {
    targetTime = -1;
    requestScrub();
  });

  window.addEventListener("scroll", requestScrub, { passive: true });
  window.addEventListener("resize", requestScrub);
  requestScrub();

  /* ── bag (cart) ─────────────────────────────────────────── */
  var bag = new Map(); // id -> { name, price, qty }
  var drawer = document.getElementById("cart");
  var backdrop = document.querySelector(".drawer-backdrop");
  var cartToggle = document.querySelector(".cart-toggle");
  var bagCount = document.querySelector(".bag-count");
  var itemsEl = document.querySelector(".cart-items");
  var emptyEl = document.querySelector(".drawer-empty");
  var subtotalEl = document.querySelector(".subtotal strong");
  var checkoutBtn = document.getElementById("checkout");
  var statusEl = document.querySelector(".drawer-status");
  var lastFocused = null;

  function money(n) { return "$" + n.toFixed(2); }

  function renderBag() {
    var count = 0, subtotal = 0;
    itemsEl.innerHTML = "";

    bag.forEach(function (item, id) {
      count += item.qty;
      subtotal += item.qty * item.price;

      var li = document.createElement("li");
      li.className = "cart-item";

      var name = document.createElement("span");
      name.className = "ci-name";
      name.textContent = item.name;

      var price = document.createElement("span");
      price.className = "ci-price";
      price.textContent = money(item.price * item.qty);

      var controls = document.createElement("div");
      controls.className = "ci-controls";

      var minus = document.createElement("button");
      minus.className = "qty-btn";
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", "Remove one " + item.name);

      var qty = document.createElement("span");
      qty.className = "qty-val";
      qty.textContent = String(item.qty);
      qty.setAttribute("aria-label", item.qty + " of " + item.name);

      var plus = document.createElement("button");
      plus.className = "qty-btn";
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Add one more " + item.name);

      var remove = document.createElement("button");
      remove.className = "ci-remove";
      remove.type = "button";
      remove.textContent = "Remove";

      minus.addEventListener("click", function () { changeQty(id, -1); });
      plus.addEventListener("click", function () { changeQty(id, 1); });
      remove.addEventListener("click", function () { bag.delete(id); renderBag(); });

      controls.append(minus, qty, plus, remove);
      li.append(name, price, controls);
      itemsEl.appendChild(li);
    });

    bagCount.textContent = String(count);
    cartToggle.setAttribute("aria-label", "Bag, " + count + (count === 1 ? " item" : " items"));
    subtotalEl.textContent = money(subtotal);
    emptyEl.hidden = count > 0;
    checkoutBtn.disabled = count === 0;
    statusEl.textContent = "";
  }

  function changeQty(id, delta) {
    var item = bag.get(id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) bag.delete(id);
    renderBag();
  }

  document.querySelectorAll("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.dataset.id;
      var existing = bag.get(id);
      if (existing) existing.qty += 1;
      else bag.set(id, { name: btn.dataset.name, price: parseFloat(btn.dataset.price), qty: 1 });
      renderBag();

      // announce it for screen readers, then confirm on the button
      var announce = document.getElementById("bag-status");
      if (announce) {
        var total = 0;
        bag.forEach(function (it) { total += it.qty; });
        announce.textContent = btn.dataset.name + " added to the bag — " +
          total + (total === 1 ? " item." : " items.");
      }

      // brief confirmation, then restore the label
      var original = btn.textContent;
      btn.textContent = "In bag ✓";
      btn.disabled = true;
      setTimeout(function () {
        btn.textContent = original;
        btn.disabled = false;
      }, 900);
    });
  });

  function openBag() {
    lastFocused = document.activeElement;
    // if the toggle was activated programmatically, focus may sit on <body>
    if (!lastFocused || lastFocused === document.body) lastFocused = cartToggle;
    drawer.classList.add("open");
    backdrop.classList.add("open");
    cartToggle.setAttribute("aria-expanded", "true");
    drawer.querySelector(".drawer-close").focus();
    document.addEventListener("keydown", onKeydown);
  }

  function closeBag() {
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    cartToggle.setAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", onKeydown);
    if (lastFocused) lastFocused.focus();
  }

  function onKeydown(e) {
    if (e.key === "Escape") { closeBag(); return; }
    if (e.key !== "Tab") return;
    // focus trap
    var focusables = drawer.querySelectorAll("button:not([disabled]), a[href], input");
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  cartToggle.addEventListener("click", openBag);
  drawer.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeBag();
  });
  backdrop.addEventListener("click", closeBag);

  checkoutBtn.addEventListener("click", function () {
    statusEl.textContent = "Demo shop — checkout isn't wired up. Nothing was charged.";
  });

  renderBag();
})();
