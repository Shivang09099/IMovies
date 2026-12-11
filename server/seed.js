// Seeds the database with an admin, a demo user, sample movies, theaters and shows.
// Run: npm run seed   (WARNING: clears the IMovies collections first)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Theater = require('./models/Theater');
const Show = require('./models/Show');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');
const Review = require('./models/Review');

// Demo logins for local development only - change them before deploying
const ADMIN = { name: 'IMovies Admin', email: 'admin@imovies.test', password: 'Admin@123', role: 'admin', phone: '9000000001' };
const USER = { name: 'Sarah', email: 'sarah@imovies.test', password: 'Sarah@123', role: 'user', phone: '9000000002' };

const days = (n) => new Date(Date.now() + n * 86400000);

// Free Unsplash photos (unsplash.com/license), cropped by the image CDN to poster (2:3) and banner (wide) sizes
const img = (id) => ({
  poster: `https://images.unsplash.com/photo-${id}?w=500&h=750&fit=crop&q=75`,
  banner: `https://images.unsplash.com/photo-${id}?w=1600&h=640&fit=crop&q=75`,
});

const movies = [
  { ...img('1671994626086-9270ada5c97c'), title: 'Midnight Express Line', genre: ['Thriller', 'Action'], language: 'English', duration: 128, cast: ['Ava Reyes', 'Marcus Hale'], director: 'L. Moreno', releaseDate: days(-10), certificate: 'UA', description: 'A night-shift train conductor uncovers a heist planned on the last train out of the city.' },
  { ...img('1591688497614-6691510da903'), title: 'Monsoon Letters', genre: ['Drama', 'Romance'], language: 'Hindi', duration: 142, cast: ['Ishaan Kapoor', 'Meera Nair'], director: 'R. Sen', releaseDate: days(-5), certificate: 'U', description: 'Two strangers keep writing to each other through one long rainy season in Mumbai.' },
  { ...img('1759327769172-b6a041f5ed03'), title: 'Orbit Nine', genre: ['Sci-Fi', 'Adventure'], language: 'English', duration: 135, cast: ['Noah Kim', 'Leila Haddad'], director: 'J. Park', releaseDate: days(-20), certificate: 'UA', description: 'The crew of a mining station must decide who goes home when only one pod remains.' },
  { ...img('1659686372471-2fedb9dbd60a'), title: 'Kaatru Veliyidai Rising', genre: ['Action', 'Drama'], language: 'Tamil', duration: 150, cast: ['Arjun Das', 'Priya Raman'], director: 'S. Kumar', releaseDate: days(-2), certificate: 'UA', description: 'A retired pilot returns for one final rescue mission over the Western Ghats.' },
  { ...img('1728221998626-29cd76e95ced'), title: 'The Laughing Café', genre: ['Comedy', 'Family'], language: 'Telugu', duration: 118, cast: ['Ravi Teja Rao', 'Anjali Devi'], director: 'K. Reddy', releaseDate: days(-1), certificate: 'U', description: 'Three siblings try to save their grandfather’s café with a very bad comedy night.' },
  { ...img('1616606484004-5ef3cc46e39d'), title: 'Shadows of Hampi', genre: ['Mystery', 'Thriller'], language: 'Kannada', duration: 126, cast: ['Kiran Gowda', 'Divya Shetty'], director: 'M. Rao', releaseDate: days(14), certificate: 'A', description: 'An archaeologist finds a map that someone is willing to kill for. (Upcoming release)' },
];

const theaters = [
  { name: 'Galaxy Cinemas', city: 'Hyderabad', address: 'Banjara Hills Road No. 1', screens: 3 },
  { name: 'Starlight Multiplex', city: 'Bengaluru', address: 'MG Road', screens: 4 },
  { name: 'Royal Talkies', city: 'Chennai', address: 'Anna Salai', screens: 2 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  // --if-stale (used by the hosted demo on start-up): only reseed when no upcoming shows are left
  if (process.argv.includes('--if-stale') && (await Show.countDocuments({ startTime: { $gt: new Date() } })) > 0) {
    console.log('Seed skipped: upcoming shows already exist');
    return mongoose.disconnect();
  }
  await Promise.all([User, Movie, Theater, Show, Booking, Payment, Review].map((m) => m.deleteMany({})));

  await User.create(ADMIN);
  await User.create(USER);
  const ms = await Movie.insertMany(movies);
  const ts = await Theater.insertMany(theaters);

  // Three shows a day for the next 3 days, for every released movie, spread over theaters/screens
  const times = [[10, 30], [14, 45], [19, 0]];
  const shows = [];
  ms.filter((m) => m.releaseDate <= new Date()).forEach((m, i) => {
    const t = ts[i % ts.length];
    const screen = (Math.floor(i / ts.length) % t.screens) + 1;
    for (let d = 1; d <= 3; d++) {
      times.forEach(([h, min], k) => {
        const start = days(d);
        start.setHours(h, min, 0, 0);
        shows.push({ movie: m._id, theater: t._id, screen, startTime: start, price: 180 + k * 20, premiumPrice: 300, rows: 8, seatsPerRow: 12 });
      });
    }
  });
  await Show.insertMany(shows);

  console.log(`Seeded: 2 users, ${ms.length} movies, ${ts.length} theaters, ${shows.length} shows`);
  console.log(`Admin login: ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`User login:  ${USER.email} / ${USER.password}`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
