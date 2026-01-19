// ----------------------
// Menaxhimi i modalit për krijimin e incidenteve
// ----------------------
const openCreate = document.getElementById("openCreate"); // butoni për hapjen e modalit
const modalBackdrop = document.getElementById("modalBackdrop"); // sfondi i modalit
const cancelModal = document.getElementById("cancelModal"); // butoni për mbylljen e modalit

// Hap modalin kur klikojmë butonin "openCreate"
openCreate.onclick = () => {
  modalBackdrop.style.display = "block";
};

// Mbyll modalin kur klikojmë butonin "cancelModal"
cancelModal.onclick = () => {
  modalBackdrop.style.display = "none";
};

// ----------------------
// Harta dhe markers për incidente
// ----------------------
let map; // objekti i hartës
let markers = []; // lista e markers të incidenteve

function initMap(incidents = []) {
  // Nëse harta ekziston, e fshijmë para se të inicializojmë përsëri
  if (map) {
    map.remove();
  }

  // Qendra default e hartës (New York për shembull)
  const defaultCenter = [40.7128, -74.006];

  // Inicializojmë hartën me Leaflet
  map = L.map("map").setView(defaultCenter, 10);

  // Shtojmë layer-in e OpenStreetMap
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  // Fshijmë markers ekzistues
  markers.forEach((marker) => map.removeLayer(marker));
  markers = [];

  // Shtojmë markers për secilin incident
  incidents.forEach((incident) => {
    if (incident.location && incident.location.coordinates) {
      const [lng, lat] = incident.location.coordinates; // marrim koordinatat [lng, lat]
      const marker = L.marker([lat, lng]).addTo(map).bindPopup(`
                    <strong>${incident.title}</strong><br>
                    ${incident.description}<br>
                    Status: ${incident.status}<br>
                    Type: ${incident.type}
                `); // shtojmë popup me info të incidentit
      markers.push(marker); // ruajmë marker-in në listë
    }
  });

  // Nëse ka markers, rregullojmë view për të përshtatur të gjithë marker-at
  if (markers.length > 0) {
    const group = new L.featureGroup(markers);
    map.fitBounds(group.getBounds().pad(0.1)); // shtojmë pak buffer rreth marker-ave
  }
}

// ----------------------
// Ngarkimi i incidenteve nga API dhe shfaqja në hartë
// ----------------------
async function loadIncidents() {
  try {
    const data = await apiRequest("/api/incidents"); // kërkohet lista e incidenteve nga serveri
    const incidents = data.incidents || []; // marrim array i incidenteve
    initMap(incidents); // inicializojmë hartën me këto incidente
  } catch (error) {
    console.error("Error loading incidents:", error);
  }
}

// ----------------------
// Inicializimi kur DOM është i ngarkuar
// ----------------------
document.addEventListener("DOMContentLoaded", () => {
  initMap(); // inicializim harta pa incidente
  loadIncidents(); // ngarkojmë incidente nga API dhe i shfaqim në hartë
});
