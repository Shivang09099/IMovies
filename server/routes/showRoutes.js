const router = require('express').Router();
const c = require('../controllers/showController');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');

router.get('/', c.getShows);
router.get('/:id/seats', optionalAuth, c.getSeatMap);
router.post('/:id/lock', protect, c.lockSeats);
router.delete('/:id/lock', protect, c.releaseSeats);
router.post('/', protect, adminOnly, c.createShow);
router.put('/:id', protect, adminOnly, c.updateShow);
router.delete('/:id', protect, adminOnly, c.deleteShow);

module.exports = router;
