// Lista e njësive operative me detaje
const units = [
  {
    id: "Unit-000",
    type: "Police",
    officer: "S. Smith #1234",
    vehicle: "Cruiser P12",
    location: "Sector 3 - Main St.",
    status: "available", // gjendja aktuale e njësisë
    assignment: "None", // detyra aktuale
    lastActive: "5 min ago", // koha e fundit aktive
  },
  {
    id: "Unit-001",
    type: "Police",
    officer: "J. Carter #552",
    vehicle: "Cruiser P9",
    location: "Sector 2",
    status: "oncall", // njësia është në thirrje
    assignment: "Responding", // duke u përgjigjur
    lastActive: "2 min ago",
  },
];

// Funksioni që ngarkon njësitë në tabelë
function loadUnits() {
  // Merr tbody të tabelës
  const tbody = document.getElementById("unitsTableBody");
  tbody.innerHTML = ""; // Fshi përmbajtjen ekzistuese për rifreskim

  // Për çdo njësitë në array, krijo një rresht në tabelë
  units.forEach((u) => {
    const row = `
            <tr>
                <td>${u.id}</td>
                <td>${u.type}</td>
                <td>${u.officer}</td>
                <td>${u.vehicle}</td>
                <td>${u.location}</td>
                <td>${u.status}</td>
                <td>${u.assignment}</td>
                <td>${u.lastActive}</td>
            </tr>
        `;
    tbody.innerHTML += row; // Shto rreshtin në tbody
  });
}

// Thirr funksionin për të ngarkuar njësitë kur ngarkohet skripti
loadUnits();
