// BusinessNest — shared UI helpers: toast, modal, formatting, escaping
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) {
    var cur = (DB.load("settings") || {}).currency || "USD";
    return new Intl.NumberFormat("en", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(Number(n) || 0);
  }
  function fmtDate(iso) {
    var dt = new Date(iso + "T00:00:00");
    return isNaN(dt) ? iso : dt.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
  }

  // --- Toasts ---
  function toast(msg, type) {
    var root = document.getElementById("toast-root");
    var el = document.createElement("div");
    el.className = "toast" + (type ? " " + type : "");
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }

  // --- Modal ---
  var modalOpen = false;
  function openModal(opts) {
    var root = document.getElementById("modal-root");
    if (modalOpen) closeModal();
    modalOpen = true;
    var back = document.createElement("div");
    back.className = "modal-backdrop";
    back.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<h2 id="modal-title">' + esc(opts.title) + "</h2>" +
      '<p class="modal-sub">' + esc(opts.subtitle || "") + "</p>" +
      '<form id="modal-form" novalidate>' + opts.body + "</form>" +
      '<div class="modal-actions">' +
      '<button type="button" class="btn btn-ghost" data-close>Cancel</button>' +
      '<button type="button" class="btn btn-primary" data-save>' + esc(opts.saveLabel || "Save") + "</button>" +
      "</div></div>";
    root.appendChild(back);
    var form = back.querySelector("#modal-form");
    var close = function () { closeModal(); };
    back.addEventListener("mousedown", function (e) { if (e.target === back) close(); });
    back.querySelector("[data-close]").addEventListener("click", close);
    document.addEventListener("keydown", escListener);
    back.querySelector("[data-save]").addEventListener("click", function () {
      if (opts.onSubmit(form) !== false) close();
    });
    back.querySelectorAll(".field-error").forEach(function (e) { e.remove(); });
    var first = form.querySelector("input,select,textarea");
    if (first) first.focus();
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }
  function escListener(e) { if (e.key === "Escape") closeModal(); }
  function closeModal() {
    var root = document.getElementById("modal-root");
    root.textContent = "";
    modalOpen = false;
    document.removeEventListener("keydown", escListener);
  }
  function formError(form, name, msg) {
    var field = form.querySelector('[name="' + name + '"]');
    if (!field) return;
    field.setAttribute("aria-invalid", "true");
    var err = document.createElement("p");
    err.className = "field-error";
    err.textContent = msg;
    field.after(err);
  }

  function confirmDialog(title, msg, onYes) {
    openModal({
      title: title, saveLabel: "Delete", body: "<p>" + esc(msg) + "</p>",
      onSubmit: function () { onYes(); }
    });
  }

  window.UI = { esc: esc, money: money, fmtDate: fmtDate, toast: toast, openModal: openModal, closeModal: closeModal, formError: formError, confirmDialog: confirmDialog };
})();