# Attendance & Class Tracker Web App

A modern, responsive web application for classroom attendance, student contacts, schedule viewing, group creation, and file management.

## 🚀 How to Run Locally

1. Open your terminal and navigate to the `web-app` directory:
   ```bash
   cd "web-app"
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 📦 Features (1:1 with Original App)

- **📋 Attendance Flow**:
  - Setup with Subject name and Class start time.
  - Interactive Present/Absent toggle switches for each student (defaults to Absent).
  - Search/filter students in real-time by Name, Roll Number, or Admission Number.
  - Export official teacher-ready PDF with:
    - Subject name, Date, Class start time.
    - S.No, Roll Number, Name, SBU Admission Number, Status.
    - Official Teacher signature line at the bottom.

- **📇 Student Contacts**:
  - Instant searchable contact book (Name, Roll, Admission, Phone).
  - Click any student card to copy their phone number directly to your clipboard.

- **📅 Schedule Viewer**:
  - View class schedule PDF embedded directly in the browser.
  - Upload/replace anytime via *Update Files*.

- **👥 Group Maker**:
  - **Randomized Groups**: Automatically split students evenly by group size or number of groups.
  - **Manual Grouping**: Create custom groups, assign subject, and assign unassigned students with a searchable picker modal.
  - **Custom PDF Export**: Export group rosters to formatted PDF with configurable columns (Group, S.No, Student Name, Roll, SBU Admission Number, Phone).

- **📁 Update Files**:
  - **Upload Student List (`.xlsx`)**: Upload your class Excel sheet (`S.No | Roll Number | Name | SBU Admission Number | Phone`) directly into browser local storage.
  - **Download Student List Template (`.xlsx`)**: Generates an empty ready-to-fill `.xlsx` template.
  - **Upload Schedule PDF**: Upload schedule document displayed on the Schedule screen.

---

## 🛠 Tech Stack
- React 19 + Vite
- Lucide React (Clean Material-style icons)
- SheetJS (`xlsx`) for reading & generating Excel files
- `jspdf` & `jspdf-autotable` for client-side PDF generation
- Persistent browser storage (`localStorage`)
