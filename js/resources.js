
// ==========================================
// 1. COURSE DATA
// ==========================================

const courses = [
    { code: "COSC3023", name: "Operating Systems" },
    { code: "COSC3081", name: "Web Programming" },
    { code: "COSC3053", name: "Java Programming" },
    { code: "COSC3061", name: "Software Engineering" },
    { code: "COSC3101", name: "Automata and Complexity Theory" },
    { code: "COSC3025", name: "Microprocessor and Assembly Language" },
    { code: "IRGI3021", name: "Global Trends" }
];


// ==========================================
// 2. SHARED RESOURCE DATA
// ==========================================

const sharedResources = {
    COSC3023: [],
    COSC3081: [
        {
            id: "html-notes",
            title: "HTML Lecture Notes",
            description: "HTML learning materials",
            file: "assets/resources/web-programming/html-notes.pdf"
        }
    ],
    COSC3053: [],
    COSC3061: [],
    COSC3101: [],
    COSC3025: [],
    IRGI3021: []
};


// ==========================================
// 3. HTML ELEMENTS
// ==========================================

const sharedCourseList =
    document.getElementById("sharedCourseList");

const sharedResourceContent =
    document.getElementById("sharedResourceContent");

const sharedResourceTitle =
    document.getElementById("sharedResourceTitle");

const sharedResourceDescription =
    document.getElementById("sharedResourceDescription");

const sharedResourceList =
    document.getElementById("sharedResourceList");

const closeSharedResources =
    document.getElementById("closeSharedResources");

const uploadForm =
    document.getElementById("personalResourceForm");

const uploadCourse =
    document.getElementById("personalResourceCourse");

const uploadFile =
    document.getElementById("personalResourceFile");

const personalResourceList =
    document.getElementById("personalResourceList");


// ==========================================
// 4. SHARED COURSE BROWSER
// ==========================================

function renderCourses() {

    if (!sharedCourseList) return;

    sharedCourseList.replaceChildren();

    courses.forEach(course => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "resource-course-card";

        const code = document.createElement("span");
        code.textContent = course.code;

        const name = document.createElement("h3");
        name.textContent = course.name;

        const action = document.createElement("p");
        action.textContent = "View resources →";

        card.append(code, name, action);

        card.addEventListener("click", () => {
            showCourseResources(course);
        });

        sharedCourseList.appendChild(card);

    });
}


// ==========================================
// 5. DISPLAY SHARED RESOURCES
// ==========================================

function showCourseResources(course) {

    sharedCourseList.hidden = true;
    sharedResourceContent.hidden = false;

    sharedResourceTitle.textContent = course.name;
    sharedResourceDescription.textContent = course.code;

    sharedResourceList.replaceChildren();

    const resources = sharedResources[course.code] || [];

    if (resources.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No shared resources available yet.";

        sharedResourceList.appendChild(message);

        return;
    }

    resources.forEach(resource => {

        const item = document.createElement("article");
        item.className = "shared-resource-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = resource.title;

        const description = document.createElement("p");
        description.textContent = resource.description;

        details.append(title, description);

        const actions = document.createElement("div");
        actions.className = "shared-resource-actions";

        const openLink = document.createElement("a");

        openLink.href = resource.file;
        openLink.target = "_blank";
        openLink.rel = "noopener";
        openLink.className = "shared-open-btn";
        openLink.textContent = "Open";

        const downloadLink = document.createElement("a");

        downloadLink.href = resource.file;
        downloadLink.download = "";
        downloadLink.className = "shared-download-btn";
        downloadLink.textContent = "Download";

        actions.append(openLink, downloadLink);
        item.append(details, actions);

        sharedResourceList.appendChild(item);

    });
}


// ==========================================
// 6. BACK TO COURSES
// ==========================================

if (closeSharedResources) {

    closeSharedResources.addEventListener("click", () => {

        sharedResourceContent.hidden = true;
        sharedCourseList.hidden = false;

    });

}


// ==========================================
// 7. INDEXEDDB DATABASE
// ==========================================

const DB_NAME = "SmartStudyResources";
const DB_VERSION = 1;
const STORE_NAME = "personalFiles";

let database = null;

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = event => {

            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {

                db.createObjectStore(STORE_NAME, {
                    keyPath: "id"
                });

            }

        };

        request.onsuccess = event => {

            database = event.target.result;
            resolve(database);

        };

        request.onerror = () => reject(request.error);

    });

}


// ==========================================
// 8. SAVE PERSONAL FILE
// ==========================================

function savePersonalFile(resource) {

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            STORE_NAME,
            "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        store.put(resource);

        transaction.oncomplete = () => resolve();

        transaction.onerror = () => reject(transaction.error);

        transaction.onabort = () => reject(transaction.error);

    });

}


// ==========================================
// 9. GET PERSONAL FILES
// ==========================================

function getPersonalFiles() {

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            STORE_NAME,
            "readonly"
        );

        const store = transaction.objectStore(STORE_NAME);

        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);

        request.onerror = () => reject(request.error);

    });

}


// ==========================================
// 10. DELETE PERSONAL FILE
// ==========================================

function deletePersonalFile(id) {

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            STORE_NAME,
            "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        store.delete(id);

        transaction.oncomplete = () => resolve();

        transaction.onerror = () => reject(transaction.error);

    });

}


// ==========================================
// 11. OPEN PERSONAL FILE
// Opens in a new browser tab.
// ==========================================

function openPersonalFile(resource) {

    const url = URL.createObjectURL(resource.file);

    const newWindow = window.open(url, "_blank");

    if (!newWindow) {

        URL.revokeObjectURL(url);

        alert("Please allow pop-ups to open this file.");

        return;
    }

    // Keep the URL available while the file is being viewed.
    // Revoke it when the user closes the tab.
    const checkWindow = setInterval(() => {

        if (newWindow.closed) {

            URL.revokeObjectURL(url);
            clearInterval(checkWindow);

        }

    }, 1000);

}


// ==========================================
// 12. DOWNLOAD PERSONAL FILE
// ==========================================

function downloadPersonalFile(resource) {

    const url = URL.createObjectURL(resource.file);

    const link = document.createElement("a");

    link.href = url;
    link.download = resource.name;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

}


// ==========================================
// 13. UPLOAD PERSONAL RESOURCE
// ==========================================

if (uploadForm) {

    uploadForm.addEventListener("submit", async event => {

        event.preventDefault();

        const course = uploadCourse.value;
        const file = uploadFile.files[0];

        if (!course || !file) {

            alert("Please select a course and a file.");

            return;
        }

        try {

            const resource = {
                id: crypto.randomUUID(),
                course: course,
                name: file.name,
                type: file.type,
                size: file.size,
                file: file,
                uploadedAt: new Date().toISOString()
            };

            await savePersonalFile(resource);

            uploadForm.reset();

            await renderPersonalResources();

            alert("Resource uploaded successfully!");

        } catch (error) {

            console.error("Upload failed:", error);

            alert("Unable to save this file. Check browser storage.");

        }

    });

}


// ==========================================
// 14. DISPLAY PERSONAL RESOURCES
// ==========================================

async function renderPersonalResources() {

    if (!personalResourceList) return;

    personalResourceList.replaceChildren();

    try {

        const resources = await getPersonalFiles();

        if (resources.length === 0) {

            const message = document.createElement("p");

            message.className = "empty-message";
            message.textContent = "No personal resources uploaded yet.";

            personalResourceList.appendChild(message);

            return;
        }

        resources.forEach(resource => {

            const item = document.createElement("article");

            item.className = "personal-resource-item";

            const details = document.createElement("div");

            const title = document.createElement("h3");

            title.textContent = resource.name;

            const course = courses.find(
                item => item.code === resource.course
            );

            const description = document.createElement("p");

            description.textContent =
                `${course?.name || resource.course} · ` +
                `${(resource.size / 1024 / 1024).toFixed(2)} MB`;

            details.append(title, description);

            const actions = document.createElement("div");

            actions.className = "resource-actions";


            // OPEN BUTTON

            const openButton = document.createElement("button");

            openButton.type = "button";
            openButton.className = "resource-open-btn";
            openButton.textContent = "Open";

            openButton.addEventListener("click", () => {

                openPersonalFile(resource);

            });


            // DOWNLOAD BUTTON

            const downloadButton = document.createElement("button");

            downloadButton.type = "button";
            downloadButton.className = "resource-open-btn";
            downloadButton.textContent = "Download";

            downloadButton.addEventListener("click", () => {

                downloadPersonalFile(resource);

            });


            // DELETE BUTTON

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "resource-delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {

                const confirmed = confirm(
                    "Are you sure you want to delete this file?"
                );

                if (!confirmed) return;

                try {

                    await deletePersonalFile(resource.id);

                    await renderPersonalResources();

                } catch (error) {

                    console.error("Delete failed:", error);

                    alert("Unable to delete this resource.");

                }

            });


            // ADD ALL BUTTONS

            actions.append(
                openButton,
                downloadButton,
                deleteButton
            );

            item.append(details, actions);

            personalResourceList.appendChild(item);

        });

    } catch (error) {

        console.error("Could not display personal resources:", error);

        personalResourceList.textContent =
            "Unable to load personal resources.";

    }

}


// ==========================================
// 15. INITIALIZE RESOURCES MODULE
// ==========================================

async function initializeResources() {

    renderCourses();

    try {

        await openDatabase();

        await renderPersonalResources();

    } catch (error) {

        console.error("Database initialization failed:", error);

        if (personalResourceList) {

            personalResourceList.textContent =
                "Personal storage is unavailable.";

        }

    }

}

initializeResources();
