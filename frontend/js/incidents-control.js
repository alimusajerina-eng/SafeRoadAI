// ================================
// GLOBAL VARIABLES
// ================================
let allIncidents = []; // Store all incidents
let currentFilters = {
  search: "",
  category: "all",
  status: "all",
  detection: "all", // ai | user | all
};

// ================================
// LOAD INCIDENTS FROM API
// ================================
async function loadIncidents() {
  try {
    // Build query params based on current filters
    const params = new URLSearchParams();
    if (currentFilters.search) params.append("search", currentFilters.search);
    if (currentFilters.category !== "all")
      params.append("category", currentFilters.category);
    if (currentFilters.status !== "all")
      params.append("status", currentFilters.status);

    const queryString = params.toString();
    const endpoint = `/api/incidents${queryString ? "?" + queryString : ""}`;

    // API request
    const data = await apiRequest(endpoint);
    allIncidents = data.incidents || [];

    // Update statistics and incident list
    updateStats(allIncidents);
    renderIncidents(allIncidents);
  } catch (error) {
    console.error("Error loading incidents:", error);
    document.getElementById("incidentList").innerHTML =
      '<p class="text-muted">Error loading incidents.</p>';
  }
}

// ================================
// UPDATE STATISTICS
// ================================
function updateStats(incidents) {
  const pending = incidents.filter((i) => i.status === "pending").length;

  // Number of emergencies with police or ambulance in progress
  const emergencies = incidents.filter(
    (i) =>
      (i.policeDispatched && i.policeStatus !== "completed") ||
      (i.ambulanceDispatched && i.ambulanceStatus !== "completed")
  ).length;

  const aiDetected = incidents.filter((i) => i.detectedByAI).length;

  const resolved = incidents.filter(
    (i) =>
      i.policeStatus === "completed" &&
      (!i.ambulanceDispatched || i.ambulanceStatus === "completed")
  ).length;

  // Update DOM
  document.getElementById("statPending").textContent = pending;
  document.getElementById("statEmergencies").textContent = emergencies;
  document.getElementById("statAI").textContent = aiDetected;
  document.getElementById("statResolved").textContent = resolved;

  // Shfaq alert banner nëse ka incidente të pa përfunduara
  const alertBanner = document.getElementById("alertBanner");
  if (pending > 0) {
    alertBanner.classList.remove("hidden");
    document.getElementById(
      "alertText"
    ).textContent = `You have ${pending} pending incident${
      pending > 1 ? "s" : ""
    } requiring your attention`;
  } else {
    alertBanner.classList.add("hidden");
  }
}

// ================================
// RENDER INCIDENT LIST
// ================================
function renderIncidents(incidents) {
  const container = document.getElementById("incidentList");
  if (!container) return;

  // Apply detection filter (AI/User)
  let filtered = incidents;
  if (currentFilters.detection === "ai") {
    filtered = filtered.filter((i) => i.detectedByAI);
  } else if (currentFilters.detection === "user") {
    filtered = filtered.filter((i) => !i.detectedByAI);
  }

  if (filtered.length === 0) {
    container.innerHTML = '<p class="text-muted">No incidents found.</p>';
    return;
  }

  // Create HTML for each incident
  container.innerHTML = filtered
    .map((incident) => {
      const isPending = incident.status === "pending";
      const isAIDetected = incident.detectedByAI;

      return `
      <div class="incident-card">
        <div class="incident-header">
          <div>
            <h3 style="margin: 0 0 8px 0;">${incident.title}</h3>
            ${
              isAIDetected
                ? `
              <span class="ai-badge">
                <i class="fas fa-video"></i> AI Detected (${
                  incident.aiConfidence || 95
                }%)
                ${incident.cameraId ? ` • ${incident.cameraId}` : ""}
              </span>
            `
                : '<span class="status-badge status-pending">User Reported</span>'
            }
            <span class="status-badge status-${
              incident.status
            }" style="margin-left: 8px;">
              ${incident.status.toUpperCase()}
            </span>
          </div>
        </div>
        
        <p>${incident.description || "No description"}</p>
        
        <div style="margin-top: 12px; color: var(--text-muted); font-size: var(--font-size-sm);">
          <div><strong>Location:</strong> ${incident.location}</div>
          <div><strong>Category:</strong> ${incident.category}</div>
          <div><strong>Reported:</strong> ${formatDate(
            incident.createdAt
          )}</div>
          ${
            incident.hasInjuries
              ? '<div style="color: var(--danger);"><strong>⚠️ Injuries Detected</strong></div>'
              : ""
          }
        </div>
        
        ${
          incident.policeDispatched || incident.ambulanceDispatched
            ? `
          <div class="emergency-status">
            ${
              incident.policeDispatched
                ? `
              <div class="service-status ${
                incident.policeStatus || "dispatched"
              }">
                <i class="fas fa-shield-alt"></i> Police: ${(
                  incident.policeStatus || "dispatched"
                )
                  .replace("-", " ")
                  .toUpperCase()}
              </div>
            `
                : ""
            }
            ${
              incident.ambulanceDispatched
                ? `
              <div class="service-status ${
                incident.ambulanceStatus || "dispatched"
              }">
                <i class="fas fa-ambulance"></i> Ambulance: ${(
                  incident.ambulanceStatus || "dispatched"
                )
                  .replace("-", " ")
                  .toUpperCase()}
              </div>
            `
                : ""
            }
          </div>
        `
            : ""
        }
        
        <div class="action-buttons">
          ${
            isPending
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
            !incident.policeDispatched
              ? `
            <button class="btn-primary" onclick="dispatchPolice(${incident.id})">
              <i class="fas fa-shield-alt"></i> Dispatch Police
            </button>
          `
              : `
            <select onchange="updatePoliceStatus(${
              incident.id
            }, this.value)" style="padding: 8px;">
              <option value="en-route" ${
                incident.policeStatus === "en-route" ? "selected" : ""
              }>Police: En Route</option>
              <option value="on-scene" ${
                incident.policeStatus === "on-scene" ? "selected" : ""
              }>Police: On Scene</option>
              <option value="completed" ${
                incident.policeStatus === "completed" ? "selected" : ""
              }>Police: Completed</option>
            </select>
          `
          }
          
          ${
            incident.hasInjuries && !incident.ambulanceDispatched
              ? `
            <button class="btn-danger" onclick="dispatchAmbulance(${incident.id})">
              <i class="fas fa-ambulance"></i> Dispatch Ambulance
            </button>
          `
              : incident.ambulanceDispatched
              ? `
            <select onchange="updateAmbulanceStatus(${
              incident.id
            }, this.value)" style="padding: 8px;">
              <option value="en-route" ${
                incident.ambulanceStatus === "en-route" ? "selected" : ""
              }>Ambulance: En Route</option>
              <option value="on-scene" ${
                incident.ambulanceStatus === "on-scene" ? "selected" : ""
              }>Ambulance: On Scene</option>
              <option value="completed" ${
                incident.ambulanceStatus === "completed" ? "selected" : ""
              }>Ambulance: Completed</option>
            </select>
          `
              : ""
          }
          
          <button class="btn-danger" onclick="deleteIncident(${
            incident.id
          })" style="margin-left: auto;">
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    `;
    })
    .join("");
}

// ================================
// APPLY FILTERS
// ================================
function applyFilters() {
  currentFilters.search = document.getElementById("searchInput").value;
  currentFilters.category = document.getElementById("categoryFilter").value;
  currentFilters.status = document.getElementById("statusFilter").value;
  currentFilters.detection = document.getElementById("detectionFilter").value;
  loadIncidents();
}

// ================================
// INCIDENT ACTIONS
// ================================
async function approveIncident(id) {
  try {
    await apiRequest(`/api/incidents/${id}/approve`, { method: "POST" });
    alert("Incident approved!");
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function rejectIncident(id) {
  if (!confirm("Reject this incident report?")) return;
  try {
    await apiRequest(`/api/incidents/${id}/reject`, { method: "POST" });
    alert("Incident rejected.");
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function dispatchPolice(id) {
  try {
    await apiRequest(`/api/incidents/${id}/dispatch-police`, { method: "POST" });
    alert("Police dispatched!");
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function dispatchAmbulance(id) {
  try {
    await apiRequest(`/api/incidents/${id}/dispatch-ambulance`, { method: "POST" });
    alert("Ambulance dispatched!");
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function updatePoliceStatus(id, status) {
  try {
    await apiRequest(`/api/incidents/${id}/emergency-status`, {
      method: "PUT",
      body: { service: "police", status },
    });
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function updateAmbulanceStatus(id, status) {
  try {
    await apiRequest(`/api/incidents/${id}/emergency-status`, {
      method: "PUT",
      body: { service: "ambulance", status },
    });
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function deleteIncident(id) {
  if (!confirm("Delete this incident?")) return;
  try {
    await apiRequest(`/api/incidents/${id}`, { method: "DELETE" });
    alert("Incident deleted.");
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// ================================
// AI SIMULATION MODAL
// ================================
function openAISimulationModal() {
  document.getElementById("aiSimModal").classList.remove("hidden");
}

function closeAISimulationModal() {
  document.getElementById("aiSimModal").classList.add("hidden");
  document.getElementById("aiSimForm").reset();
}

// Submit AI simulation
async function submitAISimulation(e) {
  e.preventDefault();

  const title = document.getElementById("aiTitle").value;
  const location = document.getElementById("aiLocation").value;
  const category = document.getElementById("aiCategory").value;
  const description = document.getElementById("aiDescription").value;
  const hasInjuries = document.getElementById("aiHasInjuries").checked;
  const aiConfidence = parseInt(document.getElementById("aiConfidence").value) || 95;
  const cameraId = document.getElementById("aiCameraId").value;

  try {
    const data = await apiRequest("/api/incidents/simulate-ai", {
      method: "POST",
      body: {
        title,
        location,
        category,
        description,
        hasInjuries,
        aiConfidence,
        cameraId: cameraId || undefined,
      },
    });

    alert(
      `AI Detection Simulated!\n${data.notification.police || ""}\n${
        data.notification.ambulance || ""
      }`
    );
    closeAISimulationModal();
    loadIncidents();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// ================================
// UTILITY FUNCTIONS
// ================================
function formatDate(dateString) {
  return new Date(dateString).toLocaleString();
}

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

// ================================
// INITIALIZE EVENT LISTENERS
// ================================
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    loadIncidents();

    // Filter inputs
    document.getElementById("searchInput")
      .addEventListener("input", debounce(applyFilters, 300));
    document.getElementById("categoryFilter")
      .addEventListener("change", applyFilters);
    document.getElementById("statusFilter")
      .addEventListener("change", applyFilters);
    document.getElementById("detectionFilter")
      .addEventListener("change", applyFilters);

    // AI simulation form
    document.getElementById("aiSimForm")
      .addEventListener("submit", submitAISimulation);

    document.getElementById("aiSimModal")
      .addEventListener("click", (e) => {
        if (e.target.id === "aiSimModal") closeAISimulationModal();
      });

    // Auto-refresh every 30 seconds
    setInterval(loadIncidents, 30000);
  });
} else {
  loadIncidents();
  document.getElementById("searchInput")
    .addEventListener("input", debounce(applyFilters, 300));
  document.getElementById("categoryFilter")
    .addEventListener("change", applyFilters);
  document.getElementById("statusFilter")
    .addEventListener("change", applyFilters);
  document.getElementById("detectionFilter")
    .addEventListener("change", applyFilters);
  document.getElementById("aiSimForm")
    .addEventListener("submit", submitAISimulation);
  document.getElementById("aiSimModal")
    .addEventListener("click", (e) => {
      if (e.target.id === "aiSimModal") closeAISimulationModal();
    });
  setInterval(loadIncidents, 30000);
}
