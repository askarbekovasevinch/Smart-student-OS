// ─── ROUTES: ideas.js ─────────────────────────────────────────────────────────
const express = require('express');
const Idea = require('../models/Idea');
const { Staff, Service, Club, Attendance } = require('../models/Other');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// ════════════════════════════════════════
// IDEAS
// ════════════════════════════════════════
const ideasRouter = express.Router();

ideasRouter.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const { status, sort = '-createdAt', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [ideas, total] = await Promise.all([
    Idea.find(filter).populate('author', 'name faculty year').sort(sort).skip(skip).limit(parseInt(limit)),
    Idea.countDocuments(filter),
  ]);
  res.json({ success: true, total, data: ideas });
}));

ideasRouter.post('/', protect, asyncHandler(async (req, res) => {
  const { title, description, tags } = req.body;
  if (!title || !description) return res.status(400).json({ success: false, message: 'Sarlavha va tavsif majburiy.' });
  const idea = await Idea.create({ title, description, tags: tags || [], author: req.user._id });
  await idea.populate('author', 'name faculty');
  res.status(201).json({ success: true, data: idea });
}));

ideasRouter.post('/:id/upvote', protect, asyncHandler(async (req, res) => {
  const idea = await Idea.findById(req.params.id);
  if (!idea) return res.status(404).json({ success: false, message: 'Topilmadi.' });
  const idx = idea.upvotes.findIndex(id => id.toString() === req.user._id.toString());
  if (idx > -1) { idea.upvotes.splice(idx, 1); } else { idea.upvotes.push(req.user._id); }
  await idea.save();
  res.json({ success: true, votes: idea.upvotes.length });
}));

ideasRouter.post('/:id/comment', protect, asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ success: false, message: 'Izoh bo\'sh bo\'lishi mumkin emas.' });
  const idea = await Idea.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { text: text.trim(), author: req.user._id } } },
    { new: true }
  ).populate('comments.author', 'name');
  res.status(201).json({ success: true, data: idea });
}));

ideasRouter.put('/:id/status', protect, adminOnly, asyncHandler(async (req, res) => {
  const idea = await Idea.findByIdAndUpdate(req.params.id, {
    status: req.body.status,
    adminComment: req.body.adminComment || ''
  }, { new: true });
  res.json({ success: true, data: idea });
}));

ideasRouter.delete('/:id', protect, asyncHandler(async (req, res) => {
  const idea = await Idea.findById(req.params.id);
  if (!idea) return res.status(404).json({ success: false, message: 'Topilmadi.' });
  if (idea.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Ruxsat yo\'q.' });
  }
  await idea.deleteOne();
  res.json({ success: true, message: 'O\'chirildi.' });
}));

module.exports.ideas = ideasRouter;


// ════════════════════════════════════════
// STAFF
// ════════════════════════════════════════
const staffRouter = express.Router();

staffRouter.get('/', asyncHandler(async (req, res) => {
  const { search, department } = req.query;
  const filter = {};
  if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { position: new RegExp(search, 'i') }];
  if (department) filter.department = new RegExp(department, 'i');
  const staff = await Staff.find(filter).sort({ order: 1, name: 1 });
  res.json({ success: true, count: staff.length, data: staff });
}));

staffRouter.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const member = await Staff.create(req.body);
  res.status(201).json({ success: true, data: member });
}));

staffRouter.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const member = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: member });
}));

staffRouter.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await Staff.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'O\'chirildi.' });
}));

module.exports.staff = staffRouter;


// ════════════════════════════════════════
// SERVICES
// ════════════════════════════════════════
const servicesRouter = express.Router();

servicesRouter.get('/', asyncHandler(async (req, res) => {
  const { category, page = 1, limit = 20 } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    Service.find(filter).populate('author', 'name phone').sort('-createdAt').skip(skip).limit(parseInt(limit)),
    Service.countDocuments(filter),
  ]);
  res.json({ success: true, total, data: items });
}));

servicesRouter.post('/', protect, asyncHandler(async (req, res) => {
  const { title, description, category, price, priceType, contact, location } = req.body;
  if (!title || !contact) return res.status(400).json({ success: false, message: 'Sarlavha va aloqa majburiy.' });
  const service = await Service.create({
    title, description, category, price, priceType, contact, location, author: req.user._id
  });
  res.status(201).json({ success: true, data: service });
}));

servicesRouter.put('/:id', protect, asyncHandler(async (req, res) => {
  const service = await Service.findOne({ _id: req.params.id, author: req.user._id });
  if (!service) return res.status(404).json({ success: false, message: 'Topilmadi yoki ruxsat yo\'q.' });
  Object.assign(service, req.body);
  await service.save();
  res.json({ success: true, data: service });
}));

servicesRouter.delete('/:id', protect, asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin'
    ? { _id: req.params.id }
    : { _id: req.params.id, author: req.user._id };
  const service = await Service.findOneAndDelete(filter);
  if (!service) return res.status(404).json({ success: false, message: 'Topilmadi.' });
  res.json({ success: true, message: 'E\'lon o\'chirildi.' });
}));

module.exports.services = servicesRouter;


// ════════════════════════════════════════
// CLUBS
// ════════════════════════════════════════
const clubsRouter = express.Router();

clubsRouter.get('/', asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {};
  if (category) filter.category = category;
  const clubs = await Club.find(filter).populate('leader', 'name').sort('name');
  res.json({ success: true, data: clubs });
}));

clubsRouter.post('/', protect, asyncHandler(async (req, res) => {
  const club = await Club.create({ ...req.body, leader: req.user._id, members: [req.user._id] });
  res.status(201).json({ success: true, data: club });
}));

clubsRouter.post('/:id/join', protect, asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id);
  if (!club) return res.status(404).json({ success: false, message: 'Klub topilmadi.' });
  if (!club.isOpen) return res.status(400).json({ success: false, message: 'Klub yopiq.' });
  if (club.members.length >= club.maxMembers) return res.status(400).json({ success: false, message: 'Klub to\'lgan.' });

  const alreadyMember = club.members.find(id => id.toString() === req.user._id.toString());
  if (!alreadyMember) {
    club.members.push(req.user._id);
    await club.save();
  }
  res.json({ success: true, message: `"${club.name}" ga qo'shildingiz!`, data: club });
}));

clubsRouter.post('/:id/leave', protect, asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id);
  if (!club) return res.status(404).json({ success: false, message: 'Klub topilmadi.' });
  club.members = club.members.filter(id => id.toString() !== req.user._id.toString());
  await club.save();
  res.json({ success: true, message: 'Klubdan chiqdingiz.' });
}));

module.exports.clubs = clubsRouter;


// ════════════════════════════════════════
// ATTENDANCE (Smart QR Davomat)
// ════════════════════════════════════════
const crypto = require('crypto');
const attendanceRouter = express.Router();
attendanceRouter.use(protect);

// QR kod generatsiya qilish (har 10 soniyada yangilanadi)
attendanceRouter.get('/generate-qr/:scheduleId', asyncHandler(async (req, res) => {
  const timeSlot = Math.floor(Date.now() / 10000); // 10 soniyalik oynalar
  const secret = process.env.QR_SECRET || 'qr_secret_key';
  const qrHash = crypto
    .createHmac('sha256', secret)
    .update(`${req.params.scheduleId}_${timeSlot}`)
    .digest('hex');

  const expiresAt = (timeSlot + 1) * 10000;
  const remainingMs = expiresAt - Date.now();

  res.json({
    success: true,
    qrCode: qrHash,
    scheduleId: req.params.scheduleId,
    expiresIn: Math.ceil(remainingMs / 1000), // soniyada
    generatedAt: new Date().toISOString(),
  });
}));

// QR orqali davomat belgilash
attendanceRouter.post('/check-in', asyncHandler(async (req, res) => {
  const { scheduleId, qrCode, location } = req.body;
  if (!scheduleId || !qrCode) {
    return res.status(400).json({ success: false, message: 'scheduleId va qrCode majburiy.' });
  }

  // QR kodini tekshirish (joriy va oldingi 1 ta oynani qabul qilish)
  const secret = process.env.QR_SECRET || 'qr_secret_key';
  const now = Math.floor(Date.now() / 10000);
  const validHashes = [now, now - 1].map(slot =>
    crypto.createHmac('sha256', secret).update(`${scheduleId}_${slot}`).digest('hex')
  );

  if (!validHashes.includes(qrCode)) {
    return res.status(400).json({ success: false, message: 'QR kod yaroqsiz yoki muddati tugagan. Yangi QR skanerlang.' });
  }

  // Bugun allaqachon qayd etilganmi?
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const existing = await Attendance.findOne({
    studentId: req.user._id,
    scheduleId,
    date: { $gte: today, $lt: tomorrow },
  });

  if (existing) {
    return res.status(400).json({ success: false, message: 'Siz bugun allaqachon qayd etilgansiz.' });
  }

  const record = await Attendance.create({
    studentId: req.user._id,
    scheduleId,
    date: new Date(),
    status: 'present',
    qrCode,
    location: location || {},
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, message: 'Davomat muvaffaqiyatli qayd etildi! ✓', data: record });
}));

// Mening davomatim
attendanceRouter.get('/my', asyncHandler(async (req, res) => {
  const { scheduleId, month } = req.query;
  const filter = { studentId: req.user._id };
  if (scheduleId) filter.scheduleId = scheduleId;
  if (month) {
    const start = new Date(month + '-01');
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    filter.date = { $gte: start, $lt: end };
  }

  const records = await Attendance.find(filter)
    .populate('scheduleId', 'subject room startTime teacher')
    .sort('-date')
    .limit(100);

  const stats = {
    total: records.length,
    present: records.filter(r => r.status === 'present').length,
    absent: records.filter(r => r.status === 'absent').length,
    late: records.filter(r => r.status === 'late').length,
  };
  stats.percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  res.json({ success: true, stats, data: records });
}));

// Fan bo'yicha davomat statistikasi
attendanceRouter.get('/stats/:scheduleId', asyncHandler(async (req, res) => {
  const records = await Attendance.find({ scheduleId: req.params.scheduleId })
    .populate('studentId', 'name studentId faculty');
  res.json({ success: true, count: records.length, data: records });
}));

module.exports.attendance = attendanceRouter;
