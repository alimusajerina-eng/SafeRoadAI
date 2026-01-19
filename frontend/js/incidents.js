// Lista fillestare e incidenteve demo
let incidents = [
  {
    id: "INC-000",
    type: "Armed Robbery",
    loc: "123 Main St",
    severity: "Critical",
    status: "In progress",
    unit: "UNIT-000",
    time: "10 min ago",
    description:
      "Armed robbery reported at convenience store. Suspects fled in vehicle.",
    reportedBy: "Officer Smith",
    reportedAt: "2024-01-15 14:30",
  },
  //... pjesa tjetër e incidenteve demo
];

// ID e incidentit që po editon (null = krijim i ri)
let editingIncidentId = null;

// Funksioni për të renderuar tabelën e incidenteve
// Merr parametra opsional: severity, status, term për kërkim
function renderIncidents(filterSeverity = "all", filterStatus = "all", searchTerm = "") {
  const tbody = document.getElementById("incidentsTableBody");
  tbody.innerHTML = ""; // Fshij rreshtat ekzistues

  // Filtrim sipas severity, status dhe termi i kërkimit
  let filtered = incidents.filter((i) => {
    const severityMatch = filterSeverity === "all" || i.severity === filterSeverity;
    const statusMatch = filterStatus === "all" || i.status === filterStatus;
    const searchMatch =
      searchTerm === "" ||
      i.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.loc.toLowerCase().includes(searchTerm.toLowerCase());

    return severityMatch && statusMatch && searchMatch;
  });

  // Nëse nuk ka incidente pas filtrimit, shfaq mesazh
  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:40px;color:var(--muted)">
          <i class="fa-solid fa-inbox" style="font-size: 48px; display: block; margin-bottom: 12px; opacity: 0.5;"></i>
          <div style="font-size: 16px; font-weight: 600; margin-bottom: 6px;">No incidents found</div>
          <div style="font-size: 13px; opacity: 0.8;">Try adjusting your filters or search terms</div>
        </td>
      </tr>
    `;
    return;
  }

  // Shto rreshta për secilin incident të filtruar
  filtered.forEach((i) => {
    const tr = document.createElement("tr");

    // Ikonat për severity dhe status
    const severityIcon =
      i.severity === "Critical"
        ? "fa-solid fa-circle-exclamation"
        : i.severity === "High"
        ? "fa-solid fa-triangle-exclamation"
        : i.severity === "Medium"
        ? "fa-solid fa-circle-info"
        : "fa-solid fa-circle";

    const statusIcon =
      i.status === "New"
        ? "fa-solid fa-circle"
        : i.status === "In progress"
        ? "fa-solid fa-spinner"
        : i.status === "Resolved"
        ? "fa-solid fa-check-circle"
        : "fa-solid fa-clock";

    const statusClass = i.status.toLowerCase().replace(" ", "-");

    // HTML i rreshtit
    tr.innerHTML = `
      <td style="font-weight:700; color: var(--accent);">${i.id}</td>
      <td><strong>${i.type}</strong></td>
      <td><i class="fa-solid fa-location-dot" style="color: var(--muted); margin-right: 6px;"></i>${i.loc}</td>
      <td><span class="severity-badge severity-${i.severity.toLowerCase()}"><i class="${severityIcon}"></i>${i.severity}</span></td>
      <td><span class="status-badge status-${statusClass}"><i class="${statusIcon}"></i>${i.status}</span></td>
      <td>${i.unit === "-" ? '<span style="color: var(--muted);">—</span>' : i.unit}</td>
      <td><i class="fa-solid fa-clock" style="color: var(--muted); margin-right: 6px;"></i>${i.time}</td>
      <td>
        <div class="actions-group">
          <button class="view-detail-btn" onclick="viewIncidentDetail('${i.id}')">
            <i class="fa-solid fa-eye"></i> View
          </button>
          <button class="filter" onclick="editIncidentById('${i.id}')">
            <i class="fa-solid fa-pen"></i> Edit
          </button>
          <button class="filter" onclick="resolveIncident('${i.id}')">
            <i class="fa-solid fa-check"></i> Resolve
          </button>
          <button class="filter danger-btn" onclick="deleteIncident('${i.id}')">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Përditëso statistikat
  updateStats();
}

// Përditëson blloqet e statistikave sipas incidenteve
function updateStats() {
  document.getElementById("totalIncidents").textContent = incidents.length;
  document.getElementById("activeIncidents").textContent = incidents.filter(
    (x) => x.status !== "Resolved"
  ).length;
  document.getElementById("criticalIncidents").textContent = incidents.filter(
    (x) => x.severity === "Critical"
  ).length;
  document.getElementById("resolvedToday").textContent = incidents.filter(
    (x) => x.status === "Resolved"
  ).length;
}

// Aplikon filtrat nga dropdown/search
function filterIncidents() {
  const severity = document.getElementById("severityFilter").value;
  const status = document.getElementById("statusFilter").value;
  const search = document.getElementById("searchInput").value;
  renderIncidents(severity, status, search);
}

// Pastron të gjitha filtrat dhe rifreskon tabelën
function clearFilters() {
  document.getElementById("severityFilter").value = "all";
  document.getElementById("statusFilter").value = "all";
  document.getElementById("searchInput").value = "";
  renderIncidents();
}

// Shfaq modal me detajet e incidentit të zgjedhur
function viewIncidentDetail(id) {
  const inc = incidents.find((i) => i.id === id);
  if (!inc) return;

  const content = document.getElementById("incidentDetailContent");

  // Përgatit ikonat e severity/status për modal
  const severityIcon =
    inc.severity === "Critical"
      ? "fa-solid fa-circle-exclamation"
      : inc.severity === "High"
      ? "fa-solid fa-triangle-exclamation"
      : inc.severity === "Medium"
      ? "fa-solid fa-circle-info"
      : "fa-solid fa-circle";

  const statusIcon =
    inc.status === "New"
      ? "fa-solid fa-circle"
      : inc.status === "In progress"
      ? "fa-solid fa-spinner"
      : inc.status === "Resolved"
      ? "fa-solid fa-check-circle"
      : "fa-solid fa-clock";

  const statusClass = inc.status.toLowerCase().replace(" ", "-");

  // HTML për modal
  content.innerHTML = `
    <div class="incident-detail">
      <h3><i class="fa-solid fa-circle-exclamation"></i> ${inc.id}</h3>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-tag"></i> Type:</div>
        <div class="detail-value"><strong>${inc.type}</strong></div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-location-dot"></i> Location:</div>
        <div class="detail-value">${inc.loc}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-exclamation-triangle"></i> Severity:</div>
        <div class="detail-value"><span class="severity-badge severity-${inc.severity.toLowerCase()}"><i class="${severityIcon}"></i>${inc.severity}</span></div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-clock"></i> Status:</div>
        <div class="detail-value"><span class="status-badge status-${statusClass}"><i class="${statusIcon}"></i>${inc.status}</span></div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-users"></i> Assigned Unit:</div>
        <div class="detail-value">${inc.unit === "-" ? '<span style="color: var(--muted);">Not assigned</span>' : inc.unit}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-user"></i> Reported By:</div>
        <div class="detail-value">${inc.reportedBy || "Unknown"}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-calendar"></i> Reported At:</div>
        <div class="detail-value">${inc.reportedAt || inc.time}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label"><i class="fa-solid fa-file-lines"></i> Description:</div>
        <div class="detail-value">${inc.description || '<span style="color: var(--muted);">No description provided</span>'}</div>
      </div>
    </div>
  `;

  // Shfaq modalin
  document.getElementById("incidentDetailModal").classList.remove("hidden");
}

// Mbyll modalin e detajeve të incidentit
function closeIncidentDetail() {
  document.getElementById("incidentDetailModal").classList.add("hidden");
}

// Modal për krijimin e incidentit të ri
function openCreateIncident() {
  editingIncidentId = null;
  const titleEl = document.getElementById("modalTitle");
  titleEl.innerHTML = '<i class="fa-solid fa-plus"></i><span>Create New Incident</span>';

  // Pastron fushat
  document.getElementById("incType").value = "";
  document.getElementById("incLocation").value = "";
  document.getElementById("incSeverity").value = "Medium";
  document.getElementById("incStatus").value = "New";
  document.getElementById("incUnit").value = "";
  document.getElementById("incDescription").value = "";

  document.getElementById("createIncidentModal").classList.remove("hidden");
}

// Mbyll modalin e krijimit/editimit
function closeCreateIncident() {
  document.getElementById("createIncidentModal").classList.add("hidden");
  editingIncidentId = null;
}

// Funksion për editimin e incidentit ekzistues
function editIncidentById(id) {
  const inc = incidents.find((i) => i.id === id);
  if (!inc) return;

  editingIncidentId = id;
  const titleEl = document.getElementById("modalTitle");
  titleEl.innerHTML = '<i class="fa-solid fa-pen"></i><span>Edit Incident</span>';

  // Vendos të dhënat e incidentit në modal
  document.getElementById("incType").value = inc.type;
  document.getElementById("incLocation").value = inc.loc;
  document.getElementById("incSeverity").value = inc.severity;
  document.getElementById("incStatus").value = inc.status;
  document.getElementById("incUnit").value = inc.unit === "-" ? "" : inc.unit;
  document.getElementById("incDescription").value = inc.description || "";

  document.getElementById("createIncidentModal").classList.remove("hidden");
}

// Ruaj incidentin (krijim i ri ose editim i ekzistueshëm)
function saveIncident() {
  const type = document.getElementById("incType").value.trim();
  const location = document.getElementById("incLocation").value.trim();
  const severity = document.getElementById("incSeverity").value;
  const status = document.getElementById("incStatus").value;
  const unit = document.getElementById("incUnit").value.trim() || "-";
  const description = document.getElementById("incDescription").value.trim();

  if (!type || !location) {
    alert("Please fill in all required fields (Type and Location).");
    return;
  }

  if (editingIncidentId) {
    // Përditëso incident ekzistues
    const inc = incidents.find((i) => i.id === editingIncidentId);
    if (inc) {
      inc.type = type;
      inc.loc = location;
      inc.severity = severity;
      inc.status = status;
      inc.unit = unit;
      inc.description = description;
    }
  } else {
    // Krijo incident të ri
    const id = "INC-" + String(incidents.length).padStart(3, "0");
    incidents.unshift({
      id,
      type,
      loc: location,
      severity,
      status,
      unit,
      time: "just now",
      description,
      reportedBy: "Current User",
      reportedAt: new Date().toLocaleString(),
    });
  }

  closeCreateIncident();
  filterIncidents();
}

// Shënon incident si "Resolved"
function resolveIncident(id) {
  const inc = incidents.find((i) => i.id === id);
  if (!inc) return;

  if (confirm(`Mark incident ${id} as resolved?`)) {
    inc.status = "Resolved";
    filterIncidents();
  }
}

// Fshin incident nga lista
function deleteIncident(id) {
  const inc = incidents.find((i) => i.id === id);
  if (!inc) return;

  if (confirm(`Are you sure you want to delete incident ${id}? This action cannot be undone.`)) {
    incidents = incidents.filter((i) => i.id !== id);
    filterIncidents();
  }
}

// Shto incident demo për testim
function addDemoIncident() {
  const id = "INC-" + String(incidents.length).padStart(3, "0");
  const types = ["Traffic Accident","Medical Emergency","Fire Alarm","Robbery","Vehicle Collision","Disturbance"];
  const locs = ["5th Ave","Oak St","Highway 20","Downtown","River Park","City Center"];
  const sev = ["Low","Medium","High","Critical"];
  const statuses = ["New","In progress","Awaiting"];

  const newInc = {
    id,
    type: types[Math.floor(Math.random() * types.length)],
    loc: locs[Math.floor(Math.random() * locs.length)],
    severity: sev[Math.floor(Math.random() * sev.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    unit: "-",
    time: "just now",
    description: "Demo incident created for testing purposes.",
    reportedBy: "System",
    reportedAt: new Date().toLocaleString(),
  };

  incidents.unshift(newInc);
  filterIncidents();
}

// Eksporto incidentet si JSON
function exportIncidents() {
  const dataStr = JSON.stringify(incidents, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "incidents-export-" + new Date().toISOString().split("T")[0] + ".json";
  link.click();
  URL.revokeObjectURL(url);
}

// Edit nga modal detajesh
function editIncident() {
  const modal = document.getElementById("incidentDetailModal");
  const content = document.getElementById("incidentDetailContent");
  const idMatch = content.innerHTML.match(/INC-\d+/);
  if (idMatch) {
    closeIncidentDetail();
    editIncidentById(idMatch[0]);
  }
}

// Inicjalizimi kur faqja ngarkohet
document.addEventListener("DOMContentLoaded", function () {
  renderIncidents();

  // Mbyll modal kur klikohen jashtë
  window.onclick = function (event) {
    const detailModal = document.getElementById("incidentDetailModal");
    const createModal = document.getElementById("createIncidentModal");
    if (event.target == detailModal) closeIncidentDetail();
    if (event.target == createModal) closeCreateIncident();
  };
});
