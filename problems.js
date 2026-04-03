const router = require('express').Router();
const Problem = require('../models/Problem');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// @route  GET /api/problems
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const { category, status, sort = '-createdAt', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [problems, total] = await Promise.all([
    Problem.find(filter)
      .populate({ path: 'author', select: 'name faculty year', match: { _id: { $exists: true } } })
      .populate('comments.author', 'name')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Problem.countDocuments(filter),
  ]);

  // Anonim muammolarda muallifni yashirish
  const data = problems.map(p => {
    const obj = p.toObject();
    if (obj.isAnonymous) obj.author = { name: 'Anonim talaba' };
    return obj;
  });

  res.json({ success: true, total, count: data.length, data });
}));


// @route  GET /api/problems/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const problem = await Problem.findById(req.params.id)
    .populate('comments.author', 'name faculty');
  if (!problem) return res.status(404).json({ success: false, message: 'Muammo topilmadi.' });
  res.json({ success: true, data: problem });
}));


// @route  POST /api/problems
router.post('/', protect, asyncHandler(async (req, res) => {
  const { title, description, category, isAnonymous, priority } = req.body;
  if (!title || !description) {
    return res.status(400).json({ success: false, message: 'Sarlavha va tavsif majburiy.' });
  }

  const problem = await Problem.create({
    title, description, category, isAnonymous, priority,
    author: req.user._id,
  });

  await problem.populate('author', 'name faculty year');
  res.status(201).json({ success: true, data: problem });
}));


// @route  POST /api/problems/:id/upvote
router.post('/:id/upvote', protect, asyncHandler(async (req, res) => {
  const problem = await Problem.findById(req.params.id);
  if (!problem) return res.status(404).json({ success: false, message: 'Topilmadi.' });

  const idx = problem.upvotes.findIndex(id => id.toString() === req.user._id.toString());
  let action;
  if (idx > -1) {
    problem.upvotes.splice(idx, 1);
    action = 'removed';
  } else {
    problem.upvotes.push(req.user._id);
    action = 'added';
  }
  await problem.save();

  res.json({ success: true, action, votes: problem.upvotes.length });
}));


// @route  POST /api/problems/:id/comment
router.post('/:id/comment', protect, asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ success: false, message: 'Izoh bo\'sh bo\'lishi mumkin emas.' });

  const problem = await Problem.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { text: text.trim(), author: req.user._id } } },
    { new: true }
  ).populate('comments.author', 'name faculty');

  res.status(201).json({ success: true, data: problem });
}));


// @route  PUT /api/problems/:id/status  (admin)
router.put('/:id/status', protect, adminOnly, asyncHandler(async (req, res) => {
  const { status, adminReply } = req.body;
  const problem = await Problem.findByIdAndUpdate(
    req.params.id,
    { status, ...(adminReply && { adminReply }) },
    { new: true }
  );
  res.json({ success: true, data: problem });
}));


// @route  DELETE /api/problems/:id
router.delete('/:id', protect, asyncHandler(async (req, res) => {
  const problem = await Problem.findById(req.params.id);
  if (!problem) return res.status(404).json({ success: false, message: 'Topilmadi.' });

  if (problem.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Ruxsat yo\'q.' });
  }

  await problem.deleteOne();
  res.json({ success: true, message: 'O\'chirildi.' });
}));

module.exports = router;
