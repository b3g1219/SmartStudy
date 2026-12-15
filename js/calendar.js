
 // ==========================================
 // SMARTSTUDY CALENDAR
 // ==========================================

const calendarMonth = document.getElementById("calendarMonth");
const calendarDays = document.getElementById("calendarDays");

const previousButton = document.getElementById("prevMonth");
const nextButton = document.getElementById("nextMonth");
const todayButton = document.getElementById("todayBtn");

const selectedDateTitle = document.getElementById("selectedDateTitle");
const selectedDayEvents = document.getElementById("selectedDayEvents");

const eventForm = document.getElementById("eventForm");

const STORAGE = {
    events: "smartstudy-calendar-events",
    sessions: "smartstudy-study-sessions",
    assignments: "smartstudy-assignments"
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

const today = new Date();

let displayedYear = today.getFullYear();
let displayedMonth = today.getMonth();

let selectedDate = formatDate(today);


// ==========================================
// DATE AND STORAGE HELPERS
// ==========================================

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function readStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error(`Could not read ${key}:`, error);
        return [];
    }
}

function saveEvents(events) {
    try {
        localStorage.setItem(STORAGE.events, JSON.stringify(events));
    } catch (error) {
        console.error("Could not save calendar events:", error);
        alert("Unable to save this event.");
    }
}

function getCourseName(courseCode) {
    return courseNames[courseCode] || courseCode || "Course unavailable";
}

function formatTime(timeString) {
    if (!timeString) return "";

    const [hours, minutes] = timeString.split(":").map(Number);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
        return "";
    }

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function generateEventId() {
    return window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}


// ==========================================
// GET ALL CALENDAR ACTIVITIES
// ==========================================

function getAllActivities() {
    const sessions = readStorage(STORAGE.sessions);
    const events = readStorage(STORAGE.events);
    const assignments = readStorage(STORAGE.assignments);

    const studyActivities = sessions.map(session => ({
        id: session.id,
        title: session.title,
        date: session.date,
        time: session.time || "",
        type: "study",
        course: getCourseName(session.course),
        completed: session.completed
    }));

    const personalActivities = events.map(event => ({
        id: event.id,
        title: event.title,
        date: event.date,
        time: event.time || "",
        type: "personal"
    }));

    const assignmentActivities = assignments
        .filter(assignment => assignment.deadline)
        .map(assignment => ({
            id: assignment.id,
            title: assignment.title,
            date: assignment.deadline,
            time: "",
            type: "assignment",
            course: getCourseName(assignment.course),
            status: assignment.status
        }));

    return [
        ...assignmentActivities,
        ...studyActivities,
        ...personalActivities
    ];
}


// ==========================================
// CALENDAR RENDERING
// ==========================================

function renderCalendar() {
    const firstDay = new Date(displayedYear, displayedMonth, 1);
    const lastDay = new Date(displayedYear, displayedMonth + 1, 0);

    calendarMonth.textContent = firstDay.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    calendarDays.replaceChildren();

    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    // Include the previous and next month's dates
    // to complete the calendar grid.
    const totalCells = Math.ceil((startingDay + totalDays) / 7) * 7;

    // Read activities once instead of reading storage
    // separately for every calendar date.
    const activities = getAllActivities();

    for (let i = 0; i < totalCells; i++) {
        const date = new Date(
            displayedYear,
            displayedMonth,
            i - startingDay + 1
        );

        const dateString = formatDate(date);

        const dayButton = document.createElement("button");
        dayButton.type = "button";
        dayButton.className = "calendar-day";
        dayButton.dataset.date = dateString;

        if (date.getMonth() !== displayedMonth) {
            dayButton.classList.add("other-month");
        }

        if (dateString === formatDate(new Date())) {
            dayButton.classList.add("today");
        }

        if (dateString === selectedDate) {
            dayButton.classList.add("selected");
        }

        const number = document.createElement("span");
        number.className = "day-number";
        number.textContent = date.getDate();

        dayButton.appendChild(number);

        const dayActivities = activities.filter(
            activity => activity.date === dateString
        );

        if (dayActivities.length > 0) {
            const markers = document.createElement("div");
            markers.className = "day-events";

            dayActivities.slice(0, 3).forEach(activity => {
                const marker = document.createElement("span");

                marker.className =
                    `day-event-marker ${activity.type}`;

                markers.appendChild(marker);
            });

            dayButton.appendChild(markers);
        }

        calendarDays.appendChild(dayButton);
    }

    renderSelectedDay();
}


// ==========================================
// SELECTED DAY ACTIVITIES
// ==========================================

function renderSelectedDay() {
    const activities = getAllActivities()
        .filter(activity => activity.date === selectedDate)
        .sort((a, b) =>
            (a.time || "23:59").localeCompare(b.time || "23:59")
        );

    selectedDateTitle.textContent = new Date(
        `${selectedDate}T00:00:00`
    ).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

    selectedDayEvents.replaceChildren();

    if (activities.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No activities scheduled for this date.";

        selectedDayEvents.appendChild(message);
        return;
    }

    activities.forEach(activity => {
        const item = document.createElement("article");
        item.className = "selected-event-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = activity.title;

        const subtitle = document.createElement("p");

        if (activity.type === "assignment") {
            subtitle.textContent = activity.course;
        } else if (activity.type === "study") {
            subtitle.textContent = activity.course;
        } else {
            subtitle.textContent = activity.time
                ? formatTime(activity.time)
                : "Time not specified";
        }

        const type = document.createElement("span");
        type.className = `event-type ${activity.type}`;

        if (activity.type === "assignment") {
            type.textContent = "Assignment Deadline";
        } else if (activity.type === "study") {
            type.textContent = "Study Session";
        } else {
            type.textContent = "Personal Event";
        }

        details.append(title, subtitle, type);

        if (activity.type === "assignment") {
            const status = document.createElement("p");
            status.className = "session-status";

            status.textContent =
                activity.status === "completed"
                    ? "Completed"
                    : "Assignment deadline";

            details.appendChild(status);
        }

        if (activity.type === "study" && activity.time) {
            const time = document.createElement("p");
            time.textContent = formatTime(activity.time);
            details.appendChild(time);
        }

        item.appendChild(details);

        // Only personal events can be deleted from Calendar.
        // Assignments are managed on the Assignments page.
        if (activity.type === "personal") {
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "session-delete-btn";
            deleteButton.dataset.deleteId = activity.id;

            item.appendChild(deleteButton);
        }

        selectedDayEvents.appendChild(item);
    });
}


// ==========================================
// MONTH NAVIGATION
// ==========================================

function changeMonth(amount) {
    const newDate = new Date(
        displayedYear,
        displayedMonth + amount,
        1
    );

    displayedYear = newDate.getFullYear();
    displayedMonth = newDate.getMonth();

    renderCalendar();
}

previousButton.addEventListener("click", () => {
    changeMonth(-1);
});

nextButton.addEventListener("click", () => {
    changeMonth(1);
});

todayButton.addEventListener("click", () => {
    const currentDate = new Date();

    displayedYear = currentDate.getFullYear();
    displayedMonth = currentDate.getMonth();
    selectedDate = formatDate(currentDate);

    renderCalendar();
});


// ==========================================
// SELECT CALENDAR DATE
// ==========================================

calendarDays.addEventListener("click", event => {
    const button = event.target.closest(".calendar-day");

    if (!button) return;

    selectedDate = button.dataset.date;

    const clickedDate = new Date(
        `${selectedDate}T00:00:00`
    );

    displayedYear = clickedDate.getFullYear();
    displayedMonth = clickedDate.getMonth();

    renderCalendar();
});


// ==========================================
// ADD PERSONAL EVENT
// ==========================================

eventForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("eventTitle").value.trim();
    const date = document.getElementById("eventDate").value;
    const time = document.getElementById("eventTime").value;

    if (!title || !date || !time) return;

    const events = readStorage(STORAGE.events);

    events.push({
        id: generateEventId(),
        title,
        date,
        time
    });

    saveEvents(events);

    selectedDate = date;

    const selected = new Date(`${date}T00:00:00`);

    displayedYear = selected.getFullYear();
    displayedMonth = selected.getMonth();

    eventForm.reset();

    renderCalendar();
});


// ==========================================
// DELETE PERSONAL EVENT
// ==========================================

selectedDayEvents.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-id]");

    if (!button) return;

    const events = readStorage(STORAGE.events);

    const updatedEvents = events.filter(
        item => item.id !== button.dataset.deleteId
    );

    saveEvents(updatedEvents);
    renderCalendar();
});


// ==========================================
// INITIALIZE CALENDAR
// ==========================================

renderCalendar();
