// Lista globale e incidenteve të marra nga API
let allIncidents = [];

// Objekt për të ruajtur filtrat aktuale të përdoruesit
let currentFilters = {
  search: "", // search term
  type: "all", // incident type/category filter
  status: "all", // status filter (owner-only)
};

// Funksion për të marrë incidentet nga API dhe për t'i aplikuar filtrat
async function loadIncidents() {
  try {
    const userRole = getUserRole(); // Merr rolin e përdoruesit (USER, OWNER, etj.)

    // Krijon query string për kërkesën API sipas filtrave
    const params = new URLSearchParams();
    if (currentFilters.search) params.append("search", currentFilters.search);
    if (currentFilters.type !== "all") params.append("type", currentFilters.type);
    // Vetëm pronarët mund të filtrojnë statusin
    if (currentFilters.status !== "all" && userRole === "OWNER") {
      params.append("status", currentFilters.status);
    }

    const queryString = params.toString();
    const endpoint = `/api/incidents${queryString ? "?" + queryString : ""}`;

    // Thirr API për të marrë incidentet
    const data = await apiRequest(endpoint);
    allIncidents = data.incidents || [];

    // Përditëson numrin e incidenteve në pritje për pronarët
    if (isOwner() && data.pendingCount !== undefined) {
      updatePendingCount(data.pendingCount);
    }

    // Renderizon incidentet në UI
    renderIncidents(allIncidents);
  } catch (error) {
    // Në rast gabimi, trego mesazh
    console.error("Error loading incidents:", error);
    document.getElementById("incidentList").innerHTML =
      '<p class="text-muted">Error loading incidents. Please try again.</p>';
  }
}

// Funksion për përditësimin e badge-it të incidenteve në pritje (pronarët)
function updatePendingCount(count) {
  const badge = document.getElementById("pendingBadge");
  const countEl = document.getElementById("pendingCount");

  if (count > 0) {
    badge.classList.remove("hidden"); // Shfaq badge
    countEl.textContent = count;      // Vendos numrin
  } else {
    badge.classList.add("hidden");    // Fshi badge nëse nuk ka
  }
}

// Funksion për të renderizuar listën e incidenteve në faqe
function renderIncidents(incidents) {
  const container = document.getElementById("incidentList");
  if (!container) return;

  // Nëse nuk ka incidente, shfaq mesazh
  if (incidents.length === 0) {
    container.innerHTML = '<p class="text-muted">No incidents found.</p>';
    return;
  }

  const userRole = getUserRole();

  // Krijon HTML për çdo incident
  container.innerHTML = incidents
    .map((incident) => {
      const statusClass = `status-${incident.status}`;
      const categoryBadge = getCategoryBadge(incident.category);
      const isAIDetected = incident.detectedByAI; // Kontrollo nëse incidenti është zbuluar nga AI

      return `
      <div class="incident-card" data-id="${incident.id}">
        <div class="incident-header">
          <div>
            <h3>${incident.title}</h3>
            ${
              isAIDetected
                ? `
              <span style="background: var(--primary-light); color: var(--primary); padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; display: inline-block; margin-top: 8px;">
                <i class="fas fa-video"></i> AI Detected ${
                  incident.aiConfidence ? `(${incident.aiConfidence}%)` : ""
                }
                ${incident.cameraId ? ` • ${incident.cameraId}` : ""}
              </span>
            `
                : ""
            }
          </div>
          <span class="status-badge ${statusClass}">${incident.status.toUpperCase()}</span>
        </div>
        
        <p>${incident.description || "No description provided."}</p>
        
        <div class="incident-meta">
          <div><strong>Category:</strong> ${categoryBadge}</div>
          <div><strong>Location:</strong> ${incident.location}</div>
          <div><strong>Reported:</strong> ${formatDate(incident.createdAt)}</div>
          ${
            isAIDetected
              ? "<div><strong>Source:</strong> AI Camera System</div>"
              : incident.createdBy !== "system"
              ? `<div><strong>Reported by:</strong> User</div>`
              : "<div><strong>Source:</strong> System</div>"
          }
          ${
            incident.hasInjuries
              ? '<div style="color: var(--danger);"><strong>⚠️ Injuries Detected</strong></div>'
              : ""
          }
        </div>
        
        <div class="incident-actions">
          ${
            // Veprime vetëm për pronarë në incidentet "pending"
            userRole === "OWNER" && incident.status === "pending"
              ? `
            <button class="btn-success" onclick="approveIncident(${incident.id})">
              <i class="fas fa-check"></i> Approve
            </button>
            <button class="btn-danger" onclick="rejectIncident(${incident.id})">
              <i class="fas fa-times"></i> Reject
            </button>
          `
              : ""
          }
          ${
            // Pronari gjithmonë mund të fshijë
            userRole === "OWNER"
              ? `
            <button class="btn-danger" onclick="deleteIncident(${incident.id})" style="margin-left: auto;">
              <i class="fas fa-trash"></i> Delete
            </button>
          `
              : ""
          }
        </div>
      </div>
    `;
    })
    .join("");
}

// Funksion ndihmës për të marrë një "badge" sipas kategorisë
function getCategoryBadge(category) {
  const badges = {
    accident: "🚗 Accident",
    roadblock: "🚧 Road Block",
    hazard: "⚠️ Hazard",
    other: "📋 Other",
  };
  return badges[category] || category;
}

// Formaton një datë në format të lexueshëm për përdoruesin
function formatDate(dateString) {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleString();
}

// Funksion për të aplikuar filtrat (kërkim, kategori, status) dhe për të thirrur API
function applyFilters() {
  currentFilters.search = document.getElementById("searchInput").value;
  // HTML uses `filterType` id for the type/category select
  const typeEl = document.getElementById("filterType") || document.getElementById("categoryFilter");
  currentFilters.type = typeEl ? typeEl.value : "all";

  if (isOwner()) {
    const statusEl = document.getElementById("filterStatus") || document.getElementById("statusFilter");
    currentFilters.status = statusEl ? statusEl.value : "all";
  } else {
    // Non-owners rely on server-side filtering to hide 'reported' items; do not send status
    currentFilters.status = "all";
  }

  loadIncidents();
}

// Modal për raportimin e incidenteve nga përdoruesit
function openReportModal() {
  document.getElementById("reportModal").classList.remove("hidden");
}

function closeReportModal() {
  document.getElementById("reportModal").classList.add("hidden");
  document.getElementById("reportForm").reset(); // Pastron formularin
}

// Funksion për të dërguar raportin e incidentit (submit)
async function submitIncidentReport(e) {
  e.preventDefault();

  const title = document.getElementById("reportTitle").value;
  const location = document.getElementById("reportLocation").value;
  const category = document.getElementById("reportCategory").value;
  const description = document.getElementById("reportDescription").value;

  if (!title || !location) {
    alert("Title and location are required!");
    return;
  }

  try {
    await apiRequest("/api/incidents", {
      method: "POST",
      body: { title, location, category, description },
    });

    alert(
      "Incident report submitted successfully! It will be reviewed by authorities."
    );
    closeReportModal();
    loadIncidents(); // Rifreskon listën për të përfshirë raportin e ri
  } catch (error) {
    alert("Error submitting report: " + error.message);
  }
}

// Funksion për të aprovuar një incident (pronar vetëm)
async function approveIncident(id) {
  if (!confirm("Approve this incident report?")) return;

  try {
    await apiRequest(`/api/incidents/${id}/approve`, { method: "POST" });
    alert("Incident approved successfully!");
    loadIncidents(); // Rifreskon listën
  } catch (error) {
    alert("Error approving incident: " + error.message);
  }
}

// Funksion për të refuzuar një incident (pronar vetëm)
async function rejectIncident(id) {
  if (!confirm("Reject this incident report?")) return;

  try {
    await apiRequest(`/api/incidents/${id}/reject`, { method: "POST" });
    alert("Incident rejected.");
    loadIncidents(); // Rifreskon listën
  } catch (error) {
    alert("Error rejecting incident: " + error.message);
  }
}

// Funksion për të fshirë një incident (pronar vetëm)
async function deleteIncident(id) {
  if (
    !confirm(
      "Are you sure you want to delete this incident? This action cannot be undone."
    )
  ) {
    return;
  }

  try {
    await apiRequest(`/api/incidents/${id}`, { method: "DELETE" });
    alert("Incident deleted successfully!");
    loadIncidents(); // Rifreskon listën
  } catch (error) {
    alert("Error deleting incident: " + error.message);
  }
}

// Inicjalizimi kur faqja ngarkohet
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    loadIncidents();

    // Setup listeners për filtër kërkimi dhe kategori
    document
      .getElementById("searchInput")
      .addEventListener("input", debounce(applyFilters, 300));
    document
      .getElementById("filterType")
      .addEventListener("change", applyFilters);
    document
      .getElementById("filterStatus")
      .addEventListener("change", applyFilters);

    // Setup listener për formularin e raportimit
    document
      .getElementById("reportForm")
      .addEventListener("submit", submitIncidentReport);

    // Mbyll modalin kur klikohen jashtë
    document.getElementById("reportModal").addEventListener("click", (e) => {
      if (e.target.id === "reportModal") {
        closeReportModal();
      }
    });
  });
} else {
  // Nëse DOM është gati
  loadIncidents();
  document
    .getElementById("searchInput")
    .addEventListener("input", debounce(applyFilters, 300));
  document
    .getElementById("filterType")
    .addEventListener("change", applyFilters);
  document
    .getElementById("filterStatus")
    .addEventListener("change", applyFilters);
  document
    .getElementById("reportForm")
    .addEventListener("submit", submitIncidentReport);
  document.getElementById("reportModal").addEventListener("click", (e) => {
    if (e.target.id === "reportModal") {
      closeReportModal();
    }
  });
}

// Funksion ndihmës për debounce (vonon ekzekutimin e funksionit për të shmangur thirrjet e shpeshta)
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
