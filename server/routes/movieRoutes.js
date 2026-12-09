const router = require('express').Router();
const c = require('../controllers/movieController');
const r = require('../controllers/reviewController');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', optionalAuth, c.getMovies);
router.get('/filters', c.getFilters);
router.get('/:id', c.getMovie);
router.post('/', protect, adminOnly, upload.single('posterFile'), c.createMovie);
router.put('/:id', protect, adminOnly, upload.single('posterFile'), c.updateMovie);
router.delete('/:id', protect, adminOnly, c.deleteMovie);

router.get('/:movieId/reviews', r.getReviews);
router.post('/:movieId/reviews', protect, r.upsertReview);

module.exports = router;
