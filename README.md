# LaundryLoop — Smart Hostel Laundry Booking & Management System

Frontend application for **LaundryLoop** (*Smart Laundry. Seamless Living.*), designed as the React + Vite client module for a two-member MERN stack group project.

> **Important:** This repository contains **only the frontend client**. No Node.js, Express.js, MongoDB, or Mongoose backend code is included. Interactive flows run in **local demonstration mode** using sample data persisted in `localStorage`, while the Axios service layer is pre-configured for future backend integration.

## Tech Stack

- **React 19 + Vite**
- **TypeScript**
- **Tailwind CSS v4**
- **React Router DOM**
- **Axios** (configured with `VITE_API_BASE_URL`)
- **Lucide React** (icons)
- **Recharts** (analytics & eco impact visualizations)
- **qrcode.react** (QR pass rendering)

## Project Structure

```text
src/
  assets/images/        Generated visual assets
  components/           Reusable UI components (BrandMark, StatCard, StatusText, Modal, etc.)
  context/              AppContext managing demo state & localStorage persistence
  data/                 Illustrative sample data for students, slots, bookings & charts
  hooks/                useApp hook
  layouts/              PublicLayout & responsive DashboardLayout
  pages/
    public/             Landing, Register, Student Login, Admin Login
    student/            Dashboard, Booking, Smart Queue, QR Check-In, Tracking, History, Notifications, Eco Impact
    admin/              Dashboard, Students, Slot Manager, Bookings, Queue Control, Reports
  routes/               AppRoutes
  services/             Axios API client & proposed MERN endpoint contracts
  types/                Shared TypeScript entity definitions
  utils/                Date, status, stage & CSV helpers
  App.tsx
  main.tsx
  index.css
```

## Setup & Development

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Environment Variables

Copy `.env.example` to `.env` when connecting the separate backend service:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Proposed Backend API Contracts (Future MERN Integration)

Prepared in `src/services/` (not live in this frontend-only build):

- **Authentication:** `POST /api/auth/register`, `POST /api/auth/login`
- **Bookings:** `GET /api/bookings`, `POST /api/bookings`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/status`
- **Slots:** `GET /api/slots`, `POST /api/slots`, `PATCH /api/slots/:id`
- **Students:** `GET /api/students`
- **Notifications:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`

## Demo Credentials Helper

Both `/login` and `/admin/login` include a one-click fill button for fast local previewing:
- **Student:** `ananya.nair@hostel.edu`
- **Admin / Warden:** `warden@laundryloop.edu`

Illustrative notices are clearly shown on Queue wait estimates, QR verification, and Eco Impact sustainability metrics.
