(function () {
  "use strict";

  // ---------- LocalStorage namespacing ----------
  function getCurrentSlug() { return localStorage.getItem("bn_current_business") || "default"; }
  function slugify(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "") || "default";
  }
  function nsKey(key) { return (key === "biz" || key === "user") ? key : getCurrentSlug() + "_" + key; }

  var originalDB = window.DB || {};
  var DB = {
    load: function (key) { return originalDB.load ? originalDB.load(nsKey(key)) : null; },
    save: function (key, value) { if (originalDB.save) originalDB.save(nsKey(key), value); },
    seed: function () {
      if (typeof originalDB.seed === "function") originalDB.seed();
      ["customers","invoices","products","projects","tasks","employees","events","settings","activity"]
        .forEach(function(k){ if(!DB.load(k)){ var g=originalDB.load(k); if(g) DB.save(k,g); }});
    },
    reset: function () {
      ["customers","invoices","products","projects","tasks","employees","events","settings","activity"]
        .forEach(function(k){ if (originalDB.save) originalDB.save(nsKey(k),null); });
      DB.seed();
    }
  };
  window.DB = DB;

  // ---------- App state ----------
  var state = { view: "dashboard", calDate: null };
  var TITLES = {
    dashboard:"Dashboard", crm:"CRM / Customers", sales:"Sales & Invoices",
    inventory:"Inventory", projects:"Projects & Tasks", team:"Team / HR",
    calendar:"Calendar", analytics:"Analytics", settings:"Settings"
  };

  // ---------- Launch ----------
  function launch(biz) {
    if (window.GATE && typeof window.GATE.beforeLaunch === "function") {
      window.GATE.beforeLaunch(biz, openWorkspace);
    } else {
      openWorkspace(biz);
    }
  }

  // ---------- Open workspace ----------
  function openWorkspace(biz) {
    document.body.dataset.cat = biz.c;
    var slug = slugify(biz.n);
    localStorage.setItem("bn_current_business", slug);
    DB.save("biz",{name:biz.n,category:biz.c,icon:biz.i});
    DB.seed();
    var landing = document.getElementById("landing");
    var app = document.getElementById("app");
    if (landing) landing.hidden = true;
    if (app) app.hidden = false;
    renderView();
  }

  // ---------- Render view ----------
  function renderView() {
    var viewFn = Object.assign({},window.V1,window.V2)[state.view];
    var out = (typeof viewFn === "function") ? viewFn() : {html:"", after:function(){}};
    var viewEl = document.getElementById("view");
    var titleEl = document.getElementById("view-title");
    if (viewEl) viewEl.innerHTML = out.html;
    if (titleEl) titleEl.textContent = TITLES[state.view] || "";
    if (out.after) out.after();
    if(window.GATE)GATE.updateTrialBanner(DB.load("biz"));
    if (viewEl) viewEl.focus({preventScroll:true});
  }

  // ---------- Render businesses ----------
  function renderBusinesses() {
    var container = document.getElementById("biz-grid");
    var counter = document.getElementById("biz-count");
    var chipsEl = document.getElementById("biz-chips");
    var searchInput = document.getElementById("biz-q");
    if (!container) return;

    var allBiz = window.BN79.list || [];
    var categories = Array.from(new Set(allBiz.map(b=>b.c))).sort();
    var activeCat = "All";

    function updateList() {
      var query = (searchInput && searchInput.value.trim().toLowerCase()) || "";
      var filtered = allBiz.filter(function(b){
        var matchCat = activeCat === "All" || b.c === activeCat;
        var matchTxt = b.n.toLowerCase().includes(query) || b.c.toLowerCase().includes(query);
        return matchCat && matchTxt;
      });

      // counter
      if (counter) counter.textContent = filtered.length + " of " + allBiz.length + " businesses shown";

      // cards
      container.innerHTML = "";
      filtered.forEach(function(b){
        var card = document.createElement("div");
        card.className = "biz-card";
        card.innerHTML = `
          <img src="${b.img}" alt="${b.n}" class="biz-img"/>
          <h3 class="biz-name">${b.n}</h3>
          <p class="biz-cat">${b.c}</p>
          <p class="biz-desc">${b.d||""}</p>
          <button class="biz-launch" data-slug="${slugify(b.n)}">Launch</button>
        `;
        container.appendChild(card);
        var btn = card.querySelector(".biz-launch");
        if (btn) btn.addEventListener("click",function(){ launch(b); });
      });
    }

    // chips
    if (chipsEl) {
      chipsEl.innerHTML = "";
      var allChip = document.createElement("button");
      allChip.textContent = "All";
      allChip.className = "chip"+(activeCat==="All"?" active":"");
      allChip.addEventListener("click",function(){ activeCat="All"; renderChips(); updateList(); });
      chipsEl.appendChild(allChip);
      categories.forEach(function(cat){
        var chip = document.createElement("button");
        chip.textContent = cat;
        chip.className = "chip"+(activeCat===cat?" active":"");
        chip.addEventListener("click",function(){ activeCat=cat; renderChips(); updateList(); });
        chipsEl.appendChild(chip);
      });
    }
    function renderChips(){
      if (!chipsEl) return;
      Array.from(chipsEl.children).forEach(function(ch){ ch.classList.toggle("active", ch.textContent===activeCat); });
    }

    // search
    if (searchInput) {
      searchInput.addEventListener("input", function(){ updateList(); });
    }

    updateList();
  }

  // ---------- Navigation & UI ----------
  function goHome(){ state.view="dashboard"; renderView(); }
  function switchView(v){ state.view=v; renderView(); }

  // ---------- Init ----------
  function init() {
    renderBusinesses();
    var enterBtn = document.getElementById("enter-app");
    if (enterBtn) enterBtn.addEventListener("click",function(){ renderBusinesses(); var landing=document.getElementById("landing"); if (landing) landing.hidden=true; var app=document.getElementById("app"); if (app) app.hidden=false; });
    var menuBtn = document.getElementById("menu-btn");
    if (menuBtn) menuBtn.addEventListener("click",function(){ document.body.classList.toggle("nav-open"); });
    var logoutBtn = document.getElementById("logout");
    if (logoutBtn) logoutBtn.addEventListener("click",function(){ DB.reset(); location.reload(); });
    var switchBiz = document.getElementById("switch-biz");
    if (switchBiz) switchBiz.addEventListener("click",function(){ var landing=document.getElementById("landing"); var app=document.getElementById("app"); if (landing) landing.hidden=false; if (app) app.hidden=true; });
    // initial view
    var savedBiz = DB.load("biz");
    if (savedBiz) {
      document.body.dataset.cat = savedBiz.category;
      var landing=document.getElementById("landing");
      var app=document.getElementById("app");
      if (landing) landing.hidden=true;
      if (app) app.hidden=false;
      renderView();
    }
  }

  // expose API
  window.BN_APP = { launch:launch, goHome:goHome, openWorkspace:openWorkspace, slugify:slugify };

  // run init on DOMReady
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();