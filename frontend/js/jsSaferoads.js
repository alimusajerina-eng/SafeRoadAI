// Presim derisa DOM-i të jetë i ngarkuar plotësisht
document.addEventListener("DOMContentLoaded", function () {
  // ----------------------
  // Linja e incidenteve (Line Chart)
  // ----------------------
  const incidentsCtx = document.getElementById("incidentsChart");
  if (incidentsCtx) {
    new Chart(incidentsCtx, {
      type: "line", // grafiku linjë
      data: {
        labels: ["Nov 26", "Nov 27", "Nov 28", "Nov 29", "Nov 30"], // ditët
        datasets: [
          {
            label: "Incidents", // emri i dataset-it
            data: [32, 54, 40, 64, 48], // të dhënat për çdo ditë
            borderColor: "#1e88e5", // ngjyra e linjës
            backgroundColor: "rgba(30, 136, 229, 0.1)", // ngjyra e mbushjes poshtë linjës
            borderWidth: 2, // trashësia e linjës
            tension: 0.4, // rrëshqitja e linjës për të bërë të rrumbullakosur kthesat
            fill: true, // mbush poshtë linjës
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false }, // i përgjegjshëm për madhësinë
    });
  }

  // ----------------------
  // Grafiku rrethor (Pie Chart)
  // ----------------------
  const pieCtx = document.getElementById("pieChart");
  if (pieCtx) {
    new Chart(pieCtx, {
      type: "pie",
      data: {
        labels: ["Traffic", "Construction", "Other"], // kategoritë
        datasets: [
          {
            data: [45, 16, 39], // përqindjet për secilën kategori
            backgroundColor: ["#1e88e5", "#43a047", "#fb8c00"], // ngjyrat e secilës pjese
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  // ----------------------
  // Grafiku kolonë (Bar Chart)
  // ----------------------
  const barCtx = document.getElementById("barChart");
  if (barCtx) {
    new Chart(barCtx, {
      type: "bar",
      data: {
        labels: ["Main Street", "Highway Exit 20", "Oak Street Bridge"], // lokacionet
        datasets: [
          {
            label: "Incidents",
            data: [64, 32, 48], // numri i incidenteve për çdo lokacion
            backgroundColor: "#1e88e5", // ngjyra e kolonës
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  // ----------------------
  // Menaxhimi i modalit të raporteve
  // ----------------------
  let modal = document.getElementById("reportModal"); // modal container
  let btn = document.querySelector("button:nth-of-type(1)"); // butoni për hapjen
  let span = document.querySelector(".close"); // X për mbyllje
  let saveBtn = document.getElementById("saveReport"); // butoni për ruajtje
  let reportText = document.getElementById("reportText"); // textarea për raportin

  // Hap modalin kur klikojmë butonin
  if (btn) {
    btn.onclick = function () {
      modal.style.display = "block";
    };
  }

  // Mbyll modalin kur klikojmë X
  if (span) {
    span.onclick = function () {
      modal.style.display = "none";
    };
  }

  // Mbyll modalin kur klikojmë jashtë tij
  window.onclick = function (event) {
    if (event.target == modal) {
      modal.style.display = "none";
    }
  };

  // Ruaj raportin
  if (saveBtn) {
    saveBtn.onclick = function () {
      let report = reportText.value.trim(); // merr tekstin e raportit dhe hiq hapësirat e panevojshme
      if (report) {
        alert("Raporti u ruajt: " + report);
        reportText.value = ""; // pastroni textarea
        modal.style.display = "none"; // mbyll modalin
      } else {
        alert("Ju lutem shkruani raportin para se ta ruani.");
      }
    };
  }
});
