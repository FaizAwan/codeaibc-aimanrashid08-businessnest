// BusinessNest — 79 Businesses launcher data + rendering
// NOTE: the visible count is always computed from this array's length.
(function () {
  "use strict";

  var list = [
    { n: "Kiryana Store", c: "Retail", i: "🏪", d: "Daily sales, udhaar khata and stock of grocery items." },
    { n: "Supermarket", c: "Retail", i: "🛒", d: "Departments, billing, suppliers and shelf inventory." },
    { n: "Pharmacy", c: "Health", i: "💊", d: "Medicines, expiry tracking, prescriptions and suppliers." },
    { n: "Restaurant", c: "Food", i: "🍽️", d: "Menu items, table orders, kitchen stock and staff." },
    { n: "Cafe", c: "Food", i: "☕", d: "Beverages, daily takings, supplies and baristas." },
    { n: "Bakery", c: "Food", i: "🥐", d: "Fresh batches, orders, ingredients and deliveries." },
    { n: "Clothing Boutique", c: "Retail", i: "👗", d: "Sizes, seasons, sales and designer collections." },
    { n: "Shoe Store", c: "Retail", i: "👟", d: "Sizes and styles, stock counts and supplier orders." },
    { n: "Jewellery Shop", c: "Retail", i: "💍", d: "Gold rates, pieces, custom orders and invoices." },
    { n: "Mobile Shop", c: "Tech", i: "📱", d: "Handsets, accessories, repairs and IMI records." },
    { n: "Electronics Store", c: "Tech", i: "🔌", d: "Appliances, warranties, deliveries and installations." },
    { n: "Furniture Store", c: "Retail", i: "🛋️", d: "Showroom pieces, custom orders and deliveries." },
    { n: "Hardware Store", c: "Retail", i: "🔧", d: "Tools, building materials and contractor accounts." },
    { n: "Bookstore", c: "Education", i: "📚", d: "Titles, school lists, stationery and publishers." },
    { n: "Toy Store", c: "Retail", i: "🧸", d: "Age groups, brands, gift orders and shelf stock." },
    { n: "Cosmetics Shop", c: "Beauty", i: "💄", d: "Brands, shades, expiry dates and beauty orders." },
    { n: "Salon", c: "Beauty", i: "💈", d: "Appointments, stylists, services and products." },
    { n: "Spa", c: "Beauty", i: "🧖", d: "Therapy bookings, packages, therapists and oils." },
    { n: "Gym", c: "Health", i: "🏋️", d: "Memberships, trainers, classes and equipment." },
    { n: "Clinic", c: "Health", i: "🩺", d: "Patient visits, doctors, prescriptions and fees." },
    { n: "Dental Clinic", c: "Health", i: "🦷", d: "Appointments, treatments, lab work and billing." },
    { n: "Hospital", c: "Health", i: "🏥", d: "Wards, departments, staff rosters and billing." },
    { n: "Veterinary Clinic", c: "Health", i: "🐾", d: "Pets, vaccinations, owners and medicine stock." },
    { n: "School", c: "Education", i: "🏫", d: "Classes, fee challans, teachers and timetables." },
    { n: "College", c: "Education", i: "🎓", d: "Programmes, admissions, faculty and departments." },
    { n: "Academy / Tuition Centre", c: "Education", i: "📝", d: "Batches, students, fee cycles and test results." },
    { n: "Language Institute", c: "Education", i: "🗣️", d: "Courses, levels, enrolments and instructors." },
    { n: "Driving School", c: "Education", i: "🚗", d: "Lessons, instructors, vehicles and test dates." },
    { n: "Hotel", c: "Property", i: "🏨", d: "Rooms, reservations, housekeeping and F&B." },
        { n: "Travel Agency", c: "Services", i: "✈️", d: "Packages, bookings, visas and client files." },
    { n: "Car Rental", c: "Transport", i: "🚙", d: "Fleet, rentals, drivers and maintenance." },
    { n: "Auto Workshop", c: "Transport", i: "🔩", d: "Jobs, spare parts, mechanics and invoices." },
    { n: "Car Dealership", c: "Retail", i: "🚘", d: "Stock cars, test drives, financing and sales." },
    { n: "Petrol Pump", c: "Transport", i: "⛽", d: "Fuel shifts, dip readings, staff and suppliers." },
    { n: "Real Estate Agency", c: "Property", i: "🏷️", d: "Listings, clients, visits and commission deals." },
    { n: "Construction Company", c: "Property", i: "🏗️", d: "Sites, material stock, contractors and billing." },
    { n: "Interior Design Studio", c: "Services", i: "🛠️", d: "Projects, clients, vendors and mood boards." },
    { n: "Wedding Hall", c: "Events", i: "💒", d: "Bookings, dates, catering and decoration deals." },
    { n: "Event Planner", c: "Events", i: "🎉", d: "Events, vendors, budgets and client approvals." },
    { n: "Catering Service", c: "Food", i: "🍲", d: "Orders, menus, staff shifts and ingredient stock." },
    { n: "Photography Studio", c: "Events", i: "📸", d: "Shoots, albums, editors and client deliveries." },
    { n: "Printing Press", c: "Services", i: "🖨️", d: "Print jobs, paper stock, deadlines and invoices." },
    { n: "Tailor", c: "Services", i: "✂️", d: "Measurements, orders, fabric stock and delivery dates." },
    { n: "Laundry", c: "Services", i: "🧺", d: "Orders, pickup routes, chemicals and billing." },
    { n: "Courier Service", c: "Transport", i: "📦", d: "Shipments, riders, routes and delivery status." },
    { n: "Logistics Company", c: "Transport", i: "🚚", d: "Fleet, consignments, drivers and route costs." },
    { n: "Warehouse", c: "Industry", i: "🏭", d: "Pallets, clients, inbound/outbound and space." },
    { n: "Dairy Farm", c: "Agriculture", i: "🐄", d: "Milk yield, cattle, feed stock and buyers." },
    { n: "Poultry Farm", c: "Agriculture", i: "🐓", d: "Flocks, feed, mortality logs and farm sales." },
    { n: "Agriculture / Fertilizer Shop", c: "Agriculture", i: "🌾", d: "Seeds, fertilizers, seasons and farmer accounts." },
    { n: "Nursery / Garden Centre", c: "Agriculture", i: "🌱", d: "Plants, pots, seasonal stock and deliveries." },
    { n: "Pet Shop", c: "Retail", i: "🐕", d: "Animals, pet food, accessories and care records." },
    { n: "Optical Store", c: "Retail", i: "👓", d: "Frames, lens prescriptions and supplier orders." },
    { n: "Watch Shop", c: "Retail", i: "⌚", d: "Brands, repairs, batteries and showcase stock." },
    { n: "Sports Store", c: "Retail", i: "🏏", d: "Gear, sizes, team orders and seasonal stock." },
    { n: "Music Store", c: "Retail", i: "🎸", d: "Instruments, accessories, lessons and repairs." },
    { n: "Art Gallery", c: "Services", i: "🖼️", d: "Artworks, artists, exhibitions and sales." },
    { n: "Law Firm", c: "Finance", i: "⚖️", d: "Cases, clients, hearings and fee agreements." },
    { n: "Accounting Firm", c: "Finance", i: "🧾", d: "Clients, filings, deadlines and engagement fees." },
        { n: "Software House", c: "Tech", i: "🖥️", d: "Projects, releases, developers and milestones." },
    { n: "Digital Marketing Agency", c: "Tech", i: "📈", d: "Campaigns, ad spend, clients and retainers." },
    { n: "Web Design Studio", c: "Tech", i: "🎨", d: "Design projects, revisions, hosting and invoices." },
    { n: "E-commerce Store", c: "Tech", i: "🛍️", d: "Catalogue, orders, returns and couriers." },
    { n: "Wholesale Distributor", c: "Industry", i: "📊", d: "Bulk stock, retailers, credit terms and routes." },
    { n: "Import / Export Company", c: "Industry", i: "🚢", d: "Containers, LCs, shipments and customs costs." },
    { n: "Manufacturing Unit", c: "Industry", i: "⚙️", d: "Production runs, raw materials and output." },
    { n: "Textile Mill", c: "Industry", i: "🧵", d: "Looms, yarn stock, dye lots and buyer orders." },
    { n: "Flour Mill", c: "Industry", i: "🌀", d: "Wheat intake, grinding batches and chakki sales." },
    { n: "Rice Mill", c: "Industry", i: "🍚", d: "Paddy intake, husking runs and brand sales." },
    { n: "Cold Storage", c: "Industry", i: "❄️", d: "Chambers, client crates, power and rent bills." },
    { n: "Ice Factory", c: "Industry", i: "🧊", d: "Daily production, blocks, deliveries and sales." },
    { n: "Water Plant", c: "Industry", i: "💧", d: "Bottling runs, deliveries, cans and deposits." },
    { n: "Solar Company", c: "Tech", i: "☀️", d: "Installations, panels, site surveys and warranties." },
    { n: "Security Company", c: "Services", i: "🛡️", d: "Guards, posts, shifts and client contracts." },
    { n: "Cleaning Service", c: "Services", i: "🧹", d: "Jobs, crews, supplies and recurring contracts." },
    { n: "Pest Control", c: "Services", i: "🐜", d: "Treatments, chemicals, follow-ups and invoices." },
    { n: "Plumbing Service", c: "Services", i: "🚿", d: "Call-outs, fittings, plumbers and job billing." },
    { n: "Electrician Service", c: "Services", i: "⚡", d: "Jobs, wiring stock, electricians and invoices." },
    { n: "AC Repair Service", c: "Services", i: "🌬️", d: "Service calls, gas refills, units and technicians." }
  ];

  var CATS = ["All", "Retail", "Food", "Health", "Education", "Services", "Transport", "Property", "Beauty", "Tech", "Agriculture", "Finance", "Industry", "Events"];
  var st = { q: "", cat: "All" };
  var onLaunch = null;

  function filtered() {
    var q = st.q.toLowerCase();
    return list.filter(function (b) {
      return (st.cat === "All" || b.c === st.cat) &&
        (!q || (b.n + " " + b.c + " " + b.d).toLowerCase().indexOf(q) > -1);
    });
  }

  function render() {
    var grid = document.getElementById("biz-grid");
    var rows = filtered();
    document.getElementById("biz-count").textContent =
      rows.length + " of " + list.length + " businesses shown";
    grid.innerHTML = rows.map(function (b) {
      var idx = list.indexOf(b);
      return '<article class="biz-card">' +
        '<span class="biz-ico" aria-hidden="true">' + b.i + "</span>" +
        "<h3>" + b.n + "</h3>" +
        '<span class="pill cat">' + b.c + "</span>" +
        "<p>" + b.d + "</p>" +
        '<button type="button" class="btn btn-gold btn-sm" data-launch="' + idx + '">Launch</button>' +
        "</article>";
    }).join("") || '<p class="empty" style="grid-column:1/-1">No businesses match your search — try another word or category.</p>';
  }

  function init(launchCb) {
    onLaunch = launchCb;
    var chips = document.getElementById("biz-chips");
    chips.innerHTML = CATS.map(function (c) {
      return '<button type="button" class="chip' + (c === "All" ? " active" : "") + '" data-cat="' + c + '">' + c + "</button>";
    }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      st.cat = b.dataset.cat;
      chips.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("active", x === b); });
      render();
    });
    document.getElementById("biz-q").addEventListener("input", function (e) {
      st.q = e.target.value; render();
    });
    document.getElementById("biz-grid").addEventListener("click", function (e) {
      var b = e.target.closest("[data-launch]");
      if (b && onLaunch) onLaunch(list[Number(b.dataset.launch)]);
    });
    render();
  }

  window.BN79 = { list: list, init: init };
})();