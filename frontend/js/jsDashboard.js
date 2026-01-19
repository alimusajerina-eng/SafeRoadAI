// ----------------------
// Variet globale për të ruajtur të dhënat
// ----------------------
let units = [];     // Lista e njësive (polic, ambulancë, zjarrfikës, tow)
let incidents = []; // Lista e incidenteve
let reports = [];   // Lista e raporteve
let repairs = [];   // Lista e riparimeve

// ----------------------
// Ngarko të gjitha të dhënat për dashboard nga API
// ----------------------
async function loadDashboardData() {
  try {
    // Ngarko incidentet nga API
    const incidentsData = await apiRequest("/api/incidents");
    incidents = incidentsData.incidents || [];

    // Ngarko raportet nga API
    const reportsData = await apiRequest("/api/reports");
    reports = reportsData.data || [];

    // Ngarko riparimet nga API
    const repairsData = await apiRequest("/api/repairs");
    repairs = repairsData.data || [];

    // Njësitë e demo-s (të vendosura për shembull)
    units = [
      { id: "UNIT-000", type: "Police", label: "Police - Sector 3", status: "Available", icon: "" },
      { id: "UNIT-001", type: "Ambulance", label: "Ambulance - Main", status: "On call", icon: "" },
      { id: "UNIT-002", type: "Tow", label: "Tow - East", status: "Available", icon: "" },
      { id: "UNIT-003", type: "Fire", label: "Fire - Station 1", status: "Responding", icon: "" },
    ];

    // Përditëso ikonën e njoftimeve
    updateNotificationBadge();

    // Rendero të gjitha seksionet
    renderUnits();
    renderIncidents();
    renderReports();
    renderRepairs();
    updateStats();
  } catch (error) {
    console.error("Gabim gjatë ngarkimit të të dhënave:", error);
  }
}

// ----------------------
// Përditëso statistikat e dashboard
// ----------------------
function updateStats() {
  const totalIncidents = incidents.length;

  // Incidente aktive = reported, under-investigation, in-progress
  const activeIncidents = incidents.filter(
    (i) =>
      i.status === "reported" ||
      i.status === "under-investigation" ||
      i.status === "in-progress"
  ).length;

  // Incidente të zgjidhura
  const resolvedIncidents = incidents.filter((i) => i.status === "resolved").length;

  // Raporte të papërfunduara
  const pendingReports = reports.filter((r) => r.status === "pending").length;

  // Përditëso DOM-in nëse elementet ekzistojnë
  const statTotal = document.getElementById("statTotal");
  const statActive = document.getElementById("statActive");
  const statResolved = document.getElementById("statResolved");
  const statPending = document.getElementById("statPending");

  if (statTotal) statTotal.textContent = totalIncidents;
  if (statActive) statActive.textContent = activeIncidents;
  if (statResolved) statResolved.textContent = resolvedIncidents;
  if (statPending) statPending.textContent = pendingReports;
}

// ----------------------
// Rendero njësitë
// ----------------------
function renderUnits() {
  const el = document.getElementById("unitsList");
  if (!el) return;
  el.innerHTML = "";

  // Loop për çdo njësinë dhe krijo HTML
  units.forEach((u) => {
    const div = document.createElement("div");
    div.className = "unit";
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.alignItems = "center";
    div.style.marginBottom = "16px";

    div.innerHTML = `
      <div class="meta" style="display: flex; flex-direction: column; gap: 4px; margin-right: 20px;">
        <div style="font-weight:700">${u.id}</div>
        <div class="small">${u.label}</div>
        <div class="small" style="color: var(--text-secondary);">${u.status}</div>
      </div>
      <div class="controls" style="display: flex; flex-direction: row; gap: 6px;">
        <button class="small-btn" onclick="messageUnit('${u.id}')" style="padding: 4px 8px; font-size: 12px;">Msg</button>
        <button class="small-btn" onclick="assignUnit('${u.id}')" style="padding: 4px 8px; font-size: 12px;">Assign</button>
        <button class="danger-btn" onclick="toggleResolve('${u.id}')" style="padding: 4px 8px; font-size: 12px;">Toggle</button>
      </div>
    `;
    el.appendChild(div);
  });
}

// ----------------------
// Rendero tabelën e incidenteve
// ----------------------
function renderIncidents(filterSeverity = "all") {
  const tbody = document.getElementById("incTable");
  if (!tbody) return;
  tbody.innerHTML = "";

  // Normalize filter value to lowercase for consistent comparisons
  const sevFilter = (filterSeverity || "all").toString().toLowerCase();

  // Filtrimi sipas severity (compare lowercase values)
  const list = incidents.filter((i) => {
    if (sevFilter === "all") return true;
    const s = (i.severity || "").toString().toLowerCase();
    return s === sevFilter;
  });

  // Krijo rreshta tabelë
  list.forEach((i) => {
    const tr = document.createElement("tr");
    const location = i.location?.address || "Unknown";
    const time = new Date(i.createdAt).toLocaleString();
    const s = (i.severity || "").toString().toLowerCase();

    tr.innerHTML = `
      <td>${i._id}</td>
      <td>${i.type}</td>
      <td>${location}</td>
      <td style="font-weight:700;color:${
        s === "critical"
          ? "var(--danger)"
          : s === "high"
          ? "var(--warn)"
          : s === "medium"
          ? "var(--ok)"
          : "var(--muted)"
      }">${i.severity}</td>
      <td>${i.status}</td>
      <td>-</td>
      <td>${time}</td>
      <td>
        <button class="filter" onclick="viewIncident('${i._id}')">View</button>
        <button class="filter" onclick="resolveIncident('${i._id}')">Resolve</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Përditëso count e incidenteve aktive
  const activeCount = incidents.filter(
    (x) => x.status !== "resolved" && x.status !== "closed"
  ).length;
  const activeEl = document.getElementById("activeInc");
  if (activeEl) activeEl.textContent = activeCount;

  // Përditëso count e incidenteve me prioritet të lartë
  const highPriEl = document.getElementById("highPri");
  if (highPriEl)
    highPriEl.textContent = incidents.filter((x) => {
      const xs = (x.severity || "").toString().toLowerCase();
      return xs === "critical" || xs === "high";
    }).length;
}

// Hook for the severity dropdown in dashboard.html
function applyFilter() {
  const sel = document.getElementById("severityFilter");
  if (!sel) return;
  renderIncidents(sel.value);
}

// ----------------------
// Rendero tabelën e raporteve
// ----------------------
function renderReports() {
  const tbody = document.getElementById("reportsTable");
  if (!tbody) return;
  tbody.innerHTML = "";

  reports.forEach((r) => {
    const tr = document.createElement("tr");
    const location = r.location?.address || "Unknown";
    const time = new Date(r.createdAt).toLocaleString();

    tr.innerHTML = `
      <td>${r._id}</td>
      <td>${r.title}</td>
      <td>${location}</td>
      <td>${r.type}</td>
      <td>${r.status}</td>
      <td>${time}</td>
      <td>
        <button class="filter" onclick="viewReport('${r._id}')">View</button>
        <button class="filter" onclick="verifyReport('${r._id}')">Verify</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ----------------------
// Rendero tabelën e riparimeve
// ----------------------
function renderRepairs() {
  const tbody = document.getElementById("repairsTable");
  if (!tbody) return;
  tbody.innerHTML = "";

  repairs.forEach((r) => {
    const tr = document.createElement("tr");
    const location = r.location?.address || "Unknown";
    const time = new Date(r.createdAt).toLocaleString();

    tr.innerHTML = `
      <td>${r._id}</td>
      <td>${r.title}</td>
      <td>${location}</td>
      <td>${r.status}</td>
      <td>${r.priority}</td>
      <td>${time}</td>
      <td>
        <button class="filter" onclick="viewRepair('${r._id}')">View</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ----------------------
// Funksione të vogla demo / interaktivitet
// ----------------------
function addDemoIncident() {
  const id = "INC-" + Math.floor(Math.random() * 900 + 100);
  const types = ["Traffic", "Medical", "Fire", "Robbery", "Collision"];
  const locs = ["5th Ave", "Oak St", "Highway 20", "Downtown", "River Park"];
  const sev = ["Low", "Medium", "High", "Critical"];

  const newInc = {
    id,
    type: types[Math.floor(Math.random() * types.length)],
    loc: locs[Math.floor(Math.random() * locs.length)],
    severity: sev[Math.floor(Math.random() * sev.length)],
    status: "New",
    unit: "-",
    time: "just now",
  };

  incidents.unshift(newInc);
  renderIncidents(document.getElementById("severityFilter").value);
}

// ----------------------
// Funksione për shfaqje / zgjidhje
// ----------------------
function viewIncident(id) {
  const inc = incidents.find((i) => i._id === id);
  if (!inc) return;
  alert(
    `${inc._id} — ${inc.title}\nPërshkrimi: ${inc.description}\nLokacioni: ${inc.location?.address || "Unknown"}\nSeverity: ${inc.severity}\nStatusi: ${inc.status}`
  );
}

async function resolveIncident(id) {
  try {
    await apiRequest(`/api/incidents/${id}`, { method: "PUT", body: { status: "resolved" } });
    await loadDashboardData(); // Rifresko dashboard
  } catch (error) {
    console.error("Gabim gjatë zgjidhjes së incidentit:", error);
    alert("Nuk mund të zgjidhet incidenti");
  }
}

function viewReport(id) {
  const rep = reports.find((r) => r._id === id);
  if (!rep) return;
  alert(
    `${rep._id} — ${rep.title}\nPërshkrimi: ${rep.description}\nLokacioni: ${rep.location?.address || "Unknown"}\nTipi: ${rep.type}\nStatusi: ${rep.status}`
  );
}

async function verifyReport(id) {
  try {
    await apiRequest(`/api/reports/${id}`, { method: "PUT", body: { status: "resolved", isVerified: true } });
    await loadDashboardData();
  } catch (error) {
    console.error("Gabim gjatë verifikimit të raportit:", error);
    alert("Nuk mund të verifikohet raporti");
  }
}

function viewRepair(id) {
  const rep = repairs.find((r) => r._id === id);
  if (!rep) return;
  alert(
    `${rep._id} — ${rep.title}\nPërshkrimi: ${rep.description}\nLokacioni: ${rep.location?.address || "Unknown"}\nStatusi: ${rep.status}\nPrioriteti: ${rep.priority}`
  );
}

// ----------------------
// Interaktivitet për njësitë
// ----------------------
function messageUnit(id) { alert("Mesazh dërguar në " + id); }
function assignUnit(id) { alert("Dialog për caktimin e njësisë " + id); }
function toggleResolve(id) {
  const u = units.find((x) => x.id === id);
  if (!u) return;
  u.status = u.status === "Resolved" ? "On call" : "Resolved";
  renderUnits();
}
function messageAll() { alert("Mesazh për të gjitha njësitë"); }
function recallAll() { alert("Thirrje rikthimi dërguar"); }

// ----------------------
// Modalet për raporte / zyrtarë
// ----------------------
function openCreate() { document.getElementById("createReportModal").classList.remove("hidden"); }
function closeCreateReport() { document.getElementById("createReportModal").classList.add("hidden"); }

function submitReport() {
  const type = document.getElementById("repType").value;
  const location = document.getElementById("repLocation").value;
  const severity = document.getElementById("repSeverity").value;
  const desc = document.getElementById("repDesc").value;

  if (!type || !location) { alert("Plotëso fushat e nevojshme."); return; }
  alert("Raporti u ruajt!");
  closeCreateReport();
}

function openOfficerInfo() { document.getElementById("officerInfoModal").classList.remove("hidden"); }
function closeOfficerInfo() { document.getElementById("officerInfoModal").classList.add("hidden"); }
function saveOfficerInfo() {
  const name = document.getElementById("officerName").value;
  const badge = document.getElementById("badgeNumber").value;
  const notes = document.getElementById("officerNotes").value;
  closeOfficerInfo();
}

// ----------------------
// Përditëso ikonën e njoftimeve
// ----------------------
function updateNotificationBadge() {
  const unreadCount = localStorage.getItem("unreadNotifications") || 4;
  const badge = document.getElementById("notificationBadge");
  if (badge) {
    badge.textContent = unreadCount;
    badge.style.display = unreadCount > 0 ? "flex" : "none";
  }
}

// ----------------------
// Inicjalizim kur DOM është gati
// ----------------------
document.addEventListener("DOMContentLoaded", function () {
  loadDashboardData(); // Ngarko të dhënat

  // Butoni për raport të ri
  const createReportBtn = document.getElementById("createReportBtn");
  if (createReportBtn) createReportBtn.onclick = openCreate;
});

// Shkurtore tastiere: shtyp "n" për incident demo
document.addEventListener("keydown", (e) => {
  if (e.key === "n") addDemoIncident();
});
