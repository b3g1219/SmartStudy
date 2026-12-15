/* =========================================
   SMARTSTUDY - EXAM PREPARATION
========================================= */

const EXAM_HISTORY_KEY = "smartstudy-exam-history";
const EXAM_DURATION = 10 * 60;

/* =========================================
   1. COURSE DATA
========================================= */

const courses = [
    { code: "COSC3023", name: "Operating Systems" },
    { code: "COSC3081", name: "Web Programming" },
    { code: "COSC3053", name: "Java Programming" },
    { code: "COSC3061", name: "Software Engineering" },
    { code: "COSC3101", name: "Automata and Complexity Theory" },
    { code: "COSC3025", name: "Microprocessor and Assembly Language Programming" },
    { code: "IRGI3021", name: "Global Trends" }
];


/* =========================================
   2. DEMONSTRATION QUESTION BANK

   Replace these sample questions with your
   actual course questions when ready.
========================================= */

const questionBank = {

    COSC3023: [
        {
            question: "What is the primary purpose of an operating system?",
            options: [
                "To manage computer hardware and software resources",
                "To create websites",
                "To design databases",
                "To compile programming languages"
            ],
            correctAnswer: 0,
            explanation: "An operating system manages hardware resources, provides services to applications, and acts as an interface between users and computer hardware."
        },
        {
            question: "Which of the following is responsible for selecting the next process to execute?",
            options: [
                "Memory manager",
                "CPU scheduler",
                "File system",
                "Device driver"
            ],
            correctAnswer: 1,
            explanation: "The CPU scheduler selects a process from the ready queue and allocates the CPU to it."
        }
    ],

    COSC3081: [
        {
            question: "What does HTML primarily define in a web page?",
            options: [
                "The structure and content",
                "The database",
                "The server hardware",
                "The network protocol"
            ],
            correctAnswer: 0,
            explanation: "HTML describes the structure and meaning of web content using elements such as headings, paragraphs, links, and forms."
        },
        {
            question: "Which JavaScript method selects an element using its ID?",
            options: [
                "document.querySelectorAll()",
                "document.getElementById()",
                "document.createElement()",
                "document.getElementsByClassName()"
            ],
            correctAnswer: 1,
            explanation: "document.getElementById() returns the element whose id matches the supplied string."
        }
    ],

    COSC3053: [
        {
            question: "Which concept allows a Java class to inherit fields and methods from another class?",
            options: [
                "Encapsulation",
                "Inheritance",
                "Abstraction",
                "Polymorphism"
            ],
            correctAnswer: 1,
            explanation: "Inheritance allows a subclass to reuse and extend the fields and methods of a superclass."
        },
        {
            question: "Which keyword is used to create an object in Java?",
            options: [
                "class",
                "static",
                "new",
                "this"
            ],
            correctAnswer: 2,
            explanation: "The new keyword creates an object and invokes its constructor."
        }
    ],

    COSC3061: [
        {
            question: "What is the main purpose of requirements engineering?",
            options: [
                "To identify and manage what a system must do",
                "To write source code only",
                "To install operating systems",
                "To design computer hardware"
            ],
            correctAnswer: 0,
            explanation: "Requirements engineering identifies, analyzes, documents, validates, and manages stakeholder needs and system requirements."
        },
        {
            question: "Which UML diagram represents interactions between actors and a system?",
            options: [
                "Class diagram",
                "Use case diagram",
                "Deployment diagram",
                "Component diagram"
            ],
            correctAnswer: 1,
            explanation: "A use case diagram shows actors and the services or functions they interact with in a system."
        }
    ],

    COSC3101: [
        {
            question: "What does a DFA stand for?",
            options: [
                "Deterministic Finite Automaton",
                "Direct Function Algorithm",
                "Dynamic Finite Array",
                "Deterministic File Access"
            ],
            correctAnswer: 0,
            explanation: "A DFA is a finite-state machine in which each state has exactly one transition for each input symbol."
        },
        {
            question: "Which language is accepted by a finite automaton?",
            options: [
                "Only context-sensitive languages",
                "Regular languages",
                "Only natural languages",
                "All possible languages"
            ],
            correctAnswer: 1,
            explanation: "Finite automata recognize regular languages."
        }
    ],

    COSC3025: [
        {
            question: "What is the main purpose of a microprocessor?",
            options: [
                "To execute instructions and process data",
                "To store files permanently",
                "To display web pages only",
                "To provide internet connectivity"
            ],
            correctAnswer: 0,
            explanation: "A microprocessor executes instructions, performs arithmetic and logical operations, and controls data processing."
        },
        {
            question: "What is the hexadecimal equivalent of binary 1111?",
            options: [
                "A",
                "B",
                "E",
                "F"
            ],
            correctAnswer: 3,
            explanation: "Binary 1111 represents decimal 15, which is hexadecimal F."
        }
    ],

    IRGI3021: [
        {
            question: "What does globalization generally describe?",
            options: [
                "Increasing connections and interdependence among countries",
                "The separation of all countries",
                "The elimination of communication",
                "The removal of all international trade"
            ],
            correctAnswer: 0,
            explanation: "Globalization refers to growing connections among countries through trade, technology, culture, communication, and other interactions."
        },
        {
            question: "Which of the following is an example of technological globalization?",
            options: [
                "International communication through the internet",
                "A local paper notebook",
                "A disconnected computer",
                "A traditional hand-written letter kept privately"
            ],
            correctAnswer: 0,
            explanation: "The internet enables people, organizations, and countries to communicate and exchange information across borders."
        }
    ]
};


/* =========================================
   3. DOM ELEMENTS
========================================= */

const examCourseSection = document.getElementById("examCourseSection");
const examHistorySection = document.getElementById("examHistorySection");
const examModeSection = document.getElementById("examModeSection");
const questionSection = document.getElementById("questionSection");
const examResultSection = document.getElementById("examResultSection");
const examReviewSection = document.getElementById("examReviewSection");

const examCourseList = document.getElementById("examCourseList");
const examHistoryList = document.getElementById("examHistoryList");

const selectedExamCourse = document.getElementById("selectedExamCourse");

const practiceModeBtn = document.getElementById("practiceModeBtn");
const examModeBtn = document.getElementById("examModeBtn");
const backToExamCourses = document.getElementById("backToExamCourses");

const questionModeTitle = document.getElementById("questionModeTitle");
const questionCourseName = document.getElementById("questionCourseName");
const questionCounter = document.getElementById("questionCounter");
const questionNumber = document.getElementById("questionNumber");
const questionText = document.getElementById("questionText");
const answerOptions = document.getElementById("answerOptions");
const answerFeedback = document.getElementById("answerFeedback");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackExplanation = document.getElementById("feedbackExplanation");
const questionProgressBar = document.getElementById("questionProgressBar");
const questionNavigationMap = document.getElementById("questionNavigationMap");
const examTimer = document.getElementById("examTimer");

const previousQuestionBtn = document.getElementById("previousQuestionBtn");
const nextQuestionBtn = document.getElementById("nextQuestionBtn");
const submitExamBtn = document.getElementById("submitExamBtn");
const exitQuestionBtn = document.getElementById("exitQuestionBtn");

const resultCourseName = document.getElementById("resultCourseName");
const finalScore = document.getElementById("finalScore");
const resultTotal = document.getElementById("resultTotal");
const resultCorrect = document.getElementById("resultCorrect");
const resultIncorrect = document.getElementById("resultIncorrect");

const returnToCourses = document.getElementById("returnToCourses");
const reviewCurrentAttempt = document.getElementById("reviewCurrentAttempt");

const reviewTitle = document.getElementById("reviewTitle");
const reviewSubtitle = document.getElementById("reviewSubtitle");
const examReviewContent = document.getElementById("examReviewContent");
const backFromReview = document.getElementById("backFromReview");


/* =========================================
   4. APPLICATION STATE
========================================= */

let currentCourse = null;
let currentMode = null;

let currentQuestions = [];
let currentQuestionIndex = 0;
let selectedAnswers = [];

let remainingSeconds = EXAM_DURATION;
let timerInterval = null;

let assessmentFinished = false;
let currentAttempt = null;
let reviewAttempt = null;
let reviewReturnSection = "courses";


/* =========================================
   5. LOCAL STORAGE
========================================= */

function loadExamHistory() {
    try {
        const savedHistory = JSON.parse(
            localStorage.getItem(EXAM_HISTORY_KEY)
        );

        return Array.isArray(savedHistory) ? savedHistory : [];

    } catch (error) {
        console.error("Could not load exam history:", error);
        return [];
    }
}


function saveExamHistory(history) {
    try {
        localStorage.setItem(
            EXAM_HISTORY_KEY,
            JSON.stringify(history)
        );

        return true;

    } catch (error) {
        console.error("Could not save exam history:", error);

        alert(
            "Your attempt could not be saved. Your browser storage may be full."
        );

        return false;
    }
}


/* =========================================
   6. SECTION VISIBILITY
========================================= */

function showOnly(section) {
    examCourseSection.hidden = section !== "courses";
    examHistorySection.hidden = section !== "courses";

    examModeSection.hidden = section !== "modes";
    questionSection.hidden = section !== "questions";
    examResultSection.hidden = section !== "results";
    examReviewSection.hidden = section !== "review";
}


/* =========================================
   7. COURSE SELECTION
========================================= */

function renderExamCourses() {
    examCourseList.innerHTML = "";

    courses.forEach(course => {
        const card = document.createElement("article");
        card.className = "exam-course-card";

        const code = document.createElement("span");
        code.textContent = course.code;

        const title = document.createElement("h3");
        title.textContent = course.name;

        const description = document.createElement("p");
        description.textContent =
            `${questionBank[course.code]?.length || 0} demonstration questions available`;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "primary-btn";
        button.textContent = "Select Course";

        button.addEventListener("click", () => {
            selectExamCourse(course);
        });

        card.append(code, title, description, button);
        examCourseList.appendChild(card);
    });
}


function selectExamCourse(course) {
    currentCourse = course;

    selectedExamCourse.textContent =
        `${course.code} - ${course.name}`;

    showOnly("modes");
}


/* =========================================
   8. START PRACTICE OR EXAM
========================================= */

function startMode(mode) {
    if (!currentCourse) return;

    const bank = questionBank[currentCourse.code] || [];

    if (bank.length === 0) {
        alert("There are no questions available for this course yet.");
        return;
    }

    currentMode = mode;

    // Copy the questions so the active attempt
    // is independent of the original question bank.
    currentQuestions = bank.map(question => ({
        question: question.question,
        options: [...question.options],
        correctAnswer: question.correctAnswer,
        explanation: question.explanation
    }));

    currentQuestionIndex = 0;
    selectedAnswers = new Array(currentQuestions.length).fill(null);

    assessmentFinished = false;
    currentAttempt = null;

    remainingSeconds = EXAM_DURATION;

    questionModeTitle.textContent =
        mode === "practice" ? "Practice Mode" : "Exam Mode";

    questionCourseName.textContent = currentCourse.name;

    if (mode === "exam") {
        examTimer.hidden = false;
        startTimer();
    } else {
        stopTimer();
        examTimer.hidden = true;
    }

    showOnly("questions");
    renderQuestion();
}


/* =========================================
   9. QUESTION NAVIGATION MAP
========================================= */

function renderQuestionNavigationMap() {
    questionNavigationMap.innerHTML = "";

    currentQuestions.forEach((question, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "question-map-button";
        button.textContent = index + 1;

        if (selectedAnswers[index] !== null) {
            button.classList.add("answered");
        }

        if (index === currentQuestionIndex) {
            button.classList.add("current");
        }

        button.setAttribute(
            "aria-label",
            `Go to question ${index + 1}`
        );

        button.addEventListener("click", () => {
            if (assessmentFinished) return;

            currentQuestionIndex = index;
            renderQuestion();
        });

        questionNavigationMap.appendChild(button);
    });
}


/* =========================================
   10. DISPLAY QUESTION
========================================= */

function renderQuestion() {
    const question = currentQuestions[currentQuestionIndex];

    if (!question) return;

    questionNumber.textContent =
        `QUESTION ${currentQuestionIndex + 1}`;

    questionText.textContent = question.question;

    questionCounter.textContent =
        `Question ${currentQuestionIndex + 1} of ${currentQuestions.length}`;

    questionProgressBar.style.width =
        `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%`;

    answerOptions.innerHTML = "";

    question.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "answer-option";

        const letter = document.createElement("strong");
        letter.className = "answer-letter";
        letter.textContent = String.fromCharCode(65 + index);

        const text = document.createElement("span");
        text.textContent = option;

        button.append(letter, text);

        if (selectedAnswers[currentQuestionIndex] === index) {
            button.classList.add("selected");
        }

        if (currentMode === "practice" &&
            selectedAnswers[currentQuestionIndex] !== null) {

            button.disabled = true;

            if (index === question.correctAnswer) {
                button.classList.add("correct");
            }

            if (
                index === selectedAnswers[currentQuestionIndex] &&
                index !== question.correctAnswer
            ) {
                button.classList.add("incorrect");
            }
        }

        if (currentMode === "exam" && assessmentFinished) {
            button.disabled = true;
        }

        button.addEventListener("click", () => {
            selectAnswer(index);
        });

        answerOptions.appendChild(button);
    });

    renderPracticeFeedback();

    previousQuestionBtn.disabled = currentQuestionIndex === 0;

    if (currentMode === "practice") {
        submitExamBtn.hidden = true;
        nextQuestionBtn.hidden = false;

        nextQuestionBtn.textContent =
            currentQuestionIndex === currentQuestions.length - 1
                ? "View Results"
                : "Next";

    } else {
        const isLastQuestion =
            currentQuestionIndex === currentQuestions.length - 1;

        nextQuestionBtn.hidden = isLastQuestion;
        submitExamBtn.hidden = !isLastQuestion;
    }

    renderQuestionNavigationMap();
}


/* =========================================
   11. SELECT ANSWER
========================================= */

function selectAnswer(answerIndex) {
    if (assessmentFinished) return;

    // Practice mode locks the answer after selection.
    if (
        currentMode === "practice" &&
        selectedAnswers[currentQuestionIndex] !== null
    ) {
        return;
    }

    selectedAnswers[currentQuestionIndex] = answerIndex;

    renderQuestion();
}


/* =========================================
   12. PRACTICE FEEDBACK
========================================= */

function renderPracticeFeedback() {
    const question = currentQuestions[currentQuestionIndex];
    const selectedAnswer = selectedAnswers[currentQuestionIndex];

    if (currentMode !== "practice" || selectedAnswer === null) {
        answerFeedback.hidden = true;
        return;
    }

    answerFeedback.hidden = false;

    const isCorrect =
        selectedAnswer === question.correctAnswer;

    feedbackTitle.textContent =
        isCorrect ? "Correct Answer!" : "Incorrect Answer";

    feedbackTitle.className =
        isCorrect ? "feedback-correct" : "feedback-incorrect";

    const correctOption =
        question.options[question.correctAnswer];

    feedbackExplanation.textContent =
        `Correct answer: ${correctOption}. ${question.explanation}`;
}


/* =========================================
   13. PREVIOUS / NEXT QUESTION
========================================= */

previousQuestionBtn.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
});


nextQuestionBtn.addEventListener("click", () => {
    if (currentMode === "practice") {
        if (selectedAnswers[currentQuestionIndex] === null) {
            alert("Please select an answer before continuing.");
            return;
        }

        if (currentQuestionIndex === currentQuestions.length - 1) {
            finishAssessment();
            return;
        }
    }

    if (currentQuestionIndex < currentQuestions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    }
});


/* =========================================
   14. EXAM SUBMISSION
========================================= */

submitExamBtn.addEventListener("click", () => {
    const answeredCount = selectedAnswers.filter(
        answer => answer !== null
    ).length;

    const unansweredCount =
        currentQuestions.length - answeredCount;

    const message =
        `Submit this examination?\n\n` +
        `Total questions: ${currentQuestions.length}\n` +
        `Answered: ${answeredCount}\n` +
        `Unanswered: ${unansweredCount}\n\n` +
        `You cannot change your answers after submission.`;

    if (!confirm(message)) return;

    finishAssessment();
});


/* =========================================
   15. TIMER
========================================= */

function startTimer() {
    stopTimer();

    updateTimerDisplay();

    timerInterval = setInterval(() => {
        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            stopTimer();

            alert("Time is over. Your examination will be submitted.");

            finishAssessment();
        }
    }, 1000);
}


function stopTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}


function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    examTimer.textContent =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;

    examTimer.classList.toggle(
        "timer-warning",
        remainingSeconds <= 60
    );
}


/* =========================================
   16. CREATE ATTEMPT SNAPSHOT
========================================= */

function createAttemptSnapshot() {
    let correct = 0;

    const questionSnapshots = currentQuestions.map(
        (question, index) => {

            const selectedAnswer = selectedAnswers[index];

            const isCorrect =
                selectedAnswer !== null &&
                selectedAnswer === question.correctAnswer;

            if (isCorrect) correct++;

            return {
                question: question.question,
                options: [...question.options],
                selectedAnswer,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation,
                isCorrect
            };
        }
    );

    const total = currentQuestions.length;
    const incorrect = total - correct;

    const score = total > 0
        ? Math.round((correct / total) * 100)
        : 0;

    return {
        id: createAttemptId(),
        courseCode: currentCourse.code,
        courseName: currentCourse.name,
        mode: currentMode,
        score,
        total,
        correct,
        incorrect,
        questions: questionSnapshots,
        completedAt: new Date().toISOString()
    };
}


function createAttemptId() {
    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {
        return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}


/* =========================================
   17. FINISH ASSESSMENT
========================================= */

function finishAssessment() {
    if (assessmentFinished) return;

    assessmentFinished = true;

    stopTimer();

    currentAttempt = createAttemptSnapshot();

    const history = loadExamHistory();

    history.unshift(currentAttempt);

    saveExamHistory(history);

    displayResults(currentAttempt);

    renderExamHistory();

    showOnly("results");
}


function displayResults(attempt) {
    resultCourseName.textContent =
        `${attempt.courseCode} - ${attempt.courseName}`;

    finalScore.textContent = `${attempt.score}%`;

    resultTotal.textContent = attempt.total;
    resultCorrect.textContent = attempt.correct;
    resultIncorrect.textContent = attempt.incorrect;
}


/* =========================================
   18. PREVIOUS ATTEMPTS
========================================= */

function renderExamHistory() {
    const history = loadExamHistory();

    examHistoryList.innerHTML = "";

    if (history.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No previous attempts yet.";

        examHistoryList.appendChild(emptyMessage);
        return;
    }

    history.forEach(attempt => {
        const item = document.createElement("article");
        item.className = "exam-history-item";

        const details = document.createElement("div");
        details.className = "exam-history-details";

        const title = document.createElement("h3");
        title.textContent =
            `${attempt.courseCode} - ${attempt.courseName}`;

        const date = document.createElement("p");

        const completedDate = new Date(attempt.completedAt);

        date.textContent = Number.isNaN(completedDate.getTime())
            ? "Date unavailable"
            : completedDate.toLocaleString();

        const mode = document.createElement("span");
        mode.className = `exam-history-mode ${attempt.mode}`;
        mode.textContent =
            attempt.mode === "practice" ? "Practice" : "Exam";

        details.append(title, date, mode);

        const score = document.createElement("div");
        score.className = "exam-history-score";
        score.textContent = `${attempt.score}%`;

        const actions = document.createElement("div");
        actions.className = "exam-history-actions";

        const reviewButton = document.createElement("button");
        reviewButton.type = "button";
        reviewButton.textContent = "Review Attempt";
        reviewButton.className = "secondary-btn";

        reviewButton.addEventListener("click", () => {
            openAttemptReview(attempt, "courses");
        });

       const removeButton = document.createElement("button");
removeButton.type = "button";
removeButton.textContent = "Remove";
removeButton.className = "remove-attempt-btn";

removeButton.addEventListener("click", () => {
    const confirmed = confirm(
        "Are you sure you want to remove this attempt?"
    );

    if (!confirmed) return;

    let history = JSON.parse(
        localStorage.getItem("smartstudy-exam-history") || "[]"
    );

    history = history.filter(item => item.id !== attempt.id);

    localStorage.setItem(
        "smartstudy-exam-history",
        JSON.stringify(history)
    );

    renderExamHistory();
});
      

      actions.appendChild(removeButton);

        actions.appendChild(reviewButton);

        item.append(details, score, actions);

        examHistoryList.appendChild(item);
    });
}


/* =========================================
   19. REVIEW CURRENT ATTEMPT
========================================= */

function openCurrentAttemptReview() {
    if (!currentAttempt) return;

    openAttemptReview(currentAttempt, "results");
}


/* =========================================
   20. REVIEW PREVIOUS ATTEMPT
========================================= */

function openAttemptReview(attempt, returnSection) {
    if (!attempt) return;

    if (!Array.isArray(attempt.questions) ||
        attempt.questions.length === 0) {

        alert(
            "This attempt was saved before question review was introduced. " +
            "Its score is available, but its individual answers were not saved."
        );

        return;
    }

    reviewAttempt = attempt;
    reviewReturnSection = returnSection;

    renderAttemptReview();

    showOnly("review");
}


/* =========================================
   21. RENDER ATTEMPT REVIEW
========================================= */

function renderAttemptReview() {
    examReviewContent.innerHTML = "";

    reviewTitle.textContent = "Attempt Review";

    reviewSubtitle.textContent =
        `${reviewAttempt.courseCode} - ${reviewAttempt.courseName} | ` +
        `${reviewAttempt.mode === "practice" ? "Practice" : "Exam"} | ` +
        `Score: ${reviewAttempt.score}%`;

    reviewAttempt.questions.forEach((question, index) => {
        const card = document.createElement("article");
        card.className = "exam-review-question";

        const heading = document.createElement("span");
        heading.className = "review-question-number";
        heading.textContent = `QUESTION ${index + 1}`;

        const questionTextElement = document.createElement("h3");
        questionTextElement.textContent = question.question;

        const options = document.createElement("div");
        options.className = "review-options";

        question.options.forEach((option, optionIndex) => {
            const optionElement = document.createElement("div");
            optionElement.className = "review-option";

            if (optionIndex === question.correctAnswer) {
                optionElement.classList.add("review-correct");
            }

            if (
                optionIndex === question.selectedAnswer &&
                optionIndex !== question.correctAnswer
            ) {
                optionElement.classList.add("review-incorrect");
            }

            const letter = document.createElement("strong");
            letter.textContent =
                `${String.fromCharCode(65 + optionIndex)}.`;

            const optionText = document.createElement("span");
            optionText.textContent = option;

            const status = document.createElement("small");

            if (optionIndex === question.correctAnswer) {
                status.textContent = "Correct answer";
            } else if (optionIndex === question.selectedAnswer) {
                status.textContent = "Your answer";
            }

            optionElement.append(letter, optionText, status);

            options.appendChild(optionElement);
        });

        const answerSummary = document.createElement("p");
        answerSummary.className = "review-answer-summary";

        if (question.selectedAnswer === null) {
            answerSummary.textContent = "You did not answer this question.";
        } else {
            answerSummary.textContent =
                `Your answer: ${question.options[question.selectedAnswer]}`;
        }

        const explanation = document.createElement("div");
        explanation.className = "review-explanation";

        const explanationTitle = document.createElement("strong");
        explanationTitle.textContent = "Explanation";

        const explanationText = document.createElement("p");
        explanationText.textContent = question.explanation;

        explanation.append(explanationTitle, explanationText);

        card.append(
            heading,
            questionTextElement,
            options,
            answerSummary,
            explanation
        );

        examReviewContent.appendChild(card);
    });
}


/* =========================================
   22. REVIEW NAVIGATION
========================================= */

backFromReview.addEventListener("click", () => {
    if (reviewReturnSection === "results") {
        showOnly("results");
    } else {
        showOnly("courses");
        renderExamHistory();
    }
});


reviewCurrentAttempt.addEventListener("click", () => {
    openCurrentAttemptReview();
});


/* =========================================
   23. EXIT ASSESSMENT
========================================= */

exitQuestionBtn.addEventListener("click", () => {
    const message = currentMode === "exam"
        ? "Exit this examination? Your current answers will not be saved."
        : "Exit this practice session? Your current answers will not be saved.";

    if (!confirm(message)) return;

    stopTimer();

    resetAssessment();

    showOnly("courses");
});


function resetAssessment() {
    currentCourse = null;
    currentMode = null;

    currentQuestions = [];
    selectedAnswers = [];

    currentQuestionIndex = 0;

    remainingSeconds = EXAM_DURATION;

    assessmentFinished = false;
    currentAttempt = null;
}


/* =========================================
   24. RETURN TO COURSES
========================================= */

function returnToCourseSelection() {
    stopTimer();

    resetAssessment();

    showOnly("courses");

    renderExamHistory();
}


backToExamCourses.addEventListener("click", () => {
    showOnly("courses");
});


returnToCourses.addEventListener("click", () => {
    returnToCourseSelection();
});


/* =========================================
   25. MODE BUTTONS
========================================= */

practiceModeBtn.addEventListener("click", () => {
    startMode("practice");
});


examModeBtn.addEventListener("click", () => {
    startMode("exam");
});


/* =========================================
   26. INITIALIZATION
========================================= */

function initializeExamPreparation() {
    renderExamCourses();
    renderExamHistory();

    showOnly("courses");
}

initializeExamPreparation();