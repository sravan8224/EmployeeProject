# Employee Management System (Frontend – UI Only)

This is a **React + Vite** frontend assignment project for an **Employee Management System** with **role-based views** and core HR workflows.

## Tech stack

- React (JavaScript)
- Vite
- React Router
- Bootstrap
- Mock data + mock API (stored in `localStorage`)

## Setup

```bash
npm install
npm run dev -- --port 3000
```

Open `http://localhost:3000/`.

## Demo login users

Password for all: **`password123`**

- HR (Admin): `hr@company.com`
- Managers (Team Leads): `fe.manager@company.com`, `be.manager@company.com`, `qa.manager@company.com`
- Freshers (Employees): `fe.fresher1@company.com` … `qa.fresher5@company.com`

## What’s implemented

### Authentication (UI-only)
- Login screen
- Role-based access (role comes from “mock database” user lookup)
- Protected routes

### Dashboard (role-based)
- Admin/Owner: includes **Salary overview**
- Team Lead
- Employee

### Attendance
- In/Out entry
- Daily list (employee sees only self; Admin/Team Lead see all for demo)
- Monthly view + summary

### Leave Management
- Apply for leave
- My leave history
- Approve/Reject leaves (Admin & Team Lead)

### Holiday & Calendar
- Holidays list
- Restricted holidays (RH) selection (max 2)
- Calendar view showing holidays + selected RH

### Salary
- Monthly overview
- Earnings & deductions breakdown
- Attendance-linked calculation view
- Payslip-style UI

## Project structure (high level)

- `src/api/`: mock API + localStorage persistence
- `src/context/`: auth context
- `src/components/`: reusable UI components (layouts, calendar)
- `src/pages/`: routed pages grouped by module
- `src/data/`: mock “database” users

## Notes

- This app is **frontend only**. Data is stored in `localStorage` to simulate a backend.
- Salary uses a simple formula based on **attendance clock-ins** for the selected month.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
