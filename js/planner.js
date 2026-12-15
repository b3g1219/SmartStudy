
const plannerForm = document.getElementById("plannerForm");
const sessionList = document.getElementById("studySessionList");

const totalSessions = document.getElementById("totalSessions");
const completedSessions = document.getElementById("completedSessions");
const pendingSessions = document.getElementById("pendingSessions");

const STORAGE_KEY = "smartstudy-study-sessions";

// Course names for displaying readable session details.
const courseNames = {
    COSC3023: "Operating Systems",
    COSC3081: "Web Programming",
    COSC3053: "Java Programming",
    COSC3061: "Software Engineering",
    COSC3101: "Automata and Complexity Theory",
    COSC3025: "Microprocessor and Assembly Language Programming",
    IRGI3021: "Global Trends"
};

// Load saved sessions.
function loadSessions() {
    try {
        const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));

        return Array.isArray(savedData) ? savedData : [];
    } catch (error) {
        console.error("Could not load study sessions:", error);
        return [];
    }
}

let studySessions = loadSessions();

// Save sessions to localStorage.
function saveSessions() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(studySessions)
        );
    } catch (error) {
        console.error("Could not save study sessions:", error);
        alert("Unable to save your sessions. Check your browser storage.");
    }
}

// Update the overview statistics.
function updateStatistics() {
    const total = studySessions.length;

    const completed = studySessions.filter(
        session => session.completed
    ).length;

    const pending = total - completed;

    totalSessions.textContent = total;
    completedSessions.textContent = completed;
    pendingSessions.textContent = pending;
}

// Create a session card safely using DOM methods.
function createSessionCard(session) {
    const article = document.createElement("article");
    article.className = "study-session-card";

    const details = document.createElement("div");
    details.className = "session-details";

    const title = document.createElement("h3");
    title.textContent = session.title;

    const course = document.createElement("p");
    course.textContent = courseNames[session.course] || session.course;

    const dateTime = document.createElement("p");
    dateTime.textContent =
        `${session.date} at ${session.time} · ${session.duration} minutes`;

    const status = document.createElement("span");
    status.className = session.completed
        ? "session-status completed"
        : "session-status pending";

    status.textContent = session.completed
        ? "Completed"
        : "Pending";

    details.append(title, course, dateTime, status);

    const actions = document.createElement("div");
    actions.className = "session-actions";

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "session-complete-btn";
    completeButton.dataset.action = "complete";
    completeButton.dataset.id = session.id;
    completeButton.textContent = session.completed
        ? "Completed"
        : "Complete";
    completeButton.disabled = session.completed;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "session-delete-btn";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = session.id;
    deleteButton.textContent = "Delete";

    actions.append(completeButton, deleteButton);
    article.append(details, actions);

    return article;
}

// Display all sessions.
function renderSessions() {
    sessionList.replaceChildren();

    // Sort sessions by date and time.
    const sortedSessions = [...studySessions].sort((a, b) => {
        return `${a.date} ${a.time}`.localeCompare(
            `${b.date} ${b.time}`
        );
    });

    if (sortedSessions.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No study sessions yet.";

        sessionList.appendChild(message);
        updateStatistics();
        return;
    }

    sortedSessions.forEach(session => {
        sessionList.appendChild(createSessionCard(session));
    });

    updateStatistics();
}

// Add a new study session.
plannerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("studyTitle").value.trim();
    const course = document.getElementById("studyCourse").value;
    const date = document.getElementById("studyDate").value;
    const time = document.getElementById("studyTime").value;
    const duration = Number(
        document.getElementById("studyDuration").value
    );

    if (!title || !course || !date || !time || duration < 15) {
        alert("Please enter valid study session details.");
        return;
    }

    const newSession = {
        id: crypto.randomUUID(),
        title,
        course,
        date,
        time,
        duration,
        completed: false
    };

    studySessions.push(newSession);

    saveSessions();
    renderSessions();

    plannerForm.reset();

    document.getElementById("studyDuration").value = 60;
});

// Handle Complete and Delete buttons.
sessionList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const sessionId = button.dataset.id;
    const action = button.dataset.action;

    if (action === "complete") {
        const session = studySessions.find(
            item => item.id === sessionId
        );

        if (session) {
            session.completed = true;
        }
    }

    if (action === "delete") {
        studySessions = studySessions.filter(
            item => item.id !== sessionId
        );
    }

    saveSessions();
    renderSessions();
});

// Initialize the planner.
renderSessions();
