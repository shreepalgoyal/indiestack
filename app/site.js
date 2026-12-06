/* ============================================================
   Small site-wide wiring: config-driven identity, counts,
   analytics, and the optional "tell me when it changes" form.
   Loaded after data.js on every page.
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.INDIE_STACK_CONFIG || {};
  var meta = window.INDIE_STACK_META || {};
  var tools = window.INDIE_STACK || [];

  /* ---- identity + dates ------------------------------------------------ */
  /* only overwrite baked-in numbers when the catalogue data is actually here */
  if (tools.length) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = String(tools.length);
    });
    document.querySelectorAll("[data-audit]").forEach(function (el) {
      el.textContent = meta.generated || el.textContent;
    });
  }
  if (cfg.author) {
    document.querySelectorAll("[data-author]").forEach(function (el) {
      el.textContent = cfg.author;
    });
  }
  if (cfg.contact) {
    /* an email gets a mailto: link and replaces the label; a URL is used as-is
       so the page can word the link in its own voice */
    var isMail = cfg.contact.indexOf("@") > 0 && cfg.contact.indexOf("://") < 0;
    document.querySelectorAll("[data-contact]").forEach(function (el) {
      el.setAttribute("href", isMail ? "mailto:" + cfg.contact : cfg.contact);
      if (isMail) el.textContent = cfg.contact;
      else el.setAttribute("rel", "noopener");
    });
  }

  /* ---- analytics ------------------------------------------------------- */
  if (cfg.analyticsDomain) {
    var s = document.createElement("script");
    s.defer = true;
    s.setAttribute("data-domain", cfg.analyticsDomain);
    s.src = "https://plausible.io/js/script.js";
    document.head.appendChild(s);
  }

  /* ---- licence-drift capture -------------------------------------------
     Hidden unless an endpoint is configured. A form that silently drops
     addresses is worse than no form. */
  var form = document.querySelector("[data-email-form]");
  if (!form) return;
  if (!cfg.emailEndpoint) return;
  form.hidden = false;

  var input = form.querySelector("input[type=email]");
  var note = form.querySelector("[data-email-note]");
  var button = form.querySelector("button[type=submit]");
  var done = false;

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (done) return;
    var email = (input.value || "").trim();
    if (!email || email.indexOf("@") < 1) {
      input.focus();
      if (note) note.textContent = "That does not look like an email address.";
      return;
    }
    button.disabled = true;
    button.textContent = "Saving…";
    fetch(cfg.emailEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, source: location.pathname })
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      done = true;
      form.reset();
      button.textContent = "Saved";
      if (note) note.textContent = "Done. One email when a licence changes — nothing else.";
    }).catch(function () {
      button.disabled = false;
      button.textContent = "Try again";
      if (note) note.textContent = "Could not save that just now. Try again in a minute.";
    });
  });
})();
