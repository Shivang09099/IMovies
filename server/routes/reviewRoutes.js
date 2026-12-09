const router = require('express').Router();
const c = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, c.allReviews);
router.delete('/:id', protect, c.deleteReview);

module.exports = router;
