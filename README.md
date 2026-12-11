# IMovies – Movie ticket booking made simple 🎬

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) movie ticket booking web app. Users browse movies, pick a show and seats on a live seat map, pay and get an e-ticket. Admins manage movies, theaters and shows and track bookings and revenue.

> Capstone project – Full Stack Development (MERN Stack) · Category: Entertainment · Individual

## Features

**Users**
- Sign up / log in with JWT authentication (passwords hashed with bcrypt)
- Home page banner carousel of the movies, with a dark indigo and amber theme
- Browse movies with search, genre / language / rating filters, *Now showing* and *Coming soon*
- Movie details with show times grouped by date and theater
- Interactive seat map with classic and premium rows and live availability (refreshes every 5 s)
- Seats are held for 5 minutes while paying, so two people can never book the same seat
- Checkout with UPI / card / wallet (simulated payment gateway, including a "simulate failure" option)
- E-ticket with QR code, booking history, cancellation with refund up to 2 hours before the show
- Watchlist and movie reviews / ratings

**Admins**
- Dashboard: revenue, bookings, users, movies, theaters, upcoming shows, revenue per movie
- Add / edit / hide / delete movies (poster URL or image upload, plus a wide banner image URL)
- Manage theaters and screens
- Schedule shows (rejects past times and overlapping shows on the same screen) and watch occupancy
- View and cancel bookings, moderate reviews, view users

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router, React-Bootstrap / Bootstrap 5, Axios, React Icons, qrcode.react |
| Backend | Node.js, Express 5, JWT (jsonwebtoken), bcryptjs, Multer, CORS, dotenv |
| Database | MongoDB with Mongoose |

## Project structure

```
IMovies/
├── client/                React frontend (Vite)
│   └── src/
│       ├── api/           Axios instance (adds the JWT to requests)
│       ├── context/       AuthContext (logged-in user)
│       ├── components/    Header, MovieCard, Footer, ProtectedRoute, Poster…
│       ├── pages/         Home, Login, Register, MovieDetails, SeatSelection,
│       │                  Checkout, Ticket, MyBookings, Watchlist
│       │   └── admin/     Dashboard, Movies, Theaters, Shows, Bookings, Reviews, Users
│       └── utils/
├── server/                Express backend (MVC)
│   ├── config/db.js       MongoDB connection
│   ├── models/            User, Movie, Theater, Show, Booking, Payment, Review
│   ├── controllers/       Business logic
│   ├── routes/            REST endpoints
│   ├── middleware/        auth (protect, adminOnly), error handler, upload
│   ├── utils/
│   ├── index.js           Server entry point
│   └── seed.js            Sample data
└── docs/                  Project report, diagrams, screenshots, Postman collection
```

## Getting started

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # on Windows: copy .env.example .env
# edit .env: set MONGO_URI and a long random JWT_SECRET
npm run seed                # optional: sample movies, theaters, shows and demo accounts
npm run dev                 # http://localhost:8000
```

### 2. Frontend (new terminal)

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server forwards `/api` and `/uploads` to the backend on port 8000.

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@imovies.test | Admin@123 |
| User | sarah@imovies.test | Sarah@123 |

These are for local development only. Change them before deploying anywhere.

## Environment variables (`server/.env`)

| Variable | Example | Meaning |
|---|---|---|
| `PORT` | `8000` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/imovies` | MongoDB connection string |
| `JWT_SECRET` | *(long random string)* | Secret for signing tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `SEAT_LOCK_MINUTES` | `5` | How long seats are held during checkout |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | User |
| GET | `/api/movies`, `/api/movies/filters`, `/api/movies/:id` | Public |
| POST/PUT/DELETE | `/api/movies(/:id)` | Admin |
| GET/POST | `/api/movies/:id/reviews` | Public / User |
| GET | `/api/theaters` · POST/PUT/DELETE `/api/theaters(/:id)` | Public · Admin |
| GET | `/api/shows`, `/api/shows/:id/seats` | Public |
| POST/DELETE | `/api/shows/:id/lock` | User |
| POST/PUT/DELETE | `/api/shows(/:id)` | Admin |
| POST | `/api/bookings`, `/api/bookings/:id/pay` | User |
| GET | `/api/bookings/my`, `/api/bookings/:id` | User |
| PUT | `/api/bookings/:id/cancel` | Owner / Admin |
| GET | `/api/bookings` | Admin |
| GET/POST/DELETE | `/api/users/watchlist(/:movieId)` | User |
| GET | `/api/reviews` · DELETE `/api/reviews/:id` | Admin · Owner/Admin |
| GET | `/api/admin/stats`, `/api/admin/users`, `/api/admin/payments` | Admin |

Import `docs/IMovies.postman_collection.json` into Postman to try every endpoint.

## How seat booking works

1. The user selects seats → `POST /api/shows/:id/lock` holds them for 5 minutes. The hold only succeeds if none of the seats is booked or held by someone else; the check and the update are a single atomic MongoDB query.
2. `POST /api/bookings` creates a *pending* booking for the held seats.
3. `POST /api/bookings/:id/pay` confirms the payment, moves the seats to *booked* and marks the booking *confirmed*. If the payment fails or the hold expires, the seats are released.

## Payment note

Payments are **simulated** for this project: no real money moves. `server/controllers/bookingController.js → payForBooking` is the place to integrate Razorpay or Stripe.

## Documents

- `docs/IMovies_Project_Report.docx` / `.pdf`: full project report
- `docs/diagrams/`: architecture, ER diagram, user flow, MVC
- `docs/screenshots/`: output screenshots
- `docs/IMovies.postman_collection.json`: API collection
- `docs/DEMO_VIDEO_SCRIPT.md`: what to show in the demo video
