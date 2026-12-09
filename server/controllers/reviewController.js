const Review = require('../models/Review');
const Movie = require('../models/Movie');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Recomputes a movie's average rating from its reviews
const refreshRating = async (movieId) => {
  const [agg] = await Review.aggregate([
    { $match: { movie: movieId } },
    { $group: { _id: '$movie', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Movie.updateOne({ _id: movieId }, { rating: agg ? Math.round(agg.avg * 10) / 10 : 0, reviewCount: agg ? agg.count : 0 });
};

// GET /api/movies/:movieId/reviews
exports.getReviews = asyncHandler(async (req, res) => {
  res.json(await Review.find({ movie: req.params.movieId }).populate('user', 'name').sort({ createdAt: -1 }));
});

// POST /api/movies/:movieId/reviews  { rating, comment } - creates or updates my review
exports.upsertReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const r = Number(rating);
  if (!(r >= 1 && r <= 5)) throw new AppError('Rating must be between 1 and 5');
  const movie = await Movie.findById(req.params.movieId);
  if (!movie) throw new AppError('Movie not found', 404);
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, movie: movie._id },
    { rating: r, comment },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await refreshRating(movie._id);
  res.status(201).json(review);
});

// GET /api/reviews  (admin moderation list)
exports.allReviews = asyncHandler(async (req, res) => {
  res.json(await Review.find().populate('user', 'name email').populate('movie', 'title').sort({ createdAt: -1 }).limit(500));
});

// DELETE /api/reviews/:id  (owner or admin)
exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', 404);
  if (req.user.role !== 'admin' && !review.user.equals(req.user._id)) throw new AppError('Not allowed', 403);
  await review.deleteOne();
  await refreshRating(review.movie);
  res.json({ message: 'Review deleted' });
});
