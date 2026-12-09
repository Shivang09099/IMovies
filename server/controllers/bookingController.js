const crypto = require('crypto');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const Payment = require('../models/Payment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const notify = require('../utils/notify');

const populateBooking = (q) =>
  q.populate({ path: 'show', populate: [{ path: 'movie', select: 'title poster language duration' }, { path: 'theater' }] });

// POST /api/bookings  { showId, seats }  -> creates a "pending" booking for seats this user has locked
exports.createBooking = asyncHandler(async (req, res) => {
  const { showId } = req.body;
  const seats = [...new Set(req.body.seats || [])];
  if (!showId || !seats.length) throw new AppError('showId and seats are required');

  const show = await Show.findById(showId);
  if (!show) throw new AppError('Show not found', 404);
  const now = new Date();
  const myLocks = show.lockedSeats.filter((l) => l.user.equals(req.user._id) && l.expiresAt > now).map((l) => l.seat);
  const missing = seats.filter((s) => !myLocks.includes(s));
  if (missing.length) throw new AppError('Your seat hold expired. Please select your seats again.', 409);

  const totalAmount = seats.reduce((sum, s) => sum + show.seatPrice(s), 0);
  const booking = await Booking.create({ user: req.user._id, show: show._id, seats, totalAmount, status: 'pending' });
  res.status(201).json(booking);
});

// POST /api/bookings/:id/pay  { method: "card"|"upi"|"wallet", simulateFailure? }
// Simulated payment gateway: in production this would call Razorpay/Stripe and verify a signature.
exports.payForBooking = asyncHandler(async (req, res) => {
  const { method, simulateFailure } = req.body;
  if (!['card', 'upi', 'wallet'].includes(method)) throw new AppError('Choose a payment method: card, upi or wallet');

  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.status !== 'pending') throw new AppError(`Booking is already ${booking.status}`, 409);

  const transactionId = 'TXN' + crypto.randomBytes(6).toString('hex').toUpperCase();

  if (simulateFailure) {
    booking.status = 'failed';
    await booking.save();
    await Show.updateOne({ _id: booking.show }, { $pull: { lockedSeats: { user: req.user._id, seat: { $in: booking.seats } } } });
    await Payment.create({ booking: booking._id, user: req.user._id, amount: booking.totalAmount, method, status: 'failed', transactionId });
    throw new AppError('Payment failed. Your seats have been released.', 402);
  }

  // Confirm seats atomically: still locked by me and not booked by anyone
  const now = new Date();
  const confirmed = await Show.findOneAndUpdate(
    {
      _id: booking.show,
      bookedSeats: { $nin: booking.seats },
      $and: booking.seats.map((seat) => ({ lockedSeats: { $elemMatch: { seat, user: req.user._id, expiresAt: { $gt: now } } } })),
    },
    { $push: { bookedSeats: { $each: booking.seats } } },
    { new: true }
  );
  if (!confirmed) {
    booking.status = 'failed';
    await booking.save();
    throw new AppError('Your seat hold expired before payment. Please select seats again.', 409);
  }
  await Show.updateOne({ _id: booking.show }, { $pull: { lockedSeats: { user: req.user._id } } });

  const payment = await Payment.create({
    booking: booking._id, user: req.user._id, amount: booking.totalAmount, method, status: 'success', transactionId,
  });
  booking.status = 'confirmed';
  await booking.save();

  notify(req.user, 'Booking confirmed', `Booking ${booking.bookingCode}: seats ${booking.seats.join(', ')}, amount Rs.${booking.totalAmount}`);
  const full = await populateBooking(Booking.findById(booking._id));
  res.json({ booking: full, payment });
});

// GET /api/bookings/my
exports.myBookings = asyncHandler(async (req, res) => {
  const bookings = await populateBooking(Booking.find({ user: req.user._id, status: { $ne: 'pending' } }).sort({ createdAt: -1 }));
  res.json(bookings);
});

// GET /api/bookings/:id
exports.getBooking = asyncHandler(async (req, res) => {
  const q = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const booking = await populateBooking(Booking.findOne(q).populate('user', 'name email'));
  if (!booking) throw new AppError('Booking not found', 404);
  const payment = await Payment.findOne({ booking: booking._id }).sort({ createdAt: -1 });
  res.json({ booking, payment });
});

// PUT /api/bookings/:id/cancel  -> allowed up to 2 hours before the show; refunds the payment
exports.cancelBooking = asyncHandler(async (req, res) => {
  const q = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const booking = await Booking.findOne(q).populate('show').populate('user');
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.status !== 'confirmed') throw new AppError('Only confirmed bookings can be cancelled');
  const cutoff = new Date(booking.show.startTime.getTime() - 2 * 60 * 60 * 1000);
  if (req.user.role !== 'admin' && new Date() > cutoff) throw new AppError('Bookings can only be cancelled up to 2 hours before the show');

  await Show.updateOne({ _id: booking.show._id }, { $pull: { bookedSeats: { $in: booking.seats } } });
  booking.status = 'cancelled';
  await booking.save();
  await Payment.updateOne({ booking: booking._id, status: 'success' }, { status: 'refunded' });
  notify(booking.user, 'Booking cancelled', `Booking ${booking.bookingCode} cancelled. Rs.${booking.totalAmount} will be refunded.`);
  res.json({ message: 'Booking cancelled and refund initiated' });
});

// GET /api/bookings  (admin) ?status=
exports.allBookings = asyncHandler(async (req, res) => {
  const q = req.query.status ? { status: req.query.status } : { status: { $ne: 'pending' } };
  const bookings = await populateBooking(Booking.find(q).populate('user', 'name email').sort({ createdAt: -1 }).limit(500));
  res.json(bookings);
});
