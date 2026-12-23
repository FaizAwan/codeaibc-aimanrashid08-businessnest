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
    load: function (key) { return originalDB.load(nsKey(key)); },
    save: function (key, value) { originalDB.save(nsKey(key), value); },
    seed: function () {
      if (typeof originalDB.seed === "function") originalDB.seed();
      ["customers","invoices","products","projects","tasks","employees","events","settings","activity"].forEach(function(k){ if(!DB.load(k)){ var g=originalDB.load(k); if(g) DB.save(k,g); }});
    },
    reset: function () {
      ["customers","invoices","products","projects","tasks","employees","events","settings","activity"].forEach(function(k){ originalDB.save(nsKey(k),null); });
      DB.seed();
    }
  };
  window.DB = DB;

  // ---------- App state ----------
  var state = { view: "dashboard", calDate: null };
  var TITLES = { dashboard:"Dashboard", crm:"CRM / Customers", sales:"Sales & Invoices", inventory:"Inventory", projects:"Projects & Tasks", team:"Team / HR", calendar:"Calendar", analytics:"Analytics", settings:"Settings" };

  // ---------- Rendering ----------
  function renderView() {
    var v = window.VIEWS[state.view] || function(){return {html:"",after:()=>{}};};
    var out = v();
    var viewEl = document.getElementById("view");
    viewEl.innerHTML = out.html;
    if(out.after) out.after();
    document.getElementById("view-title").textContent = TITLES[state.view];
    viewEl.focus({preventScroll:true});
  }

  function renderBusinesses(){if(window.BN79)BN79.init(launch);}
function renderView(){var v=window.VIEWS[state.view];var out=v();var e=document.getElementById('view');e.innerHTML=out.html;if(out.after)out.after();document.getElementById('view-title').textContent=TITLES[state.view];}
function renderBusinesses(){if(window.BN79)BN79.init(launch);}
function renderView(){var v=window.VIEWS[state.view];var out=v();var e=document.getElementById('view');e.innerHTML=out.html;if(out.after)out.after();document.getElementById('view-title').textContent=TITLES[state.view];}

  // ---------- Business launch ----------
  function openWorkspace(biz) {
    document.body.dataset.cat=biz.c;
    var slug = slugify(biz.n);
    localStorage.setItem("bn_current_business", slug);
    DB.save("biz",{name:biz.n,category:biz.c,icon:biz.i});
    DB.seed();
    document.getElementById("landing").hidden=true;
    document.getElementById("app").hidden=false;
    renderView();
  }
  function launch(biz) {
    if(window.GATE && typeof window.GATE.beforeLaunch==="function") {
      window.GATE.beforeLaunch(biz, function(){ openWorkspace(biz); });
    } else { openWorkspace(biz); }
  }

  // ---------- Navigation ----------
  function switchView(view){ if(view && TITLES[view]){ state.view=view; renderView(); } }

  // ---------- Logout ----------
  function logout(){ localStorage.removeItem("bn_current_business"); DB.reset(); goHome(); }

  // ---------- Home ----------
  function goHome(){ document.getElementById("app").hidden=true; document.getElementById("landing").hidden=false; UI.toast("Returned to home","info"); }

  // ---------- Event listeners ----------
  document.addEventListener("DOMContentLoaded", function(){
    // Landing page
    var enterBtn=document.getElementById("enter-app");
    if(enterBtn) enterBtn.addEventListener("click", function(){ var biz=DB.load("biz"); if(biz){ launch(biz); } else { if(window.GATE) window.GATE.openWorkspaceModal(); } });

    var workspaceBtn=document.getElementById("open-workspace");
    if(workspaceBtn) workspaceBtn.addEventListener("click", function(){ if(window.GATE) window.GATE.openWorkspaceModal(); });

    var navContainer=document.getElementById("nav");
    if(navContainer) navContainer.addEventListener("click", function(e){ var btn=e.target.closest(".nav-btn"); if(btn){ switchView(btn.getAttribute("data-view")); } });

    var menuBtn=document.getElementById("menu-btn");
    if(menuBtn) menuBtn.addEventListener("click", function(){ document.getElementById("sidebar").classList.toggle("open"); });

    var switchBiz=document.getElementById("switch-biz");
    if(switchBiz) switchBiz.addEventListener("click", function(){ if(window.GATE) window.GATE.openWorkspaceModal(); });

    var logoutBtn=document.getElementById("logout");
    if(logoutBtn) logoutBtn.addEventListener("click", logout);

    // Businesses list
    renderBusinesses();

    // Restore workspace if saved
    var savedSlug=localStorage.getItem("bn_current_business");
    if(savedSlug && DB.load("biz")){
      var biz=DB.load("biz");
      openWorkspace(biz);
    } else {
      document.getElementById("landing").hidden=false;
      document.getElementById("app").hidden=true;
    }
  });

  // ---------- Public API ----------
  window.BN_APP = { launch: launch, goHome: goHome, openWorkspace: openWorkspace, slugify: slugify };
})();