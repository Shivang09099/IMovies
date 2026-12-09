const router = require('express').Router();
const c = require('../controllers/theaterController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', c.getTheaters);
router.post('/', protect, adminOnly, c.createTheater);
router.put('/:id', protect, adminOnly, c.updateTheater);
router.delete('/:id', protect, adminOnly, c.deleteTheater);

module.exports = router;
