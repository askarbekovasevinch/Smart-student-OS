const router = require('express').Router();
const Book = require('../models/Book');
const { protect, adminOnly } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// @route  GET /api/library
// @desc   Kitoblar ro'yxati (qidiruv va filter bilan)
router.get('/', asyncHandler(async (req, res) => {
  const { search, category, available, isDigital, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (search) {
    filter.$or = [
      { title: new RegExp(search, 'i') },
      { author: new RegExp(search, 'i') },
      { isbn: new RegExp(search, 'i') },
    ];
  }
  if (category) filter.category = category;
  if (isDigital !== undefined) filter.isDigital = isDigital === 'true';

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [books, total] = await Promise.all([
    Book.find(filter).skip(skip).limit(parseInt(limit)).sort({ title: 1 }),
    Book.countDocuments(filter),
  ]);

  // available filter - virtual maydon, shuning uchun JS da filtr
  const result = available !== undefined
    ? books.filter(b => available === 'true' ? b.availableCopies > 0 : b.availableCopies === 0)
    : books;

  res.json({ success: true, count: result.length, total, data: result });
}));


// @route  GET /api/library/:id
// @desc   Bitta kitob
router.get('/:id', asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id)
    .populate('borrowings.userId', 'name studentId');
  if (!book) return res.status(404).json({ success: false, message: 'Kitob topilmadi.' });
  res.json({ success: true, data: book });
}));


// @route  POST /api/library/borrow/:id
// @desc   Kitob bron qilish
router.post('/borrow/:id', protect, asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: 'Kitob topilmadi.' });

  if (book.availableCopies <= 0) {
    return res.status(400).json({ success: false, message: 'Kitob hozirda mavjud emas.' });
  }

  // Talaba allaqachon bron qilganmi?
  const alreadyBorrowed = book.borrowings.find(
    b => b.userId.toString() === req.user._id.toString() && !b.isReturned
  );
  if (alreadyBorrowed) {
    return res.status(400).json({ success: false, message: 'Siz bu kitobni allaqachon bron qilgansiz.' });
  }

  const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 kun
  book.borrowings.push({ userId: req.user._id, dueDate });
  await book.save();

  res.json({
    success: true,
    message: `"${book.title}" kitobini ${dueDate.toLocaleDateString('uz-UZ')} gacha bron qildingiz.`,
    data: book
  });
}));


// @route  POST /api/library/return/:id
// @desc   Kitobni qaytarish
router.post('/return/:id', protect, asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: 'Kitob topilmadi.' });

  const borrowing = book.borrowings.find(
    b => b.userId.toString() === req.user._id.toString() && !b.isReturned
  );
  if (!borrowing) {
    return res.status(400).json({ success: false, message: 'Siz bu kitobni olmagan ekanisiz.' });
  }

  borrowing.isReturned = true;
  borrowing.returnedAt = new Date();
  await book.save();

  res.json({ success: true, message: 'Kitob qaytarildi. Rahmat!', data: book });
}));


// @route  POST /api/library  (admin)
// @desc   Yangi kitob qo'shish
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const book = await Book.create(req.body);
  res.status(201).json({ success: true, data: book });
}));


// @route  DELETE /api/library/:id  (admin)
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await Book.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Kitob o\'chirildi.' });
}));

module.exports = router;
