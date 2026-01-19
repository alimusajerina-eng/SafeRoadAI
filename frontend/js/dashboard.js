// ================================
// LOAD DASHBOARD DATA
// ================================
async function loadDashboardData() {
  try {
    // Fetch all incidents from the API
    const data = await apiRequest("/api/incidents");
    const incidents = data.incidents || [];

    // Update statistics cards
    updateStats(incidents);

    // Update the incident list
    updateIncidentList(incidents);
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    // If there's an error, show an empty message
    const listEl = document.getElementById("incidentList");
    if (listEl) {
      listEl.innerHTML = '<p class="text-muted">No incidents found.</p>';
    }
  }
}

// ================================
// UPDATE STATISTICS CARDS
// ================================
function updateStats(incidents) {
  const total = incidents.length; // Total number of incidents
  const accidents = incidents.filter((inc) => inc.type === "accident").length;
  const hazards = incidents.filter((inc) => inc.type === "hazard").length;
  const pending = incidents.filter((inc) => inc.status === "reported").length;

  // Get elements for the stat cards
  const statTotal = document.getElementById("statTotal");
  const statAI = document.getElementById("statAI");
  const statUser = document.getElementById("statUser");
  const statHigh = document.getElementById("statHigh");

  // Update values in the DOM
  if (statTotal) statTotal.textContent = total;
  if (statAI) statAI.textContent = accidents;
  if (statUser) statUser.textContent = hazards;
  if (statHigh) statHigh.textContent = pending;
}

// ================================
// UPDATE INCIDENT LIST
// ================================
function updateIncidentList(incidents) {
  const container = document.getElementById("incidentList");
  if (!container) return;

  if (incidents.length === 0) {
    container.innerHTML = '<p class="text-muted">No incidents found.</p>';
    return;
  }

  // Show the 5 most recent incidents
  const recentIncidents = incidents.slice(0, 5);

  // Create HTML for each incident
  container.innerHTML = recentIncidents
    .map(
      (incident) => `
    <div class="card" style="margin-bottom: 16px;">
      <div class="status ${
        incident.status === "approved"
          ? "success"
          : incident.status === "pending"
          ? "warning"
          : "danger"
      }">
        ${incident.status.toUpperCase()}
      </div>
      <p><strong>Title:</strong> ${incident.title}</p>
      <p><strong>Category:</strong> ${incident.category}</p>
      <p><strong>Location:</strong> ${incident.location || "N/A"}</p>
      <p><strong>Created:</strong> ${new Date(
        incident.createdAt
      ).toLocaleString()}</p>
    </div>
  `
    )
    .join("");
}

// ================================
// INITIALIZE MAP
// ================================
document.addEventListener("DOMContentLoaded", () => {
  const mapDiv = document.getElementById("map");
  if (!mapDiv) return;

  // Ensure height and width
  mapDiv.style.height = "400px";
  mapDiv.style.width = "100%";

  // Initialize Leaflet map
  const map = L.map("map").setView([42.659, 20.288], 13);

  // Add tile layer from OpenStreetMap
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  // Fetch incidents and place markers on the map
  apiRequest("/api/incidents")
    .then((data) => {
      const incidents = data.incidents || [];
      incidents.forEach((incident) => {
        if (incident.location && incident.location.coordinates) {
          const [lng, lat] = incident.location.coordinates;
          L.marker([lat, lng])
            .addTo(map)
            .bindPopup(`<b>${incident.title}</b><br>${incident.description}`);
        }
      });
    })
    .catch((err) => console.error("Error loading incidents:", err));
});

// ================================
// LOAD DASHBOARD AND SETUP BUTTONS
// ================================
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    loadDashboardData();

    // Listener for the "Create Report" button
    const createBtn = document.getElementById("createReportBtn");
    if (createBtn) {
      createBtn.addEventListener("click", openCreateReportModal);
    }
  });
} else {
  loadDashboardData();
  const createBtn = document.getElementById("createReportBtn");
  if (createBtn) {
    createBtn.addEventListener("click", openCreateReportModal);
  }
}

// ================================
// CREATE REPORT MODAL
// ================================
function openCreateReportModal() {
  // Create modal HTML
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>Report New Incident</h3>
        <span class="close">&times;</span>
      </div>
      <form id="createReportForm">
        <label for="title">Title</label>
        <input type="text" id="title" required>
        
        <label for="description">Description</label>
        <textarea id="description" required></textarea>
        
        <label for="type">Type</label>
        <select id="type" required>
          <option value="accident">Accident</option>
          <option value="hazard">Hazard</option>
          <option value="road-damage">Road Damage</option>
          <option value="traffic">Traffic Issue</option>
          <option value="other">Other</option>
        </select>
        
        <label for="severity">Severity</label>
        <select id="severity" required>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        
        <label for="location">Location</label>
        <input type="text" id="location" placeholder="Enter address" required>
        
        <button type="submit" class="btn-primary">Submit Report</button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  // Close modal with "X" or clicking outside
  modal.querySelector(".close").onclick = () => modal.remove();
  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };

  // Submit form
  modal.querySelector("#createReportForm").onsubmit = async (e) => {
    e.preventDefault();

    // Get data from the form
    const formData = {
      title: document.getElementById("title").value,
      description: document.getElementById("description").value,
      type: document.getElementById("type").value,
      severity: document.getElementById("severity").value,
      location: {
        type: "Point",
        coordinates: [0, 0], // Koordinata mock
        address: document.getElementById("location").value,
      },
    };

    try {
      await apiRequest("/api/reports", { method: "POST", body: formData });
      showToast("Report submitted successfully!", "success");
      modal.remove();
      loadDashboardData(); // Refresh data
    } catch (error) {
      showToast("Error submitting report: " + error.message, "error");
    }
  };
}
