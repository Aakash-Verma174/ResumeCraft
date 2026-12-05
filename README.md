# 📄 ResumeCraft – Build Your Professional Resume

ResumeCraft is a browser-based resume builder that helps users create professional resumes using different templates and download them as PDF files.

The main goal of this project is to make resume creation simple, convenient, and accessible without requiring users to create an account.

---

## 🌟 About the Project

Creating a professional resume can be difficult, especially when you are unsure how to organize your information.

ResumeCraft provides a simple interface where users can enter their personal details, education, skills, projects, work experience, certifications, and other achievements.

Users can choose a resume template and generate a downloadable PDF.

---

## ✨ Features

- 📝 **Easy Resume Creation** – Enter and organize your professional information.
- 🎨 **Multiple Templates** – Choose from four different resume designs.
- 💻 **Simple Interface** – Clean and easy-to-use design.
- 📄 **PDF Download** – Generate and download your resume in PDF format.
- 💾 **Local Data Storage** – Resume information can be saved in your browser using Local Storage.
- 🔄 **Automatic Saving** – Save entered information automatically in the browser.
- 📱 **Responsive Design** – Designed to work on desktop, tablet, and mobile screens.
- 🔒 **No Registration Required** – Start creating a resume without creating an account.

---

## 🎨 Available Resume Templates

ResumeCraft currently provides four resume templates:

1. **Modern Professional** – A contemporary resume design.
2. **Classic ATS-Friendly** – A simple, readable layout designed with ATS compatibility in mind.
3. **Minimalist** – A clean design with simple formatting.
4. **Developer Portfolio** – A resume style designed for technical professionals.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| Local Storage | Saving resume information in the browser |
| jsPDF | Generating PDF documents |

---

## 📂 Project Structure

ResumeCraft/
│
├── index.html
├── builder.html
├── review.html
│
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── builder.css
│
├── js/
│   ├── app.js
│   ├── builder.js
│   ├── review.js
│   └── pdf.js
│
└── README.md

---

## 🚀 How to Run the Project

You can run ResumeCraft locally on your computer.

**Step 1: Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**Step 2: Open the project folder**

```bash
cd ResumeCraft
```

**Step 3: Open the website**

Open `index.html` in your web browser.

You can also use the Live Server extension in Visual Studio Code.

**Step 4: Start creating your resume**

1. Open the homepage.
2. Click on the Create Resume button.
3. Enter your personal and professional details.
4. Select your preferred resume template.
5. Generate and download your resume as a PDF.

---

## 🔐 Privacy and Data Handling

ResumeCraft is designed to process resume information in the user's browser.

- No ResumeCraft backend database is used.
- Resume information is saved in the browser's Local Storage.
- Users can clear their saved information using the available clear/reset functionality.
- Resume information is not uploaded to a ResumeCraft server by the application.

**Important:** Local Storage is not encrypted. Anyone with access to the same browser profile may be able to access saved resume information. External libraries loaded from a CDN may also make network requests.

Users should avoid entering sensitive information they do not want stored in their browser.

---

## 📌 Project Limitations

ResumeCraft is a frontend project and currently has some limitations:

- It does not have user registration or login functionality.
- It does not use a backend database.
- Resume information is stored locally in the browser.
- Saved information is not automatically synchronized across different devices or browsers.
- The generated PDF layout may vary depending on the selected template and amount of content.
- ATS compatibility is a design goal, not a guarantee that every applicant tracking system will parse the resume perfectly.

---

## 🎯 Future Improvements

Some features that could be added in future versions:

- More professional resume templates.
- Additional PDF formatting options.
- More customization options for colors and fonts.
- Improved PDF layout and spacing.
- Additional resume sections.
- More accessibility improvements.

---

## 👨‍💻 Developer

**Designed & Developed by: Aakash Verma**

🎓 B.Tech Computer Engineering Student

🔗 GitHub: https://www.github.com/Aakash-Verma174

🔗 LinkedIn: https://www.linkedin.com/in/aakash-verma-2a01b6378?utm_source=share_via&utm_content=profile&utm_medium=member_android

---

## ❤️ Acknowledgement

ResumeCraft was developed as a personal learning project to practice frontend web development, JavaScript, browser storage, and PDF generation.

This project helped me improve my understanding of building interactive websites and implementing practical frontend features.

Thank you for checking out ResumeCraft!

⭐ If you find this project useful, consider giving the repository a star.