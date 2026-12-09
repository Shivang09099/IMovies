const Theater = require('../models/Theater');
const Show = require('../models/Show');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.getTheaters = asyncHandler(async (req, res) => {
  const q = req.query.city ? { city: req.query.city } : {};
  res.json(await Theater.find(q).sort({ city: 1, name: 1 }));
});

exports.createTheater = asyncHandler(async (req, res) => {
  const { name, city, address, screens } = req.body;
  res.status(201).json(await Theater.create({ name, city, address, screens }));
});

exports.updateTheater = asyncHandler(async (req, res) => {
  const { name, city, address, screens } = req.body;
  const t = await Theater.findByIdAndUpdate(req.params.id, { name, city, address, screens }, { new: true, runValidators: true });
  if (!t) throw new AppError('Theater not found', 404);
  res.json(t);
});

exports.deleteTheater = asyncHandler(async (req, res) => {
  if (await Show.countDocuments({ theater: req.params.id, startTime: { $gte: new Date() } }))
    throw new AppError('This theater has upcoming shows. Delete them first.', 409);
  const t = await Theater.findByIdAndDelete(req.params.id);
  if (!t) throw new AppError('Theater not found', 404);
  res.json({ message: 'Theater deleted' });
});
