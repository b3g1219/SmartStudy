
// Apply the saved theme whenever a page loads
const savedTheme = localStorage.getItem("smartstudy-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
} else {
    document.body.classList.remove("dark-mode");
}
