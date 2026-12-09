const router = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/watchlist', c.getWatchlist);
router.post('/watchlist/:movieId', c.addToWatchlist);
router.delete('/watchlist/:movieId', c.removeFromWatchlist);
router.put('/profile', c.updateProfile);

module.exports = router;
