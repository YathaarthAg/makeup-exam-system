# Make-Up Examination System

A role-based frontend web application built with React and Vite to digitize college make-up exam workflows for Students, Faculty, and Exam Cell Admins.

**Live Demo:** [yathaarthag.github.io/makeup-exam-system](https://yathaarthag.github.io/makeup-exam-system/)

## Key Features
- **Role-Based Dashboards:** Separate views and actions for Students, Faculty, and Exam Cell Admins.
- **Application & Approval Workflow:** Students can submit make-up exam requests, while Faculty and Admins can review and update application statuses.
- **Client-Side Persistence:** Uses browser `localStorage` to retain submitted requests and status updates across page reloads.

## Demo Login Credentials
Use these built-in prototype accounts to test each role:
- **Student:** `24UCC150`
- **Faculty:** `FAC042`
- **Exam Cell Admin:** `EC01`

## Tech Stack
- **Frontend:** React, Vite, JavaScript, CSS
- **Deployment:** GitHub Pages (`gh-pages`)

## Run Locally
```bash
git clone [https://github.com/YathaarthAg/makeup-exam-system.git](https://github.com/YathaarthAg/makeup-exam-system.git)
cd makeup-exam-system
npm install
npm run dev
