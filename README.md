#  cognifyz IT Solutions Pvt. Ltd.  Ref : CTI/A1/C345165
SYED MOHAMMED ISHAQ HASAN


# Cognifyz Full Stack Development Internship Project

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-Server%20Rendering-A91E50?style=for-the-badge)
![Bootstrap](https://img.shields.io/badge/Bootstrap-Responsive%20UI-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Status](https://img.shields.io/badge/Tasks%201--8-Completed-1f7a4d?style=for-the-badge)

A full stack internship project built with **Node.js**, **Express**, **EJS**, **Bootstrap**, and browser-side JavaScript. The application starts as a simple server-rendered form and grows into a complete full stack workspace with validation, responsive UI, REST APIs, authentication, external API integration, rate limiting, caching, and background jobs.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Task Roadmap](#task-roadmap)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [App Sections](#app-sections)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Database](#database)
- [Security Notes](#security-notes)
- [Contact](#contact)

## Overview

This project was created for the **Cognifyz Full Stack Development Internship** task list. It combines all 8 assigned tasks into one progressive application:

- Server-rendered pages with EJS
- Validated internship profile forms
- Responsive Bootstrap layout
- Dynamic DOM updates and client-side routing
- RESTful CRUD API
- Local database persistence
- Register, login, logout, sessions, and protected routes
- External GitHub API integration
- OAuth concept demo
- Rate limiting, caching, middleware, request logging, and background jobs

The project intentionally uses a local JSON database so it can run quickly without requiring MongoDB, MySQL, or extra database setup.

## Features

- **Server-side rendering:** Express renders EJS pages for form and success views.
- **Client-side validation:** Live form checks, password strength meter, selected skill chips, and readiness score.
- **Server-side validation:** All submitted data is validated again on the server.
- **Responsive UI:** Bootstrap grid, custom CSS, hover states, route tabs, and mobile-friendly layout.
- **Client-side routing:** Hash-based navigation between Profile, Auth, Progress, Submissions, API, External, and Server tabs.
- **REST API:** Create, read, update, and delete submissions.
- **Authentication:** Register, login, logout, session cookies, and password hashing.
- **Authorization:** API update/delete actions check whether the current user is allowed to manage a record.
- **External API integration:** Protected GitHub repository search proxy.
- **OAuth demo:** Simulated OAuth-style state and callback flow.
- **Rate limiting:** Per-user limits on external API calls.
- **Caching:** Server-side cache for repeated GitHub searches.
- **Background jobs:** Queue-based submission report generation.
- **Middleware:** Request IDs, request logging, JSON parsing, auth loading, and centralized error handling.

## Task Roadmap

| Task | Level | Focus | Status |
| --- | --- | --- | --- |
| Task 1 | Beginner | HTML structure, Express server, form submission, EJS rendering | Completed |
| Task 2 | Beginner | Extended forms, client validation, server validation, temporary storage | Completed |
| Task 3 | Intermediate | Advanced CSS, Bootstrap, responsive design, animations | Completed |
| Task 4 | Intermediate | Complex validation, dynamic DOM updates, client-side routing | Completed |
| Task 5 | Advanced | RESTful API and front-end API interaction with `fetch()` | Completed |
| Task 6 | Advanced | Database integration, authentication, protected API routes | Completed |
| Task 7 | Expert | OAuth concepts, external API integration, rate limiting, error handling | Completed |
| Task 8 | Expert | Middleware, background jobs, server-side caching | Completed |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js |
| Server | Express.js |
| Views | EJS |
| Styling | Bootstrap 5, custom CSS |
| Client JavaScript | Vanilla JavaScript, Fetch API |
| Database | Local JSON file storage |
| Auth | Signed-style session token stored in an HTTP-only cookie |
| Security | Password hashing with Node `crypto.scryptSync` |
| External API | GitHub Repository Search API |

## Getting Started

This guide is written for beginners. Follow the steps in order and keep the terminal open while the app is running.

### 1. Install Node.js

1. Open the Node.js website: [https://nodejs.org](https://nodejs.org)
2. Download the **LTS** version.
3. Install it using the default options.
4. After installation, open **Command Prompt**, **PowerShell**, or the VS Code terminal.
5. Check that Node.js and npm were installed:

```bash
node -v
npm -v
```

If both commands show version numbers, your setup is ready.

### 2. Download or Clone the Project

If you are using GitHub, clone the repository:

```bash
git clone <your-repository-link>
```

Then open the project folder:

```bash
cd "FULL STACK DEVELOPMENT TASK"
```

If you downloaded the project as a ZIP file:

1. Extract the ZIP file.
2. Open the extracted folder.
3. Right-click inside the folder and choose **Open in Terminal**.

### 3. Install Project Dependencies

Run this command inside the project folder:

```bash
npm install
```

This installs all required packages, including Express, EJS, and Bootstrap.

### 4. Start the Server

```bash
npm start
```

If everything is working, you should see a message like:

```text
Server running at http://localhost:3000
```

### 5. Open the App

```text
http://localhost:3000
```

Copy the URL above and open it in your browser.

### 6. Create an Account

Some sections of the app are protected. To use them:

1. Open the **Auth** tab.
2. Create an account with your name, email, and password.
3. Log in.
4. After login, you can use the protected API, External API, and Server tabs.

### 7. Stop the Server

When you are done, go back to the terminal and press:

```text
Ctrl + C
```

### Optional Development Mode

```bash
npm run dev
```

Use this mode if you want the server to restart automatically when files change.

### Common Beginner Issues

| Problem | Solution |
| --- | --- |
| `npm` is not recognized | Reinstall Node.js LTS and reopen the terminal |
| Port `3000` is already in use | Stop the other server or change the `PORT` value |
| Page does not open | Make sure `npm start` is still running |
| Protected API says login required | Create an account and log in from the Auth tab |

## App Sections

| Section | Purpose |
| --- | --- |
| Profile | Main internship form with live validation and server-rendered submission flow |
| Auth | Register, login, logout, and OAuth demo connection |
| Progress | Shows the completed task path |
| Submissions | Displays recent saved submissions |
| API | Protected CRUD manager for submission records |
| External | Protected GitHub repository search using an external API |
| Server | Background report jobs, cache status, and server operations |

## API Reference

Most API routes require login.

### Session

```text
GET /api/session
```

Returns the current authentication state.

### Submissions

```text
GET    /api/submissions
GET    /api/submissions/:id
POST   /api/submissions
PUT    /api/submissions/:id
DELETE /api/submissions/:id
```

Example `POST /api/submissions` body:

```json
{
  "fullName": "Ishaq Ahmed",
  "email": "ishaq@example.com",
  "track": "Full Stack Development",
  "status": "Pending",
  "message": "Building a complete full stack internship project",
  "skills": ["API", "Fetch"]
}
```

### External API Proxy

```text
GET /api/external/github?query=express
```

Searches GitHub repositories through the server. Responses are rate limited and cached.

### Cache

```text
GET    /api/cache/status
DELETE /api/cache
```

Use these endpoints to inspect or clear the server-side cache.

### Background Jobs

```text
GET  /api/jobs
POST /api/jobs/report
```

Creates and tracks a background report job based on stored submissions.

## Project Structure

```text
FULL STACK DEVELOPMENT TASK/
├── task 1/
│   └── HTML structure, Express server, form submission, and EJS rendering
├── task 2/
│   └── Extended forms, client-side validation, server-side validation, and temporary storage
├── task 3/
│   └── Responsive layout, Bootstrap UI, custom CSS, transitions, and animations
├── task 4/
│   └── Complex form validation, dynamic DOM updates, and client-side routing
├── task 5/
│   └── RESTful CRUD API and front-end API interaction using fetch
├── task 6/
│   └── Database integration, registration, login, sessions, and protected API routes
├── task 7/
│   └── OAuth demo flow, external GitHub API integration, rate limiting, and error handling
└── task 8/
    └── Middleware, request logging, background jobs, server-side caching, and server operations
```

Each task folder represents one level of the internship project. The final task includes the most complete version of the application, combining the earlier features with advanced server-side functionality.

## Database

The app stores data in:

```text
data/database.json
```

It contains:

- Users
- Sessions
- Submissions
- Auto-increment metadata

This keeps the project lightweight and easy to review. For production, this could be replaced with MongoDB, MySQL, PostgreSQL, or another real database.

## Security Notes

This project demonstrates important full stack security concepts:

- Passwords are hashed before storage.
- Session tokens are stored in HTTP-only cookies.
- API routes are protected with authentication middleware.
- Update/delete operations include authorization checks.
- External API calls are rate limited.
- API errors return structured JSON responses.

Because this is an internship/demo project, the local JSON database is designed for learning and review rather than production deployment.

## Contact

Created as part of the **Cognifyz Full Stack Development Internship** task series.

- **Name:** Syed Mohammed Ishaq Hasan
- **Gmail:** [ishaqhasan870@gmail.com](mailto:ishaqhasan870@gmail.com)
- **LinkedIn:** [Syed Mohammed Ishaq Hasan](https://www.linkedin.com/in/syed-mohammed-ishaq-hasan-47a87b254/)

## Author

Created as part of the **Cognifyz Full Stack Development Internship** task series.
