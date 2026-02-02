# CrudTask

CrudTask is a **Task Management System** built with Vanilla JavaScript and powered by a JSON-Server REST API. It features a complete authentication flow, role-based access control (RBAC), and a specialized administration suite.

## Key Features

- **Authentication System:** Integrated Sign-up and Login flow with session persistence via `localStorage`.
- **Role-Based Access Control (RBAC):**
  - **User Dashboard:** Create, delete, and track personal tasks with status updates (Pending, In Progress, Completed).
  - **Admin Panel:** Global visibility of all registered users and tasks.
- **Advanced Admin Capabilities:**
  - **Global Task Management:** Edit titles and statuses of any task in the system via an administrative table.
  - **Real-time Metrics:** Dashboard showing total tasks, pending vs. completed ratios, and active user counts.
  - **User Directory:** List of all registered members and their assigned roles.
- **User Profiles:** Personalized view with productivity stats (completed vs. pending counters).

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+).
- **Backend:** [JSON Server](https://www.npmjs.com) (REST API Mock).
- **Communication:** Fetch API using async/await for CRUD operations.

## Getting Started

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) installed.

### 2. Installation
```bash
# Clone the repository
git clone <https://github.com/HugoIX/pruebaJSM3.git>
cd pruebaJSM3

# Install JSON Server globally
npm install -g json-server
