/* Forge website behaviour: navigation, morning reveal, scoring demo,
   early-access form and the contact dialog. No analytics, no tracking. */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     CONFIGURATION
     Early-access requests are sent by Web3Forms, which emails each one to
     the inbox that owns FORM_ACCESS_KEY. The key is public by design and
     safe to keep in this file. Get one at web3forms.com by entering the
     address that should receive the requests.
     While FORM_ACCESS_KEY is empty, the form falls back to handing the
     request to the visitor's own mail app and never claims success.
     ------------------------------------------------------------------ */
  var FORM_ENDPOINT = "https://api.web3forms.com/submit";
  var FORM_ACCESS_KEY = "58881c7c-7bf7-4a12-9bb0-7ff9c96e94b3";

  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* The contact address is assembled on demand so it is not in the page source for harvesters. */
  function address() {
    var p = ["ofni", "htlaeh-egrof", "ia"];
    var r = function (x) { return x.split("").reverse().join(""); };
    return r(p[0]) + String.fromCharCode(64) + r(p[1]) + String.fromCharCode(46) + r(p[2]);
  }
  function mailLinks(subject, body) {
    var a = address(), s = encodeURIComponent(subject), b = encodeURIComponent(body);
    return {
      gmail: "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(a) + "&su=" + s + "&body=" + b,
      outlook: "https://outlook.live.com/mail/0/deeplink/compose?to=" + encodeURIComponent(a) + "&subject=" + s + "&body=" + b,
      app: "mai" + "lto:" + a + "?subject=" + s + "&body=" + b
    };
  }
  function copyText(text, button) {
    function done() { button.textContent = "Copied"; }
    function fallback() {
      var t = document.createElement("textarea");
      t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* the address is visible to copy by hand */ }
      document.body.removeChild(t);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
  }

  /* ---------- Navigation ---------- */
  var nav = $("nav"), toggle = $("nav-toggle");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------- Morning reveal ---------- */
  var reveal = $("reveal");
  if (reveal) {
    var num = $("reveal-score"), skip = $("reveal-skip");
    var target = parseInt(num.getAttribute("data-value"), 10), timer = null;
    var finish = function () {
      if (timer) { cancelAnimationFrame(timer); timer = null; }
      reveal.classList.remove("play");
      num.textContent = target;
      skip.hidden = true;
    };
    var play = function () {
      var start = null, dur = 2000;
      reveal.classList.add("play");
      skip.hidden = false;
      var step = function (t) {
        if (start === null) { start = t; }
        var k = Math.min(1, (t - start) / dur);
        num.textContent = Math.round(target * k);
        if (k < 1) { timer = requestAnimationFrame(step); } else { finish(); }
      };
      timer = requestAnimationFrame(step);
    };
    skip.addEventListener("click", finish);
    if (!reduced && "IntersectionObserver" in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { seen.disconnect(); play(); }
      }, { threshold: 0.5 });
      seen.observe(reveal);
    }
  }

  /* ---------- Scoring demo (simplified simulation) ---------- */
  var demo = $("demo");
  if (demo) {
    var total = $("demo-total"), cats = ["train", "fuel", "sleep", "recover", "move"];
    var score = function () {
      var sum = 0;
      cats.forEach(function (c) {
        var picked = demo.querySelector('input[name="demo-' + c + '"]:checked');
        var pts = picked ? parseInt(picked.value, 10) : 0;
        sum += pts;
        var hex = $("demo-hex-" + c);
        hex.style.setProperty("--p", (pts / 20 * 100) + "%");
        hex.querySelector("b").textContent = pts;
      });
      total.textContent = sum;
    };
    demo.addEventListener("change", score);
    $("demo-reset").addEventListener("click", function () {
      cats.forEach(function (c) { demo.querySelector('input[name="demo-' + c + '"][value="0"]').checked = true; });
      score();
      demo.querySelector("input").focus();
    });
    score();
  }

  /* ---------- Early-access form ---------- */
  var form = $("access-form");
  if (form) {
    var status = $("form-status"), submit = $("access-submit");
    var send = $("access-send"), done = $("access-done");
    var fields = {
      name: { el: $("first-name"), err: $("first-name-err"), test: function (v) { return v.trim().length > 0 && v.trim().length <= 80; }, msg: "Enter your first name." },
      email: { el: $("email"), err: $("email-err"), test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && v.length <= 254; }, msg: "Enter an email address like name@example.com." }
    };
    var setErr = function (el, errEl, msg) {
      errEl.textContent = msg || ""; errEl.hidden = !msg;
      if (el) { if (msg) { el.setAttribute("aria-invalid", "true"); } else { el.removeAttribute("aria-invalid"); } }
    };
    var read = function () {
      var phone = form.querySelector('input[name="phone"]:checked');
      return {
        first_name: fields.name.el.value.trim(),
        email: fields.email.el.value.trim(),
        phone: phone ? phone.value : "",
        wearable: $("wearable").value.trim().slice(0, 80),
        adult: $("adult").checked,
        marketing_consent: $("marketing").checked
      };
    };
    var validate = function () {
      var first = null, d = read();
      Object.keys(fields).forEach(function (k) {
        var f = fields[k], ok = f.test(f.el.value);
        setErr(f.el, f.err, ok ? "" : f.msg);
        if (!ok && !first) { first = f.el; }
      });
      setErr(null, $("phone-err"), d.phone ? "" : "Choose Android or iPhone.");
      if (!d.phone && !first) { first = $("phone-android"); }
      setErr($("adult"), $("adult-err"), d.adult ? "" : "Forge early access is for adults. Confirm you are 18 or older to continue.");
      if (!d.adult && !first) { first = $("adult"); }
      if (first) { first.focus(); }
      return first ? null : d;
    };
    var show = function (panel) {
      form.hidden = panel !== form; send.hidden = panel !== send; done.hidden = panel !== done;
      if (panel !== form) { panel.setAttribute("tabindex", "-1"); panel.focus(); }
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.textContent = ""; status.className = "form-status";
      if ($("company").value) { return; } /* honeypot: filled only by bots */
      var d = validate();
      if (!d) { return; }

      if (!FORM_ACCESS_KEY) {
        var body = "I'd like early access to Forge.\n\n" +
          "First name: " + d.first_name + "\n" +
          "Email: " + d.email + "\n" +
          "Phone: " + d.phone + "\n" +
          "Wearable: " + (d.wearable || "not given") + "\n" +
          "18 or older: yes\n" +
          "Product updates by email: " + (d.marketing_consent ? "yes" : "no") + "\n";
        var links = mailLinks("Forge early access request", body);
        $("send-gmail").href = links.gmail;
        $("send-outlook").href = links.outlook;
        $("send-app").href = links.app;
        $("send-addr").textContent = address();
        show(send);
        return;
      }

      submit.disabled = true; submit.textContent = "Sending\u2026";
      /* Sent as form data: a plain form post needs no cross-origin preflight. */
      var data = new FormData();
      data.append("access_key", FORM_ACCESS_KEY);
      data.append("subject", "Forge early access request");
      data.append("from_name", "Forge website");
      data.append("First name", d.first_name);
      data.append("email", d.email);
      data.append("Phone", d.phone);
      data.append("Wearable", d.wearable || "not given");
      data.append("18 or older", "yes");
      data.append("Product updates by email", d.marketing_consent ? "yes" : "no");
      fetch(FORM_ENDPOINT, { method: "POST", body: data
      }).then(function (res) {
        if (res.status === 429) {
          status.className = "form-status bad";
          status.textContent = "Too many requests from this connection. Wait a few minutes, then try again.";
          return;
        }
        return res.json().then(function (out) {
          if (!res.ok || !out || out.success !== true) { throw new Error("HTTP " + res.status); }
          form.reset(); show(done);
        });
      }).catch(function () {
        status.className = "form-status bad";
        status.textContent = "We could not send your request. Check your connection and select Request early access again.";
      }).then(function () {
        submit.disabled = false; submit.textContent = "Request early access";
      });
    });
    $("send-back").addEventListener("click", function () { show(form); fields.name.el.focus(); });
    $("send-copy").addEventListener("click", function () { copyText(address(), this); });
  }

  /* ---------- Contact dialog ---------- */
  var sheet = $("contact-sheet");
  if (sheet) {
    var last = null;
    var close = function () { sheet.hidden = true; document.body.style.overflow = ""; if (last) { last.focus(); } };
    document.querySelectorAll("[data-contact]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault(); last = el;
        var links = mailLinks("Forge enquiry", "");
        $("contact-gmail").href = links.gmail;
        $("contact-outlook").href = links.outlook;
        $("contact-app").href = links.app;
        $("contact-addr").textContent = address();
        $("contact-copy").textContent = "Copy";
        sheet.hidden = false; document.body.style.overflow = "hidden";
        $("contact-gmail").focus();
      });
    });
    $("contact-x").addEventListener("click", close);
    $("contact-copy").addEventListener("click", function () { copyText(address(), this); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) { close(); } });
    document.addEventListener("keydown", function (e) {
      if (sheet.hidden) { return; }
      if (e.key === "Escape") { close(); return; }
      if (e.key === "Tab") { /* keep focus inside the dialog */
        var f = sheet.querySelectorAll("a[href], button");
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }
})();
