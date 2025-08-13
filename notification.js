const notificationBtn = document.querySelector(".notification-btn");
const notificationDropdown = document.getElementById("notificationDropdown");
const clearNotifications = document.getElementById("clearNotifications");
const notificationBadge = document.getElementById("notificationBadge");
const notificationList = document.getElementById("notificationList");

// Toggle dropdown
notificationBtn.addEventListener("click", (e) => {
  e.stopPropagation(); // prevent closing when clicking button
  notificationDropdown.classList.toggle("hidden");
});

// Close when clicking outside
document.addEventListener("click", () => {
  notificationDropdown.classList.add("hidden");
});

// Clear notifications
clearNotifications.addEventListener("click", () => {
  notificationList.innerHTML = "<li>No notifications</li>";
  notificationBadge.textContent = "0";
  notificationBadge.style.display = "none";
});
