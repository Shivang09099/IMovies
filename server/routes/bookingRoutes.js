const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.get('/my', c.myBookings);
router.get('/', adminOnly, c.allBookings);
router.post('/', c.createBooking);
router.post('/:id/pay', c.payForBooking);
router.get('/:id', c.getBooking);
router.put('/:id/cancel', c.cancelBooking);

module.exports = router;
