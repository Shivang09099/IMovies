const Movie = require('../models/Movie');
const Show = require('../models/Show');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const toList = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => s.trim()).filter(Boolean);

const buildMovie = (req) => {
  const b = req.body;
  const data = {
    title: b.title,
    description: b.description,
    language: b.language,
    duration: b.duration,
    director: b.director,
    releaseDate: b.releaseDate,
    certificate: b.certificate,
  };
  if (b.genre !== undefined) data.genre = toList(b.genre);
  if (b.cast !== undefined) data.cast = toList(b.cast);
  if (b.isActive !== undefined) data.isActive = b.isActive === true || b.isActive === 'true';
  if (req.file) data.poster = `/uploads/${req.file.filename}`;
  else if (b.poster !== undefined) data.poster = b.poster;
  if (b.banner !== undefined) data.banner = b.banner;
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
};

// GET /api/movies?search=&genre=&language=&minRating=&status=now|upcoming
exports.getMovies = asyncHandler(async (req, res) => {
  const { search, genre, language, minRating, status, all } = req.query;
  const q = {};
  if (!(all === 'true' && req.user?.role === 'admin')) q.isActive = true;
  if (search) q.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (genre) q.genre = genre;
  if (language) q.language = language;
  if (minRating) q.rating = { $gte: Number(minRating) };
  if (status === 'now') q.releaseDate = { $lte: new Date() };
  if (status === 'upcoming') q.releaseDate = { $gt: new Date() };
  const movies = await Movie.find(q).sort({ releaseDate: -1 });
  res.json(movies);
});

// GET /api/movies/filters  -> distinct genres and languages for the filter dropdowns
exports.getFilters = asyncHandler(async (req, res) => {
  const [genres, languages] = await Promise.all([
    Movie.distinct('genre', { isActive: true }),
    Movie.distinct('language', { isActive: true }),
  ]);
  res.json({ genres: genres.sort(), languages: languages.sort() });
});

// GET /api/movies/:id  (movie + its upcoming shows)
exports.getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) throw new AppError('Movie not found', 404);
  const shows = await Show.find({ movie: movie._id, startTime: { $gte: new Date() } })
    .populate('theater')
    .sort({ startTime: 1 });
  res.json({ movie, shows });
});

// POST /api/movies  (admin)
exports.createMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.create(buildMovie(req));
  res.status(201).json(movie);
});

// PUT /api/movies/:id  (admin)
exports.updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, buildMovie(req), { new: true, runValidators: true });
  if (!movie) throw new AppError('Movie not found', 404);
  res.json(movie);
});

// DELETE /api/movies/:id  (admin) - blocked if the movie still has future shows
exports.deleteMovie = asyncHandler(async (req, res) => {
  const upcoming = await Show.countDocuments({ movie: req.params.id, startTime: { $gte: new Date() } });
  if (upcoming) throw new AppError('This movie has upcoming shows. Delete the shows first or mark the movie inactive.', 409);
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) throw new AppError('Movie not found', 404);
  res.json({ message: 'Movie deleted' });
});
