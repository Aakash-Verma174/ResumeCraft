
"use strict";

/* =========================
   RESUMECRAFT BUILDER
========================= */

const STORAGE_KEY = "resumecraft_data";
const MAX_ENTRIES = 20;

const resumeForm = document.getElementById("resumeForm");
const saveStatus = document.getElementById("saveStatus");
const clearBtn = document.getElementById("clearBtn");


/* =========================
   SECTION CONFIGURATION
========================= */

const sections = {
    education: {
        container: "educationContainer",
        title: "Education"
    },

    projects: {
        container: "projectsContainer",
        title: "Project"
    },

    experience: {
        container: "experienceContainer",
        title: "Experience"
    },

    certifications: {
        container: "certificationsContainer",
        title: "Certification"
    },

    achievements: {
        container: "achievementsContainer",
        title: "Achievement"
    },

    languages: {
        container: "languagesContainer",
        title: "Language"
    }
};


/* =========================
   GET FIELD VALUE
========================= */

function getValue(id) {
    const field = document.getElementById(id);

    return field ? field.value.trim() : "";
}


/* =========================
   GET SAVED TEMPLATE
========================= */

function getSavedTemplate() {
    try {
        const savedData = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "{}"
        );

        const allowedTemplates = [
            "modern",
            "ats",
            "minimal",
            "developer"
        ];

        return allowedTemplates.includes(savedData.template)
            ? savedData.template
            : "modern";

    } catch (error) {
        return "modern";
    }
}


/* =========================
   UPDATE ENTRY NUMBERS
========================= */

function updateEntryNumbers(container) {
    if (!container) return;

    const cards = container.querySelectorAll(".entry-card");

    const section = Object.values(sections).find(
        item => item.container === container.id
    );

    const sectionTitle = section ? section.title : "Entry";

    cards.forEach((card, index) => {

        const heading = card.querySelector(
            ".entry-card-heading strong"
        );

        if (heading) {
            heading.textContent =
                sectionTitle + " " + (index + 1);
        }

        const removeButton = card.querySelector("[data-remove]");

        if (removeButton) {
            removeButton.disabled = cards.length === 1;
        }

    });
}


/* =========================
   CLEAR ENTRY CARD
========================= */

function clearEntryCard(card) {
    if (!card) return;

    const fields = card.querySelectorAll(
        "input, textarea, select"
    );

    fields.forEach(field => {
        field.value = "";
    });
}


/* =========================
   ADD NEW ENTRY
========================= */

function addEntry(sectionName) {

    const section = sections[sectionName];

    if (!section) return;

    const container = document.getElementById(
        section.container
    );

    if (!container) return;

    const cards = container.querySelectorAll(".entry-card");

    if (cards.length >= MAX_ENTRIES) {
        alert(
            "You can add a maximum of " +
            MAX_ENTRIES +
            " entries in this section."
        );

        return;
    }

    const firstCard = cards[0];

    if (!firstCard) return;

    const newCard = firstCard.cloneNode(true);

    clearEntryCard(newCard);

    container.appendChild(newCard);

    updateEntryNumbers(container);

    const firstField = newCard.querySelector(
        "input, textarea, select"
    );

    if (firstField) {
        firstField.focus();
    }

    saveDraft();
}


/* =========================
   REMOVE ENTRY
========================= */

function removeEntry(button) {

    const card = button.closest(".entry-card");

    if (!card) return;

    const container = card.parentElement;

    const cards = container.querySelectorAll(".entry-card");

    if (cards.length === 1) {

        clearEntryCard(card);

    } else {

        card.remove();

    }

    updateEntryNumbers(container);

    saveDraft();
}


/* =========================
   ADD / REMOVE BUTTON EVENTS
========================= */

document.addEventListener("click", function(event) {

    const addButton = event.target.closest("[data-add]");

    if (addButton) {

        addEntry(addButton.dataset.add);

        return;
    }

    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {

        removeEntry(removeButton);

    }

});


/* =========================
   COLLECT REPEATED ENTRIES
========================= */

function collectEntries(containerId) {

    const container = document.getElementById(containerId);

    if (!container) return [];

    const cards = container.querySelectorAll(".entry-card");

    return Array.from(cards)

        .map(card => {

            const entry = {};

            const fields = card.querySelectorAll(
                "input, textarea, select"
            );

            fields.forEach(field => {

                const key = field.name || field.id;

                if (key) {
                    entry[key] = field.value.trim();
                }

            });

            return entry;

        })

        .filter(entry =>
            Object.values(entry).some(value => value !== "")
        );

}


/* =========================
   COLLECT ALL RESUME DATA
========================= */

function collectResumeData() {

    return {

        personal: {

            fullName: getValue("fullName"),
            jobTitle: getValue("jobTitle"),
            email: getValue("email"),
            phone: getValue("phone"),
            location: getValue("location"),
            linkedin: getValue("linkedin"),
            github: getValue("github"),
            portfolio: getValue("portfolio")

        },

        summary: getValue("summary"),

        education: collectEntries("educationContainer"),

        skills: {

            programming: getValue("programmingSkills"),
            web: getValue("webSkills"),
            database: getValue("databaseSkills")

        },

        projects: collectEntries("projectsContainer"),

        experience: collectEntries("experienceContainer"),

        certifications: collectEntries("certificationsContainer"),

        achievements: collectEntries("achievementsContainer"),

        languages: collectEntries("languagesContainer"),

        template: getSavedTemplate(),

        savedAt: new Date().toISOString()

    };

}


/* =========================
   SAVE DRAFT
========================= */

function saveDraft() {

    if (!resumeForm) return;

    try {

        const resumeData = collectResumeData();

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(resumeData)
        );

        if (saveStatus) {
            saveStatus.textContent = "Saved locally";
        }

    } catch (error) {

        if (saveStatus) {
            saveStatus.textContent = "Unable to save";
        }

    }

}


/* =========================
   RESTORE REPEATED ENTRIES
========================= */

function restoreEntries(containerId, entries) {

    const container = document.getElementById(containerId);

    if (!container) return;

    if (!Array.isArray(entries)) return;

    const firstCard = container.querySelector(".entry-card");

    if (!firstCard) return;

    const validEntries = entries
        .filter(entry =>
            entry && typeof entry === "object" && !Array.isArray(entry)
        )
        .slice(0, MAX_ENTRIES);

    container.replaceChildren();

    if (validEntries.length === 0) {

        const emptyCard = firstCard.cloneNode(true);

        clearEntryCard(emptyCard);

        container.appendChild(emptyCard);

        updateEntryNumbers(container);

        return;
    }

    validEntries.forEach(entry => {

        const card = firstCard.cloneNode(true);

        clearEntryCard(card);

        Object.entries(entry).forEach(([key, value]) => {

            const field = Array.from(
                card.querySelectorAll("input, textarea, select")
            ).find(item =>
                item.name === key || item.id === key
            );

            if (field && typeof value === "string") {
                field.value = value;
            }

        });

        container.appendChild(card);

    });

    updateEntryNumbers(container);

}


/* =========================
   RESTORE SAVED DATA
========================= */

function restoreResumeData() {

    let savedData;

    try {

        const storedData = localStorage.getItem(STORAGE_KEY);

        if (!storedData) return;

        savedData = JSON.parse(storedData);

    } catch (error) {

        if (saveStatus) {
            saveStatus.textContent = "Saved data could not be read";
        }

        return;
    }

    if (
        !savedData ||
        typeof savedData !== "object" ||
        Array.isArray(savedData)
    ) {
        return;
    }

    const personal = savedData.personal || {};
    const skills = savedData.skills || {};

    const simpleFields = {

        fullName: personal.fullName,
        jobTitle: personal.jobTitle,
        email: personal.email,
        phone: personal.phone,
        location: personal.location,
        linkedin: personal.linkedin,
        github: personal.github,
        portfolio: personal.portfolio,

        summary: savedData.summary,

        programmingSkills: skills.programming,
        webSkills: skills.web,
        databaseSkills: skills.database

    };

    Object.entries(simpleFields).forEach(([id, value]) => {

        const field = document.getElementById(id);

        if (field && typeof value === "string") {
            field.value = value;
        }

    });

    restoreEntries(
        "educationContainer",
        savedData.education
    );

    restoreEntries(
        "projectsContainer",
        savedData.projects
    );

    restoreEntries(
        "experienceContainer",
        savedData.experience
    );

    restoreEntries(
        "certificationsContainer",
        savedData.certifications
    );

    restoreEntries(
        "achievementsContainer",
        savedData.achievements
    );

    restoreEntries(
        "languagesContainer",
        savedData.languages
    );

    if (saveStatus) {
        saveStatus.textContent = "Previous data restored";
    }

}


/* =========================
   AUTOSAVE EVENTS
========================= */

if (resumeForm) {

    resumeForm.addEventListener("input", saveDraft);

    resumeForm.addEventListener("change", saveDraft);

}


/* =========================
   CLEAR ALL DATA
========================= */

if (clearBtn) {

    clearBtn.addEventListener("click", function() {

        const confirmed = confirm(
            "Are you sure you want to clear all your resume information?"
        );

        if (!confirmed) return;

        try {

            resumeForm.reset();

            Object.values(sections).forEach(section => {

                const container = document.getElementById(
                    section.container
                );

                if (!container) return;

                const cards = container.querySelectorAll(".entry-card");

                cards.forEach((card, index) => {

                    if (index === 0) {

                        clearEntryCard(card);

                    } else {

                        card.remove();

                    }

                });

                updateEntryNumbers(container);

            });

            localStorage.removeItem(STORAGE_KEY);

            if (saveStatus) {
                saveStatus.textContent = "All data cleared";
            }

        } catch (error) {

            if (saveStatus) {
                saveStatus.textContent = "Unable to clear data";
            }

            alert("Unable to clear your saved resume data.");

        }

    });

}


/* =========================
   GENERATE RESUME
========================= */

if (resumeForm) {

    resumeForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!resumeForm.reportValidity()) {
            return;
        }

        const resumeData = collectResumeData();

        if (!resumeData.personal.fullName) {

            alert("Please enter your full name.");

            document.getElementById("fullName")?.focus();

            return;
        }

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(resumeData)
            );

            window.location.href = "review.html";

        } catch (error) {

            alert(
                "Unable to save your resume. " +
                "Please check your browser storage and try again."
            );

        }

    });

}


/* =========================
   INITIALIZE BUILDER
========================= */

Object.values(sections).forEach(section => {

    const container = document.getElementById(
        section.container
    );

    updateEntryNumbers(container);

});

restoreResumeData();
