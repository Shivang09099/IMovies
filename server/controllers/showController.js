const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const lockMinutes = () => Number(process.env.SEAT_LOCK_MINUTES || 5);

// Removes locks whose time is up, so those seats become free again
const clearExpiredLocks = (showId) =>
  Show.updateOne({ _id: showId }, { $pull: { lockedSeats: { expiresAt: { $lte: new Date() } } } });

// GET /api/shows?movie=&theater=&date=YYYY-MM-DD&upcoming=true
exports.getShows = asyncHandler(async (req, res) => {
  const { movie, theater, date, upcoming } = req.query;
  const q = {};
  if (movie) q.movie = movie;
  if (theater) q.theater = theater;
  if (date) {
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    q.startTime = { $gte: start, $lt: end };
  } else if (upcoming !== 'false') {
    q.startTime = { $gte: new Date() };
  }
  const shows = await Show.find(q).populate('movie', 'title poster language duration').populate('theater').sort({ startTime: 1 });
  res.json(shows);
});

// GET /api/shows/:id/seats  -> seat map status for the seat selection page
exports.getSeatMap = asyncHandler(async (req, res) => {
  await clearExpiredLocks(req.params.id);
  const show = await Show.findById(req.params.id).populate('movie').populate('theater');
  if (!show) throw new AppError('Show not found', 404);
  const me = req.user?._id?.toString();
  res.json({
    show: {
      _id: show._id,
      movie: show.movie,
      theater: show.theater,
      screen: show.screen,
      startTime: show.startTime,
      price: show.price,
      premiumPrice: show.premiumPrice,
      rows: show.rows,
      seatsPerRow: show.seatsPerRow,
    },
    booked: show.bookedSeats,
    lockedByOthers: show.lockedSeats.filter((l) => l.user.toString() !== me).map((l) => l.seat),
    lockedByMe: show.lockedSeats.filter((l) => l.user.toString() === me).map((l) => ({ seat: l.seat, expiresAt: l.expiresAt })),
  });
});

// POST /api/shows/:id/lock  { seats: ["A1","A2"] }
// Holds seats for SEAT_LOCK_MINUTES so nobody else can book them while this user pays.
exports.lockSeats = asyncHandler(async (req, res) => {
  const seats = [...new Set(req.body.seats || [])];
  if (!seats.length) throw new AppError('Select at least one seat');
  if (seats.length > 10) throw new AppError('You can book at most 10 seats at a time');

  const show = await Show.findById(req.params.id);
  if (!show) throw new AppError('Show not found', 404);
  if (show.startTime <= new Date()) throw new AppError('This show has already started');
  const invalid = seats.filter((s) => !show.isValidSeat(s));
  if (invalid.length) throw new AppError(`Invalid seat(s): ${invalid.join(', ')}`);

  const now = new Date();
  // Drop expired locks and this user's previous locks
  await Show.updateOne({ _id: show._id }, { $pull: { lockedSeats: { $or: [{ expiresAt: { $lte: now } }, { user: req.user._id }] } } });

  // Atomic: only succeeds if none of the seats is booked or held by someone else
  const expiresAt = new Date(Date.now() + lockMinutes() * 60 * 1000);
  const updated = await Show.findOneAndUpdate(
    {
      _id: show._id,
      bookedSeats: { $nin: seats },
      lockedSeats: { $not: { $elemMatch: { seat: { $in: seats }, expiresAt: { $gt: now } } } },
    },
    { $push: { lockedSeats: { $each: seats.map((seat) => ({ seat, user: req.user._id, expiresAt })) } } },
    { new: true }
  );
  if (!updated) throw new AppError('Some of these seats were just taken. Please pick different seats.', 409);

  const total = seats.reduce((sum, s) => sum + updated.seatPrice(s), 0);
  res.json({ seats, expiresAt, totalAmount: total });
});

// DELETE /api/shows/:id/lock  -> release this user's held seats
exports.releaseSeats = asyncHandler(async (req, res) => {
  await Show.updateOne({ _id: req.params.id }, { $pull: { lockedSeats: { user: req.user._id } } });
  res.json({ message: 'Seats released' });
});

// ---- Admin ----
exports.createShow = asyncHandler(async (req, res) => {
  const { movie, theater, screen, startTime, price, premiumPrice, rows, seatsPerRow } = req.body;
  const [m, t] = await Promise.all([Movie.findById(movie), Theater.findById(theater)]);
  if (!m) throw new AppError('Movie not found', 404);
  if (!t) throw new AppError('Theater not found', 404);
  if (screen && Number(screen) > t.screens) throw new AppError(`${t.name} only has ${t.screens} screen(s)`);
  const start = new Date(startTime);
  if (isNaN(start) || start <= new Date()) throw new AppError('Show time must be in the future');

  // Prevent two overlapping shows on the same screen
  const end = new Date(start.getTime() + (m.duration + 20) * 60000);
  const sameScreen = await Show.find({ theater, screen: screen || 1, startTime: { $lt: end } }).populate('movie', 'duration');
  const clash = sameScreen.find((s) => new Date(s.startTime.getTime() + (s.movie.duration + 20) * 60000) > start);
  if (clash) throw new AppError('Another show is already scheduled on this screen at that time', 409);

  const show = await Show.create({ movie, theater, screen, startTime: start, price, premiumPrice, rows, seatsPerRow });
  res.status(201).json(show);
});

exports.updateShow = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id);
  if (!show) throw new AppError('Show not found', 404);
  const { price, premiumPrice, startTime } = req.body;
  if (price !== undefined) show.price = price;
  if (premiumPrice !== undefined) show.premiumPrice = premiumPrice;
  if (startTime !== undefined) {
    if (show.bookedSeats.length) throw new AppError('Cannot change the time of a show that already has bookings', 409);
    show.startTime = startTime;
  }
  await show.save();
  res.json(show);
});

exports.deleteShow = asyncHandler(async (req, res) => {
  const active = await Booking.countDocuments({ show: req.params.id, status: 'confirmed' });
  if (active) throw new AppError('This show has confirmed bookings and cannot be deleted', 409);
  const show = await Show.findByIdAndDelete(req.params.id);
  if (!show) throw new AppError('Show not found', 404);
  res.json({ message: 'Show deleted' });
});
