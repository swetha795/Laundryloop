# LaundryLoop – Backend API

Secure, modular REST API backend for **LaundryLoop – Smart Hostel Laundry Booking and Management System**, built with Node.js, Express, and MongoDB (Mongoose). Designed to integrate seamlessly with the separately developed React + Vite + Axios frontend.

## Backend Architecture

This service follows a modular **MVC + Service Layer** architecture:

- **Models (`src/models/`)**: Mongoose schemas, validation rules, indexes, and hooks.
- **Validators (`src/validators/`)**: `express-validator` request validation chains.
- **Middleware (`src/middleware/`)**: JWT authentication, role-based authorization, validation checks, NoSQL injection sanitization, and centralized error handling.
- **Services (`src/services/`)**: Transactional email notifications (Nodemailer), secure single-use QR generation/hashing, and configurable smart queue estimation.
- **Controllers (`src/controllers/`)**: Core business logic using atomic MongoDB updates and aggregation pipelines.
- **Routes (`src/routes/`)**: Express routers mapping HTTP endpoints to controllers and middleware.

## Technology Stack

- Node.js (ES6+ Modules, Node >= 20)
- Express.js
- MongoDB & Mongoose
- JWT (`jsonwebtoken`) & `bcrypt`
- `express-validator`
- Nodemailer
- `qrcode`
- Helmet & `express-rate-limit` & CORS
- `dotenv`

## Folder Structure

```text
server/
  scripts/
    seedAdmin.js
  src/
    config/
      db.js
    controllers/
      adminController.js
      authController.js
      bookingController.js
      notificationController.js
      queueController.js
      reportController.js
      slotController.js
      studentController.js
    middleware/
      authMiddleware.js
      errorMiddleware.js
      roleMiddleware.js
      validationMiddleware.js
    models/
      Booking.js
      LaundrySlot.js
      Notification.js
      User.js
    routes/
      adminRoutes.js
      authRoutes.js
      bookingRoutes.js
      notificationRoutes.js
      queueRoutes.js
      reportRoutes.js
      slotRoutes.js
      studentRoutes.js
    services/
      emailService.js
      qrService.js
      queueService.js
    utils/
      generateBookingId.js
      generateToken.js
    validators/
      authValidator.js
      bookingValidator.js
    app.js
    server.js
  tests/
    api.test.js
  .env.example
  .gitignore
  LaundryLoop.postman_collection.json
  package.json
  README.md
```

## Installation

```bash
cd server
npm install
```

## Environment Configuration

Copy `.env.example` to `.env` and populate the required values (never commit `.env`):

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `PORT` | Port for the API server (default: `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Strong random secret (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `JWT_EXPIRES_IN` | Token lifetime (default: `1d`) |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma-separated (e.g. `http://localhost:5173`) |
| `SMTP_HOST` | SMTP hostname for Nodemailer |
| `SMTP_PORT` | SMTP port (`587` or `465`) |
| `SMTP_USER` | SMTP username |
| `SMTP_PASSWORD` | SMTP password or app password |
| `EMAIL_FROM` | Sender address (e.g. `LaundryLoop <no-reply@example.com>`) |
| `QUEUE_MINUTES_PER_WASH` | Optional queue estimate setting (default: `35`) |
| `QUEUE_MINUTES_PER_DRY` | Optional queue estimate setting (default: `25`) |
| `QUEUE_MINUTES_PER_EXTRA_BAG` | Optional extra bag duration (default: `10`) |
| `QUEUE_ACTIVE_MACHINES` | Optional parallel machine assumption (default: `4`) |
| `QR_TOKEN_EXPIRES_HOURS` | QR token validity window in hours (default: `24`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used only by `npm run seed:admin` |

> If SMTP credentials are omitted, API endpoints continue to function normally and safely return `{ sent: false, reason: "Email service is not configured." }` inside `emailNotification`.

## MongoDB Setup

- **Local MongoDB**: Start `mongod` and set `MONGODB_URI=mongodb://127.0.0.1:27017/laundryloop`.
- **MongoDB Atlas**: Create a free cluster, add your IP, create a database user, and paste the SRV connection string into `MONGODB_URI`.

All concurrency guarantees (preventing slot overbooking, double-cancellation capacity release, and duplicate QR collection scans) use **atomic MongoDB conditional updates**, so they work reliably on both standalone MongoDB and replica sets/Atlas.

## Running Instructions

```bash
# Seed the initial administrator account (reads ADMIN_EMAIL & ADMIN_PASSWORD from .env)
npm run seed:admin

# Start in development mode (auto-reloads via nodemon)
npm run dev

# Start in production mode
npm start
```

Verify the server is running: `GET http://localhost:5000/api/health`

## Response Format

Success:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Descriptive error message"
}
```

Validation errors also include an `errors` array with `{ field, message }` items.

## Authentication & Token Storage Strategy

- Protected routes require the header: `Authorization: Bearer <token>`.
- **Recommended React strategy**: Store the JWT in **in-memory React state/context** rather than `localStorage` or `sessionStorage` to reduce XSS token-theft risk. On logout, clear the state and call `POST /api/auth/logout`.
- Student registration (`POST /api/auth/register`) always enforces `role: "student"`. Admin accounts must be provisioned via `npm run seed:admin`.
- Passwords are hashed with `bcrypt` (cost factor 12) and never returned in API responses.

## API Documentation

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health status |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Student login (returns JWT + user) |
| `POST` | `/api/auth/admin/login` | Public | Admin login (returns JWT + user) |
| `GET` | `/api/auth/me` | Student / Admin | Get current authenticated user |
| `POST` | `/api/auth/logout` | Student / Admin | Stateless logout acknowledgement |

Example `POST /api/auth/register` body:
```json
{
  "fullName": "Aarav Sharma",
  "registerNumber": "22CS1045",
  "email": "aarav@hostel.edu",
  "password": "SecurePass123",
  "hostelBlock": "Block B",
  "roomNumber": "214"
}
```

### Student Management
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/students` | Admin | List/search students (`page`, `limit`, `search`, `hostelBlock`, `isActive`) |
| `GET` | `/api/students/:id` | Admin / Owner | Get student profile |
| `PATCH` | `/api/students/:id` | Admin / Owner | Update `fullName`, `hostelBlock`, `roomNumber` |
| `PATCH` | `/api/students/:id/status` | Admin | Activate or deactivate student (`{ "isActive": boolean }`) |

### Laundry Slot Management
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/slots` | Student / Admin | List slots (`date`, `availableOnly`, `page`, `limit`) |
| `GET` | `/api/slots/:id` | Student / Admin | Get single slot |
| `POST` | `/api/slots` | Admin | Create slot (prevents duplicate date/time window) |
| `PATCH` | `/api/slots/:id` | Admin | Update time, capacity (>= `bookedCount`), or availability |
| `DELETE` | `/api/slots/:id` | Admin | Delete slot (blocked if active bookings exist) |

Example `POST /api/slots` body:
```json
{
  "date": "2026-12-25",
  "startTime": "09:00",
  "endTime": "10:30",
  "capacity": 10
}
```

### Booking Management
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/bookings` | Student | Create booking with atomic capacity reservation |
| `GET` | `/api/bookings` | Student / Admin | List own (student) or all (admin) bookings (`page`, `limit`, `status`, `date`, `laundryType`, `search`) |
| `GET` | `/api/bookings/:id` | Admin / Owner | Get booking details |
| `PATCH` | `/api/bookings/:id/status` | Admin | Update booking status (`Pending`, `Confirmed`, `In Progress`, `Washing`, `Drying`, `Ready for Collection`, `Completed`, `Cancelled`) |
| `PATCH` | `/api/bookings/:id/cancel` | Admin / Owner | Cancel booking and atomically release slot capacity |

Example `POST /api/bookings` body:
```json
{
  "slotId": "<mongo_slot_id>",
  "laundryType": "Regular",
  "numberOfBags": 2,
  "specialInstructions": "Separate whites"
}
```
Allowed `laundryType` values: `Regular`, `Delicates`, `Heavy Duty`, `Bed Linen`, `Express`.

### Smart Laundry Queue
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/queue` | Student / Admin | View active queue, stage counts, and estimate config (other students' PII redacted for student callers) |
| `GET` | `/api/queue/:bookingId` | Admin / Owner | View queue position and estimated duration for a booking (`LL-...` or Mongo `_id`) |

> Duration estimates are calculated from configurable processing assumptions (`QUEUE_*` environment variables) and do not claim exact real-time machine telemetry.

### QR Code Booking & Verification
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/bookings/:id/qr` | Admin / Owner | Generate a single-use, expiring QR code containing only an opaque token and booking reference (no student PII) |
| `POST` | `/api/qr/verify` | Admin | Atomically verify QR token (`{ "qrData": ... }` or `{ "token": "..." }`), mark booking `Completed`, and invalidate the token |

### Notifications & Announcements
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/notifications` | Student / Admin | View current user's notifications (`page`, `limit`, `unreadOnly`) |
| `PATCH` | `/api/notifications/:id/read` | Owner | Mark one notification read |
| `PATCH` | `/api/notifications/read-all` | Student / Admin | Mark all own notifications read |
| `POST` | `/api/notifications/announcements` | Admin | Send announcement to active students (optional `hostelBlock`, `sendEmail`) |

### Admin Dashboard & Analytics
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/dashboard` | Admin | Total students, bookings by status, active queue count, today's slot utilization |
| `GET` | `/api/admin/reports` | Admin | Daily booking stats, status breakdown, laundry type & hostel block usage (`days`, `startDate`, `endDate`) |
| `GET` | `/api/admin/reports/monthly` | Admin | Complete 12-month series for `year` query param |
| `POST` | `/api/admin/announcements` | Admin | Alias for sending announcements |

## Testing Instructions

### Automated Tests (`node:test`)

Run unit & security smoke tests (no database needed):
```bash
npm test
```

Run the full integration suite (including **concurrent booking overbooking protection**, RBAC, ownership enforcement, QR single-use verification, cancellations, and aggregations) against a dedicated test database:
```bash
TEST_MONGODB_URI="mongodb://127.0.0.1:27017/laundryloop_test" npm test
```

### Postman Collection

Import `server/LaundryLoop.postman_collection.json` into Postman, configure `baseUrl` (`http://localhost:5000`), and store tokens returned from login requests into `studentToken` and `adminToken`.

## Frontend Integration (React + Vite + Axios)

Example Axios client configuration:

```javascript
import axios from 'axios';

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});
```

Ensure `CLIENT_URL` in `server/.env` matches your Vite dev server origin (e.g., `http://localhost:5173`).
