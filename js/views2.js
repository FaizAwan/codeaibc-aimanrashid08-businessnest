// BusinessNest — views part 2: Projects, Team, Calendar, Analytics, Settings
(function () {
  "use strict";
  var E = UI.esc, M = UI.money, F = UI.fmtDate;

  // ---------- Projects & Tasks ----------
  function projects() {
    var projs = DB.load("projects") || [], tasks = DB.load("tasks") || [];
    var cols = ["todo", "doing", "done"], labels = { todo: "To-do", doing: "In progress", done: "Done" };
    var body = '<div class="project-cards">' + projs.map(function (p) {
      var t = tasks.filter(function (x) { return x.projectId === p.id; });
      var done = t.filter(function (x) { return x.status === "done"; }).length;
      var pct = t.length ? Math.round(done / t.length * 100) : 0;
      return '<div class="panel"><h3 style="margin:0 0 .2rem">' + E(p.name) + "</h3><small>" + E(p.client) + " · due " + F(p.due) + "</small>" +
        '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + E(p.name) + ' progress"><i style="width:' + pct + '%"></i></div>' +
        "<small>" + done + " of " + t.length + " tasks complete (" + pct + "%)</small>" +
        '<div class="row-actions" style="margin-top:.7rem"><button type="button" class="btn btn-ghost btn-sm" data-add-task="' + p.id + '">+ Add task</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-del-proj="' + p.id + '">Delete</button></div></div>';
    }).join("") + '</div><div class="panel" style="margin-bottom:1rem"><button type="button" class="btn btn-primary" data-add-proj>+ New project</button></div>';
    body += '<div class="kanban">' + cols.map(function (c) {
      return '<div class="kanban-col"><h3>' + labels[c] + " · " + tasks.filter(function (t) { return t.status === c; }).length + "</h3><ul>" +
        tasks.filter(function (t) { return t.status === c; }).map(function (t) {
          var proj = projs.find(function (p) { return p.id === t.projectId; });
          return "<li><strong>" + E(t.title) + "</strong><small>" + E(proj ? proj.name : "") + "</small>" +
            '<div class="row-actions">' +
            (c !== "todo" ? '<button type="button" class="btn btn-ghost btn-sm" data-move="' + t.id + '" data-to="' + (c === "done" ? "doing" : "todo") + '" aria-label="Move left">←</button>' : "") +
            (c !== "done" ? '<button type="button" class="btn btn-ghost btn-sm" data-move="' + t.id + '" data-to="' + (c === "todo" ? "doing" : "done") + '" aria-label="Move right">→</button>' : "") +
            '<button type="button" class="btn btn-danger btn-sm" data-del-task="' + t.id + '">✕</button></div></li>';
        }).join("") + "</ul></div>";
    }).join("") + "</div>";
    return { html: body, after: function () {
      document.querySelector("[data-add-proj]").addEventListener("click", function () { projForm(null); });
      document.querySelectorAll("[data-add-task]").forEach(function (b) {
        b.addEventListener("click", function () { taskForm(b.dataset.addTask); });
      });
      document.querySelectorAll("[data-del-proj]").forEach(function (b) {
        b.addEventListener("click", function () {
          var p = projs.find(function (x) { return x.id === b.dataset.delProj; });
          UI.confirmDialog("Delete project?", "This also removes its tasks.", function () {
            DB.save("projects", projs.filter(function (x) { return x.id !== p.id; }));
            DB.save("tasks", tasks.filter(function (t) { return t.projectId !== p.id; }));
            UI.toast("Project deleted", "success"); rerender();
          });
        });
      });
      document.querySelectorAll("[data-del-task]").forEach(function (b) {
        b.addEventListener("click", function () {
          var t = tasks.find(function (x) { return x.id === b.dataset.delTask; });
          DB.save("tasks", tasks.filter(function (x) { return x.id !== t.id; }));
          UI.toast("Task removed", "success"); rerender();
        });
      });
      document.querySelectorAll("[data-move]").forEach(function (b) {
        b.addEventListener("click", function () {
          var t = tasks.find(function (x) { return x.id === b.dataset.move; });
          t.status = b.dataset.to; DB.save("tasks", tasks);
          UI.toast("Moved to " + labels[t.status], "success"); rerender();
        });
      });
    } };
  }

  function projForm() {
    UI.openModal({
      title: "New project",
      body: '<label for="pj-name">Project name</label><input id="pj-name" name="name" required>' +
        '<label for="pj-client">Client</label><input id="pj-client" name="client" required>' +
        '<label for="pj-due">Due date</label><input id="pj-due" name="due" type="date" required value="' + DB.d(30) + '">',
      onSubmit: function (form) {
        if (!form.name.value.trim()) { UI.formError(form, "name", "Name is required."); return false; }
        var list = DB.load("projects") || [];
        list.unshift({ id: DB.uid(), name: form.name.value.trim(), client: form.client.value.trim(), due: form.due.value, progress: 0 });
        DB.save("projects", list); UI.toast("Project created", "success"); rerender();
      }
    });
  }

  function taskForm(projectId) {
    UI.openModal({
      title: "New task",
      body: '<label for="tk-title">Task title</label><input id="tk-title" name="title" required>' +
        '<label for="tk-status">Start in</label><select id="tk-status" name="status"><option value="todo">To-do</option><option value="doing">In progress</option></select>',
      onSubmit: function (form) {
        if (!form.title.value.trim()) { UI.formError(form, "title", "Title is required."); return false; }
        var list = DB.load("tasks") || [];
        list.unshift({ id: DB.uid(), projectId: projectId, title: form.title.value.trim(), status: form.status.value });
        DB.save("tasks", list); UI.toast("Task added", "success"); rerender();
      }
    });
  }

  // ---------- Team / HR ----------
  function team() {
    var emp = DB.load("employees") || [];
    var depts = {};
    emp.forEach(function (e) { depts[e.dept] = (depts[e.dept] || 0) + 1; });
    var body = '<div class="kpi-grid"><div class="kpi"><small>Team size</small><strong>' + emp.length + "</strong></div>" +
      '<div class="kpi"><small>Departments</small><strong>' + Object.keys(depts).length + "</strong></div>" +
      '<div class="kpi"><small>Recent hires</small><strong>' + emp.filter(function (e) { return new Date(e.started) > new Date(Date.now() - 200 * 864e5); }).length + "</strong></div></div>";
    body += '<div class="toolbar"><input type="search" id="emp-q" placeholder="Search name, role, department…" aria-label="Search employees" value="' + E(state.empQuery || "") + '">' +
      '<span class="spacer"></span><button type="button" class="btn btn-primary" data-add-emp>+ Add employee</button></div>';
    body += '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Email</th><th>Started</th><th>Actions</th></tr></thead><tbody>' +
      (emp.filter(function (e) {
        var q = (state.empQuery || "").toLowerCase();
        return !q || (e.name + " " + e.role + " " + e.dept).toLowerCase().indexOf(q) > -1;
      }).map(function (e) {
        return "<tr><td><strong>" + E(e.name) + "</strong></td><td>" + E(e.role) + "</td><td><span class=\"pill sent\">" + E(e.dept) + "</span></td><td>" + E(e.email) + "</td><td>" + F(e.started) + "</td>" +
          '<td class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-edit-emp="' + e.id + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-emp="' + e.id + '">Delete</button></td></tr>';
      }).join("") || '<tr><td colspan="6" class="empty">No employees match your search.</td></tr>') + "</tbody></table></div>";
    return { html: body, after: function () {
      var q = document.getElementById("emp-q");
      q.addEventListener("input", function () { state.empQuery = q.value; rerender(); });
      document.querySelector("[data-add-emp]").addEventListener("click", function () { empForm(null); });
      document.querySelectorAll("[data-edit-emp]").forEach(function (b) {
        b.addEventListener("click", function () { empForm(emp.find(function (e) { return e.id === b.dataset.editEmp; })); });
      });
      document.querySelectorAll("[data-del-emp]").forEach(function (b) {
        b.addEventListener("click", function () {
          var e = emp.find(function (x) { return x.id === b.dataset.delEmp; });
          UI.confirmDialog("Remove employee?", "This will remove " + e.name + " from your team directory.", function () {
            DB.save("employees", emp.filter(function (x) { return x.id !== e.id; }));
            UI.toast("Employee removed", "success"); rerender();
          });
        });
      });
    } };
  }

  function empForm(e) {
    UI.openModal({
      title: e ? "Edit employee" : "Add employee",
      body: '<label for="ef-name">Full name</label><input id="ef-name" name="name" required value="' + E(e ? e.name : "") + '">' +
        '<label for="ef-role">Role</label><input id="ef-role" name="role" required value="' + E(e ? e.role : "") + '">' +
        '<label for="ef-dept">Department</label><input id="ef-dept" name="dept" required value="' + E(e ? e.dept : "") + '">' +
        '<label for="ef-email">Email</label><input id="ef-email" name="email" type="email" required value="' + E(e ? e.email : "") + '">' +
        '<label for="ef-start">Start date</label><input id="ef-start" name="started" type="date" required value="' + (e ? e.started : DB.d(0)) + '">',
      onSubmit: function (form) {
        if (!form.name.value.trim()) { UI.formError(form, "name", "Name is required."); return false; }
        var list = DB.load("employees") || [];
        var data = { name: form.name.value.trim(), role: form.role.value.trim(), dept: form.dept.value.trim(), email: form.email.value.trim(), started: form.started.value };
        if (e) { Object.assign(list.find(function (x) { return x.id === e.id; }), data); }
        else { list.unshift(Object.assign({ id: DB.uid() }, data)); }
        DB.save("employees", list); UI.toast("Employee saved", "success"); rerender();
      }
    });
  }

  // ---------- Calendar ----------
  function calendar() {
    var now = state.calDate ? new Date(state.calDate) : new Date();
    var y = now.getFullYear(), m = now.getMonth();
    var events = DB.load("events") || [];
    var first = new Date(y, m, 1), start = (first.getDay() + 6) % 7; // Monday-first
    var days = new Date(y, m + 1, 0).getDate();
    var todayIso = new Date().toISOString().slice(0, 10);
    var html = '<div class="cal-head"><button type="button" class="btn btn-ghost" id="cal-prev" aria-label="Previous month">‹</button>' +
      '<h2>' + now.toLocaleDateString("en", { month: "long", year: "numeric" }) + "</h2>" +
      '<button type="button" class="btn btn-ghost" id="cal-next" aria-label="Next month">›</button>' +
      '<span class="spacer"></span><button type="button" class="btn btn-primary" id="cal-add">+ Add event</button></div>';
    html += '<div class="cal-grid" role="grid" aria-label="Month calendar">';
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(function (dow) { html += '<div class="dow" role="columnheader">' + dow + "</div>"; });
    for (var i = 0; i < start; i++) html += '<div class="cal-day dim" role="gridcell" aria-hidden="true"></div>';
    for (var d = 1; d <= days; d++) {
      var iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
      var evs = events.filter(function (e) { return e.date === iso; });
      html += '<button type="button" class="cal-day' + (iso === todayIso ? " today" : "") + '" data-day="' + iso + '" aria-label="' + iso + (evs.length ? ", " + evs.length + " events" : "") + '">' + d +
        evs.map(function (e) { return '<span class="ev ' + E(e.type) + '">' + E(e.title) + "</span>"; }).join("") + "</button>";
    }
    html += "</div>";
    var upcoming = events.filter(function (e) { return e.date >= todayIso; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 6);
    html += '<div class="panel" style="margin-top:1.2rem"><h2>Upcoming events</h2>' +
      (upcoming.length ? "<ul>" : '<p class="empty">No upcoming events — click any day to add one.</p>') +
      upcoming.map(function (e) {
        return '<li style="display:flex;justify-content:space-between;gap:1rem;padding:.45rem 0;border-bottom:1px solid var(--border)"><span><strong>' + E(e.title) + "</strong> <span class=\"pill " + (e.type === "deadline" ? "overdue" : "sent") + '">' + E(e.type) + "</span></span>" +
          '<span style="display:flex;gap:.6rem;align-items:center"><small>' + F(e.date) + '</small><button type="button" class="btn btn-danger btn-sm" data-del-ev="' + e.id + '">✕</button></span></li>';
      }).join("") + (upcoming.length ? "</ul>" : "") + "</div>";
    return { html: html, after: function () {
      document.getElementById("cal-prev").addEventListener("click", function () { state.calDate = new Date(y, m - 1, 1).toISOString(); rerender(); });
      document.getElementById("cal-next").addEventListener("click", function () { state.calDate = new Date(y, m + 1, 1).toISOString(); rerender(); });
      document.getElementById("cal-add").addEventListener("click", function () { eventForm(todayIso); });
      document.querySelectorAll("[data-day]").forEach(function (b) {
        b.addEventListener("click", function () { eventForm(b.dataset.day); });
      });
      document.querySelectorAll("[data-del-ev]").forEach(function (b) {
        b.addEventListener("click", function () {
          DB.save("events", events.filter(function (e) { return e.id !== b.dataset.delEv; }));
          UI.toast("Event removed", "success"); rerender();
        });
      });
    } };
  }

  function eventForm(dateIso) {
    UI.openModal({
      title: "Add event",
      body: '<label for="ev-title">Event title</label><input id="ev-title" name="title" required>' +
        '<label for="ev-date">Date</label><input id="ev-date" name="date" type="date" required value="' + dateIso + '">' +
        '<label for="ev-type">Type</label><select id="ev-type" name="type"><option value="meeting">Meeting</option><option value="deadline">Deadline</option></select>',
      onSubmit: function (form) {
        if (!form.title.value.trim()) { UI.formError(form, "title", "Title is required."); return false; }
        var list = DB.load("events") || [];
        list.unshift({ id: DB.uid(), title: form.title.value.trim(), date: form.date.value, type: form.type.value });
        DB.save("events", list); UI.toast("Event added", "success"); state.calDate = new Date(form.date.value + "T00:00:00").toISOString(); rerender();
      }
    });
  }

  // ---------- Analytics ----------
  function analytics() {
    var inv = DB.load("invoices") || [], tasks = DB.load("tasks") || [], emp = DB.load("employees") || [];
    var byStatus = {};
    ["draft", "sent", "paid", "overdue"].forEach(function (s) { byStatus[s] = inv.filter(function (i) { return i.status === s; }).length; });
    var byDept = {};
    emp.forEach(function (e) { byDept[e.dept] = (byDept[e.dept] || 0) + 1; });
    var html = '<div class="kpi-grid">' +
      '<div class="kpi"><small>Avg invoice</small><strong>' + M(inv.length ? Math.round(inv.reduce(function (s, i) { return s + i.amount; }, 0) / inv.length) : 0) + "</strong></div>" +
      '<div class="kpi"><small>Collection rate</small><strong>' + (inv.length ? Math.round(inv.filter(function (i) { return i.status === "paid"; }).length / inv.length * 100) : 0) + "%</strong></div>" +
      '<div class="kpi"><small>Task completion</small><strong>' + (tasks.length ? Math.round(tasks.filter(function (t) { return t.status === "done"; }).length / tasks.length * 100) : 0) + "%</strong></div>" +
      '<div class="kpi"><small>Employees</small><strong>' + emp.length + "</strong></div></div>";
    html += '<div class="two-col"><div class="panel"><h2>Revenue trend (6 months)</h2><div class="chart-wrap"><canvas id="an-rev" aria-label="Revenue trend chart" role="img"></canvas></div></div>' +
      '<div class="panel"><h2>Invoice status mix</h2><div class="chart-wrap"><canvas id="an-status" aria-label="Invoice status chart" role="img"></canvas></div></div></div>';
    html += '<div class="two-col"><div class="panel"><h2>Task board load</h2><div class="chart-wrap"><canvas id="an-tasks" aria-label="Tasks by status chart" role="img"></canvas></div></div>' +
      '<div class="panel"><h2>People per department</h2><div class="chart-wrap"><canvas id="an-dept" aria-label="Employees per department chart" role="img"></canvas></div></div></div>';
    return { html: html, after: function () {
      if (typeof Chart === "undefined") return;
      V1.drawRevenueChart("an-rev");
      new Chart(document.getElementById("an-status"), {
        type: "doughnut",
        data: { labels: Object.keys(byStatus), datasets: [{ data: Object.values(byStatus), backgroundColor: ["#94a3b8", "#4f46e5", "#0e9f6e", "#dc2626"] }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }
      });
      new Chart(document.getElementById("an-tasks"), {
        type: "bar",
        data: { labels: ["To-do", "In progress", "Done"], datasets: [{ label: "Tasks", data: ["todo", "doing", "done"].map(function (s) { return tasks.filter(function (t) { return t.status === s; }).length; }), backgroundColor: "#4f46e5" }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
      });
      new Chart(document.getElementById("an-dept"), {
        type: "bar",
        data: { labels: Object.keys(byDept), datasets: [{ label: "People", data: Object.values(byDept), backgroundColor: "#0e9f6e" }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, indexAxis: "y" }
      });
    } };
  }

  // ---------- Settings ----------
  function settings() {
    var s = DB.load("settings") || {};
    var u = DB.load("user") || {};
    var row = function (id, label, desc, checked) {
      return '<div class="toggle-row"><div><label for="' + id + '" style="margin:0">' + E(label) + '</label><p style="margin:0;color:var(--muted);font-size:.88rem">' + E(desc) + "</p></div>" +
        '<span class="switch"><input type="checkbox" id="' + id + '"' + (checked ? " checked" : "") + '><i aria-hidden="true"></i></span></div>';
    };
    var html = '<div class="two-col"><div class="panel"><h2>Preferences</h2>' +
      row("set-dark", "Dark theme", "Switch the whole suite to dark mode.", s.dark) +
      row("set-compact", "Compact layout", "Tighter spacing for smaller screens.", s.compact) +
      row("set-alerts", "Stock alerts", "Show low-stock alerts on the dashboard.", s.emailAlerts) +
      row("set-digest", "Weekly digest", "Include a weekly summary in the dashboard.", s.weeklyDigest) +
      "</div>";
    html += '<div class="panel"><h2>Your profile</h2>' +
      '<label for="set-name">Display name</label><input id="set-name" name="name" value="' + E(u.name || "") + '">' +
      '<label for="set-email">Email</label><input id="set-email" name="email" type="email" value="' + E(u.email || "") + '">' +
      '<label for="set-currency">Currency</label><select id="set-currency" name="currency">' +
      ["USD", "EUR", "GBP", "INR"].map(function (c) { return "<option" + (s.currency === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select>" +
      '<div class="row-actions" style="margin-top:1.2rem"><button type="button" class="btn btn-primary" id="save-profile">Save profile</button>' +
      '<button type="button" class="btn btn-danger" id="reset-data">Reset demo data</button></div>' +
      '<p style="color:var(--muted);font-size:.85rem;margin-top:.8rem">Data is stored only in this browser (localStorage). Resetting restores the original demo data.</p></div></div>';
    return { html: html, after: function () {
      var apply = function (key, checked, msg) {
        var s = DB.load("settings") || {}; s[key] = checked; DB.save("settings", s);
        if (msg) UI.toast(msg, "success");
      };
      document.getElementById("set-dark").addEventListener("change", function (e) {
        apply("dark", e.target.checked, "Dark theme " + (e.target.checked ? "on" : "off")); document.body.classList.toggle("dark", e.target.checked);
      });
      document.getElementById("set-compact").addEventListener("change", function (e) { apply("compact", e.target.checked, "Compact layout " + (e.target.checked ? "on" : "off")); });
      document.getElementById("set-alerts").addEventListener("change", function (e) { apply("emailAlerts", e.target.checked, "Stock alerts " + (e.target.checked ? "on" : "off")); });
      document.getElementById("set-digest").addEventListener("change", function (e) { apply("weeklyDigest", e.target.checked, "Weekly digest " + (e.target.checked ? "on" : "off")); });
      document.getElementById("save-profile").addEventListener("click", function () {
        var name = document.getElementById("set-name").value.trim();
        DB.save("user", { name: name || "BusinessNest user", email: document.getElementById("set-email").value.trim() });
        var s = DB.load("settings") || {}; s.currency = document.getElementById("set-currency").value; DB.save("settings", s);
        document.getElementById("user-name").textContent = name || "BusinessNest user";
        document.getElementById("user-avatar").textContent = (name || "B").charAt(0).toUpperCase();
        UI.toast("Profile saved", "success");
      });
      document.getElementById("reset-data").addEventListener("click", function () {
        UI.confirmDialog("Reset demo data?", "All your changes will be replaced with the original demo data.", function () {
          DB.resetAll(); DB.seed();
          var s = DB.load("settings") || {}; document.body.classList.toggle("dark", !!s.dark);
          UI.toast("Demo data restored", "success"); rerender();
        });
      });
    } };
  }

  window.V2 = { projects: projects, team: team, calendar: calendar, analytics: analytics, settings: settings };
})();