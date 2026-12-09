const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    show: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
    seats: [{ type: String, required: true }],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'failed'], default: 'pending' },
    bookingCode: { type: String, unique: true },
    bookingDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

bookingSchema.pre('validate', function () {
  if (!this.bookingCode) {
    this.bookingCode = 'IMV' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  }
});

module.exports = mongoose.model('Booking', bookingSchema);
