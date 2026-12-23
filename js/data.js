// BusinessNest — data layer: demo seed + localStorage persistence
(function () {
  "use strict";

  var KEYS = ["customers","invoices","products","projects","tasks","employees","events","activity","settings","user"];

  function load(key) {
    try {
      var raw = localStorage.getItem("bn_" + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function save(key, val) {
    try { localStorage.setItem("bn_" + key, JSON.stringify(val)); }
    catch (e) { window.UI && UI.toast("Could not save data in this browser.", "error"); }
  }
  function resetAll() { KEYS.forEach(function (k) { localStorage.removeItem("bn_" + k); }); }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // date helper: ISO date, offset in days from today
  function d(offset) {
    var t = new Date(Date.now() + offset * 864e5);
    return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  }

  function seed() {
    if (load("customers")) return;
    save("customers", [
      { id: uid(), name: "Amara Okafor", email: "amara@brightloom.co", company: "Brightloom Studio", phone: "+1 415 555 0142", status: "active" },
      { id: uid(), name: "Diego Fernández", email: "diego@northpeak.io", company: "Northpeak Logistics", phone: "+1 312 555 0177", status: "active" },
      { id: uid(), name: "Hannah Li", email: "hannah@fernwood.co", company: "Fernwood Design", phone: "+1 206 555 0119", status: "lead" },
      { id: uid(), name: "Marcus Reid", email: "marcus@stackform.dev", company: "Stackform", phone: "+1 646 555 0103", status: "active" },
      { id: uid(), name: "Priya Nair", email: "priya@sunrisebakery.in", company: "Sunrise Bakery", phone: "+91 98 5555 0321", status: "lead" },
      { id: uid(), name: "Tomasz Kowalski", email: "tomasz@arclight.pl", company: "Arclight Media", phone: "+48 22 555 0188", status: "active" }
    ]);
    save("invoices", [
      { id: uid(), number: "INV-2041", customerId: null, customer: "Brightloom Studio", amount: 4200, issued: d(-24), due: d(-4), status: "paid" },
      { id: uid(), number: "INV-2042", customerId: null, customer: "Northpeak Logistics", amount: 1850, issued: d(-12), due: d(3), status: "sent" },
      { id: uid(), number: "INV-2043", customerId: null, customer: "Stackform", amount: 9600, issued: d(-8), due: d(7), status: "sent" },
      { id: uid(), number: "INV-2044", customerId: null, customer: "Arclight Media", amount: 2750, issued: d(-40), due: d(-10), status: "overdue" },
      { id: uid(), number: "INV-2045", customerId: null, customer: "Fernwood Design", amount: 1200, issued: d(-2), due: d(28), status: "draft" },
      { id: uid(), number: "INV-2046", customerId: null, customer: "Sunrise Bakery", amount: 640, issued: d(-20), due: d(-1), status: "paid" }
    ]);
    save("products", [
      { id: uid(), name: "Standing Desk Pro", sku: "DSD-001", price: 449, stock: 32, reorder: 10 },
      { id: uid(), name: "Ergo Chair Mesh", sku: "CHR-014", price: 289, stock: 7, reorder: 10 },
      { id: uid(), name: "4K Monitor 27\"", sku: "MON-027", price: 379, stock: 15, reorder: 8 },
      { id: uid(), name: "USB-C Dock 12-in-1", sku: "DCK-012", price: 129, stock: 4, reorder: 12 },
      { id: uid(), name: "Wireless Keyboard", sku: "KBD-201", price: 79, stock: 58, reorder: 15 },
      { id: uid(), name: "Desk Lamp LED", sku: "LMP-101", price: 49, stock: 21, reorder: 6 }
    ]);
    var p1 = uid(), p2 = uid(), p3 = uid();
    save("projects", [
      { id: p1, name: "Northpeak website redesign", client: "Northpeak Logistics", due: d(21), progress: 65 },
      { id: p2, name: "Sunrise Bakery branding", client: "Sunrise Bakery", due: d(9), progress: 30 },
      { id: p3, name: "Stackform onboarding flow", client: "Stackform", due: d(45), progress: 10 }
    ]);
    save("tasks", [
      { id: uid(), projectId: p1, title: "Finalise homepage hero", status: "doing" },
      { id: uid(), projectId: p1, title: "Migrate blog content", status: "todo" },
      { id: uid(), projectId: p1, title: "QA pass on nav", status: "done" },
      { id: uid(), projectId: p2, title: "Logo concepts round 2", status: "doing" },
      { id: uid(), projectId: p2, title: "Colour palette sign-off", status: "todo" },
      { id: uid(), projectId: p3, title: "Wireframe welcome steps", status: "todo" },
      { id: uid(), projectId: p3, title: "Kickoff call notes", status: "done" }
    ]);
    save("employees", [
      { id: uid(), name: "Sofia Martins", role: "Operations Lead", dept: "Operations", email: "sofia@businessnest.app", started: d(-720) },
      { id: uid(), name: "Jamal Wright", role: "Sales Manager", dept: "Sales", email: "jamal@businessnest.app", started: d(-540) },
      { id: uid(), name: "Elena Petrova", role: "Senior Designer", dept: "Design", email: "elena@businessnest.app", started: d(-400) },
      { id: uid(), name: "Noah Kim", role: "Developer", dept: "Engineering", email: "noah@businessnest.app", started: d(-190) },
      { id: uid(), name: "Aisha Bello", role: "Accountant", dept: "Finance", email: "aisha@businessnest.app", started: d(-95) }
    ]);
    save("events", [
      { id: uid(), title: "Invoice INV-2044 follow-up", date: d(2), type: "deadline" },
      { id: uid(), title: "Team stand-up", date: d(1), type: "meeting" },
      { id: uid(), title: "Sunrise Bakery kickoff", date: d(4), type: "meeting" },
      { id: uid(), title: "Quarterly report due", date: d(12), type: "deadline" }
    ]);
    save("activity", [
      { id: uid(), at: Date.now() - 36e5, text: "Invoice INV-2043 sent to Stackform" },
      { id: uid(), at: Date.now() - 9e6, text: "Priya Nair added as a new lead" },
      { id: uid(), at: Date.now() - 2e7, text: "Stock alert: USB-C Dock 12-in-1 below reorder level" }
    ]);
    save("settings", { dark: false, compact: false, emailAlerts: true, weeklyDigest: true, currency: "USD" });
  }

  window.DB = { load: load, save: save, seed: seed, resetAll: resetAll, uid: uid, d: d, KEYS: KEYS };
})();