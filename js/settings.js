
// ==========================================
// SMARTSTUDY SETTINGS
// ==========================================

const PROFILE_KEY = "smartstudy-profile";
const THEME_KEY = "smartstudy-theme";

const RESOURCE_DB_NAME = "SmartStudyResources";
const RESOURCE_STORE_NAME = "personalFiles";


// ==========================================
// DOM ELEMENTS
// ==========================================

const profileForm = document.getElementById("profileForm");

const studentName = document.getElementById("studentName");
const studentId = document.getElementById("studentId");
const studentSection = document.getElementById("studentSection");
const studentDepartment = document.getElementById("studentDepartment");

const profileMessage = document.getElementById("profileMessage");

const darkModeToggle = document.getElementById("darkModeToggle");

const exportDataBtn = document.getElementById("exportDataBtn");
const importDataBtn = document.getElementById("importDataBtn");
const importDataFile = document.getElementById("importDataFile");

const clearDataBtn = document.getElementById("clearDataBtn");

const dataMessage = document.getElementById("dataMessage");


// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================

function readStorage(key, fallback = null) {
    try {
        const data = localStorage.getItem(key);
        return data === null ? fallback : JSON.parse(data);
    } catch (error) {
        console.error(`Could not read ${key}:`, error);
        return fallback;
    }
}

function showMessage(element, message, type = "success") {
    element.textContent = message;
    element.className = `settings-message ${type}`;
}


// ==========================================
// STUDENT PROFILE
// ==========================================

function loadProfile() {
    const profile = readStorage(PROFILE_KEY, {});

    studentName.value = profile.name || "";
    studentId.value = profile.studentId || "";
    studentSection.value = profile.section || "";
    studentDepartment.value =
        profile.department || "Computer Science";
}


function saveProfile(event) {
    event.preventDefault();

    const profile = {
        name: studentName.value.trim(),
        studentId: studentId.value.trim(),
        section: studentSection.value.trim(),
        department: studentDepartment.value.trim()
    };

    localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify(profile)
    );

    showMessage(
        profileMessage,
        "Your profile has been saved successfully."
    );
}


// ==========================================
// DARK MODE
// ==========================================

function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);

    const isDark = savedTheme === "dark";

    document.body.classList.toggle("dark-mode", isDark);
    darkModeToggle.checked = isDark;
}


function saveTheme() {
    const isDark = darkModeToggle.checked;

    document.body.classList.toggle("dark-mode", isDark);

    localStorage.setItem(
        THEME_KEY,
        isDark ? "dark" : "light"
    );
}


// ==========================================
// INDEXEDDB CONNECTION
// ==========================================

function openResourceDatabase() {
    return new Promise((resolve, reject) => {

        const request = indexedDB.open(RESOURCE_DB_NAME);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

        request.onupgradeneeded = () => {
            // Do not create or modify the resource database here.
            // The Resources module owns its database structure.
        };
    });
}


// ==========================================
// INDEXEDDB HELPERS
// ==========================================

function getAllPersonalFiles() {
    return new Promise(async (resolve, reject) => {

        let database;

        try {
            database = await openResourceDatabase();

            if (!database.objectStoreNames.contains(RESOURCE_STORE_NAME)) {
                database.close();
                resolve([]);
                return;
            }

            const transaction = database.transaction(
                RESOURCE_STORE_NAME,
                "readonly"
            );

            const store = transaction.objectStore(
                RESOURCE_STORE_NAME
            );

            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result || []);
                database.close();
            };

            request.onerror = () => {
                reject(request.error);
                database.close();
            };

        } catch (error) {
            if (database) database.close();
            reject(error);
        }
    });
}


function clearPersonalFiles() {
    return new Promise(async (resolve, reject) => {

        let database;

        try {
            database = await openResourceDatabase();

            if (!database.objectStoreNames.contains(RESOURCE_STORE_NAME)) {
                database.close();
                resolve();
                return;
            }

            const transaction = database.transaction(
                RESOURCE_STORE_NAME,
                "readwrite"
            );

            const store = transaction.objectStore(
                RESOURCE_STORE_NAME
            );

            store.clear();

            transaction.oncomplete = () => {
                database.close();
                resolve();
            };

            transaction.onerror = () => {
                database.close();
                reject(transaction.error);
            };

            transaction.onabort = () => {
                database.close();
                reject(transaction.error);
            };

        } catch (error) {
            if (database) database.close();
            reject(error);
        }
    });
}


function restorePersonalFiles(files) {
    return new Promise(async (resolve, reject) => {

        let database;

        try {
            database = await openResourceDatabase();

            if (!database.objectStoreNames.contains(RESOURCE_STORE_NAME)) {
                database.close();
                reject(new Error("Personal resource storage is unavailable."));
                return;
            }

            const transaction = database.transaction(
                RESOURCE_STORE_NAME,
                "readwrite"
            );

            const store = transaction.objectStore(
                RESOURCE_STORE_NAME
            );

            files.forEach(file => {
                store.put(file);
            });

            transaction.oncomplete = () => {
                database.close();
                resolve();
            };

            transaction.onerror = () => {
                database.close();
                reject(transaction.error);
            };

            transaction.onabort = () => {
                database.close();
                reject(transaction.error);
            };

        } catch (error) {
            if (database) database.close();
            reject(error);
        }
    });
}


// ==========================================
// BLOB / FILE BACKUP CONVERSION
// ==========================================

function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(blob);
    });
}


function dataURLToBlob(dataURL) {
    const parts = dataURL.split(",");
    const mimeMatch = parts[0].match(/:(.*?);/);

    const mimeType = mimeMatch
        ? mimeMatch[1]
        : "application/octet-stream";

    const binary = atob(parts[1]);

    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return new Blob([bytes], { type: mimeType });
}


async function encodeValue(value) {

    if (value instanceof Blob) {
        return {
            __smartStudyBlob: true,
            data: await blobToDataURL(value),
            type: value.type,
            name: value instanceof File ? value.name : null,
            lastModified: value instanceof File
                ? value.lastModified
                : null
        };
    }

    if (Array.isArray(value)) {
        return Promise.all(value.map(encodeValue));
    }

    if (value && typeof value === "object") {

        const result = {};

        for (const [key, item] of Object.entries(value)) {
            result[key] = await encodeValue(item);
        }

        return result;
    }

    return value;
}


async function decodeValue(value) {

    if (Array.isArray(value)) {
        return Promise.all(value.map(decodeValue));
    }

    if (value && typeof value === "object") {

        if (value.__smartStudyBlob === true) {

            const blob = dataURLToBlob(value.data);

            if (value.name && typeof File !== "undefined") {
                return new File(
                    [blob],
                    value.name,
                    {
                        type: value.type,
                        lastModified: value.lastModified || Date.now()
                    }
                );
            }

            return blob;
        }

        const result = {};

        for (const [key, item] of Object.entries(value)) {
            result[key] = await decodeValue(item);
        }

        return result;
    }

    return value;
}


// ==========================================
// EXPORT PERSONAL DATA
// ==========================================

async function exportPersonalData() {

    try {

        dataMessage.textContent = "Preparing your backup...";

        const localData = {};

        // Export SmartStudy personal localStorage records.
        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (key && key.startsWith("smartstudy-")) {
                localData[key] = localStorage.getItem(key);
            }
        }

        // Export personal uploaded resources.
        const personalFiles = await getAllPersonalFiles();

        const encodedFiles = await encodeValue(personalFiles);

        const backup = {
            application: "SmartStudy",
            version: 1,
            exportedAt: new Date().toISOString(),
            localStorage: localData,
            personalFiles: encodedFiles
        };

        const json = JSON.stringify(backup, null, 2);

        const blob = new Blob(
            [json],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `smartstudy-backup-${new Date().toISOString().slice(0, 10)}.json`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showMessage(
            dataMessage,
            "Your personal data backup has been downloaded."
        );

    } catch (error) {

        console.error("Export failed:", error);

        showMessage(
            dataMessage,
            "Could not export your data. Please try again.",
            "error"
        );
    }
}


// ==========================================
// IMPORT PERSONAL DATA
// ==========================================

function importPersonalData() {
    importDataFile.click();
}


async function processImportedFile(event) {

    const file = event.target.files[0];

    if (!file) return;

    try {

        const text = await file.text();
        const backup = JSON.parse(text);

        if (
            backup.application !== "SmartStudy" ||
            !backup.localStorage ||
            typeof backup.localStorage !== "object" ||
            Array.isArray(backup.localStorage) ||
            !Array.isArray(backup.personalFiles)
        ) {
            throw new Error("Invalid SmartStudy backup file.");
        }

        const confirmed = confirm(
            "Importing this backup will replace your current SmartStudy personal data. Continue?"
        );

        if (!confirmed) return;

        // Validate personal storage keys.
        const entries = Object.entries(backup.localStorage);

        if (entries.some(([key, value]) =>
            !key.startsWith("smartstudy-") ||
            typeof value !== "string"
        )) {
            throw new Error("The backup contains invalid data.");
        }

        const decodedFiles = await decodeValue(
            backup.personalFiles
        );

        if (!Array.isArray(decodedFiles)) {
            throw new Error("Invalid personal resource backup.");
        }

        showMessage(
            dataMessage,
            "Restoring your backup..."
        );

        // Remove previous SmartStudy localStorage data.
        const existingKeys = [];

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);

            if (key && key.startsWith("smartstudy-")) {
                existingKeys.push(key);
            }
        }

        existingKeys.forEach(key => localStorage.removeItem(key));

        // Restore localStorage records.
        entries.forEach(([key, value]) => {
            localStorage.setItem(key, value);
        });

        // Restore personal uploaded files.
        await clearPersonalFiles();
        await restorePersonalFiles(decodedFiles);

        showMessage(
            dataMessage,
            "Backup imported successfully. Reloading SmartStudy..."
        );

        setTimeout(() => {
            window.location.reload();
        }, 1000);

    } catch (error) {

        console.error("Import failed:", error);

        showMessage(
            dataMessage,
            "Import failed. Check that you selected a valid SmartStudy backup.",
            "error"
        );

    } finally {
        importDataFile.value = "";
    }
}


// ==========================================
// CLEAR PERSONAL DATA
// ==========================================

async function clearAllPersonalData() {

    const confirmed = confirm(
        "Are you sure you want to delete all your personal SmartStudy data? This includes assignments, study sessions, calendar events, exam history, profile information, preferences, and uploaded personal resources. This cannot be undone."
    );

    if (!confirmed) return;

    const secondConfirmation = confirm(
        "Final confirmation: permanently clear all your personal SmartStudy data?"
    );

    if (!secondConfirmation) return;

    try {

        // Remove all SmartStudy personal localStorage records.
        const keysToRemove = [];

        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (key && key.startsWith("smartstudy-")) {
                keysToRemove.push(key);
            }
        }

        keysToRemove.forEach(key => {
            localStorage.removeItem(key);
        });

        // Clear personal uploaded resources.
        await clearPersonalFiles();

        showMessage(
            dataMessage,
            "Your personal data has been cleared. Reloading..."
        );

        setTimeout(() => {
            window.location.reload();
        }, 1000);

    } catch (error) {

        console.error("Could not clear personal data:", error);

        showMessage(
            dataMessage,
            "Some data could not be cleared. Please check the console.",
            "error"
        );
    }
}


// ==========================================
// EVENT LISTENERS
// ==========================================

profileForm.addEventListener("submit", saveProfile);

darkModeToggle.addEventListener("change", saveTheme);

exportDataBtn.addEventListener("click", exportPersonalData);

importDataBtn.addEventListener("click", importPersonalData);

importDataFile.addEventListener("change", processImportedFile);

clearDataBtn.addEventListener("click", clearAllPersonalData);


// ==========================================
// INITIALIZE SETTINGS
// ==========================================

loadProfile();
loadTheme();
