// Lista e njoftimeve
const notifications = [
  {
    id: 1,
    message:
      "Main Street is under construction. Please use Oak Avenue as an alternative route.",
    location: "Main Street, between 5th and 7th Ave",
    coordinates: { lat: 40.7128, lng: -74.006 }, // koordinatat për hartë
    timestamp: new Date("2026-01-14T15:30:00"), // data e njoftimit
    read: false, // a është lexuar
  },
  {
    id: 2,
    message: "Accident reported on Park Avenue. Expect delays.",
    location: "Park Avenue & 34th Street",
    coordinates: { lat: 40.7484, lng: -73.9857 },
    timestamp: new Date("2026-01-14T14:45:00"),
    read: false,
  },
  {
    id: 3,
    message: "Road closure on Broadway for city event.",
    location: "Broadway, from 42nd to 47th Street",
    coordinates: { lat: 40.7559, lng: -73.9861 },
    timestamp: new Date("2026-01-14T13:20:00"),
    read: true,
  },
];

// Elementet kryesore të DOM-it
const notificationBtn = document.getElementById("notificationBtn"); // butoni i belës së njoftimeve
const notificationDropdown = document.getElementById("notificationDropdown"); // dropdown njoftimesh
const notificationList = document.getElementById("notificationList"); // lista e njoftimeve
const notificationCount = document.getElementById("notificationCount"); // shfaq numrin e njoftimeve të pa lexuara
const markAllReadBtn = document.getElementById("markAllRead"); // butoni "Mark all as read"
const notificationModal = document.getElementById("notificationModal"); // modal për detaje
const modalMessage = document.getElementById("modalMessage"); // përmbajtja e modalit
const closeModal = document.querySelector(".close-modal"); // butoni për mbyllje
const closeModalBtn = document.getElementById("closeModal");
let notificationMap = null; // harta e modalit

// Funksion për të kthyer kohën në "X min/hours/days ago"
function formatTimeAgo(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
}

// Funksion për të hapur/mbyllur dropdown-in e njoftimeve
function toggleDropdown() {
  notificationDropdown.classList.toggle("show");

  // Kur hapet dropdown, shëno të gjitha si të lexuara
  if (notificationDropdown.classList.contains("show")) {
    notifications.forEach((notification) => {
      if (!notification.read) {
        notification.read = true;
      }
    });
    updateNotificationCount();
    renderNotifications();
  }
}

// Përditëson numrin e njoftimeve të pa lexuara në badge
function updateNotificationCount() {
  const unreadCount = notifications.filter((n) => !n.read).length;
  const notificationBadges = document.querySelectorAll(".notification-badge");

  notificationBadges.forEach((badge) => {
    badge.textContent = unreadCount;
    badge.style.display = unreadCount > 0 ? "flex" : "none";
  });

  // Përditëson badge global në faqen tjetër nëse ekziston funksioni
  if (typeof updateNotificationBadge === "function") {
    updateNotificationBadge();
  }
}

// Renderizon njoftimet në dropdown
function renderNotifications() {
  notificationList.innerHTML = "";

  if (notifications.length === 0) {
    notificationList.innerHTML =
      '<div class="no-notifications">No notifications</div>';
    return;
  }

  // Së pari shfaq të pa lexuarit, pastaj sipas timestamp
  const sortedNotifications = [...notifications].sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return b.timestamp - a.timestamp;
  });

  sortedNotifications.forEach((notification) => {
    const notificationItem = document.createElement("div");
    notificationItem.className = `notification-item ${
      notification.read ? "" : "unread"
    }`;
    notificationItem.dataset.id = notification.id;

    notificationItem.innerHTML = `
      <div class="notification-checkbox">
        <input type="checkbox" class="read-checkbox" ${
          notification.read ? "checked" : ""
        }>
      </div>
      <div class="notification-content">
        <p class="notification-message">${notification.message}</p>
        <div class="notification-time">${formatTimeAgo(
          notification.timestamp
        )}</div>
        <div class="notification-actions">
          <button class="btn-delete" data-notification-id="${notification.id}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `;

    notificationList.appendChild(notificationItem);
  });
}

// Funksion për të hapur modal me detaje dhe harta
function showNotificationDetails(notificationId) {
  const notification = notifications.find(
    (n) => n.id === parseInt(notificationId)
  );
  if (!notification) return;

  // Përditëso përmbajtjen e modalit
  document.getElementById("modalTitle").textContent = "Incident Notification";
  modalMessage.innerHTML = `
    <p><strong>Message:</strong> ${notification.message}</p>
    <p><strong>Location:</strong> ${notification.location}</p>
    <p><strong>Time:</strong> ${formatTimeAgo(notification.timestamp)}</p>
  `;

  // Inicjalizo ose përditëso hartën
  if (!notificationMap) {
    notificationMap = L.map("notificationMap").setView(
      [notification.coordinates.lat, notification.coordinates.lng],
      15
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(notificationMap);
  } else {
    notificationMap.setView(
      [notification.coordinates.lat, notification.coordinates.lng],
      15
    );
  }

  // Fshi markerat ekzistues dhe shto markerin e ri
  notificationMap.eachLayer((layer) => {
    if (layer instanceof L.Marker) {
      notificationMap.removeLayer(layer);
    }
  });

  L.marker([notification.coordinates.lat, notification.coordinates.lng])
    .addTo(notificationMap)
    .bindPopup(notification.location)
    .openPopup();

  // Shfaq modalin dhe ndalo scroll-in e faqes
  notificationModal.style.display = "flex";
  document.body.style.overflow = "hidden";
}

// Funksion për mbylljen e modalit
function closeNotificationModal() {
  notificationModal.style.display = "none";
  document.body.style.overflow = "auto";
}

// Shënon një njoftim si të lexuar
function markAsRead(notificationId) {
  const notification = notifications.find(
    (n) => n.id === parseInt(notificationId)
  );
  if (notification && !notification.read) {
    notification.read = true;
    updateNotificationCount();
    renderNotifications();
  }
}

// Fshin një njoftim
function deleteNotification(notificationId) {
  const index = notifications.findIndex(
    (n) => n.id === parseInt(notificationId)
  );
  if (index > -1) {
    notifications.splice(index, 1);
    updateNotificationCount();
    renderNotifications();
  }
}

// Shënon të gjitha njoftimet si të lexuara
function markAllAsRead() {
  let updated = false;
  notifications.forEach((notification) => {
    if (!notification.read) {
      notification.read = true;
      updated = true;
    }
  });

  if (updated) {
    updateNotificationCount();
    renderNotifications();
  }
}

// Event listeners
if (notificationBtn) {
  notificationBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });
}

// Mbyll dropdown kur klikohet jashtë
document.addEventListener("click", (e) => {
  if (
    !notificationBtn.contains(e.target) &&
    !notificationDropdown.contains(e.target)
  ) {
    notificationDropdown.classList.remove("show");
  }
});

// Mark all as read button
if (markAllReadBtn) {
  markAllReadBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    markAllAsRead();
  });
}

// Handler për view/delete/check
document.addEventListener("click", (e) => {
  const target = e.target.closest(".btn-view, .btn-delete, .read-checkbox");
  if (!target) return;

  e.stopPropagation();
  const notificationItem = target.closest(".notification-item");
  if (!notificationItem) return;

  const notificationId = notificationItem.dataset.id;

  if (target.classList.contains("btn-view")) {
    showNotificationDetails(notificationId);
  } else if (target.classList.contains("btn-delete")) {
    deleteNotification(notificationId);
  } else if (target.classList.contains("read-checkbox")) {
    if (target.checked) {
      markAsRead(notificationId);
    }
  }
});

// Close modal buttons
if (closeModal) closeModal.addEventListener("click", closeNotificationModal);
if (closeModalBtn)
  closeModalBtn.addEventListener("click", closeNotificationModal);

// Close modal kur klikohet jashtë
window.addEventListener("click", (e) => {
  if (e.target === notificationModal) {
    closeNotificationModal();
  }
});

// Inicializo njoftimet kur DOM është gati
function initNotifications() {
  updateNotificationCount();
  renderNotifications();
}

document.addEventListener("DOMContentLoaded", initNotifications);

// Funksionet globale për HTML event handlers
window.showNotificationDetails = showNotificationDetails;
window.markAsRead = markAsRead;
window.deleteNotification = deleteNotification;
