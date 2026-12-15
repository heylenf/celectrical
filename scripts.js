/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Logo placeholder ----------
   If logo.png can't be loaded, show the dashed "Your logo" box instead. */
(function () {
  const slot = document.querySelector(".logo-slot");
  const img = slot && slot.querySelector("img");
  if (!img) return;

  const showFallback = () => slot.classList.add("logo-missing");
  img.addEventListener("error", showFallback);
  if (img.complete && img.naturalWidth === 0) showFallback();
})();

/* ---------- Mobile menu ---------- */
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
})();

/* ---------- Contact form ----------
   1. If the form has a data-endpoint (e.g. a Formspree URL), it posts there.
   2. Otherwise it opens the visitor's email app, addressed to data-mailto. */
(function () {
  const form = document.getElementById("quote-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const submitBtn = form.querySelector('button[type="submit"]');

  const rules = {
    name: (v) => v.trim().length > 0,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    message: (v) => v.trim().length > 0,
  };

  function validate() {
    let firstInvalid = null;
    Object.keys(rules).forEach((field) => {
      const input = form.elements[field];
      const error = document.getElementById(field + "-error");
      const ok = rules[field](input.value);
      input.setAttribute("aria-invalid", String(!ok));
      if (ok) {
        input.removeAttribute("aria-describedby");
      } else {
        input.setAttribute("aria-describedby", error.id);
      }
      error.hidden = ok;
      if (!ok && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  function setStatus(message, type) {
    status.textContent = message;
    status.className = "form-status" + (type ? " is-" + type : "");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setStatus("", "");

    if (!validate()) return;

    // Spam trap: bots fill the hidden field, people don't.
    if (form.elements.website.value) return;

    const data = new FormData(form);
    data.delete("website");
    const endpoint = form.dataset.endpoint;

    if (endpoint) {
      submitBtn.disabled = true;
      setStatus("Sending your request…", "");
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        setStatus("Thanks, we've got your request and will reply within one working day.", "success");
      } catch (err) {
        setStatus("Your request didn't send. Please try again or call us on the number above.", "error");
      } finally {
        submitBtn.disabled = false;
      }
      return;
    }

    // No endpoint set: fall back to the visitor's email app.
    const to = form.dataset.mailto;
    const subject = "Quote request: " + data.get("service");
    const body = [
      "Name: " + data.get("name"),
      "Phone: " + (data.get("phone") || "not given"),
      "Email: " + data.get("email"),
      "",
      data.get("message"),
    ].join("\n");

    window.location.href =
      "mailto:" + encodeURIComponent(to).replace("%40", "@") +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    setStatus("Opening your email app. Press send there to finish your request.", "success");
  });

  // Clear an error as soon as the field becomes valid.
  form.addEventListener("input", (e) => {
    const field = e.target.name;
    if (!rules[field]) return;
    if (rules[field](e.target.value)) {
      e.target.setAttribute("aria-invalid", "false");
      e.target.removeAttribute("aria-describedby");
      document.getElementById(field + "-error").hidden = true;
    }
  });
})();