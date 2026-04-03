const router = require('express').Router();
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// @route  POST /api/auth/register
// @desc   Yangi foydalanuvchi ro'yxatdan o'tish
// @access Public
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, faculty, year, studentId, university } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Ism, email va parol majburiy.' });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Bu email allaqachon ro\'yxatdan o\'tgan.' });
  }

  const user = await User.create({ name, email, password, faculty, year, studentId, university });

  res.status(201).json({
    success: true,
    message: 'Muvaffaqiyatli ro\'yxatdan o\'tildi!',
    token: generateToken(user._id),
    user,
  });
}));


// @route  POST /api/auth/login
// @desc   Kirish
// @access Public
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email va parol kiriting.' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Email yoki parol noto\'g\'ri.' });
  }

  res.json({
    success: true,
    message: 'Xush kelibsiz!',
    token: generateToken(user._id),
    user: await User.findById(user._id), // password'siz versiya
  });
}));


// @route  GET /api/auth/me
// @desc   Joriy foydalanuvchi ma'lumotlari
// @access Private
router.get('/me', protect, asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
}));


// @route  PUT /api/auth/profile
// @desc   Profilni yangilash
// @access Private
router.put('/profile', protect, asyncHandler(async (req, res) => {
  const allowed = ['name', 'faculty', 'year', 'phone', 'telegram', 'bio', 'avatar'];
  const updates = {};
  allowed.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
}));


// @route  PUT /api/auth/change-password
// @desc   Parolni o'zgartirish
// @access Private
router.put('/change-password', protect, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Joriy va yangi parolni kiriting.' });
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(401).json({ success: false, message: 'Joriy parol noto\'g\'ri.' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi.' });
}));

module.exports = router;
