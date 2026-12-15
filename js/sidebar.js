
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

// Create the overlay once on each page.
const sidebarOverlay = document.createElement("div");
sidebarOverlay.className = "sidebar-overlay";
document.body.appendChild(sidebarOverlay);

function openSidebar() {
    sidebar.classList.add("sidebar-open");
    sidebarOverlay.classList.add("overlay-visible");
    document.body.classList.add("menu-open");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
}

function closeSidebar() {
    sidebar.classList.remove("sidebar-open");
    sidebarOverlay.classList.remove("overlay-visible");
    document.body.classList.remove("menu-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
}

menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.contains("sidebar-open");

    if (isOpen) {
        closeSidebar();
    } else {
        openSidebar();
    }
});

// Close when the user clicks outside the sidebar.
sidebarOverlay.addEventListener("click", closeSidebar);

// Close when a navigation link is selected.
sidebar.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", closeSidebar);
});

// Close with Escape.
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeSidebar();
    }
});

// Reset the menu when returning to desktop width.
window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
        closeSidebar();
    }
});
