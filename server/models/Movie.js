const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    genre: [{ type: String, trim: true }],
    language: { type: String, required: true, trim: true },
    duration: { type: Number, required: true }, // minutes
    cast: [{ type: String, trim: true }],
    director: { type: String, default: '' },
    releaseDate: { type: Date, required: true },
    poster: { type: String, default: '' }, // URL or /uploads/<file>
    banner: { type: String, default: '' }, // wide image for the home carousel and details page
    certificate: { type: String, enum: ['U', 'UA', 'A'], default: 'UA' },
    rating: { type: Number, default: 0 }, // average of reviews
    reviewCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);


module.exports = mongoose.model('Movie', movieSchema);
