const mongoose = require('mongoose');

// A temporary hold on a seat while the user pays (ER: Seat lock/unlock state)
const seatLockSchema = new mongoose.Schema(
  {
    seat: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

// A Show links a Movie to a Theater at a date/time (ER: Show). Seats are laid out as
// rows x seatsPerRow (A1, A2, ...). Booked and locked seats are tracked here.
const showSchema = new mongoose.Schema(
  {
    movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    theater: { type: mongoose.Schema.Types.ObjectId, ref: 'Theater', required: true },
    screen: { type: Number, default: 1 },
    startTime: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    premiumPrice: { type: Number, min: 0 }, // last two rows
    rows: { type: Number, default: 8, min: 1, max: 26 },
    seatsPerRow: { type: Number, default: 12, min: 1, max: 30 },
    bookedSeats: [{ type: String }],
    lockedSeats: [seatLockSchema],
  },
  { timestamps: true }
);

showSchema.virtual('totalSeats').get(function () {
  return this.rows * this.seatsPerRow;
});

// Price for one seat: the last two rows are "premium"
showSchema.methods.seatPrice = function (seat) {
  const rowIndex = seat.charCodeAt(0) - 65;
  const premium = this.premiumPrice && rowIndex >= this.rows - 2;
  return premium ? this.premiumPrice : this.price;
};

showSchema.methods.isValidSeat = function (seat) {
  const m = /^([A-Z])(\d{1,2})$/.exec(seat);
  if (!m) return false;
  const row = m[1].charCodeAt(0) - 65;
  const col = Number(m[2]);
  return row < this.rows && col >= 1 && col <= this.seatsPerRow;
};

showSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Show', showSchema);
