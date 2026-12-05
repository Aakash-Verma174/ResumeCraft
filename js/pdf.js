
(() => {
    "use strict";

    const button = document.getElementById("downloadPdfBtn");

    if (!button) return;

    const STORAGE_KEY = "resumecraft_data";

    const PAGE_WIDTH = 210;
    const PAGE_HEIGHT = 297;
    const MARGIN = 17;
    const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
    const CONTENT_BOTTOM = 276;

    const COLORS = {
        navy: [24, 39, 63],
        blue: [40, 91, 160],
        cyan: [47, 160, 175],
        gold: [169, 132, 75],
        black: [35, 40, 48],
        gray: [100, 108, 119],
        light: [218, 224, 231],
        white: [255, 255, 255]
    };

    let doc;
    let state;
    let currentTheme;

    const allowedTemplates = [
        "modern",
        "ats",
        "minimal",
        "developer"
    ];

    // =========================
    // RESUME DATA
    // =========================

    function getData() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) return null;

            const parsed = JSON.parse(saved);

            if (
                !parsed ||
                typeof parsed !== "object" ||
                Array.isArray(parsed)
            ) {
                return null;
            }

            return parsed;

        } catch (error) {
            console.error("Resume data error:", error);
            return null;
        }
    }

    function getTemplate(data) {
        const selected =
            window.resumeCraftSelectedTemplate ||
            data.template ||
            "modern";

        return allowedTemplates.includes(selected)
            ? selected
            : "modern";
    }

    function clean(value) {
        if (value === null || value === undefined) {
            return "";
        }

        return String(value)
            .replace(/\r/g, "")
            .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
            .trim();
    }

    function splitList(value) {
        if (Array.isArray(value)) {
            return value.map(clean).filter(Boolean);
        }

        return clean(value)
            .split(/[,;\n]/)
            .map(item => item.trim())
            .filter(Boolean);
    }

    function validEntries(entries, fields) {
        if (!Array.isArray(entries)) return [];

        return entries.filter(entry => {
            if (
                !entry ||
                typeof entry !== "object" ||
                Array.isArray(entry)
            ) {
                return false;
            }

            return fields.some(field => clean(entry[field]));
        });
    }

    // =========================
    // TEMPLATE COLORS
    // =========================

    function themeColor() {
        switch (currentTheme) {
            case "modern":
                return COLORS.navy;

            case "ats":
                return COLORS.blue;

            case "developer":
                return COLORS.cyan;

            default:
                return COLORS.gold;
        }
    }

    function pageTop() {
        return 18;
    }

    function addPageDecoration() {
        if (currentTheme === "modern") {
            doc.setFillColor(...COLORS.navy);
            doc.rect(0, 0, 5, PAGE_HEIGHT, "F");
        }

        if (currentTheme === "developer") {
            doc.setFillColor(...COLORS.navy);
            doc.rect(0, 0, PAGE_WIDTH, 5, "F");
        }
    }

    function newPage() {
        doc.addPage();

        state.page++;

        addPageDecoration();

        state.y = pageTop();
    }

    function ensureSpace(height) {
        if (state.y + height > CONTENT_BOTTOM) {
            newPage();
        }
    }

    // =========================
    // TEXT ENGINE
    // =========================

    function getWrappedLines(value, options = {}) {
        const text = clean(value);

        if (!text) return [];

        const size = options.size || 9;
        const width = options.width || CONTENT_WIDTH;
        const font = options.font || "helvetica";
        const style = options.style || "normal";

        doc.setFont(font, style);
        doc.setFontSize(size);

        const result = doc.splitTextToSize(text, width);

        return Array.isArray(result) ? result : [result];
    }

    function writeText(value, options = {}) {
        const text = clean(value);

        if (!text) return;

        const size = options.size || 9;
        const width = options.width || CONTENT_WIDTH;
        const x = options.x ?? MARGIN;
        const font = options.font || "helvetica";
        const style = options.style || "normal";
        const color = options.color || COLORS.black;
        const gap = options.gap ?? 1.5;

        const lines = getWrappedLines(text, {
            size,
            width,
            font,
            style
        });

        const lineHeight = size * 0.3528 * 1.3;

        doc.setFont(font, style);
        doc.setFontSize(size);
        doc.setTextColor(...color);

        lines.forEach(line => {
            ensureSpace(lineHeight + 0.5);

            doc.text(line, x, state.y);

            state.y += lineHeight;
        });

        state.y += gap;
    }

    // =========================
    // SECTION HEADING
    // =========================

    function sectionHeading(title) {
        if (!clean(title)) return;

        ensureSpace(15);

        const color = themeColor();

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...color);

        doc.text(title.toUpperCase(), MARGIN, state.y);

        const lineY = state.y + 2.5;

        doc.setDrawColor(
            ...(currentTheme === "minimal"
                ? COLORS.gold
                : COLORS.light)
        );

        doc.setLineWidth(0.3);

        doc.line(
            MARGIN,
            lineY,
            PAGE_WIDTH - MARGIN,
            lineY
        );

        state.y += 8;
    }

    function section(title, callback) {
        if (typeof callback !== "function") return;

        sectionHeading(title);

        callback();

        state.y += 2.5;
    }

    // =========================
    // ENTRY DETAILS
    // =========================

    function entryTitle(title, subtitle, date) {
        if (clean(title)) {
            writeText(title, {
                size: 9.5,
                style: "bold",
                color: COLORS.black,
                gap: 0.8
            });
        }

        const details = [
            clean(subtitle),
            clean(date)
        ].filter(Boolean).join("  |  ");

        if (details) {
            writeText(details, {
                size: 8.3,
                color: COLORS.gray,
                gap: 1.5
            });
        }
    }

    function paragraph(value) {
        writeText(value, {
            size: 8.8,
            color: COLORS.gray,
            gap: 2
        });
    }

    function bulletList(value) {
        const items = clean(value)
            .split(/[\n•]+/)
            .map(item => item.trim())
            .filter(Boolean);

        items.forEach(item => {
            writeText("• " + item, {
                size: 8.5,
                color: COLORS.gray,
                x: MARGIN + 3,
                width: CONTENT_WIDTH - 3,
                gap: 1.2
            });
        });
    }

    // =========================
    // HEADER HELPERS
    // =========================

    function drawHeaderText(
        value,
        x,
        y,
        width,
        size,
        font,
        style,
        color
    ) {
        const lines = getWrappedLines(value, {
            width,
            size,
            font,
            style
        });

        const lineHeight = size * 0.3528 * 1.3;

        doc.setFont(font, style);
        doc.setFontSize(size);
        doc.setTextColor(...color);

        lines.forEach(line => {
            doc.text(line, x, y);
            y += lineHeight;
        });

        return {
            lines,
            y
        };
    }

    function getContactLines(personal, color) {
        const contacts = [
            personal.email,
            personal.phone,
            personal.location,
            personal.linkedin,
            personal.github,
            personal.portfolio
        ].map(clean).filter(Boolean);

        if (!contacts.length) return [];

        return getWrappedLines(
            contacts.join("   |   "),
            {
                width: CONTENT_WIDTH,
                size: 7.5,
                font: "helvetica",
                style: "normal"
            }
        );
    }

    // =========================
    // RESUME HEADER
    // =========================

    function drawHeader(data) {
        const personal = data.personal || {};

        const name = clean(personal.fullName) || "Your Name";
        const job = clean(personal.jobTitle);

        const isModern = currentTheme === "modern";
        const isDeveloper = currentTheme === "developer";
        const isMinimal = currentTheme === "minimal";

        const darkHeader = isModern || isDeveloper;

        const nameFont = isDeveloper ? "courier" :
            isMinimal ? "times" : "helvetica";

        const nameSize = isModern ? 22 :
            isDeveloper ? 20 :
            isMinimal ? 27 : 21;

        const nameStyle = "bold";

        const nameLines = getWrappedLines(name, {
            width: CONTENT_WIDTH,
            size: nameSize,
            font: nameFont,
            style: nameStyle
        });

        const nameHeight = nameLines.length *
            nameSize * 0.3528 * 1.3;

        const jobLines = job
            ? getWrappedLines(job, {
                width: CONTENT_WIDTH,
                size: 10,
                font: "helvetica",
                style: "normal"
            })
            : [];

        const jobHeight = jobLines.length * 4.6;

        const contactLines = getContactLines(
            personal,
            darkHeader ? COLORS.white : COLORS.gray
        );

        const contactHeight = contactLines.length * 3.5;

        let y = 23;

        if (darkHeader) {
            y = 19;

            const headerHeight = Math.max(
                61,
                19 + nameHeight +
                (job ? jobHeight + 3 : 0) +
                contactHeight + 12
            );

            doc.setFillColor(...COLORS.navy);

            if (isModern) {
                doc.rect(5, 0, 205, headerHeight, "F");
            } else {
                doc.rect(0, 0, PAGE_WIDTH, headerHeight, "F");
            }
        }

        const nameColor = darkHeader
            ? COLORS.white
            : COLORS.black;

        const nameResult = drawHeaderText(
            name,
            MARGIN,
            y,
            CONTENT_WIDTH,
            nameSize,
            nameFont,
            nameStyle,
            nameColor
        );

        y = nameResult.y + 2;

        if (job) {
            const jobColor = isModern
                ? COLORS.gold
                : isDeveloper
                    ? COLORS.cyan
                    : COLORS.gray;

            const jobResult = drawHeaderText(
                job,
                MARGIN,
                y,
                CONTENT_WIDTH,
                10,
                "helvetica",
                "normal",
                jobColor
            );

            y = jobResult.y + 2;
        }

        if (contactLines.length) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7.5);
            doc.setTextColor(
                ...(darkHeader ? COLORS.white : COLORS.gray)
            );

            contactLines.forEach(line => {
                doc.text(line, MARGIN, y);
                y += 3.5;
            });
        }

        if (darkHeader) {
            state.y = Math.max(y + 8, 66);
        } else {
            doc.setDrawColor(
                ...(isMinimal ? COLORS.gold : COLORS.light)
            );

            doc.setLineWidth(isMinimal ? 0.6 : 0.35);

            doc.line(
                MARGIN,
                y + 3,
                PAGE_WIDTH - MARGIN,
                y + 3
            );

            state.y = y + 13;
        }
    }

    // =========================
    // PROFESSIONAL SUMMARY
    // =========================

    function drawSummary(data) {
        if (!clean(data.summary)) return;

        section("Professional Summary", () => {
            paragraph(data.summary);
        });
    }

    // =========================
    // EDUCATION
    // =========================

    function drawEducation(data) {
        const items = validEntries(data.education, [
            "degree",
            "college",
            "grade",
            "eduStart",
            "eduEnd"
        ]);

        if (!items.length) return;

        section("Education", () => {
            items.forEach(item => {
                const dates = [
                    clean(item.eduStart),
                    clean(item.eduEnd)
                ].filter(Boolean).join(" - ");

                entryTitle(
                    item.degree,
                    item.college,
                    dates
                );

                if (clean(item.grade)) {
                    paragraph("Grade: " + clean(item.grade));
                }

                state.y += 2;
            });
        });
    }

    // =========================
    // EXPERIENCE
    // =========================

    function drawExperience(data) {
        const items = validEntries(data.experience, [
            "job",
            "company",
            "workStart",
            "workEnd",
            "responsibilities"
        ]);

        if (!items.length) return;

        section("Professional Experience", () => {
            items.forEach(item => {
                const dates = [
                    clean(item.workStart),
                    clean(item.workEnd)
                ].filter(Boolean).join(" - ");

                entryTitle(
                    item.job,
                    item.company,
                    dates
                );

                bulletList(item.responsibilities);

                state.y += 2;
            });
        });
    }

    // =========================
    // PROJECTS
    // =========================

    function drawProjects(data) {
        const items = validEntries(data.projects, [
            "projectName",
            "projectDescription",
            "projectTechnologies",
            "projectUrl"
        ]);

        if (!items.length) return;

        section("Projects", () => {
            items.forEach(item => {
                entryTitle(item.projectName);

                paragraph(item.projectDescription);

                const technologies = splitList(
                    item.projectTechnologies
                );

                if (technologies.length) {
                    writeText(
                        "Technologies: " + technologies.join(", "),
                        {
                            size: 8.4,
                            style: "bold",
                            color: themeColor(),
                            gap: 1.5
                        }
                    );
                }

                if (clean(item.projectUrl)) {
                    writeText(
                        "Project: " + clean(item.projectUrl),
                        {
                            size: 8,
                            color: COLORS.blue,
                            gap: 1.5
                        }
                    );
                }

                state.y += 2;
            });
        });
    }

    // =========================
    // TECHNICAL SKILLS
    // =========================

    function drawSkills(data) {
        const skills = data.skills || {};

        const groups = [
            ["Programming Languages", skills.programming],
            ["Web Technologies", skills.web],
            ["Databases and Tools", skills.database]
        ].filter(group => splitList(group[1]).length);

        if (!groups.length) return;

        section("Technical Skills", () => {
            groups.forEach(([label, value]) => {
                writeText(
                    label + ": " + splitList(value).join(", "),
                    {
                        size: 8.7,
                        color: COLORS.black,
                        gap: 2
                    }
                );
            });
        });
    }

    // =========================
    // CERTIFICATIONS
    // =========================

    function drawCertifications(data) {
        const items = validEntries(data.certifications, [
            "certificateName",
            "issuer",
            "certificateDate",
            "certificateUrl"
        ]);

        if (!items.length) return;

        section("Certifications", () => {
            items.forEach(item => {
                entryTitle(
                    item.certificateName,
                    item.issuer,
                    item.certificateDate
                );

                if (clean(item.certificateUrl)) {
                    paragraph(item.certificateUrl);
                }

                state.y += 2;
            });
        });
    }

    // =========================
    // ACHIEVEMENTS
    // =========================

    function drawAchievements(data) {
        const items = validEntries(data.achievements, [
            "achievementTitle",
            "achievementDescription"
        ]);

        if (!items.length) return;

        section("Achievements", () => {
            items.forEach(item => {
                entryTitle(item.achievementTitle);

                paragraph(item.achievementDescription);

                state.y += 2;
            });
        });
    }

    // =========================
    // LANGUAGES
    // =========================

    function drawLanguages(data) {
        const items = validEntries(data.languages, [
            "language",
            "proficiency"
        ]);

        if (!items.length) return;

        const values = items.map(item => {
            return [
                clean(item.language),
                clean(item.proficiency)
            ].filter(Boolean).join(" - ");
        }).filter(Boolean);

        if (!values.length) return;

        section("Languages", () => {
            paragraph(values.join("   |   "));
        });
    }

    // =========================
    // TEMPLATE GENERATORS
    // =========================

    function drawModern(data) {
        drawHeader(data);
        drawSummary(data);
        drawExperience(data);
        drawProjects(data);
        drawSkills(data);
        drawEducation(data);
        drawCertifications(data);
        drawAchievements(data);
        drawLanguages(data);
    }

    function drawClassic(data) {
        drawHeader(data);
        drawSummary(data);
        drawEducation(data);
        drawExperience(data);
        drawSkills(data);
        drawProjects(data);
        drawCertifications(data);
        drawAchievements(data);
        drawLanguages(data);
    }

    function drawMinimal(data) {
        drawHeader(data);
        drawSummary(data);
        drawExperience(data);
        drawEducation(data);
        drawProjects(data);
        drawSkills(data);
        drawCertifications(data);
        drawAchievements(data);
        drawLanguages(data);
    }

    function drawDeveloper(data) {
        drawHeader(data);
        drawSummary(data);
        drawExperience(data);
        drawProjects(data);
        drawSkills(data);
        drawEducation(data);
        drawCertifications(data);
        drawAchievements(data);
        drawLanguages(data);
    }

    // =========================
    // PAGE FOOTERS
    // =========================

    function addFooters() {
        const total = doc.internal.getNumberOfPages();

        for (let page = 1; page <= total; page++) {
            doc.setPage(page);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(7);
            doc.setTextColor(...COLORS.gray);

            doc.setDrawColor(...COLORS.light);
            doc.setLineWidth(0.2);

            doc.line(
                MARGIN,
                284,
                PAGE_WIDTH - MARGIN,
                284
            );

            doc.text(
                "ResumeCraft",
                MARGIN,
                289
            );

            doc.text(
                "Page " + page + " of " + total,
                PAGE_WIDTH - MARGIN,
                289,
                { align: "right" }
            );
        }
    }

    // =========================
    // FILE NAME
    // =========================

    function safeFileName(name) {
        return clean(name)
            .replace(/[^a-z0-9_-]/gi, "_")
            .replace(/_+/g, "_")
            .replace(/^_+|_+$/g, "") || "Resume";
    }

    // =========================
    // VALIDATION
    // =========================

    function validateData(data) {
        if (
            !data ||
            typeof data !== "object" ||
            Array.isArray(data)
        ) {
            return false;
        }

        if (
            !data.personal ||
            typeof data.personal !== "object" ||
            Array.isArray(data.personal)
        ) {
            return false;
        }

        return Boolean(clean(data.personal.fullName));
    }

    // =========================
    // GENERATE PDF
    // =========================

    function generatePDF() {
        const data = getData();

        if (!validateData(data)) {
            alert(
                "Resume information is missing or invalid. Please return to the builder."
            );
            return;
        }

        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert(
                "PDF library could not load. Please reload the page and try again."
            );
            return;
        }

        const template = getTemplate(data);

        const templates = {
            modern: drawModern,
            ats: drawClassic,
            minimal: drawMinimal,
            developer: drawDeveloper
        };

        try {
            button.disabled = true;
            button.textContent = "Generating PDF...";

            doc = new window.jspdf.jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
                compress: true
            });

            currentTheme = template;

            state = {
                page: 1,
                y: pageTop()
            };

            addPageDecoration();

            templates[template](data);

            addFooters();

            const name = safeFileName(
                data.personal.fullName
            );

            doc.save(
                name + "_" + template + "_Resume.pdf"
            );

        } catch (error) {
            console.error("PDF generation failed:", error);

            alert(
                "Unable to generate your resume. Please try again."
            );

        } finally {
            button.disabled = false;
            button.textContent = "Download PDF";
        }
    }

    // =========================
    // DOWNLOAD BUTTON
    // =========================

    button.addEventListener("click", generatePDF);

})();
