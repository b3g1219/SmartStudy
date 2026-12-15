
const ASSIGNMENTS_KEY = "smartstudy-assignments";
const SESSIONS_KEY = "smartstudy-study-sessions";
const EXAM_HISTORY_KEY = "smartstudy-exam-history";

// ==========================================
// DOM ELEMENTS
// ==========================================

const totalAssignmentsElement =
    document.getElementById("progressTotalAssignments");

const completedAssignmentsElement =
    document.getElementById("progressCompletedAssignments");

const completedSessionsElement =
    document.getElementById("progressCompletedSessions");

const progressBar =
    document.getElementById("assignmentProgressBar");

const progressText =
    document.getElementById("assignmentProgressText");

const courseProgressList =
    document.getElementById("courseProgressList");

const totalExamAttemptsElement =
    document.getElementById("totalExamAttempts");

const averageExamScoreElement =
    document.getElementById("averageExamScore");

const highestExamScoreElement =
    document.getElementById("highestExamScore");

const totalCorrectAnswersElement =
    document.getElementById("totalCorrectAnswers");

const recentExamAttemptsElement =
    document.getElementById("recentExamAttempts");


// ==========================================
// COURSE DATA
// ==========================================

const courses = {
    COSC3023: "Operating Systems",
    COSC3081: "Web Programming",
    COSC3053: "Java Programming",
    COSC3061: "Software Engineering",
    COSC3101: "Automata and Complexity Theory",
    COSC3025: "Microprocessor and Assembly Language Programming",
    IRGI3021: "Global Trends"
};


// ==========================================
// STORAGE HELPER
// ==========================================

function readStorage(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch (error) {
        console.error(`Could not read ${key}:`, error);
        return fallback;
    }
}


// ==========================================
// ASSIGNMENT PROGRESS
// ==========================================

function renderAssignmentProgress() {

    // The new Assignment Manager stores records as an array.
    const storedAssignments = readStorage(ASSIGNMENTS_KEY, []);

    const assignments = Array.isArray(storedAssignments)
        ? storedAssignments.filter(assignment =>
            assignment && typeof assignment === "object"
        )
        : [];

    const total = assignments.length;

    // Only assignments with completed status count as completed.
    const completed = assignments.filter(
        assignment => assignment.status === "completed"
    ).length;

    const pending = total - completed;

    const percentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    totalAssignmentsElement.textContent = total;
    completedAssignmentsElement.textContent = completed;

    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}%`;

    // Useful for checking the calculation in the browser console.
    console.log("Assignment Progress:", {
        total,
        completed,
        pending,
        percentage
    });
}


// ==========================================
// STUDY SESSION PROGRESS
// ==========================================

function renderStudyProgress() {

    const storedSessions = readStorage(SESSIONS_KEY, []);

    const sessions = Array.isArray(storedSessions)
        ? storedSessions.filter(session =>
            session && typeof session === "object"
        )
        : [];

    const completedSessions = sessions.filter(
        session => session.completed === true
    );

    completedSessionsElement.textContent =
        completedSessions.length;

    courseProgressList.replaceChildren();

    Object.entries(courses).forEach(([code, name]) => {

        const courseSessions = completedSessions.filter(
            session => session.course === code
        );

        const total = courseSessions.length;

        const item = document.createElement("div");
        item.className = "course-progress-item";

        const heading = document.createElement("div");
        heading.className = "course-progress-heading";

        const courseName = document.createElement("strong");
        courseName.textContent = name;

        const count = document.createElement("span");
        count.textContent = `${total} completed sessions`;

        heading.append(courseName, count);

        const track = document.createElement("div");
        track.className = "course-progress-track";

        const bar = document.createElement("div");
        bar.className = "course-progress-value";

        // Five completed sessions fill the visual bar.
        // This is a visual activity indicator, not course mastery.
        const percentage = Math.min((total / 5) * 100, 100);

        bar.style.width = `${percentage}%`;

        track.appendChild(bar);
        item.append(heading, track);

        courseProgressList.appendChild(item);
    });
}


// ==========================================
// EXAM PERFORMANCE
// ==========================================

function getAttemptPercentage(attempt) {

    const correct = Number(attempt.correct);
    const total = Number(attempt.total);

    if (
        Number.isFinite(correct) &&
        Number.isFinite(total) &&
        total > 0
    ) {
        return Math.round((correct / total) * 100);
    }

    // Fallback for older attempts that only contain a score.
    const score = Number(attempt.score);

    return Number.isFinite(score)
        ? Math.round(score)
        : 0;
}


function renderExamProgress() {

    const storedHistory = readStorage(EXAM_HISTORY_KEY, []);

    const history = Array.isArray(storedHistory)
        ? storedHistory.filter(attempt =>
            attempt && typeof attempt === "object"
        )
        : [];

    const totalAttempts = history.length;

    const totalCorrect = history.reduce(
        (sum, attempt) => sum + (Number(attempt.correct) || 0),
        0
    );

    const percentages = history.map(getAttemptPercentage);

    const averageScore = totalAttempts > 0
        ? Math.round(
            percentages.reduce((sum, score) => sum + score, 0) /
            totalAttempts
        )
        : 0;

    const highestScore = totalAttempts > 0
        ? Math.max(...percentages)
        : 0;

    totalExamAttemptsElement.textContent = totalAttempts;
    averageExamScoreElement.textContent = `${averageScore}%`;
    highestExamScoreElement.textContent = `${highestScore}%`;
    totalCorrectAnswersElement.textContent = totalCorrect;

    renderRecentExamAttempts(history);
}


// ==========================================
// RECENT EXAM ATTEMPTS
// ==========================================

function renderRecentExamAttempts(history) {

    recentExamAttemptsElement.replaceChildren();

    if (history.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No exam attempts available yet.";

        recentExamAttemptsElement.appendChild(emptyMessage);
        return;
    }

    const sortedHistory = [...history].sort((a, b) => {

        const dateA = new Date(a.completedAt).getTime();
        const dateB = new Date(b.completedAt).getTime();

        return (Number.isFinite(dateB) ? dateB : 0) -
               (Number.isFinite(dateA) ? dateA : 0);
    });

    sortedHistory.slice(0, 5).forEach(attempt => {

        const item = document.createElement("div");
        item.className = "recent-exam-item";

        const details = document.createElement("div");
        details.className = "recent-exam-details";

        const courseName = document.createElement("strong");

        courseName.textContent =
            attempt.courseName ||
            courses[attempt.course] ||
            "Unknown Course";

        const mode = document.createElement("span");

        const formattedMode = attempt.mode
            ? attempt.mode.charAt(0).toUpperCase() +
              attempt.mode.slice(1)
            : "Exam";

        mode.textContent = `${formattedMode} Attempt`;

        const date = document.createElement("small");

        const completedDate = new Date(attempt.completedAt);

        date.textContent = Number.isNaN(completedDate.getTime())
            ? "Date unavailable"
            : completedDate.toLocaleDateString();

        details.append(courseName, mode, date);

        const score = document.createElement("strong");
        score.className = "recent-exam-score";
        score.textContent = `${getAttemptPercentage(attempt)}%`;

        item.append(details, score);

        recentExamAttemptsElement.appendChild(item);
    });
}


// ==========================================
// INITIALIZE PROGRESS PAGE
// ==========================================

function renderProgress() {

    renderAssignmentProgress();

    renderStudyProgress();

    renderExamProgress();
}

renderProgress();
