const User = require('../models/User');
const Movie = require('../models/Movie');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users/watchlist
exports.getWatchlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('watchlist');
  res.json(user.watchlist);
});

// POST /api/users/watchlist/:movieId
exports.addToWatchlist = asyncHandler(async (req, res) => {
  if (!(await Movie.exists({ _id: req.params.movieId }))) throw new AppError('Movie not found', 404);
  await User.updateOne({ _id: req.user._id }, { $addToSet: { watchlist: req.params.movieId } });
  res.json({ message: 'Added to watchlist' });
});

// DELETE /api/users/watchlist/:movieId
exports.removeFromWatchlist = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { watchlist: req.params.movieId } });
  res.json({ message: 'Removed from watchlist' });
});

// PUT /api/users/profile  { name, phone }
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name, phone }, { new: true, runValidators: true });
  res.json({ _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role });
});
