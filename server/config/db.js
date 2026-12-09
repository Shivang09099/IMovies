const mongoose = require('mongoose');

// Connects to MongoDB using the URI from .env (e.g. mongodb://127.0.0.1:27017/imovies)
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
