
const STORAGE_KEY = "smartstudy-assignments";

const assignmentList = document.getElementById("assignmentList");

const searchInput = document.getElementById("assignmentSearch");
const courseFilter = document.getElementById("assignmentCourseFilter");
const statusFilter = document.getElementById("assignmentFilter");
const sortSelect = document.getElementById("assignmentSort");

const totalElement = document.getElementById("totalAssignments");
const pendingElement = document.getElementById("pendingAssignments");
const completedElement = document.getElementById("completedAssignments");

const formModal = document.getElementById("assignmentFormModal");
const detailsModal = document.getElementById("assignmentDetailsModal");

const assignmentForm = document.getElementById("assignmentForm");
const detailsContent = document.getElementById("assignmentDetailsContent");

const emptyMessage = document.getElementById("assignmentEmptyMessage");

const courseNames = {
    COSC3023: "Operating Systems",
    COSC3081: "Web Programming",
    COSC3053: "Java Programming",
    COSC3061: "Software Engineering",
    COSC3101: "Automata and Complexity Theory",
    COSC3025: "Microprocessor and Assembly Language",
    IRGI3021: "Global Trends"
};

const statusNames = {
    "not-started": "Not Started",
    "in-progress": "In Progress",
    submitted: "Submitted",
    completed: "Completed"
};

let assignments = loadAssignments();


// ------------------------------------------
// STORAGE
// ------------------------------------------

function loadAssignments() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Could not load assignments:", error);
        return [];
    }
}

function saveAssignments() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
}


// ------------------------------------------
// HELPERS
// ------------------------------------------

function generateId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : `assignment-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function formatDate(date) {
    if (!date) return "No deadline";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isOverdue(assignment) {
    return assignment.deadline &&
        assignment.deadline < getToday() &&
        assignment.status !== "completed" &&
        assignment.status !== "submitted";
}

function getStatusLabel(assignment) {
    return isOverdue(assignment)
        ? "Overdue"
        : statusNames[assignment.status] || "Not Started";
}


// ------------------------------------------
// RENDER ASSIGNMENTS
// ------------------------------------------

function renderAssignments() {
    assignmentList.innerHTML = "";

    let filteredAssignments = [...assignments];

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCourse = courseFilter.value;
    const selectedStatus = statusFilter.value;

    filteredAssignments = filteredAssignments.filter(assignment => {

        const searchText = [
            assignment.title,
            assignment.course,
            courseNames[assignment.course],
            assignment.description
        ].join(" ").toLowerCase();

        const matchesSearch = searchText.includes(searchTerm);

        const matchesCourse =
            selectedCourse === "all" ||
            assignment.course === selectedCourse;

        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "overdue"
                ? isOverdue(assignment)
                : assignment.status === selectedStatus);

        return matchesSearch && matchesCourse && matchesStatus;
    });

    // Sorting
    switch (sortSelect.value) {

        case "deadline":
            filteredAssignments.sort((a, b) =>
                (a.deadline || "9999-12-31").localeCompare(
                    b.deadline || "9999-12-31"
                )
            );
            break;

        case "priority": {
            const priorityOrder = { high: 1, medium: 2, low: 3 };

            filteredAssignments.sort((a, b) =>
                priorityOrder[a.priority] - priorityOrder[b.priority]
            );
            break;
        }

        case "newest":
            filteredAssignments.sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            );
            break;

        case "oldest":
            filteredAssignments.sort((a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
            );
            break;
    }

    filteredAssignments.forEach(assignment => {
        assignmentList.appendChild(createAssignmentRow(assignment));
    });

    emptyMessage.hidden = filteredAssignments.length !== 0;

    updateStatistics();
}


function createAssignmentRow(assignment) {

    const row = document.createElement("tr");

    const statusLabel = getStatusLabel(assignment);

    row.innerHTML = `
        <td>
            <strong>${escapeHTML(assignment.title)}</strong>
        </td>

        <td>${escapeHTML(assignment.course)}</td>

        <td>${formatDate(assignment.deadline)}</td>

        <td>
            <span class="assignment-priority ${assignment.priority}">
                ${escapeHTML(assignment.priority)}
            </span>
        </td>

        <td>
            <span class="status ${assignment.status}">
                ${escapeHTML(statusLabel)}
            </span>
        </td>

        <td>
            <div class="assignment-row-actions">
                <button class="assignment-action-btn details-btn"
                        data-action="details">
                    Details
                </button>

                <button class="assignment-action-btn edit-btn"
                        data-action="edit">
                    Edit
                </button>

                <button class="assignment-action-btn delete-btn"
                        data-action="delete">
                    Delete
                </button>
            </div>
        </td>
    `;

    row.dataset.id = assignment.id;

    return row;
}


// ------------------------------------------
// STATISTICS
// ------------------------------------------

function updateStatistics() {

    const total = assignments.length;

    const completed = assignments.filter(
        assignment => assignment.status === "completed"
    ).length;

    const pending = assignments.filter(
        assignment => assignment.status !== "completed"
    ).length;

    totalElement.textContent = total;
    pendingElement.textContent = pending;
    completedElement.textContent = completed;
}


// ------------------------------------------
// ADD ASSIGNMENT
// ------------------------------------------

function openAddAssignment() {

    assignmentForm.reset();

    document.getElementById("editingAssignmentId").value = "";

    document.getElementById("assignmentFormTitle").textContent =
        "Add Assignment";

    document.getElementById("assignmentStatus").value = "not-started";
    document.getElementById("assignmentPriority").value = "medium";

    formModal.hidden = false;
}

document.getElementById("openAddAssignment")
    .addEventListener("click", openAddAssignment);


// ------------------------------------------
// EDIT ASSIGNMENT
// ------------------------------------------

function editAssignment(id) {

    const assignment = assignments.find(item => item.id === id);

    if (!assignment) return;

    document.getElementById("editingAssignmentId").value = assignment.id;

    document.getElementById("assignmentTitle").value = assignment.title;
    document.getElementById("assignmentCourse").value = assignment.course;
    document.getElementById("assignmentDeadline").value = assignment.deadline;
    document.getElementById("assignmentPriority").value = assignment.priority;
    document.getElementById("assignmentStatus").value = assignment.status;

    document.getElementById("assignmentHours").value =
        assignment.estimatedHours || "";

    document.getElementById("assignmentDescription").value =
        assignment.description || "";

    document.getElementById("assignmentInstructions").value =
        assignment.instructions || "";

    document.getElementById("assignmentFormTitle").textContent =
        "Edit Assignment";

    formModal.hidden = false;
}


// ------------------------------------------
// SAVE ASSIGNMENT
// ------------------------------------------

assignmentForm.addEventListener("submit", event => {

    event.preventDefault();

    const editingId =
        document.getElementById("editingAssignmentId").value;

    const assignmentData = {

        title: document.getElementById("assignmentTitle").value.trim(),

        course: document.getElementById("assignmentCourse").value,

        deadline: document.getElementById("assignmentDeadline").value,

        priority: document.getElementById("assignmentPriority").value,

        status: document.getElementById("assignmentStatus").value,

        estimatedHours:
            Number(document.getElementById("assignmentHours").value) || 0,

        description:
            document.getElementById("assignmentDescription").value.trim(),

        instructions:
            document.getElementById("assignmentInstructions").value.trim()
    };

    if (!assignmentData.title || !assignmentData.course ||
        !assignmentData.deadline) {
        return;
    }

    if (editingId) {

        const index = assignments.findIndex(
            item => item.id === editingId
        );

        if (index !== -1) {
            assignments[index] = {
                ...assignments[index],
                ...assignmentData
            };
        }

    } else {

        assignments.push({
            id: generateId(),
            ...assignmentData,
            notes: "",
            subtasks: [],
            createdAt: new Date().toISOString()
        });
    }

    saveAssignments();
    renderAssignments();

    formModal.hidden = true;
});


// ------------------------------------------
// ASSIGNMENT DETAILS
// ------------------------------------------

function openAssignmentDetails(id) {

    const assignment = assignments.find(item => item.id === id);

    if (!assignment) return;

    detailsContent.innerHTML = `

        <div class="assignment-details-heading">

            <h2>${escapeHTML(assignment.title)}</h2>

            <div class="assignment-details-badges">

                <span class="assignment-priority ${assignment.priority}">
                    ${escapeHTML(assignment.priority)} priority
                </span>

                <span class="status ${assignment.status}">
                    ${escapeHTML(getStatusLabel(assignment))}
                </span>

            </div>

        </div>

        <div class="assignment-details-grid">

            <div>
                <span>Course</span>
                <strong>${escapeHTML(courseNames[assignment.course] || assignment.course)}</strong>
            </div>

            <div>
                <span>Deadline</span>
                <strong>${formatDate(assignment.deadline)}</strong>
            </div>

            <div>
                <span>Estimated Time</span>
                <strong>${assignment.estimatedHours || 0} hours</strong>
            </div>

            <div>
                <span>Created</span>
                <strong>${formatDate(assignment.createdAt?.slice(0, 10))}</strong>
            </div>

        </div>

        <div class="assignment-detail-block">
            <h3>Description</h3>
            <p>${escapeHTML(assignment.description || "No description provided.")}</p>
        </div>

        <div class="assignment-detail-block">
            <h3>Instructions</h3>
            <p>${escapeHTML(assignment.instructions || "No instructions provided.")}</p>
        </div>

        <div class="assignment-detail-block">
            <h3>Personal Notes</h3>

            <textarea id="assignmentPersonalNotes"
                      rows="4"
                      placeholder="Write your personal notes...">${escapeHTML(assignment.notes || "")}</textarea>

            <button type="button"
                    class="primary-btn"
                    id="saveAssignmentNotes">
                Save Notes
            </button>
        </div>

        <div class="assignment-detail-actions">

            <button type="button"
                    class="secondary-btn"
                    id="detailsEditButton">
                Edit Assignment
            </button>

            <button type="button"
                    class="primary-btn"
                    id="detailsStatusButton">
                ${assignment.status === "completed" ? "Mark as Not Started" : "Mark as Completed"}
            </button>

        </div>
    `;

    detailsModal.hidden = false;

    document.getElementById("saveAssignmentNotes")
        .addEventListener("click", () => {

            assignment.notes =
                document.getElementById("assignmentPersonalNotes").value;

            saveAssignments();

            const button = document.getElementById("saveAssignmentNotes");
            button.textContent = "Notes Saved";
        });

    document.getElementById("detailsEditButton")
        .addEventListener("click", () => {

            detailsModal.hidden = true;
            editAssignment(id);
        });

    document.getElementById("detailsStatusButton")
        .addEventListener("click", () => {

            assignment.status =
                assignment.status === "completed"
                    ? "not-started"
                    : "completed";

            saveAssignments();
            renderAssignments();
            openAssignmentDetails(id);
        });
}


// ------------------------------------------
// DELETE ASSIGNMENT
// ------------------------------------------

function deleteAssignment(id) {

    const assignment = assignments.find(item => item.id === id);

    if (!assignment) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${assignment.title}"?`
    );

    if (!confirmed) return;

    assignments = assignments.filter(item => item.id !== id);

    saveAssignments();
    renderAssignments();
}


// ------------------------------------------
// TABLE ACTIONS
// ------------------------------------------

assignmentList.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const row = button.closest("tr");
    const id = row.dataset.id;

    const action = button.dataset.action;

    if (action === "details") {
        openAssignmentDetails(id);
    }

    if (action === "edit") {
        editAssignment(id);
    }

    if (action === "delete") {
        deleteAssignment(id);
    }
});


// ------------------------------------------
// MODAL CONTROLS
// ------------------------------------------

function closeFormModal() {
    formModal.hidden = true;
}

function closeDetailsModal() {
    detailsModal.hidden = true;
}

document.getElementById("closeAssignmentForm")
    .addEventListener("click", closeFormModal);

document.getElementById("cancelAssignmentForm")
    .addEventListener("click", closeFormModal);

document.getElementById("closeAssignmentDetails")
    .addEventListener("click", closeDetailsModal);


// Close modal when clicking outside its content.
[formModal, detailsModal].forEach(modal => {

    modal.addEventListener("click", event => {

        if (event.target === modal) {
            modal.hidden = true;
        }
    });
});


// Close modal using Escape key.
document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeFormModal();
        closeDetailsModal();
    }
});


// ------------------------------------------
// SEARCH, FILTER AND SORT
// ------------------------------------------

searchInput.addEventListener("input", renderAssignments);
courseFilter.addEventListener("change", renderAssignments);
statusFilter.addEventListener("change", renderAssignments);
sortSelect.addEventListener("change", renderAssignments);


// ------------------------------------------
// INITIALIZE
// ------------------------------------------

renderAssignments();
