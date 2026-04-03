const router = require('express').Router();
const Schedule = require('../models/Schedule');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// Barcha routelar himoyalangan
router.use(protect);

// @route  GET /api/schedule
// @desc   Foydalanuvchi jadvalini olish
router.get('/', asyncHandler(async (req, res) => {
  const { day } = req.query;
  const filter = { userId: req.user._id };
  if (day !== undefined) filter.dayOfWeek = parseInt(day);

  const schedule = await Schedule.find(filter).sort({ dayOfWeek: 1, startTime: 1 });
  res.json({ success: true, count: schedule.length, data: schedule });
}));


// @route  GET /api/schedule/today
// @desc   Bugungi darslarni olish
router.get('/today', asyncHandler(async (req, res) => {
  const today = new Date().getDay(); // 0=Yakshanba, 1=Dushanba...
  const dayOfWeek = today === 0 ? 6 : today - 1; // 0=Dushanba formatga o'tkazish

  const items = await Schedule.find({ userId: req.user._id, dayOfWeek }).sort({ startTime: 1 });
  res.json({ success: true, data: items });
}));


// @route  POST /api/schedule
// @desc   Yangi dars qo'shish
router.post('/', asyncHandler(async (req, res) => {
  const { subject, teacher, room, type, dayOfWeek, startTime, endTime, color, notes } = req.body;

  if (!subject || dayOfWeek === undefined || !startTime || !endTime) {
    return res.status(400).json({ success: false, message: 'Fan nomi, kun, boshlanish va tugash vaqti majburiy.' });
  }

  const item = await Schedule.create({
    userId: req.user._id,
    subject, teacher, room, type, dayOfWeek, startTime, endTime, color, notes
  });

  res.status(201).json({ success: true, data: item });
}));


// @route  PUT /api/schedule/:id
// @desc   Darsni yangilash
router.put('/:id', asyncHandler(async (req, res) => {
  const item = await Schedule.findOne({ _id: req.params.id, userId: req.user._id });
  if (!item) return res.status(404).json({ success: false, message: 'Dars topilmadi.' });

  const allowed = ['subject', 'teacher', 'room', 'type', 'dayOfWeek', 'startTime', 'endTime', 'color', 'notes'];
  allowed.forEach(f => { if (req.body[f] !== undefined) item[f] = req.body[f]; });
  await item.save();

  res.json({ success: true, data: item });
}));


// @route  DELETE /api/schedule/:id
// @desc   Darsni o'chirish
router.delete('/:id', asyncHandler(async (req, res) => {
  const item = await Schedule.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!item) return res.status(404).json({ success: false, message: 'Dars topilmadi.' });

  res.json({ success: true, message: 'Dars o\'chirildi.' });
}));

module.exports = router;
