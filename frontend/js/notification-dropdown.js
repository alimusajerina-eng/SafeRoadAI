// ----------------------
// Klasa për menaxhimin e dropdown-it të njoftimeve
// ----------------------
class NotificationDropdown {
  constructor() {
    this.notifications = []; // lista e njoftimeve
    this.unreadCount = 0; // numri i njoftimeve të palexuara
    this.dropdown = null; // elementi dropdown
    this.bellButton = null; // butoni i zileve (bell)
    this.badge = null; // badge për numrin e palexuar
    this.initialize(); // inicializim elementesh dhe eventesh
    this.loadNotifications(); // ngarkojmë njoftimet
  }

  // ----------------------
  // Inicializimi i elementeve dhe eventeve
  // ----------------------
  initialize() {
    // HTML i dropdown-it
    const dropdownHTML = `
      <div class="notification-dropdown">
        <div class="notification-header">
          <h4>Notifications</h4>
          <button class="mark-all-read">Mark all as read</button>
        </div>
        <div class="notification-list">
          <div class="no-notifications">No new notifications</div>
        </div>
      </div>
    `;

    // Marrim elementet nga DOM
    this.dropdown = document.querySelector(".notification-dropdown");
    this.notificationList = document.querySelector(".notification-list");
    this.noNotifications = document.querySelector(".no-notifications");

    // Klikimi mbi butonin "Mark all as read"
    document
      .querySelector(".mark-all-read")
      ?.addEventListener("click", () => this.markAllAsRead());

    // Mbyll dropdown kur klikohet jashtë tij ose jashtë zileve
    document.addEventListener("click", (e) => {
      if (
        !e.target.closest(".notification-dropdown") &&
        !e.target.closest(".notification-bell")
      ) {
        this.closeDropdown();
      }
    });
  }

  // ----------------------
  // Ngarkimi i njoftimeve (nga API ose si shembull)
  // ----------------------
  loadNotifications() {
    this.notifications = [
      {
        id: 1,
        title: "Road Closure Alert",
        message:
          "Main Street is closed for construction. Please use alternate routes.",
        location: "Main Street, between 1st and 2nd Ave",
        timestamp: "10 minutes ago",
        read: false, // false = e palexuar
        coordinates: { lat: 37.7749, lng: -122.4194 },
      },
      {
        id: 2,
        title: "Traffic Advisory",
        message: "Accident reported on Oak Street. Expect delays.",
        location: "Oak Street & Pine Road",
        timestamp: "25 minutes ago",
        read: false,
        coordinates: { lat: 37.775, lng: -122.4184 },
      },
    ];

    this.updateUnreadCount(); // përditësojmë badge
    this.renderNotifications(); // shfaqim njoftimet
  }

  // ----------------------
  // Shfaq njoftimet në dropdown
  // ----------------------
  renderNotifications() {
    if (this.notifications.length === 0) {
      // Nëse nuk ka njoftime
      this.noNotifications.style.display = "block";
      this.notificationList.innerHTML = "";
      return;
    }

    this.noNotifications.style.display = "none";

    // Krijojmë HTML për secilin notification
    this.notificationList.innerHTML = this.notifications
      .map(
        (notification) => `
      <div class="notification-item ${
        notification.read ? "read" : "unread"
      }" data-id="${notification.id}">
        <div class="notification-checkbox">
          <input type="checkbox" ${notification.read ? "checked" : ""}>
        </div>
        <div class="notification-content">
          <div class="notification-title">${notification.title}</div>
          <div class="notification-message">${notification.message}</div>
          <div class="notification-footer">
            <span class="notification-time">${notification.timestamp}</span>
            <div class="notification-actions">
              <button class="delete-notification" data-id="${notification.id}">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    // Event për klikimin mbi checkbox për të lexuar/në proces
    document
      .querySelectorAll('.notification-item input[type="checkbox"]')
      .forEach((checkbox) => {
        checkbox.addEventListener("change", (e) => {
          const id = parseInt(
            e.target.closest(".notification-item").dataset.id
          );
          this.toggleReadStatus(id, e.target.checked);
        });
      });

    // Event për fshirjen e njoftimit
    document.querySelectorAll(".delete-notification").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = parseInt(e.target.closest("button").dataset.id);
        this.deleteNotification(id);
      });
    });
  }

  // ----------------------
  // Shfaq detajet e njoftimit kur klikohet
  // ----------------------
  showNotificationDetails(id) {
    const notification = this.notifications.find((n) => n.id === id);
    if (!notification) return;

    // Kur shikohet, shënohet si e lexuar
    if (!notification.read) {
      notification.read = true;
      this.updateUnreadCount();
      this.renderNotifications();
    }
  }

  // ----------------------
  // Ndryshon statusin lexuar/palexuar
  // ----------------------
  toggleReadStatus(id, isRead) {
    const notification = this.notifications.find((n) => n.id === id);
    if (notification) {
      notification.read = isRead;
      this.updateUnreadCount();
    }
  }

  // ----------------------
  // Shënon të gjitha si lexuar
  // ----------------------
  markAllAsRead() {
    this.notifications.forEach((n) => (n.read = true));
    this.updateUnreadCount();
    this.renderNotifications();
  }

  // ----------------------
  // Fshirja e një njoftimi
  // ----------------------
  deleteNotification(id) {
    this.notifications = this.notifications.filter((n) => n.id !== id);
    this.updateUnreadCount();
    this.renderNotifications();
  }

  // ----------------------
  // Përditëson badge-in me numrin e palexuar
  // ----------------------
  updateUnreadCount() {
    this.unreadCount = this.notifications.filter((n) => !n.read).length;
    const badge = document.querySelector(".notification-badge");
    if (badge) {
      badge.textContent = this.unreadCount;
      badge.style.display = this.unreadCount > 0 ? "flex" : "none";
    }
    // Nëse ekziston funksioni global për badge, thirret
    if (typeof updateNotificationBadge === "function") {
      updateNotificationBadge();
    }
  }

  // ----------------------
  // Hap/Mbyll dropdown
  // ----------------------
  toggleDropdown() {
    if (this.dropdown.style.display === "block") {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  openDropdown() {
    this.dropdown.style.display = "block";
    // Poziciono dropdown poshtë zileve
    const bell = document.querySelector(".notification-bell");
    if (bell) {
      const rect = bell.getBoundingClientRect();
      this.dropdown.style.top = `${rect.bottom + window.scrollY}px`;
      this.dropdown.style.right = `${window.innerWidth - rect.right}px`;
    }
  }

  closeDropdown() {
    this.dropdown.style.display = "none";
  }
}

// ----------------------
// Inicializimi kur DOM është gati
// ----------------------
document.addEventListener("DOMContentLoaded", () => {
  const notificationDropdown = new NotificationDropdown();

  // Shto event për klikimin mbi zile (bell)
  const bellButton = document.querySelector(".notification-bell");
  if (bellButton) {
    bellButton.addEventListener("click", (e) => {
      e.stopPropagation(); // mos përhap klikimin
      notificationDropdown.toggleDropdown();
    });
  }
});
