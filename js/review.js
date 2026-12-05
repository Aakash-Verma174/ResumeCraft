
"use strict";

const STORAGE_KEY = "resumecraft_data";

const resumeDocument = document.getElementById("resumeDocument");
const templateSelect = document.getElementById("reviewTemplateSelect");
const editButton = document.getElementById("editResumeBtn");
const downloadButton = document.getElementById("downloadPdfBtn");
const generationStatus = document.getElementById("generationStatus");

const allowedTemplates = ["modern", "ats", "minimal", "developer"];

let resumeData = null;

/* SAFE ELEMENT CREATION */

function createTextElement(tag, className, value) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = value == null ? "" : String(value);

    return element;
}

/* LOAD SAVED DATA */

function loadResumeData() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) return null;

        const data = JSON.parse(savedData);

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            return null;
        }

        return data;

    } catch (error) {
        return null;
    }
}

/* SAFE HTTPS LINKS */

function createSafeLink(value, label) {
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }

    try {
        const url = new URL(value.trim());

        if (
            url.protocol !== "https:" ||
            !url.hostname ||
            url.username ||
            url.password
        ) {
            return createTextElement("span", "", value);
        }

        const link = document.createElement("a");

        link.href = url.href;
        link.textContent = label || value;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        return link;

    } catch (error) {
        return createTextElement("span", "", value);
    }
}

/* CONTACT INFORMATION */

function renderContact(personal) {
    const contact = document.createElement("div");
    contact.className = "resume-contact";

    const details = [
        personal.email,
        personal.phone,
        personal.location
    ].filter(value => typeof value === "string" && value.trim());

    details.forEach((detail, index) => {
        contact.appendChild(
            createTextElement("span", "", detail)
        );

        if (index < details.length - 1) {
            contact.appendChild(
                createTextElement("span", "contact-separator", "•")
            );
        }
    });

    const profiles = [
        { value: personal.linkedin, label: "LinkedIn" },
        { value: personal.github, label: "GitHub" },
        { value: personal.portfolio, label: "Portfolio" }
    ];

    profiles.forEach(item => {
        if (!item.value) return;

        const link = createSafeLink(item.value, item.label);

        if (link) {
            contact.appendChild(link);
        }
    });

    return contact;
}

/* CREATE SECTION */

function createSection(title) {
    const section = document.createElement("section");
    section.className = "resume-section";

    section.appendChild(
        createTextElement("h2", "resume-section-title", title)
    );

    return section;
}

/* SUMMARY */

function renderTextSection(title, value) {
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }

    const section = createSection(title);

    section.appendChild(
        createTextElement(
            "p",
            "resume-item-description",
            value
        )
    );

    return section;
}

/* REPEATED ENTRY SECTIONS */

function renderEntrySection(title, entries, fields) {
    if (!Array.isArray(entries)) return null;

    const validEntries = entries.filter(entry => {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
            return false;
        }

        return fields.some(field => {
            const value = entry[field.id];

            return typeof value === "string" && value.trim();
        });
    });

    if (validEntries.length === 0) return null;

    const section = createSection(title);

    validEntries.forEach(entry => {
        const item = document.createElement("div");
        item.className = "resume-item";

        fields.forEach(field => {
            const value = entry[field.id];

            if (typeof value !== "string" || !value.trim()) {
                return;
            }

            let element;

            if (field.link) {
                element = createSafeLink(value, value);
            } else {
                element = createTextElement(
                    field.tag || "p",
                    field.className || "resume-item-description",
                    value
                );
            }

            if (element) {
                item.appendChild(element);
            }
        });

        section.appendChild(item);
    });

    return section;
}

/* TECHNICAL SKILLS */

function renderSkills(skills) {
    if (!skills || typeof skills !== "object") {
        return null;
    }

    const categories = [
        {
            title: "Programming",
            value: skills.programming
        },
        {
            title: "Web Technologies",
            value: skills.web
        },
        {
            title: "Databases",
            value: skills.database
        }
    ].filter(item =>
        typeof item.value === "string" && item.value.trim()
    );

    if (categories.length === 0) return null;

    const section = createSection("Technical Skills");

    categories.forEach(category => {
        section.appendChild(
            createTextElement(
                "p",
                "resume-item-description",
                category.title + ": " + category.value
            )
        );
    });

    return section;
}

/* RENDER COMPLETE RESUME */

function renderResume(data) {
    if (!resumeDocument || !data) return;

    resumeDocument.replaceChildren();

    const personal = data.personal || {};

    const header = document.createElement("header");
    header.className = "resume-header";

    header.appendChild(
        createTextElement(
            "h1",
            "resume-name",
            personal.fullName || "Your Name"
        )
    );

    if (personal.jobTitle) {
        header.appendChild(
            createTextElement(
                "p",
                "resume-title",
                personal.jobTitle
            )
        );
    }

    header.appendChild(renderContact(personal));

    resumeDocument.appendChild(header);

    const sections = [
        renderTextSection(
            "Professional Summary",
            data.summary
        ),

        renderEntrySection(
            "Education",
            data.education,
            [
                {
                    id: "degree",
                    tag: "h3",
                    className: "resume-item-title"
                },
                {
                    id: "college",
                    className: "resume-item-subtitle"
                },
                { id: "grade" },
                { id: "eduStart" },
                { id: "eduEnd" }
            ]
        ),

        renderSkills(data.skills),

        renderEntrySection(
            "Projects",
            data.projects,
            [
                {
                    id: "projectName",
                    tag: "h3",
                    className: "resume-item-title"
                },
                { id: "projectDescription" },
                { id: "projectTechnologies" },
                {
                    id: "projectUrl",
                    link: true
                }
            ]
        ),

        renderEntrySection(
            "Work Experience",
            data.experience,
            [
                {
                    id: "job",
                    tag: "h3",
                    className: "resume-item-title"
                },
                {
                    id: "company",
                    className: "resume-item-subtitle"
                },
                { id: "workStart" },
                { id: "workEnd" },
                { id: "responsibilities" }
            ]
        ),

        renderEntrySection(
            "Certifications",
            data.certifications,
            [
                {
                    id: "certificateName",
                    tag: "h3",
                    className: "resume-item-title"
                },
                { id: "issuer" },
                { id: "certificateDate" },
                {
                    id: "certificateUrl",
                    link: true
                }
            ]
        ),

        renderEntrySection(
            "Achievements",
            data.achievements,
            [
                {
                    id: "achievementTitle",
                    tag: "h3",
                    className: "resume-item-title"
                },
                { id: "achievementDescription" }
            ]
        ),

        renderEntrySection(
            "Languages",
            data.languages,
            [
                {
                    id: "language",
                    tag: "h3",
                    className: "resume-item-title"
                },
                { id: "proficiency" }
            ]
        )
    ];

    sections.forEach(section => {
        if (section) {
            resumeDocument.appendChild(section);
        }
    });
}

/* APPLY SELECTED TEMPLATE */

function applyTemplate(template) {
    if (!resumeDocument) return;

    const selectedTemplate = allowedTemplates.includes(template)
        ? template
        : "modern";

    resumeDocument.classList.remove(
        "template-modern",
        "template-ats",
        "template-minimal",
        "template-developer"
    );

    resumeDocument.classList.add(
        "template-" + selectedTemplate
    );

    if (templateSelect) {
        templateSelect.value = selectedTemplate;
    }

    if (resumeData) {
        resumeData.template = selectedTemplate;

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(resumeData)
            );
        } catch (error) {
            // Resume remains available in the current page.
        }
    }

    window.resumeCraftSelectedTemplate = selectedTemplate;
}

/* ATS COMPLETENESS CHECKLIST */

function updateATSChecklist(data) {
    const personal = data.personal || {};
    const skills = data.skills || {};

    const checks = {
        contact: Boolean(personal.fullName && personal.email),

        summary: Boolean(data.summary),

        education: Boolean(
            Array.isArray(data.education) &&
            data.education.some(entry =>
                entry && Object.values(entry).some(Boolean)
            )
        ),

        skills: Boolean(
            skills.programming ||
            skills.web ||
            skills.database
        ),

        projects: Boolean(
            Array.isArray(data.projects) &&
            data.projects.some(entry =>
                entry && Object.values(entry).some(Boolean)
            )
        )
    };

    Object.entries(checks).forEach(([key, passed]) => {
        const item = document.querySelector(
            `[data-check="${key}"]`
        );

        if (!item) return;

        const label = item.textContent.replace(/^[✓○]\s*/, "");

        item.textContent = (passed ? "✓ " : "○ ") + label;

        item.classList.toggle("check-passed", passed);
    });
}

/* EDIT RESUME */

if (editButton) {
    editButton.addEventListener("click", function() {
        window.location.href = "builder.html";
    });
}

/* TEMPLATE DROPDOWN */

if (templateSelect) {
    templateSelect.addEventListener("change", function() {
        applyTemplate(templateSelect.value);
    });
}

/* INITIALIZE REVIEW PAGE */

resumeData = loadResumeData();

if (resumeData) {
    window.resumeCraftData = resumeData;

    renderResume(resumeData);

    applyTemplate(resumeData.template || "modern");

    updateATSChecklist(resumeData);

    if (generationStatus) {
        generationStatus.textContent = "Resume ready for review";
    }

    if (downloadButton) {
        downloadButton.disabled = false;
    }

} else {
    window.resumeCraftData = null;
    window.resumeCraftSelectedTemplate = "modern";

    if (resumeDocument) {
        resumeDocument.replaceChildren(
            createTextElement(
                "p",
                "preview-empty",
                "No resume information found. Please return to the builder and generate your resume."
            )
        );
    }

    if (generationStatus) {
        generationStatus.textContent = "No resume found";
    }

    if (downloadButton) {
        downloadButton.disabled = true;
    }
}
