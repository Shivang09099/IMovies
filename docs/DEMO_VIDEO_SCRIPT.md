# IMovies – Demo video script (about 5–7 minutes)

Record your screen (Windows: **Win + Alt + R** with Xbox Game Bar, or OBS Studio). Speak over each step.

Before recording: start MongoDB, run `npm run seed` in `server`, then `npm run dev` in both `server` and `client`.

| # | Show this | Say this (example) |
|---|---|---|
| 1 | VS Code with the `client` / `server` folders open | "IMovies is a MERN stack movie ticket booking app. The React client talks to an Express REST API with MongoDB." |
| 2 | `server/models`, `controllers`, `routes` | "The backend follows MVC: Mongoose models, controllers with the business logic, and routers." |
| 3 | Landing page, use search and the language/genre filters, click *Coming soon* | "Users can search and filter movies and see upcoming releases." |
| 4 | Sign up as a new user | "Registration uses JWT authentication; passwords are hashed with bcrypt." |
| 5 | Open a movie → add to watchlist → pick a date and show time | "Show times are grouped by date and theater." |
| 6 | Select 2–3 seats (include a premium seat) | "Classic and premium seats have different prices. The seat map refreshes every few seconds." |
| 7 | *(Optional)* open the same show in a second browser/incognito window as another user | "Seats on hold for one user appear as 'on hold' for everyone else, so nobody can double-book." |
| 8 | Click Pay → checkout page, point at the countdown | "Seats are held for 5 minutes while the user pays." |
| 9 | Pay with UPI → e-ticket with QR code | "The booking is confirmed and an e-ticket is generated." |
| 10 | My Bookings → show upcoming booking; write a review on the movie | "Users can see their history, cancel up to 2 hours before the show, and review movies." |
| 11 | Log out, log in as admin → Dashboard | "Admins see revenue, bookings and revenue per movie." |
| 12 | Admin → Movies → Add movie | "Admins manage movies, with poster upload." |
| 13 | Admin → Theaters → add a theater; Shows → add a show (also show the overlap error) | "Shows can't overlap on the same screen." |
| 14 | Admin → Bookings, Reviews, Users | "Admins can cancel bookings, moderate reviews and view users." |
| 15 | *(Optional)* Postman: login request and `GET /api/admin/stats` | "The API can also be tested in Postman." |
| 16 | Wrap up | "IMovies covers secure auth, live seat selection, payments, e-tickets and admin management." |

Upload the video (Google Drive with "Anyone with the link can view", or unlisted YouTube) and paste the link into SkillWallet (*Add Demo Link*) and the project report.
