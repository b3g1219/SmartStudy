
const searchInput = document.getElementById("courseSearch");
const filterSelect = document.getElementById("courseFilter");
const courseCards = document.querySelectorAll(".course-card");

function filterCourses() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedFilter = filterSelect.value;

    courseCards.forEach((card) => {
        const courseName = card.querySelector("h3").textContent.toLowerCase();
        const courseCode = card.querySelector(".course-code").textContent.toLowerCase();

        const matchesSearch =
            courseName.includes(searchTerm) ||
            courseCode.includes(searchTerm);

        const matchesFilter =
            selectedFilter === "all" ||
            courseCode.startsWith(selectedFilter.toLowerCase());

        card.hidden = !(matchesSearch && matchesFilter);
    });
}

searchInput.addEventListener("input", filterCourses);
filterSelect.addEventListener("change", filterCourses);
