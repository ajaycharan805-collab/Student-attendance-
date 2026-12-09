# Student Attendance Management System

A beginner-friendly attendance tracker built with **HTML, CSS, and vanilla JavaScript**. It runs in your browser and stores data using LocalStorage.

## Features

- Add students with a unique roll number and class/section.
- Mark each student Present or Absent for a selected date.
- View dashboard totals for present, absent, and unmarked students.
- Search the student list.
- View attendance history for a selected date.
- Calculate each student's attendance percentage across all marked dates.
- Export the selected day's attendance as a CSV file.
- Save data in browser LocalStorage, so it remains after refresh.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Add students and start marking attendance.

No package installation or backend server is required.

## Project structure

```text
student-attendance-system/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Data note

This is a front-end demo. Records are stored only in the current browser on the current device. Clearing browser site data can erase them. It does not include user accounts, cloud sync, or a shared database.

## Possible improvements

- Add login for teachers and administrators.
- Use a backend API and database for shared records.
- Add class-wise reports and monthly summaries.
- Add pagination for large student lists.

## GitHub upload

```bash
git init
git add .
git commit -m "Build student attendance management system"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-attendance-system.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.
