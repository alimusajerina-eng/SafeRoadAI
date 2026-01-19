// Lista me njoftime
const notifications = [
  // Secili objekt përfaqëson një njoftim
  {
    id: 1,
    type: "Emergency Response",
    label: "Armed Robbery Alert",
    whatHappened: "Armed robbery in progress",
    description:
      "Multiple suspects with firearms reported at commercial establishment. Victims present on scene. Immediate armed response required.",
    location: "123 Main Street, Downtown District",
    time: "2 mins ago",
    timestamp: "2026-01-14 14:32:15",
    severity: "Critical", // Rrezik i lartë
    priority: true,       // Prioritet i lartë
    status: "Active",     // Statusi aktual
    read: false,          // Lexuar apo jo
    incidentId: "INC-2026-001",
    reportedBy: "Anonymous Caller",
    unitsAssigned: ["Unit-Alpha-1", "Unit-Bravo-2"],
    evidence: ["security_camera.mp4", "witness_statement.pdf"],
    coordinates: { lat: 40.7128, lng: -74.006 },
  },
  // Njoftime të tjera...
];

// Marrim container-in ku do shfaqen njoftimet
const listContainer = document.getElementById("notifications-list");

// Funksioni që shfaq njoftimet në listë
function render(filter = "all") {
  listContainer.innerHTML = ""; // Fshij listën aktuale

  // Filtrimi sipas tab-it
  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read;    // Vetëm të palexuara
    if (filter === "priority") return n.priority; // Vetëm prioritet
    return true; // Të gjitha
  });

  // Krijojmë kartela për secilin njoftim
  filtered.forEach((n) => {
    const card = document.createElement("div");
    card.className = `notif-card ${n.read ? "read" : ""}`;

    card.innerHTML = `
            <div class="notif-left">
                <div class="notif-icon">
                    ${n.read ? "✓" : "🔔"} <!-- Ikona tregon lexuar/palexuar -->
                </div>
                <div class="notif-info">
                    <div class="label">${n.label}</div>
                    <div class="message">${n.whatHappened}<br>${n.location}</div>
                    <div class="actions">
                        <button class="btn primary" onclick="markAsRead(${n.id})">Mark as Read</button>
                        <button class="btn secondary" onclick="viewDetails(${n.id})">View details</button>
                        <button class="btn delete" onclick="deleteNotif(${n.id})">🗑</button>
                    </div>
                </div>
            </div>
            <div class="notif-right">
                ${n.priority ? `<div class="priority-badge">Priority</div>` : ""} <!-- Badge për prioritet -->
                <div class="time">${n.time}</div>
            </div>
        `;

    listContainer.appendChild(card); // Shtohet në DOM
  });

  updateTabCounts(); // Përditëso numrin e tab-eve
}

// Funksioni që shënon një njoftim si lexuar
function markAsRead(id) {
  const n = notifications.find((x) => x.id === id);
  n.read = true;           // Shënohet lexuar
  render(currentFilter);   // Rifresko listën sipas filtrit aktual
  updateUnreadCount();     // Përditëso badge-in
}

// Fshij një njoftim nga lista
function deleteNotif(id) {
  const index = notifications.findIndex((x) => x.id === id);
  if (index > -1) {
    notifications.splice(index, 1); // Hiq njoftimin
    render(currentFilter);          // Rifresko listën
    updateTabCounts();              // Përditëso numrin në tab-e
    updateUnreadCount();            // Përditëso badge-in
  }
}

// Shfaq modal me detaje të plota të njoftimit
function viewDetails(id) {
  const n = notifications.find((x) => x.id === id);
  if (!n) return;

  const modal = document.createElement("div");
  modal.className = "notifications-modal-overlay";
  modal.innerHTML = `
        <div class="notifications-modal-content">
            <div class="notifications-modal-header">
                <h3>${n.label}</h3>
                <span class="notifications-modal-close">&times;</span>
            </div>
            <div class="notifications-modal-body">
                <div class="detail-grid">
                    <div class="detail-section">
                        <h4>Incident Overview</h4>
                        <div class="detail-row">
                            <span class="detail-label">Type:</span>
                            <span class="detail-value">${n.type}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">What Happened:</span>
                            <span class="detail-value">${n.whatHappened}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Severity Level:</span>
                            <span class="detail-value severity-${n.severity.toLowerCase()}">${n.severity}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Status:</span>
                            <span class="detail-value">${n.status}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Priority:</span>
                            <span class="detail-value">${n.priority ? "High Priority" : "Normal"}</span>
                        </div>
                    </div>

                    <div class="detail-section">
                        <h4>Location & Time</h4>
                        <div class="detail-row">
                            <span class="detail-label">Location:</span>
                            <span class="detail-value">${n.location}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Coordinates:</span>
                            <span class="detail-value">${n.coordinates.lat.toFixed(4)}, ${n.coordinates.lng.toFixed(4)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Time:</span>
                            <span class="detail-value">${n.time} (${n.timestamp})</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Reported By:</span>
                            <span class="detail-value">${n.reportedBy}</span>
                        </div>
                    </div>

                    <div class="detail-section full-width">
                        <h4>Description</h4>
                        <p class="description-text">${n.description}</p>
                    </div>

                    <div class="detail-section">
                        <h4>Response Details</h4>
                        <div class="detail-row">
                            <span class="detail-label">Incident ID:</span>
                            <span class="detail-value">${n.incidentId}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Units Assigned:</span>
                            <span class="detail-value">${n.unitsAssigned.join(", ")}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Evidence:</span>
                            <span class="detail-value">${n.evidence.join(", ")}</span>
                        </div>
                    </div>

                    <div class="detail-section full-width">
                        <h4>Incident Photo</h4>
                        <div class="detail-photo">
                            <img src="https://via.placeholder.com/600x300/3b82f6/ffffff?text=${encodeURIComponent(n.label)}" alt="Incident Photo">
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

  document.body.appendChild(modal);

  // Mbyll modal me klik mbi X ose jashtë modalit
  modal.querySelector(".notifications-modal-close").onclick = () => modal.remove();
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
}

// Përditëso numrin e njoftimeve të palexuara dhe ruaj në localStorage
function updateUnreadCount() {
  const unread = notifications.filter((n) => !n.read).length;
  localStorage.setItem("unreadNotifications", unread);
  if (typeof updateNotificationBadge === "function") {
    updateNotificationBadge(); // Rifresko badge global
  }
}

// Përditëso numrin e njoftimeve në tab-e
function updateTabCounts() {
  const allCount = notifications.length;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const priorityCount = notifications.filter((n) => n.priority).length;

  document.querySelector('.tab[data-filter="all"]').textContent = `All (${allCount})`;
  document.querySelector('.tab[data-filter="unread"]').textContent = `Unread (${unreadCount})`;
  document.querySelector('.tab[data-filter="priority"]').textContent = `Priority (${priorityCount})`;
}

// Filtrim me klik mbi tab-e
let currentFilter = "all";
document.querySelectorAll(".tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    currentFilter = tab.dataset.filter;
    render(currentFilter);
  };
});

// Mark all as read
document.getElementById("markAllBtn").onclick = () => {
  notifications.forEach((n) => (n.read = true));
  render(currentFilter);
  updateUnreadCount();
};

// Inicializim pas ngarkimit të DOM
document.addEventListener("DOMContentLoaded", () => {
  render();             // Shfaq njoftimet fillestare
  updateTabCounts();    // Përditëso tab-et
  updateUnreadCount();  // Përditëso badge-in
});
