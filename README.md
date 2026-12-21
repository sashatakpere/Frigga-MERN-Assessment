# TaskFlow — Task Management System

TaskFlow is a beginner-friendly MERN task management application. Its React dashboard uses an Express REST API to create, view, update, and delete tasks stored in MongoDB.

## Features

- Create, edit, and delete tasks.
- Store task information in MongoDB.
- View tasks in a responsive dashboard with summary counts.
- Search task titles and combine search with status and priority filters.
- Use a responsive task form for adding and editing tasks.
- See loading, empty, and request error states in the dashboard.
- Validate task data and return JSON errors from the API.

## Technology stack

- **MongoDB** — task database.
- **Mongoose** — MongoDB connection and task schema.
- **Express.js** — REST API and middleware.
- **Node.js** — backend runtime.
- **React** — frontend UI.
- **Vite** — frontend development server and production build.

## Project structure

```text
.
├── client/
│   ├── src/
│   │   ├── components/       # Sidebar, task form/list, filters, and summary UI
│   │   ├── pages/            # Dashboard page and task UI state
│   │   ├── services/         # API URL configuration and task HTTP requests
│   │   ├── styles/           # Global responsive styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/           # MongoDB connection
    │   ├── controllers/      # Task request handlers
    │   ├── middleware/       # CORS and error handling
    │   ├── models/           # Mongoose Task model
    │   ├── routes/           # Task API routes
    │   ├── app.js            # Express app and middleware setup
    │   └── server.js         # Environment loading and server startup
    ├── test/                 # Backend API integration tests
    ├── .env.example
    └── package.json
```

## Architecture and request flow

The client and server are separate applications with their own `package.json` files. Vite serves the React client; its task service reads the API base URL from `VITE_API_URL` and sends HTTP requests to Express. Express applies CORS and JSON parsing, then routes `/api/tasks` requests to task controller functions. The controllers validate requests and use the Mongoose Task model to read or write MongoDB documents. The API returns JSON responses for the client to display.

The dashboard sends title search, status, and priority filters together as query parameters. The API applies the provided filters together. Task changes are persisted by the API rather than kept only in client state.

## Task schema and validation

| Field | Type | Rules |
|---|---|---|
| `title` | String | Required, trimmed, 1–120 characters |
| `description` | String | Optional, trimmed, maximum 2,000 characters |
| `priority` | String | `Low`, `Medium`, or `High`; defaults to `Medium` |
| `dueDate` | Date | Required; past dates are allowed |
| `status` | String | `Pending`, `In Progress`, or `Completed`; defaults to `Pending` |
| `createdAt` | Date | Added and maintained automatically by Mongoose timestamps |
| `updatedAt` | Date | Added and maintained automatically by Mongoose timestamps |

The API also checks MongoDB ObjectIds, rejects unsupported task fields, validates filter values, and rejects malformed JSON. Invalid request data returns `400`; a valid ID for a missing task returns `404`. Unexpected server errors return a generic message without a stack trace.

## REST API

All task endpoints use the `/api/tasks` base path.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Return a simple API health response. |
| `GET` | `/api/tasks` | List tasks, sorted newest first. |
| `GET` | `/api/tasks/:id` | Retrieve one task by MongoDB ObjectId. |
| `POST` | `/api/tasks` | Create a task from a JSON request body. Returns `201` on success. |
| `PUT` | `/api/tasks/:id` | Update one or more task fields. |
| `DELETE` | `/api/tasks/:id` | Delete a task. |

### List query parameters

`GET /api/tasks` accepts these optional query parameters:

| Parameter | Purpose and accepted values |
|---|---|
| `search` | Case-insensitive substring search in the task title. |
| `status` | Exact status: `Pending`, `In Progress`, or `Completed`. |
| `priority` | Exact priority: `Low`, `Medium`, or `High`. |

The parameters can be combined. For example:

```text
GET /api/tasks?search=report&status=Pending&priority=High
```

Task request bodies use JSON fields `title`, `description`, `priority`, `dueDate`, and `status`. A task needs a title and due date; the remaining fields may be omitted where allowed by the schema.

## Prerequisites

- Node.js and npm installed.
- A MongoDB instance and a MongoDB connection string you are authorized to use.
- PowerShell on Windows (commands below use PowerShell syntax).

You must provide your own MongoDB connection string. Do not commit credentials or local `.env` files.

## Windows / PowerShell local setup

From the repository root, copy the example files to local environment files:

```powershell
Copy-Item .\server\.env.example .\server\.env
Copy-Item .\client\.env.example .\client\.env
```

If either local `.env` already exists, preserve it instead of overwriting it. Edit `server\.env` and set `MONGODB_URI` to your own MongoDB connection string. The backend template also defines `PORT` and `CLIENT_ORIGIN`; `CLIENT_ORIGIN` accepts comma-separated frontend origins, and `http://localhost:5173` is allowed by default. Edit `client\.env` only if the backend API base URL differs from the template.

Install dependencies:

```powershell
npm install --prefix .\server
npm install --prefix .\client
```

Start the backend and frontend in separate PowerShell terminals from the project root:

```powershell
npm run dev --prefix .\server
```

```powershell
npm run dev --prefix .\client
```

The backend defaults to port `5000`. Vite normally serves on port `5173`. If Vite selects another port, add its exact origin to `CLIENT_ORIGIN` in `server\.env` as needed, then restart the backend. The backend reads its environment file at startup.

## Environment variables

Use the existing example files as templates; these are the only values documented here.

`server/.env.example`:

```dotenv
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
```

`client/.env.example`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Vite exposes variables prefixed with `VITE_` to browser code. Keep `VITE_API_URL` limited to a non-secret API URL; never put database credentials or other secrets in the client environment.

## Tests and production build

Run the backend integration tests:

```powershell
npm test --prefix .\server
```

The tests cover task CRUD, combined filters, input validation, malformed and nonexistent task IDs, and CORS allowed/disallowed origins and preflight handling. They require a working MongoDB connection string; the test setup selects a database named `taskflow_api_test` and clears its task collection.

Build the frontend for production:

```powershell
npm run build --prefix .\client
```

To serve the generated frontend build locally for preview:

```powershell
npm run preview --prefix .\client
```

## Verification status

The checked-in backend test script is `node --test`. During recent development, all 8 backend tests passed, including CORS regression cases, and the Vite production build succeeded. These are automated checks, not a complete browser end-to-end test. Run the commands above in your own environment after configuring MongoDB; manually verify the browser workflows with the backend and frontend running together.

## Current limitations

- There is no authentication or user-specific task ownership.
- The dashboard uses a fixed sample profile/name; it is not an account system.
- No pagination or task sorting controls are implemented in the UI.
- The “Dashboard” and “All Tasks” navigation entries show the same task collection.
- No deployment or hosting configuration is documented or assumed.
- MongoDB must be set up and configured by each user; the application does not provision a database.

## AI Development Experience – Code0

Code0 assisted with implementation throughout TaskFlow's development. I independently checked the resulting application and workflows rather than claiming to have manually written all generated code.

### Backend CRUD API

- **Code0 helped with:** Implementing Express CRUD endpoints, request validation, error handling, combined title/status/priority filters, and integration tests.
- **I independently verified:** CRUD operations, search and filter behavior, invalid inputs, and MongoDB persistence using Thunder Client.
- **Outcome:** The task API was implemented and the backend test suite passed.

### Vite React frontend setup

- **Code0 helped with:** Scaffolding the React/Vite client, organizing frontend folders, and configuring `VITE_API_URL` and the required dependencies.
- **I independently verified:** Installing dependencies, starting the Vite development server, and building the production frontend.
- **Outcome:** The frontend foundation was ready for dashboard development.

### Responsive dashboard UI

- **Code0 helped with:** Building the TaskFlow dashboard with reusable React components and mock task data.
- **I independently verified:** Dashboard rendering and the task interface before connecting it to the backend.
- **Outcome:** The responsive dashboard UI was in place before API integration.

### Frontend–backend integration

- **Code0 helped with:** Replacing mock/local task operations with Express API calls and adding loading, error, and empty states.
- **I independently verified:** Creating, editing, deleting, searching, and filtering tasks through the browser.
- **Outcome:** The dashboard was connected to the backend task API.

### CORS debugging

- **Code0 helped with:** Investigating frontend origin configuration, fixing CORS handling, and adding automated CORS tests.
- **I independently verified:** The frontend/backend connection and the automated CORS tests.
- **Outcome:** Configured frontend origins could communicate with the backend, with automated tests covering CORS behavior.

## Screenshots / Demo
- **Dashboard
<img width="1887" height="915" alt="image" src="https://github.com/user-attachments/assets/6e88b88d-04ba-44f6-8e65-75bc6dd197c0" />

- **create task:
<img width="635" height="698" alt="image" src="https://github.com/user-attachments/assets/757a07d3-8217-492b-95bc-42adfe4469b9" />

- **Edit Task:
  <img width="633" height="683" alt="image" src="https://github.com/user-attachments/assets/43310321-f052-460a-ae30-6da419787ca8" />




