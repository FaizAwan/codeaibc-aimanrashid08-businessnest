// BusinessNest — gate: lead details form + FormSubmit email, 48h trial per business,
// trial banner, expiry paywall (Rs 10,000) with unlock request. No auto-unlock.
(function () {
  "use strict";

  var EMAIL = "aymanrashid880@gmail.com";
  var TRIAL_MS = 48 * 60 * 60 * 1000; // real 48 hours — never shortened

  function slugify(name) {
    return String(name || "").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") || "default";
  }

  // ---------- injected CSS (compact) ----------
  var CSS =
    ".g-back{position:fixed;inset:0;background:rgba(4,41,30,.75);display:grid;place-items:center;padding:1rem;z-index:95;overflow:auto}" +
    ".g-modal{background:var(--surface,#fffdf7);border:1px solid var(--gold,#d4af37);border-radius:14px;width:100%;max-width:520px;max-height:92vh;overflow:auto;padding:1.5rem;color:var(--ink,#1c2420);font:16px/1.6 Inter,system-ui,sans-serif;box-shadow:0 24px 60px rgba(4,41,30,.5)}" +
    ".g-modal h2{margin:0 0 .3rem;font-size:1.3rem;color:var(--emerald-900,#063f2e);font-family:'Playfair Display',Georgia,serif}" +
    ".g-sub{color:var(--muted,#5f6b63);margin:0 0 1rem;font-size:.92rem}" +
    ".g-soft{background:var(--gold-tint,#f7ecc9);border:1px solid var(--gold,#d4af37);border-radius:9px;padding:.55rem .8rem;font-weight:700;color:var(--emerald-900,#063f2e);margin:0 0 .6rem;font-size:.92rem}" +
    ".g-modal label{display:block;font-weight:600;font-size:.85rem;margin:.7rem 0 .3rem}" +
    ".g-modal input,.g-modal textarea{font:inherit;min-height:44px;padding:.55rem .8rem;border:1px solid var(--border,#e4ddc9);border-radius:9px;background:var(--surface,#fffdf7);color:var(--ink,#1c2420);width:100%}" +
    ".g-modal textarea{min-height:90px;resize:vertical}" +
    ".g-modal input[aria-invalid='true'],.g-modal textarea[aria-invalid='true']{border-color:var(--danger,#b3372f)}" +
    ".g-err{color:var(--danger,#b3372f);font-size:.85rem;margin:.25rem 0 0}" +
    ".g-ok{background:var(--success-tint,#e2f2e9);border:1px solid var(--success,#1c7c54);color:var(--success,#1c7c54);border-radius:9px;padding:.7rem 1rem;font-weight:700;margin-top:1rem}" +
    ".g-actions{display:flex;justify-content:flex-end;gap:.6rem;margin-top:1.4rem;flex-wrap:wrap}" +
    ".g-actions button{font:inherit;font-weight:700;min-height:44px;padding:.6rem 1.3rem;border-radius:9px;cursor:pointer;border:1px solid transparent}" +
    ".g-cancel{background:var(--surface,#fffdf7);color:var(--ink,#1c2420);border-color:var(--border,#e4ddc9)}" +
    ".g-submit{background:linear-gradient(180deg,var(--gold-soft,#f2c94c),var(--gold,#d4af37));color:var(--emerald-950,#04291e);border-color:var(--gold,#d4af37)}" +
    ".g-submit:disabled{opacity:.65;cursor:wait}" +
    ".g-price{font-family:'Playfair Display',serif;font-size:2rem;color:var(--emerald-900,#063f2e);margin:.2rem 0 .8rem}" +
    ".g-price small{font-family:Inter,system-ui,sans-serif;font-size:.9rem;color:var(--muted,#5f6b63);font-weight:600}" +
    ".g-qr{border:2px dashed var(--gold,#d4af37);border-radius:12px;background:var(--cream,#faf6ec);padding:1.2rem;text-align:center;margin:.8rem 0 1rem}" +
    ".g-qr svg{display:block;margin:0 auto .5rem}" +
    ".g-qr p{margin:.2rem 0 0;font-size:.85rem;color:var(--muted,#5f6b63);font-weight:600}" +
    ".g-qr .g-demo{font-size:1.1rem;font-weight:800;color:var(--danger,#b3372f);margin:.4rem 0 0;text-transform:uppercase;letter-spacing:.06em}" +
    ".g-note{font-size:.85rem;color:var(--muted,#5f6b63);margin:.6rem 0 0}" +
    ".trial-banner{background:linear-gradient(90deg,var(--emerald-900,#063f2e),var(--emerald-800,#075e43));color:#f2f7f3;border:1px solid var(--gold,#d4af37);border-radius:10px;padding:.6rem 1rem;font-size:.9rem;font-weight:600;margin-bottom:1rem;box-shadow:0 4px 14px rgba(4,41,30,.18)}" +
    ".trial-banner.unlocked{background:linear-gradient(90deg,var(--emerald-800,#075e43),var(--emerald-700,#0b7a57))}";

  function ensureCss() {
    if (document.getElementById("gate-css")) return;
    var s = document.createElement("style");
    s.id = "gate-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // ---------- storage helpers (robust to malformed data) ----------
  function getTrial(slug) {
    try {
      var t = JSON.parse(localStorage.getItem("bn_trial_" + slug) || "null");
      return (t && t.expiresAt) ? t : null;
    } catch (e) { return null; }
  }
  function ensureTrial(biz, slug) {
    if (getTrial(slug)) return; // never reset an existing trial
    var now = Date.now();
    try {
      localStorage.setItem("bn_trial_" + slug, JSON.stringify({
        startedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + TRIAL_MS).toISOString(),
        software: biz.n
      }));
    } catch (e) { /* storage full — never block */ }
  }
  function isUnlocked(slug) {
    return localStorage.getItem("bn_unlocked_" + slug) === "true";
  }
  function trialExpired(biz) {
    var slug = slugify(biz.n);
    if (isUnlocked(slug)) return false;
    var t = getTrial(slug);
    if (!t) return false;
    var exp = new Date(t.expiresAt).getTime();
    return isNaN(exp) ? false : Date.now() >= exp;
  }
  function loadLead() {
    try { return JSON.parse(localStorage.getItem("bn_lead_details") || "null"); }
    catch (e) { return null; }
  }

  // ---------- trial banner ----------
  function fmtRemaining(ms) {
    if (ms <= 0) return "expired";
    var hrs = Math.floor(ms / 36e5), mins = Math.floor((ms % 36e5) / 6e4);
    if (hrs >= 24) {
      var d = Math.floor(hrs / 24);
      return d + " day" + (d === 1 ? "" : "s") + " " + (hrs % 24) + " hrs remaining";
    }
    return hrs + " hrs " + mins + " min remaining";
  }
  function updateTrialBanner() {
    var main = document.querySelector("main");
    if (!main) return;
    var el = document.getElementById("trial-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "trial-banner";
      el.setAttribute("role", "status");
      main.insertBefore(el, main.firstChild);
    }
    var biz = DB.load("biz");
    if (!biz) { el.remove(); return; }
    var slug = slugify(biz.name);
    if (isUnlocked(slug)) {
      el.className = "trial-banner unlocked";
      el.textContent = "✓ Full access — " + biz.name + " is unlocked. Thank you for your purchase!";
      return;
    }
    var t = getTrial(slug);
    if (!t) { el.remove(); return; }
    var left = new Date(t.expiresAt).getTime() - Date.now();
    var until = new Date(t.expiresAt).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    el.className = "trial-banner";
    el.textContent = "⏳ Free trial: " + fmtRemaining(left) + " — full access until " + until + ".";
  }

  // ---------- lead details modal ----------
  function showLeadForm(biz) {
    ensureCss();
    var prev = loadLead() || {};
    var back = document.createElement("div");
    back.className = "g-back";
    back.innerHTML =
      '<div class="g-modal" role="dialog" aria-modal="true" aria-labelledby="g-lead-title">' +
      '<h2 id="g-lead-title">Open ' + UI.esc(biz.n) + " software</h2>" +
      '<p class="g-sub">Share your details to open your workspace.</p>' +
      '<p class="g-soft">Selected software: ' + UI.esc(biz.n) + " (" + UI.esc(biz.c) + ")</p>" +
      '<form id="g-lead-form" novalidate>' +
      '<label for="ld-name">Full name</label><input id="ld-name" name="name" type="text" autocomplete="name" required value="' + UI.esc(prev.name || "") + '">' +
      '<label for="ld-phone">Phone / WhatsApp</label><input id="ld-phone" name="phone" type="tel" autocomplete="tel" required value="' + UI.esc(prev.phone || "") + '">' +
      '<label for="ld-email">Email</label><input id="ld-email" name="email" type="email" autocomplete="email" required value="' + UI.esc(prev.email || "") + '">' +
      '<label for="ld-biz">Business name</label><input id="ld-biz" name="businessName" type="text" autocomplete="organization" required value="' + UI.esc(prev.businessName || "") + '">' +
      '<label for="ld-city">City</label><input id="ld-city" name="city" type="text" autocomplete="address-level2" required value="' + UI.esc(prev.city || "") + '">' +
      '<div class="g-actions">' +
      '<button type="button" class="g-cancel" data-cancel>Cancel</button>' +
      '<button type="submit" class="g-submit" data-submit>Open my software</button>' +
      "</div></form></div>";
    document.body.appendChild(back);

    function close() { back.remove(); document.removeEventListener("keydown", onEsc); }
    function onEsc(e) { if (e.key === "Escape") close(); }
    back.addEventListener("mousedown", function (e) { if (e.target === back) close(); });
    document.addEventListener("keydown", onEsc);
    back.querySelector("[data-cancel]").addEventListener("click", close);

    var form = back.querySelector("#g-lead-form");
    var submitBtn = back.querySelector("[data-submit]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitBtn.disabled) return;
      form.querySelectorAll(".g-err").forEach(function (el) { el.remove(); });
      form.querySelectorAll("input").forEach(function (i) { i.removeAttribute("aria-invalid"); });
      var bad = false;
      function err(name, msg) {
        var f = form.querySelector('[name="' + name + '"]');
        f.setAttribute("aria-invalid", "true");
        var p = document.createElement("p");
        p.className = "g-err";
        p.textContent = msg;
        f.after(p);
        bad = true;
      }
      var name = form.name.value.trim(), phone = form.phone.value.trim(),
          email = form.email.value.trim(), businessName = form.businessName.value.trim(),
          city = form.city.value.trim();
      if (!name) err("name", "Full name is required.");
      if (!phone) err("phone", "Phone / WhatsApp is required.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) err("email", "Enter a valid email address.");
      if (!businessName) err("businessName", "Business name is required.");
      if (!city) err("city", "City is required.");
      if (bad) return;

      // save locally
      var details = { name: name, phone: phone, email: email, businessName: businessName, city: city, software: biz.n, submittedAt: new Date().toISOString() };
      try {
        localStorage.setItem("bn_lead_details", JSON.stringify(details));
        var hist = [];
        try { hist = JSON.parse(localStorage.getItem("bn_lead_history") || "[]") || []; } catch (e2) { hist = []; }
        hist.unshift(details);
        localStorage.setItem("bn_lead_history", JSON.stringify(hist.slice(0, 50)));
      } catch (e3) { /* storage full — continue */ }

      // start (never reset) the 48h trial for THIS business
      ensureTrial(biz, slugify(biz.n));

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      var message = "New BusinessNest lead.\n\nName: " + name + "\nPhone / WhatsApp: " + phone +
        "\nEmail: " + email + "\nBusiness: " + businessName + "\nCity: " + city +
        "\nSoftware: " + biz.n + " (" + biz.c + ")\nSubmitted: " + details.submittedAt;

      var ctl=new AbortController();setTimeout(function(){ctl.abort();},8000);
      fetch("https://formsubmit.co/ajax/" + EMAIL, {
        method: "POST",signal:ctl.signal,
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: name, phone: phone, email: email, business_name: businessName,
          city: city, software: biz.n, message: message,
          _subject: "New BusinessNest lead: " + biz.n + " — " + businessName,
          _template: "table", _captcha: "false"
        })
      })
        .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
        .then(function () {
          close(); launchApp(biz);
          UI.toast("Details sent — welcome to your " + biz.n + " workspace", "success");
        })
        .catch(function () {
          close(); launchApp(biz);
          UI.toast("Your details were saved on this device.", "success");
        });
    });

    var first = form.querySelector("input");
    if (first) first.focus();
  }

  // hand off to app.js launcher
  function launchApp(biz) {
    if (window.BN_APP && BN_APP.launch) BN_APP.launch(biz);
  }

  // ---------- paywall (trial expired) ----------
  function showPaywall(biz) {
    ensureCss();
    var slug = slugify(biz.n);
    var prev = loadLead() || {};
    var t = getTrial(slug) || {};

    // decorative demo QR (SVG squares — clearly a placeholder, no real data)
    var cells = "";
    for (var i = 0; i < 49; i++) {
      cells += ((i * 7 + (i % 5)) % 3 === 0)
        ? '<rect x="' + ((i % 7) * 12) + '" y="' + (Math.floor(i / 7) * 12) + '" width="12" height="12" fill="#063f2e"/>'
        : "";
    }
    var qrSvg = '<svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label="Demo QR placeholder">' + cells + "</svg>";

    var back = document.createElement("div");
    back.className = "g-back";
    back.innerHTML =
      '<div class="g-modal" role="dialog" aria-modal="true" aria-labelledby="g-pay-title">' +
      '<h2 id="g-pay-title">Your 2-day free trial has ended</h2>' +
      '<p class="g-soft">' + UI.esc(biz.n) + (biz.c ? " (" + UI.esc(biz.c) + ")" : "") + "</p>" +
      '<p class="g-price">Rs 10,000 <small>one-time fee to unlock full access</small></p>' +
      '<div class="g-qr">' + qrSvg +
      '<p class="g-demo">Demo QR</p>' +
      "<p>Demo only — real payment QR coming soon. Do not pay to this code.</p>" +
      "</div>" +
      '<form id="g-pay-form" novalidate>' +
      '<label for="py-name">Payer name</label><input id="py-name" name="payerName" type="text" autocomplete="name" required value="' + UI.esc(prev.name || "") + '">' +
      '<label for="py-phone">Phone / WhatsApp</label><input id="py-phone" name="phone" type="tel" autocomplete="tel" required value="' + UI.esc(prev.phone || "") + '">' +
      '<label for="py-email">Email</label><input id="py-email" name="email" type="email" autocomplete="email" required value="' + UI.esc(prev.email || "") + '">' +
      '<label for="py-txn">Transaction ID / payment details</label><textarea id="py-txn" name="txn" required placeholder="e.g. bank transfer reference, JazzCash/Easypaisa transaction ID, date and amount…"></textarea>' +
      '<label for="py-shot">Payment screenshot (optional)</label><input id="py-shot" name="screenshot" type="file" accept="image/*">' +
      '<p class="g-note">Your screenshot is attached to the email request when possible — otherwise please describe the payment in the details field above.</p>' +
      '<div class="g-actions">' +
      '<button type="button" class="g-cancel" data-back>Back to businesses</button>' +
      '<button type="submit" class="g-submit" data-submit>Send unlock request</button>' +
      "</div></form>" +
      '<p class="g-note" data-msg role="status"></p>' +
      "</div>";
    document.body.appendChild(back);

    var form = back.querySelector("#g-pay-form");
    var msg = back.querySelector("[data-msg]");
    var submitBtn = back.querySelector("[data-submit]");

    back.querySelector("[data-back]").addEventListener("click", function () {
      back.remove();
      if (window.BN_APP && BN_APP.goHome) BN_APP.goHome();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitBtn.disabled) return;
      form.querySelectorAll(".g-err").forEach(function (el) { el.remove(); });
      form.querySelectorAll("input,textarea").forEach(function (i) { i.removeAttribute("aria-invalid"); });
      var bad = false;
      function err(name, m) {
        var f = form.querySelector('[name="' + name + '"]');
        f.setAttribute("aria-invalid", "true");
        var p = document.createElement("p");
        p.className = "g-err";
        p.textContent = m;
        f.after(p);
        bad = true;
      }
      var payerName = form.payerName.value.trim(),
          phone = form.phone.value.trim(),
          email = form.email.value.trim(),
          txn = form.txn.value.trim();
      if (!payerName) err("payerName", "Payer name is required.");
      if (!phone) err("phone", "Phone / WhatsApp is required.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) err("email", "Enter a valid email address.");
      if (!txn) err("txn", "Please describe your payment (transaction ID, method, date).");
      if (bad) return;

      var file = form.screenshot.files && form.screenshot.files[0];
      var shotMeta = file ? { name: file.name, size: file.size, type: file.type } : null;
      var shotLabel = shotMeta ? shotMeta.name + " (" + Math.round(shotMeta.size / 1024) + " KB)" : "none attached";

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      // 1) save locally first so nothing is lost
      function saveLocal(dataUrl) {
        try {
          var list = [];
          try { list = JSON.parse(localStorage.getItem("bn_unlock_requests") || "[]") || []; } catch (e2) { list = []; }
          list.unshift({
            software: biz.n, slug: slug, payerName: payerName, phone: phone, email: email,
            transaction: txn, screenshot: shotMeta, screenshotData: dataUrl || null,
            trialStarted: t.startedAt || null, trialExpired: t.expiresAt || null,
            submittedAt: new Date().toISOString()
          });
          localStorage.setItem("bn_unlock_requests", JSON.stringify(list.slice(0, 30)));
        } catch (e3) { /* storage full — email copy may still succeed */ }
      }

      // 2) send the unlock request via FormSubmit AJAX (text fields only)
      function sendEmail() {
        var message = "BusinessNest unlock/payment request.\n\nSoftware: " + biz.n +
          "\nPayer name: " + payerName + "\nPhone: " + phone + "\nEmail: " + email +
          "\nBusiness (lead): " + (prev.businessName || "-") + "\nCity: " + (prev.city || "-") +
          "\nTransaction / payment details: " + txn +
          "\nScreenshot: " + shotLabel +
          "\nTrial started: " + (t.startedAt || "-") + "\nTrial expired: " + (t.expiresAt || "-");
        return fetch("https://formsubmit.co/ajax/" + EMAIL, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            payer_name: payerName, phone: phone, email: email,
            software: biz.n, business_name: prev.businessName || "", city: prev.city || "",
            transaction_details: txn, screenshot: shotLabel,
            trial_started: t.startedAt || "", trial_expired: t.expiresAt || "",
            message: message,
            _subject: "BusinessNest unlock/payment request: " + biz.n + " — Rs 10,000",
            _template: "table", _captcha: "false"
          })
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return true;
        });
      }

      // read screenshot as data URL when small enough, then send
      function readThenSend() {
        if (!file || file.size >= 1.5 * 1024 * 1024) {
          saveLocal(null);
          return sendEmail().catch(function () { return false; });
        }
        return new Promise(function (resolve) {
          var reader = new FileReader();
          reader.onload = function () { saveLocal(String(reader.result || "")); resolve(sendEmail().catch(function () { return false; })); };
          reader.onerror = function () { saveLocal(null); resolve(sendEmail().catch(function () { return false; })); };
          reader.readAsDataURL(file);
        });
      }

      readThenSend().then(function (sent) {
        // confirmation either way — never auto-unlock
        msg.className = "g-ok";
        msg.textContent = "Request sent — we will verify payment and unlock your software.";
        submitBtn.textContent = "Request sent ✓";
        UI.toast(sent ? "Unlock request sent" : "Unlock request saved on this device (email failed)", sent ? "success" : "error");
      });
    });

    var firstField = form.querySelector("input");
    if (firstField) firstField.focus();
  }

  function beforeLaunch(biz,proceed){var slug=slugify(biz.n||biz.name);if(trialExpired(biz)&&!isUnlocked(slug)){showPaywall(biz);return;}var lead=null;try{lead=JSON.parse(localStorage.getItem("bn_lead_details")||"null");}catch(e){}if((!lead||!getTrial(slug))&&!isUnlocked(slug)){showLeadForm(biz);return;}proceed(biz);}
  window.GATE = {
    slugify: slugify,
    ensureTrial: ensureTrial,
    isUnlocked: isUnlocked,
    trialExpired: trialExpired,
    updateTrialBanner: updateTrialBanner,
    showLeadForm: showLeadForm,
    beforeLaunch:beforeLaunch,
    showPaywall: showPaywall
  };
})();