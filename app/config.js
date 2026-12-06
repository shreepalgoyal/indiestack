/* ============================================================
   Site configuration. Edit this file before you deploy.
   Nothing here is a secret — it is read by the browser.
   ============================================================ */
window.INDIE_STACK_CONFIG = {
  /* Used for canonical URLs, the sitemap and share links. No trailing slash. */
  siteUrl: "https://indiestack.pages.dev",

  /* Shown on the about page. */
  author: "Shreepal Goyal",

  /* Where corrections go. Either an email address ("you@example.com") or a URL
     (a GitHub issue form, a form endpoint). A URL gets used as the link as-is,
     so a correction path that actually works beats a pretty address that bounces. */
  contact: "https://github.com/shreepalgoyal/indiestack/issues/new?title=Correction%3A%20&labels=correction",

  /* Privacy-friendly analytics. Set to your domain (e.g. "indiestack.dev")
     to load Plausible; leave empty to load nothing at all. */
  analyticsDomain: "",

  /* Any endpoint that accepts POST {"email": "..."} — Buttondown, Formspree,
     a Cloudflare Worker, your own API. Leave empty and the capture form stays
     hidden instead of pretending to work. */
  emailEndpoint: ""
};
