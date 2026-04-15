# Automobile Service Center Frontend

React + Vite frontend for an automobile service center dashboard with role-based views.

## Tech Stack

- React 18
- Vite 5
- Plain CSS

## Available Dashboards

- Super Admin
- Service Manager
- Service Incharge
- Mechanic

## Current Features

- Login flow with API-based authentication
- Role-aware dashboard header and navigation
- Super admin `Users` section with dummy data, filtering, pagination, and create-user modal
- Super admin `Vehicles` section with dummy data, pagination, and register-vehicle modal
- Service incharge `Job Card` section with dummy job cards and status badges
- Create Job Card modal with service type loading and optional problem list
- Responsive dashboard and modal layouts

## Environment

Set the backend base URL with:

```env
VITE_BASE_URL=https://your-api-base-url/api
```

If not set, the app falls back to the default URL configured in `src/utils/auth.js`.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
src/
  components/
    auth/
    common/
    dashboard/
  constants/
  utils/
  App.jsx
  main.jsx
  styles.css
```

## Repository

GitHub: https://github.com/me-lw-in/automobile-service-center-frontend
