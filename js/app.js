
// ==========================================
// SMARTSTUDY DASHBOARD
// ==========================================

const STORAGE = {
    profile: "smartstudy-profile",
    assignments: "smartstudy-assignments",
    sessions: "smartstudy-study-sessions",
    events: "smartstudy-calendar-events"
};

const courseNames = {
    COSC3023: "Operating Systems",
    COSC3081: "Web Programming",
    COSC3053: "Java Programming",
    COSC3061: "Software Engineering",
    COSC3101: "Automata and Complexity Theory",
    COSC3025: "Microprocessor and Assembly Language Programming",
    IRGI3021: "Global Trends"
};

const COURSE_COUNT = Object.keys(courseNames).length;


// ==========================================
// STORAGE HELPERS
// ==========================================

function readDashboardStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch (error) {
        console.error(`Could not read ${key}:`, error);
        return fallback;
    }
}

function getTodayString() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function formatTime(timeString) {
    if (!timeString) return "Time unavailable";

    const [hours, minutes] = timeString.split(":").map(Number);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
        return "Time unavailable";
    }

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function createMessage(message) {
    const paragraph = document.createElement("p");
    paragraph.className = "empty-message";
    paragraph.textContent = message;

    return paragraph;
}

function getCourseName(courseCode) {
    return courseNames[courseCode] || courseCode || "Course unavailable";
}

function getDaysRemaining(deadline) {
    const today = new Date(`${getTodayString()}T00:00:00`);
    const dueDate = new Date(`${deadline}T00:00:00`);

    if (Number.isNaN(dueDate.getTime())) return null;

    return Math.round((dueDate - today) / 86400000);
}


// ==========================================
// STUDENT PROFILE
// ==========================================

function renderStudentProfile() {
    const profile = readDashboardStorage(STORAGE.profile, {});

    const name =
        profile.studentName ||
        profile.name ||
        profile.fullName ||
        "Student";

    const section =
        profile.studentSection ||
        profile.section ||
        "3rd Year";

    const department =
        profile.studentDepartment ||
        profile.department ||
        "Computer Science";

    const initials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("") || "S";

    document.getElementById("welcomeMessage").textContent =
        `Welcome back, ${name}!`;

    document.getElementById("topbarStudentName").textContent = name;

    document.getElementById("topbarStudentDetails").textContent =
        `${department} • ${section}`;

    document.getElementById("dashboardAvatar").textContent = initials;
}


// ==========================================
// ASSIGNMENT DATA
// ==========================================

function getDashboardAssignments() {
    const assignments = readDashboardStorage(
        STORAGE.assignments,
        []
    );

    // The new Assignment Manager stores an array of objects.
    return Array.isArray(assignments) ? assignments : [];
}


// ==========================================
// ASSIGNMENT STATISTICS
// ==========================================

function renderAssignmentStatistics(assignments) {
    const total = assignments.length;

    const completed = assignments.filter(
        assignment => assignment.status === "completed"
    ).length;

    const pending = total - completed;

    const percentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    document.getElementById("dashboardTotalCourses").textContent =
        COURSE_COUNT;

    document.getElementById("dashboardPendingAssignments").textContent =
        pending;

    document.getElementById("dashboardCompletedAssignments").textContent =
        completed;

    document.getElementById("dashboardAssignmentProgress").textContent =
        `${percentage}%`;
}


// ==========================================
// UPCOMING ASSIGNMENTS
// ==========================================

function renderUpcomingAssignments(assignments) {
    const container = document.getElementById(
        "dashboardAssignmentList"
    );

    container.replaceChildren();

    const today = getTodayString();

    const upcoming = assignments
        .filter(assignment =>
            assignment.status !== "completed" &&
            assignment.deadline
        )
        .sort((a, b) =>
            a.deadline.localeCompare(b.deadline)
        )
        .slice(0, 4);

    if (upcoming.length === 0) {
        container.appendChild(
            createMessage("No upcoming assignments. You're all caught up!")
        );
        return;
    }

    upcoming.forEach(assignment => {
        const item = document.createElement("article");
        item.className = "assignment-item";

        const info = document.createElement("div");
        info.className = "assignment-info";

        const title = document.createElement("h4");
        title.textContent = assignment.title;

        const course = document.createElement("p");
        course.textContent = getCourseName(assignment.course);

        info.append(title, course);

        const deadline = document.createElement("span");
        deadline.className = "deadline";

        const daysRemaining = getDaysRemaining(assignment.deadline);

        if (daysRemaining === null) {
            deadline.textContent = "Invalid deadline";
        } else if (daysRemaining < 0) {
            deadline.textContent = "Overdue";
            deadline.classList.add("urgent");
        } else if (daysRemaining === 0) {
            deadline.textContent = "Today";
            deadline.classList.add("urgent");
        } else if (daysRemaining === 1) {
            deadline.textContent = "Tomorrow";
            deadline.classList.add("urgent");
        } else {
            deadline.textContent = `In ${daysRemaining} days`;
        }

        item.append(info, deadline);
        container.appendChild(item);
    });
}


// ==========================================
// TODAY'S STUDY PLAN
// ==========================================

function renderTodayStudyPlan() {
    const container = document.getElementById(
        "dashboardStudyList"
    );

    container.replaceChildren();

    const sessions = readDashboardStorage(STORAGE.sessions, []);
    const today = getTodayString();

    const todaySessions = (Array.isArray(sessions) ? sessions : [])
        .filter(session => session.date === today)
        .sort((a, b) =>
            (a.time || "").localeCompare(b.time || "")
        );

    if (todaySessions.length === 0) {
        container.appendChild(
            createMessage("No study sessions planned for today.")
        );
        return;
    }

    todaySessions.forEach(session => {
        const item = document.createElement("article");
        item.className = "schedule-item";

        const time = document.createElement("span");
        time.className = "schedule-time";
        time.textContent = formatTime(session.time);

        const details = document.createElement("div");
        details.className = "schedule-details";

        const title = document.createElement("h4");
        title.textContent = session.title;

        const course = document.createElement("p");
        course.textContent = getCourseName(session.course);

        const status = document.createElement("p");
        status.textContent = session.completed
            ? "Completed"
            : "Pending";

        status.className = session.completed
            ? "session-status completed"
            : "session-status pending";

        details.append(title, course, status);
        item.append(time, details);

        container.appendChild(item);
    });
}


// ==========================================
// UPCOMING CALENDAR EVENTS
// ==========================================

function renderUpcomingEvents() {
    const container = document.getElementById(
        "dashboardEventsList"
    );

    container.replaceChildren();

    const events = readDashboardStorage(STORAGE.events, []);
    const sessions = readDashboardStorage(STORAGE.sessions, []);

    const today = getTodayString();

    const personalEvents = (Array.isArray(events) ? events : [])
        .map(event => ({
            title: event.title,
            date: event.date,
            time: event.time,
            type: "Personal Event"
        }));

    const studyEvents = (Array.isArray(sessions) ? sessions : [])
        .map(session => ({
            title: session.title,
            date: session.date,
            time: session.time,
            type: "Study Session"
        }));

    const upcoming = [...personalEvents, ...studyEvents]
        .filter(event => event.date && event.date >= today)
        .sort((a, b) =>
            `${a.date} ${a.time || ""}`.localeCompare(
                `${b.date} ${b.time || ""}`
            )
        )
        .slice(0, 4);

    if (upcoming.length === 0) {
        container.appendChild(
            createMessage("No upcoming events scheduled.")
        );
        return;
    }

    upcoming.forEach(event => {
        const item = document.createElement("article");
        item.className = "assignment-item";

        const info = document.createElement("div");
        info.className = "assignment-info";

        const title = document.createElement("h4");
        title.textContent = event.title;

        const type = document.createElement("p");
        type.textContent = event.type;

        info.append(title, type);

        const date = document.createElement("span");
        date.className = "deadline";
        date.textContent = formatDate(event.date);

        item.append(info, date);
        container.appendChild(item);
    });
}


// ==========================================
// STUDY OVERVIEW
// ==========================================

function renderStudyOverview() {
    const container = document.getElementById(
        "dashboardStudyOverview"
    );

    container.replaceChildren();

    const storedSessions = readDashboardStorage(
        STORAGE.sessions,
        []
    );

    const sessions = Array.isArray(storedSessions)
        ? storedSessions
        : [];

    const completed = sessions.filter(
        session => session.completed
    ).length;

    const pending = sessions.length - completed;

    const totalMinutes = sessions
        .filter(session => session.completed)
        .reduce(
            (sum, session) => sum + (Number(session.duration) || 0),
            0
        );

    const summary = [
        ["Total Study Sessions", sessions.length],
        ["Completed Sessions", completed],
        ["Pending Sessions", pending],
        [
            "Completed Study Time",
            `${Math.round(totalMinutes / 60 * 10) / 10} hours`
        ]
    ];

    summary.forEach(([label, value]) => {
        const item = document.createElement("article");
        item.className = "schedule-item";

        const details = document.createElement("div");
        details.className = "schedule-details";

        const title = document.createElement("h4");
        title.textContent = label;

        const result = document.createElement("p");
        result.textContent = value;

        details.append(title, result);
        item.appendChild(details);

        container.appendChild(item);
    });
}


// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

function renderDashboard() {
    renderStudentProfile();

    const assignments = getDashboardAssignments();

    renderAssignmentStatistics(assignments);
    renderUpcomingAssignments(assignments);

    renderTodayStudyPlan();
    renderUpcomingEvents();
    renderStudyOverview();
}

renderDashboard();
renderDashboardStudentDetails();

function renderDashboardStudentDetails() {
    const detailsElement = document.getElementById("dashboardStudentDetails");

    if (!detailsElement) return;

    const profile = JSON.parse(
        localStorage.getItem("smartstudy-profile") || "{}"
    );

    const details = [
        profile.studentId,
        profile.studentDepartment,
        "3rd Year",
        profile.studentSection ? `Section ${profile.studentSection}` : ""
    ].filter(Boolean);

    detailsElement.textContent = details.length
        ? details.join(" • ")
        : "Complete your student profile in Settings.";
}