// BusinessNest — views part 1: Dashboard, CRM, Sales, Inventory
(function () {
  "use strict";
  var E = UI.esc, M = UI.money, F = UI.fmtDate;

  function logActivity(text) {
    var a = DB.load("activity") || [];
    a.unshift({ id: DB.uid(), at: Date.now(), text: text });
    DB.save("activity", a.slice(0, 12));
  }

  function table(headers, rows) {
    return '<div class="table-wrap"><table><thead><tr>' +
      headers.map(function (h) { return "<th>" + h + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  function kpi(label, value, trend, dir) {
    return '<div class="kpi"><small>' + E(label) + "</small><strong>" + E(value) + "</strong>" +
      (trend ? '<span class="trend ' + (dir || "up") + '">' + (dir === "down" ? "▼ " : "▲ ") + E(trend) + "</span>" : "") + "</div>";
  }

  // ---------- Dashboard ----------
  function dashboard() {
    var inv = DB.load("invoices") || [], cust = DB.load("customers") || [],
        prod = DB.load("products") || [], tasks = DB.load("tasks") || [], act = DB.load("activity") || [];
    var paid = inv.filter(function (i) { return i.status === "paid"; }).reduce(function (s, i) { return s + i.amount; }, 0);
    var outstanding = inv.filter(function (i) { return i.status !== "paid" && i.status !== "draft"; }).reduce(function (s, i) { return s + i.amount; }, 0);
    var low = prod.filter(function (p) { return p.stock <= p.reorder; });
    var openTasks = tasks.filter(function (t) { return t.status !== "done"; });
    var html = '<div class="kpi-grid">' +
      kpi("Revenue collected", M(paid), "all-time") +
      kpi("Outstanding", M(outstanding), inv.filter(function (i) { return i.status === "overdue"; }).length + " overdue", "down") +
      kpi("Customers", cust.length, cust.filter(function (c) { return c.status === "active"; }).length + " active") +
      kpi("Open tasks", openTasks.length, low.length + " low-stock items", "down") +
      "</div>";
    html += '<div class="panel-grid">';
    html += '<div class="panel"><h2>Monthly revenue</h2><div class="chart-wrap"><canvas id="chart-rev" aria-label="Line chart of monthly revenue" role="img"></canvas></div></div>';
    html += '<div class="panel"><h2>Recent activity</h2>' +
      (act.length ? "<ul>" : '<p class="empty">No activity yet — changes you make will appear here.</p>') +
      act.slice(0, 6).map(function (a) {
        return '<li style="display:flex;gap:.6rem;padding:.45rem 0;border-bottom:1px solid var(--border)"><span aria-hidden="true">•</span><span>' + E(a.text) + "</span></li>";
      }).join("") + (act.length ? "</ul>" : "") + "</div>";
    html += "</div>";
    if (low.length) {
      html += '<div class="panel" style="margin-top:1rem"><h2>Stock alerts</h2><ul>' +
        low.map(function (p) {
          return '<li style="display:flex;justify-content:space-between;padding:.4rem 0;border-bottom:1px solid var(--border)"><span>' + E(p.name) + "</span><span class=\"pill low\">" + p.stock + " left · reorder at " + p.reorder + "</span></li>";
        }).join("") + "</ul></div>";
    }
    return { html: html, after: function () { drawRevenueChart("chart-rev"); } };
  }

  function drawRevenueChart(canvasId) {
    var el = document.getElementById(canvasId);
    if (!el || typeof Chart === "undefined") return;
    var inv = DB.load("invoices") || [];
    var months = [], vals = [];
    for (var i = 5; i >= 0; i--) {
      var dt = new Date(); dt.setDate(1); dt.setMonth(dt.getMonth() - i);
      var key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0");
      months.push(dt.toLocaleDateString("en", { month: "short" }));
      vals.push(inv.filter(function (v) {
        return v.status === "paid" && (v.issued || "").slice(0, 7) === key;
      }).reduce(function (s, v) { return s + v.amount; }, 0));
    }
    if (vals.every(function (v) { return v === 0; })) vals[vals.length - 1] = inv.filter(function (v) { return v.status === "paid"; }).reduce(function (s, v) { return s + v.amount; }, 0) || 4800;
    return new Chart(el, {
      type: "line",
      data: { labels: months, datasets: [{ label: "Revenue", data: vals, borderColor: "#4f46e5", backgroundColor: "rgba(79,70,229,.12)", fill: true, tension: .35, pointRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: function (v) { return "$" + v / 1000 + "k" } } } } }
    });
  }

  // ---------- CRM ----------
  function crm() {
    var rows = DB.load("customers") || [];
    var q = (state.crmQuery || "").toLowerCase(), st = state.crmStatus || "";
    var list = rows.filter(function (c) {
      return (!q || (c.name + " " + c.company + " " + c.email).toLowerCase().indexOf(q) > -1) &&
             (!st || c.status === st);
    });
    var body = '<div class="toolbar"><input type="search" id="crm-q" placeholder="Search name, company, email…" aria-label="Search customers" value="' + E(state.crmQuery || "") + '">' +
      '<select id="crm-status" aria-label="Filter by status"><option value="">All statuses</option>' +
      ["active", "lead", "archived"].map(function (s) { return '<option value="' + s + '"' + (state.crmStatus === s ? " selected" : "") + ">" + s + "</option>"; }).join("") +
      '</select><span class="spacer"></span><button type="button" class="btn btn-primary" data-add-cust>+ Add customer</button></div>';
    body += rows.length === 0 ? '<div class="panel"><p class="empty">No customers yet. Add your first customer to get started.</p></div>' :
      table(["Name", "Company", "Email", "Phone", "Status", "Actions"], list.map(function (c) {
        return "<tr><td><strong>" + E(c.name) + "</strong></td><td>" + E(c.company) + "</td><td>" + E(c.email) + "</td><td>" + E(c.phone) + "</td>" +
          '<td><span class="pill ' + E(c.status) + '">' + E(c.status) + "</span></td>" +
          '<td class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-edit-cust="' + c.id + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-cust="' + c.id + '">Delete</button></td></tr>';
      }).join("") || '<tr><td colspan="6" class="empty">No customers match your filters.</td></tr>');
    return { html: body, after: function () {
      var q = document.getElementById("crm-q");
      q.addEventListener("input", function () { state.crmQuery = q.value; rerender(); });
      document.getElementById("crm-status").addEventListener("change", function (e) { state.crmStatus = e.target.value; rerender(); });
      document.querySelector("[data-add-cust]").addEventListener("click", function () { custForm(null); });
      document.querySelectorAll("[data-edit-cust]").forEach(function (b) {
        b.addEventListener("click", function () { custForm(rows.find(function (c) { return c.id === b.dataset.editCust; })); });
      });
      document.querySelectorAll("[data-del-cust]").forEach(function (b) {
        b.addEventListener("click", function () {
          var c = rows.find(function (x) { return x.id === b.dataset.delCust; });
          UI.confirmDialog("Delete customer?", "This will permanently remove " + c.name + " from your CRM.", function () {
            DB.save("customers", rows.filter(function (x) { return x.id !== c.id; }));
            logActivity("Deleted customer " + c.name);
            UI.toast("Customer deleted", "success"); rerender();
          });
        });
      });
    } };
  }

  function custForm(c) {
    UI.openModal({
      title: c ? "Edit customer" : "Add customer",
      body: '<label for="cf-name">Full name</label><input id="cf-name" name="name" required value="' + E(c ? c.name : "") + '">' +
        '<label for="cf-company">Company</label><input id="cf-company" name="company" required value="' + E(c ? c.company : "") + '">' +
        '<label for="cf-email">Email</label><input id="cf-email" name="email" type="email" required value="' + E(c ? c.email : "") + '">' +
        '<label for="cf-phone">Phone</label><input id="cf-phone" name="phone" required value="' + E(c ? c.phone : "") + '">' +
        '<label for="cf-status">Status</label><select id="cf-status" name="status">' +
        ["active", "lead", "archived"].map(function (s) { return '<option' + (c && c.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>",
      onSubmit: function (form) {
        var v = form.name.value.trim();
        if (!v) { UI.formError(form, "name", "Name is required."); return false; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.value)) { UI.formError(form, "email", "Enter a valid email address."); return false; }
        var list = DB.load("customers") || [];
        if (c) {
          Object.assign(list.find(function (x) { return x.id === c.id; }), {
            name: v, company: form.company.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(), status: form.status.value
          });
          logActivity("Updated customer " + v);
        } else {
          list.unshift({ id: DB.uid(), name: v, company: form.company.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(), status: form.status.value });
          logActivity("Added customer " + v);
        }
        DB.save("customers", list); UI.toast("Customer saved", "success"); rerender();
      }
    });
  }

  // ---------- Sales & Invoices ----------
  function sales() {
    var inv = DB.load("invoices") || [];
    var paid = inv.filter(function (i) { return i.status === "paid"; }).reduce(function (s, i) { return s + i.amount; }, 0);
    var open = inv.filter(function (i) { return i.status === "sent" || i.status === "overdue"; }).reduce(function (s, i) { return s + i.amount; }, 0);
    var body = '<div class="kpi-grid">' +
      kpi("Total invoiced", M(inv.reduce(function (s, i) { return s + i.amount; }, 0))) +
      kpi("Collected", M(paid)) +
      kpi("Outstanding", M(open), inv.filter(function (i) { return i.status === "overdue"; }).length + " overdue", "down") +
      "</div>";
    body += '<div class="toolbar"><input type="search" id="inv-q" placeholder="Search invoice or customer…" aria-label="Search invoices" value="' + E(state.salesQuery || "") + '">' +
      '<select id="inv-status" aria-label="Filter by status"><option value="">All statuses</option>' +
      ["draft", "sent", "paid", "overdue"].map(function (s) { return '<option value="' + s + '"' + (state.salesStatus === s ? " selected" : "") + ">" + s + "</option>"; }).join("") +
      '</select><span class="spacer"></span><button type="button" class="btn btn-primary" data-add-inv>+ New invoice</button></div>';
    body += table(["Invoice", "Customer", "Amount", "Issued", "Due", "Status", "Actions"], inv.filter(function (i) {
      var q = (state.salesQuery || "").toLowerCase();
      return (!q || (i.number + " " + i.customer).toLowerCase().indexOf(q) > -1) && (!state.salesStatus || i.status === state.salesStatus);
    }).map(function (i) {
      return "<tr><td><strong>" + E(i.number) + "</strong></td><td>" + E(i.customer) + "</td><td>" + M(i.amount) + "</td><td>" + F(i.issued) + "</td><td>" + F(i.due) + "</td>" +
        '<td><span class="pill ' + E(i.status) + '">' + E(i.status) + "</span></td>" +
        '<td class="row-actions"><label class="visually-hidden" for="st-' + i.id + '">Status</label><select id="st-' + i.id + '" data-set-status="' + i.id + '" style="width:auto;min-height:34px">' +
        ["draft", "sent", "paid", "overdue"].map(function (s) { return "<option" + (i.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>" +
        '<button type="button" class="btn btn-danger btn-sm" data-del-inv="' + i.id + '">Delete</button></td></tr>';
    }).join("") || '<tr><td colspan="7" class="empty">No invoices match your filters.</td></tr>');
    return { html: body, after: function () {
      var q = document.getElementById("inv-q");
      q.addEventListener("input", function () { state.salesQuery = q.value; rerender(); });
      document.getElementById("inv-status").addEventListener("change", function (e) { state.salesStatus = e.target.value; rerender(); });
      document.querySelector("[data-add-inv]").addEventListener("click", function () { invForm(null); });
      document.querySelectorAll("[data-del-inv]").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = inv.find(function (x) { return x.id === b.dataset.delInv; });
          UI.confirmDialog("Delete invoice?", "Remove " + i.number + " (" + M(i.amount) + ")?", function () {
            DB.save("invoices", inv.filter(function (x) { return x.id !== i.id; }));
            logActivity("Deleted invoice " + i.number); UI.toast("Invoice deleted", "success"); rerender();
          });
        });
      });
      document.querySelectorAll("[data-set-status]").forEach(function (s) {
        s.addEventListener("change", function () {
          var i = inv.find(function (x) { return x.id === s.dataset.setStatus; });
          i.status = s.value; DB.save("invoices", inv);
          logActivity("Invoice " + i.number + " marked " + s.value);
          UI.toast(i.number + " marked " + s.value, "success"); rerender();
        });
      });
    } };
  }

  function invForm(i) {
    var cust = DB.load("customers") || [];
    UI.openModal({
      title: i ? "Edit invoice" : "New invoice",
      body: '<label for="if-cust">Customer</label><input id="if-cust" name="customer" list="cust-list" required value="' + E(i ? i.customer : "") + '">' +
        '<datalist id="cust-list">' + cust.map(function (c) { return '<option value="' + E(c.company) + '">'; }).join("") + "</datalist>" +
        '<label for="if-amount">Amount</label><input id="if-amount" name="amount" type="number" min="1" step="1" required value="' + (i ? i.amount : "") + '">' +
        '<label for="if-issued">Issue date</label><input id="if-issued" name="issued" type="date" required value="' + (i ? i.issued : DB.d(0)) + '">' +
        '<label for="if-due">Due date</label><input id="if-due" name="due" type="date" required value="' + (i ? i.due : DB.d(14)) + '">' +
        '<label for="if-status">Status</label><select id="if-status" name="status">' +
        ["draft", "sent", "paid", "overdue"].map(function (s) { return "<option" + (i && i.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>",
      onSubmit: function (form) {
        var amount = Number(form.amount.value);
        if (!form.customer.value.trim()) { UI.formError(form, "customer", "Customer is required."); return false; }
        if (!amount || amount <= 0) { UI.formError(form, "amount", "Enter a positive amount."); return false; }
        var list = DB.load("invoices") || [];
        var data = { customer: form.customer.value.trim(), amount: amount, issued: form.issued.value, due: form.due.value, status: form.status.value };
        if (i) {
          Object.assign(list.find(function (x) { return x.id === i.id; }), data);
          logActivity("Updated invoice " + i.number);
        } else {
          var num = "INV-" + (2047 + list.length);
          list.unshift(Object.assign({ id: DB.uid(), number: num }, data));
          logActivity("Created invoice " + num);
        }
        DB.save("invoices", list); UI.toast("Invoice saved", "success"); rerender();
      }
    });
  }

  // ---------- Inventory ----------
  function inventory() {
    var prod = DB.load("products") || [];
    var value = prod.reduce(function (s, p) { return s + p.price * p.stock; }, 0);
    var low = prod.filter(function (p) { return p.stock <= p.reorder; });
    var body = '<div class="kpi-grid">' +
      kpi("Products", prod.length) + kpi("Stock value", M(value)) +
      kpi("Low stock", low.length, "needs attention", low.length ? "down" : "up") + "</div>";
    body += '<div class="toolbar"><input type="search" id="prod-q" placeholder="Search product or SKU…" aria-label="Search products" value="' + E(state.prodQuery || "") + '">' +
      '<span class="spacer"></span><button type="button" class="btn btn-primary" data-add-prod>+ Add product</button></div>';
    body += table(["Product", "SKU", "Price", "Stock", "Stock status", "Actions"], prod.filter(function (p) {
      var q = (state.prodQuery || "").toLowerCase();
      return !q || (p.name + " " + p.sku).toLowerCase().indexOf(q) > -1;
    }).map(function (p) {
      var isLow = p.stock <= p.reorder;
      return "<tr><td><strong>" + E(p.name) + "</strong></td><td>" + E(p.sku) + "</td><td>" + M(p.price) + "</td><td>" + p.stock + "</td>" +
        '<td><span class="pill ' + (isLow ? "low" : "ok") + '">' + (isLow ? "low · reorder" : "in stock") + "</span></td>" +
        '<td class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-restock="' + p.id + '">+10</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-edit-prod="' + p.id + '">Edit</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-del-prod="' + p.id + '">Delete</button></td></tr>';
    }).join("") || '<tr><td colspan="6" class="empty">No products match your search.</td></tr>');
    return { html: body, after: function () {
      var q = document.getElementById("prod-q");
      q.addEventListener("input", function () { state.prodQuery = q.value; rerender(); });
      document.querySelector("[data-add-prod]").addEventListener("click", function () { prodForm(null); });
      document.querySelectorAll("[data-edit-prod]").forEach(function (b) {
        b.addEventListener("click", function () { prodForm(prod.find(function (p) { return p.id === b.dataset.editProd; })); });
      });
      document.querySelectorAll("[data-restock]").forEach(function (b) {
        b.addEventListener("click", function () {
          var p = prod.find(function (x) { return x.id === b.dataset.restock; });
          p.stock += 10; DB.save("products", prod);
          logActivity("Restocked " + p.name + " (+10)");
          UI.toast("Restocked " + p.name + " — now " + p.stock + " in stock", "success"); rerender();
        });
      });
      document.querySelectorAll("[data-del-prod]").forEach(function (b) {
        b.addEventListener("click", function () {
          var p = prod.find(function (x) { return x.id === b.dataset.delProd; });
          UI.confirmDialog("Delete product?", "Remove " + p.name + " from inventory?", function () {
            DB.save("products", prod.filter(function (x) { return x.id !== p.id; }));
            logActivity("Deleted product " + p.name); UI.toast("Product deleted", "success"); rerender();
          });
        });
      });
    } };
  }

  function prodForm(p) {
    UI.openModal({
      title: p ? "Edit product" : "Add product",
      body: '<label for="pf-name">Product name</label><input id="pf-name" name="name" required value="' + E(p ? p.name : "") + '">' +
        '<label for="pf-sku">SKU</label><input id="pf-sku" name="sku" required value="' + E(p ? p.sku : "") + '">' +
        '<label for="pf-price">Price</label><input id="pf-price" name="price" type="number" min="0" step="1" required value="' + (p ? p.price : "") + '">' +
        '<label for="pf-stock">Stock level</label><input id="pf-stock" name="stock" type="number" min="0" step="1" required value="' + (p ? p.stock : "") + '">' +
        '<label for="pf-reorder">Reorder level</label><input id="pf-reorder" name="reorder" type="number" min="0" step="1" required value="' + (p ? p.reorder : 10) + '">',
      onSubmit: function (form) {
        var stock = Number(form.stock.value), price = Number(form.price.value);
        if (!form.name.value.trim()) { UI.formError(form, "name", "Name is required."); return false; }
        if (isNaN(price) || price < 0) { UI.formError(form, "price", "Enter a valid price."); return false; }
        if (isNaN(stock) || stock < 0) { UI.formError(form, "stock", "Enter a valid stock level."); return false; }
        var list = DB.load("products") || [];
        var data = { name: form.name.value.trim(), sku: form.sku.value.trim() || "SKU-" + Math.floor(Math.random() * 900 + 100), price: price, stock: stock, reorder: Number(form.reorder.value) || 0 };
        if (p) { Object.assign(list.find(function (x) { return x.id === p.id; }), data); logActivity("Updated product " + data.name); }
        else { list.unshift(Object.assign({ id: DB.uid() }, data)); logActivity("Added product " + data.name); }
        DB.save("products", list); UI.toast("Product saved", "success"); rerender();
      }
    });
  }

  window.V1 = { dashboard: dashboard, crm: crm, sales: sales, inventory: inventory, drawRevenueChart: drawRevenueChart, logActivity: logActivity };
})();