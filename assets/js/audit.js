/* RV2 — website health check scorecard
 *
 * Runs entirely in the browser: nothing is uploaded, no analytics, no storage.
 * The six checks live in the markup (website-audit/index.html) so the questions
 * are readable with JavaScript disabled — this file only scores them.
 *
 * LEAD_ENDPOINT (recommended):
 *   Paste a Formspree (or compatible) form endpoint such as
 *   "https://formspree.io/f/xxxxxxxx" to receive the lead, score and answers
 *   server-side. Left blank, the form falls back to a pre-filled WhatsApp or
 *   email message the visitor sends from their own app — nothing is stored here.
 *
 * PAGESPEED_KEY (optional):
 *   Paste a free Google API key to add live Google Performance / SEO scores.
 *   Without it the scorecard still works completely — it is an upgrade, not a
 *   dependency. Get one at: console.cloud.google.com → APIs & Services →
 *   Credentials → Create credentials → API key → enable "PageSpeed Online API".
 */
var LEAD_ENDPOINT = "";
var PAGESPEED_KEY = "";

(function () {
  "use strict";

  var form = document.getElementById("audit-form");
  if (!form) return;

  var urlInput = document.getElementById("site-url");
  var result = document.getElementById("result");
  var status = document.getElementById("aud-status");
  var leadForm = document.getElementById("lead-form");
  var leadStatus = document.getElementById("lead-status");
  var leadEmail = document.getElementById("lead-email");
  var leadNote = document.getElementById("lead-note");
  var lastData = null;
  var lastScore = null;

  if (LEAD_ENDPOINT && leadNote) {
    leadNote.textContent = "Your score, site and answers are attached automatically and sent to RV2 Designs. Nothing is stored on this site.";
  }

  // Human names for the checks — the data-q attribute is an id, and "CTA" on
  // its own is not something a shop owner will parse in a list of fixes.
  var LABELS = {
    https: "HTTPS",
    phone: "Mobile",
    cta: "Call to action",
    prices: "Pricing",
    proof: "Proof",
    find: "Local search"
  };

  // Specific, actionable fix for each check — the point of the tool is that the
  // answer tells the owner exactly what to do, not that they scored badly.
  var FIXES = {
    https: {
      high: "Turn on HTTPS. It is free with Let’s Encrypt and most hosts enable it in one click — without it browsers warn visitors away before your page loads.",
      url: "Switch this site to HTTPS — the padlock is free and most hosts enable it in one click."
    },
    phone: {
      high: "Rebuild the layout for small screens: single column, tap targets at least 44px, no horizontal scrolling. Most lost enquiries come from a phone visitor who could not use the page.",
      url: "Make the site properly usable on a phone — single column, big tap targets, no pinch-zoom."
    },
    cta: {
      high: "Put one clear action in the first screen — a call button or a WhatsApp link with a pre-written message. A visitor should not have to scroll to find out how to reach you.",
      url: "Add a clear call or WhatsApp button in the first screen of the site."
    },
    prices: {
      high: "Publish your prices, even as ranges. “Contact for pricing” filters out the people who are ready to buy today.",
      url: "Publish the prices on the site instead of hiding them behind an email."
    },
    proof: {
      high: "Show three real reviews with names or faces, plus your Google rating. Proof is what turns an enquiry into a decision.",
      url: "Add three real customer reviews with names to the site."
    },
    find: {
      high: "Set up a Google Business Profile and put your city in the page title and heading. People searching what you do plus your city are the warmest leads you will ever get.",
      url: "Get found locally: Google Business Profile plus the city in the page title."
    }
  };

  var IMPACT = { 20: "High impact", 15: "Worth fixing", 10: "Quick win" };

  // Smooth scrolling is motion too — visitors who ask the OS for less of it
  // should get the jump, not the animation.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function scrollToEl(el, block) {
    el.scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: block
    });
  }

  function gradeFor(score) {
    if (score >= 85) return { g: "A · Strong", v: "This site is doing its job. The remaining work is refinement, not rescue." };
    if (score >= 70) return { g: "B · Solid", v: "Sound foundation with a few gaps that are quietly costing you enquiries." };
    if (score >= 50) return { g: "C · Leaking", v: "The site looks acceptable, but several gaps are turning visitors away before they contact you." };
    return { g: "D · Losing work", v: "Right now this site is working against you — visitors arrive and leave without contacting anyone." };
  }

  // The four checks that describe the build itself. If most of them fail the
  // honest recommendation is a rebuild; if they pass, the site does not need
  // RV2 yet — and saying so is worth more than one extra enquiry.
  var BUILD_CHECKS = ["https", "phone", "cta", "prices"];

  function recommend(failed) {
    var ids = failed.map(function (f) { return f.id; });
    var build = BUILD_CHECKS.filter(function (id) { return ids.indexOf(id) > -1; });

    if (!ids.length) {
      return {
        label: "The honest answer",
        title: "There is nothing here to fix.",
        text: "Every check passed. The next lever is not the website — it is traffic and offer: more of the right people arriving, and a reason to pick you over the next listing.",
        cta: null
      };
    }

    if (build.length >= 3) {
      return {
        label: "The honest next step",
        title: "This is a rebuild, not a patch.",
        text: (build.length === BUILD_CHECKS.length
          ? "All four build-level checks failed."
          : build.length + " of the four build-level checks failed.")
          + " Repairing them one at a time costs more than starting again, and you would still be left with the old design underneath. A rebuild replaces the cause instead of the symptoms.",
        cta: { href: "../index.html#pricing", label: "See the scopes and prices" }
      };
    }

    if (build.length >= 1) {
      return {
        label: "The honest next step",
        title: "Fix these first. Rebuild only when it pays for itself.",
        text: "You passed most of the build checks, so a full rebuild is not the first move. Start with the fixes above — they are cheap and they are yours to keep. If the site still feels like the reason people do not call, the rebuild scope is where that changes.",
        cta: { href: "../index.html#pricing", label: "See the scopes and prices" }
      };
    }

    return {
      label: "The honest answer",
      title: "You do not need a new website yet.",
      text: "Your site passes every build-level check. What is missing is visibility and proof — a Google Business Profile, three real reviews from past customers, and the city in your page title. Do those first. They cost nothing, and they move enquiries more than a redesign would.",
      cta: null
    };
  }

  function normalizeUrl(raw) {
    var v = (raw || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    return v;
  }

  function collect() {
    var url = normalizeUrl(urlInput && urlInput.value);
    var blocks = form.querySelectorAll(".q");
    var answers = [];
    var missing = null;

    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var name = b.getAttribute("data-q");
      var picked = b.querySelector('input[type="radio"]:checked');
      if (!picked) { missing = b; break; }

      var val = picked.value;
      // The address bar beats the checkbox: an http:// URL is not HTTPS, whatever
      // the visitor believes.
      if (name === "https" && /^http:\/\//i.test(url)) val = "no";

      answers.push({
        id: name,
        weight: parseInt(b.getAttribute("data-weight"), 10) || 10,
        value: val
      });
    }

    return { url: url, answers: answers, missing: missing };
  }

  function score(answers) {
    var total = 100;
    var failed = [];

    for (var i = 0; i < answers.length; i++) {
      var a = answers[i];
      if (a.value === "no") {
        total -= a.weight;
        failed.push(a);
      } else if (a.value === "unsure") {
        // Not knowing is a real finding, but it is not proof of a fault.
        total -= Math.round(a.weight / 2);
        failed.push(a);
      }
    }

    failed.sort(function (x, y) { return y.weight - x.weight; });
    return { total: Math.max(0, Math.min(100, total)), failed: failed };
  }

  function render(data, s) {
    var g = gradeFor(s.total);

    document.getElementById("score-num").innerHTML = s.total + "<small>Out of 100</small>";
    document.getElementById("score-grade").textContent = g.g;
    document.getElementById("score-verdict").textContent = g.v;

    var list = document.getElementById("fix-list");
    list.innerHTML = "";
    if (s.failed.length === 0) {
      list.innerHTML = '<li><span class="w">All clear</span><span class="t">Every check passed — focus next on traffic: local search and reviews.</span></li>';
    }
    for (var i = 0; i < s.failed.length; i++) {
      var f = s.failed[i];
      var li = document.createElement("li");
      var w = document.createElement("span");
      w.className = "w";
      w.textContent = IMPACT[f.weight] || "Worth fixing";
      var t = document.createElement("span");
      t.className = "t";
      // textContent for the label, innerHTML only for the fixed COPY constant —
      // nothing the visitor typed reaches the markup.
      var b = document.createElement("b");
      b.textContent = LABELS[f.id] || f.id;
      t.appendChild(b);
      t.appendChild(document.createTextNode(FIXES[f.id].high));
      li.appendChild(w);
      li.appendChild(t);
      list.appendChild(li);
    }

    var first = document.getElementById("first-fix-text");
    if (s.failed.length) {
      first.textContent = FIXES[s.failed[0].id].high;
      document.getElementById("first-fix").style.display = "block";
    } else {
      document.getElementById("first-fix").style.display = "none";
    }

    var rec = recommend(s.failed);
    document.getElementById("next-step-label").textContent = rec.label;
    document.getElementById("next-step-title").textContent = rec.title;
    document.getElementById("next-step-text").textContent = rec.text;

    var actions = document.getElementById("next-step-actions");
    actions.innerHTML = "";
    if (rec.cta) {
      var cta = document.createElement("a");
      cta.className = "btn btn-solid";
      cta.href = rec.cta.href;
      cta.appendChild(document.createTextNode(rec.cta.label + " "));
      var arrow = document.createElement("span");
      arrow.className = "ar";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      cta.appendChild(arrow);
      actions.appendChild(cta);
    }

    lastData = data;
    lastScore = s;
    updateLeadLinks();

    result.classList.add("on");
    scrollToEl(result, "start");
    // Move keyboard / screen-reader focus to the result once it is visible.
    // The region is role="status" so the score and verdict announce as they change.
    window.setTimeout(function () {
      try { result.focus({ preventScroll: true }); } catch (err) { result.focus(); }
    }, reduceMotion.matches ? 0 : 420);
  }

  function leadExtra() {
    if (!leadForm) return { name: "", business: "", contact: "" };
    return {
      name: (leadForm.elements["name"].value || "").trim(),
      business: (leadForm.elements["business"].value || "").trim(),
      contact: (leadForm.elements["contact"].value || "").trim()
    };
  }

  function reportLines(data, s, extra) {
    if (!data || !s) return [];
    var g = gradeFor(s.total);
    var lines = ["Website health check: " + s.total + "/100 (" + g.g + ")"];
    if (data.url) lines.push("Site: " + data.url);
    if (data.answers && data.answers.length) {
      lines.push("Answers: " + data.answers.map(function (a) {
        return (LABELS[a.id] || a.id) + " = " + a.value;
      }).join(", "));
    }
    for (var j = 0; j < s.failed.length; j++) lines.push("• " + FIXES[s.failed[j].id].url);
    if (!s.failed.length) lines.push("• All six checks passed");
    if (extra && (extra.name || extra.business || extra.contact)) {
      lines.push("");
      if (extra.name) lines.push("Name: " + extra.name);
      if (extra.business) lines.push("Business: " + extra.business);
      if (extra.contact) lines.push("Email or WhatsApp: " + extra.contact);
    }
    lines.push("");
    lines.push("Can you help me fix this?");
    return lines;
  }

  function updateLeadLinks() {
    if (!leadEmail || !lastData || !lastScore) return;
    var lines = reportLines(lastData, lastScore, leadExtra());
    var subject = "Website health check — " + lastScore.total + "/100";
    leadEmail.href = "mailto:rv2xx699@gmail.com?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(lines.join("\n"));
  }

  if (leadForm) {
    leadForm.addEventListener("input", updateLeadLinks);
    leadForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!lastData || !lastScore) return;
      if (typeof leadForm.checkValidity === "function" && !leadForm.checkValidity()) {
        if (leadStatus) leadStatus.textContent = "Add your name, business and an email or WhatsApp number first.";
        if (typeof leadForm.reportValidity === "function") leadForm.reportValidity();
        return;
      }

      var extra = leadExtra();
      var answerMap = {};
      for (var k = 0; k < lastData.answers.length; k++) {
        answerMap[lastData.answers[k].id] = lastData.answers[k].value;
      }
      var message = reportLines(lastData, lastScore, extra).join("\n");

      if (LEAD_ENDPOINT) {
        if (leadStatus) leadStatus.textContent = "Sending your score and answers…";
        var psiLine = document.getElementById("psi-line");
        fetch(LEAD_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            name: extra.name,
            business: extra.business,
            contact: extra.contact,
            site: lastData.url,
            score: lastScore.total,
            grade: gradeFor(lastScore.total).g,
            answers: answerMap,
            failed: lastScore.failed.map(function (f) { return f.id; }),
            pagespeed: psiLine ? psiLine.textContent : "",
            report: message,
            _subject: "Website health check lead — " + lastScore.total + "/100"
          })
        }).then(function (response) {
          if (!response.ok) throw new Error("send failed");
          if (leadStatus) leadStatus.textContent = "Sent — thank you. I’ll reply by email or WhatsApp.";
          leadForm.reset();
          updateLeadLinks();
        }).catch(function () {
          if (leadStatus) leadStatus.textContent = "That did not send. Use the WhatsApp button below or the email link instead.";
        });
        return;
      }

      window.open("https://wa.me/919987279570?text=" + encodeURIComponent(message), "_blank", "noopener");
      if (leadStatus) leadStatus.textContent = "Opening WhatsApp with your score and answers — press send there. Nothing was stored on this site.";
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = collect();

    if (data.missing) {
      status.textContent = "Answer all six questions first.";
      scrollToEl(data.missing, "center");
      return;
    }
    if (!data.url) {
      status.textContent = "Add your website address above.";
      urlInput.focus();
      return;
    }

    status.textContent = "Scored in your browser — nothing was sent.";
    var s = score(data.answers);
    render(data, s);

    if (PAGESPEED_KEY) runPageSpeed(data.url);
  });

  /* Optional upgrade — degrades silently if the key is missing, the quota is
     exhausted or the request fails. The scorecard above never depends on it. */
  function runPageSpeed(url) {
    var line = document.getElementById("psi-line");
    var endpoint = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
      + "?url=" + encodeURIComponent(url) + "&strategy=mobile&key=" + encodeURIComponent(PAGESPEED_KEY);

    fetch(endpoint)
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (d) {
        var cats = (d.lighthouseResult && d.lighthouseResult.categories) || {};
        var parts = [];
        ["performance", "accessibility", "best-practices", "seo"].forEach(function (k) {
          if (cats[k] && typeof cats[k].score === "number") {
            parts.push(k.replace("-", " ") + " " + Math.round(cats[k].score * 100));
          }
        });
        if (parts.length) line.textContent = "Google PageSpeed (mobile): " + parts.join(" · ");
      })
      .catch(function () { /* silent — the scorecard already stands on its own */ });
  }
})();
