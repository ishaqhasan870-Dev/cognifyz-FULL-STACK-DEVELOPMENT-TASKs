# Cognifyz Full Stack Development - Tasks 1, 2, 3, 4, 5, 6, 7, and 8

This project completes Level 1 Task 1 from the internship PDF:

- Create an HTML structure with forms for user input.
- Set up a simple Node.js server using Express.
- Create server-side endpoints to handle form submissions.
- Use EJS server-side rendering to dynamically generate HTML.

It also starts Level 1 Task 2:

- Extends the form with additional fields and basic interactions.
- Uses inline JavaScript for client-side validation.
- Adds server-side validation before storing data.
- Stores validated submissions in temporary server-side memory.

It now includes Level 2 Task 3:

- Builds a multi-section responsive layout.
- Uses Bootstrap for the grid, form controls, and button styling.
- Adds custom CSS transitions, hover effects, and reveal animation.
- Improves the layout for mobile and desktop screen sizes.

It now includes Level 2 Task 4:

- Adds stronger form validation, including password strength and matching.
- Dynamically updates selected skills, password strength, and profile readiness.
- Uses hash-based client-side routing for profile, progress, and submissions views.
- Keeps server-side validation in place before saving temporary submissions.

It now includes Level 3 Task 5:

- Adds RESTful API endpoints for CRUD operations.
- Uses front-end `fetch()` calls to create, read, update, and delete records.
- Displays API data dynamically in the browser.
- Shares the same temporary server-side submissions storage.

It now includes Level 3 Task 6:

- Persists users, sessions, and submissions in `data/database.json`.
- Adds account registration, login, and logout.
- Hashes passwords with Node's `crypto.scryptSync`.
- Protects all `/api/submissions` routes with authentication.
- Adds authorization checks before updating or deleting API records.

It now includes Level 4 Task 7:

- Demonstrates OAuth concepts with a state-checked OAuth demo flow.
- Integrates the external GitHub Repository Search API.
- Adds a protected `/api/external/github` proxy endpoint.
- Applies per-user rate limiting to external API calls.
- Returns structured JSON errors for validation, auth, rate limits, and external API failures.

It now includes Level 4 Task 8:

- Adds request-processing middleware with request IDs and request logging.
- Adds a background job queue for asynchronous submission report generation.
- Adds server-side caching for external GitHub API search results.
- Adds protected cache/job endpoints and a Server operations UI.
- Adds centralized 404 and error handling for API responses.

## API Endpoints

```text
GET    /api/submissions
GET    /api/submissions/:id
POST   /api/submissions
PUT    /api/submissions/:id
DELETE /api/submissions/:id
GET    /api/external/github?query=express
GET    /api/cache/status
DELETE /api/cache
GET    /api/jobs
POST   /api/jobs/report
```

## Run the project

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser.

## Project Structure

```text
server.js
views/
  index.ejs
  success.ejs
public/
  styles.css
```
