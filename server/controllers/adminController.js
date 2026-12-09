const User = require('../models/User');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const Show = require('../models/Show');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats  -> dashboard numbers and revenue per movie
exports.stats = asyncHandler(async (req, res) => {
  const [users, movies, theaters, upcomingShows, confirmed, cancelled, revenueAgg, byMovie] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Movie.countDocuments(),
    Theater.countDocuments(),
    Show.countDocuments({ startTime: { $gte: new Date() } }),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Payment.aggregate([{ $match: { status: 'success' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $lookup: { from: 'shows', localField: 'show', foreignField: '_id', as: 'show' } },
      { $unwind: '$show' },
      { $lookup: { from: 'movies', localField: 'show.movie', foreignField: '_id', as: 'movie' } },
      { $unwind: '$movie' },
      { $group: { _id: '$movie.title', revenue: { $sum: '$totalAmount' }, tickets: { $sum: { $size: '$seats' } } } },
      { $sort: { revenue: -1 } },
    ]),
  ]);
  res.json({
    users, movies, theaters, upcomingShows,
    confirmedBookings: confirmed, cancelledBookings: cancelled,
    revenue: revenueAgg[0]?.total || 0,
    revenueByMovie: byMovie.map((m) => ({ movie: m._id, revenue: m.revenue, tickets: m.tickets })),
  });
});

// GET /api/admin/users
exports.users = asyncHandler(async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

// GET /api/admin/payments
exports.payments = asyncHandler(async (req, res) => {
  res.json(await Payment.find().populate('user', 'name email').populate('booking', 'bookingCode seats').sort({ createdAt: -1 }).limit(500));
});
