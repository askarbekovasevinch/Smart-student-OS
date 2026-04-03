const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SECRET = process.env.JWT_SECRET || 'talaba_plus_super_secret_2024';

// Token yaratish
exports.generateToken = (userId) => {
  return jwt.sign({ id: userId }, SECRET, { expiresIn: '30d' });
};

// Foydalanuvchini tekshirish (majburiy)
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Avtorizatsiya talab qilinadi. Iltimos kiring.' });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Foydalanuvchi topilmadi.' });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token muddati tugagan. Qayta kiring.' });
    }
    return res.status(401).json({ success: false, message: 'Token yaroqsiz.' });
  }
};

// Faqat admin
exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Bu amalni faqat admin bajarishi mumkin.' });
  }
  next();
};

// Faqat admin yoki staff
exports.staffOrAdmin = (req, res, next) => {
  if (!['admin', 'staff'].includes(req.user?.role)) {
    return res.status(403).json({ success: false, message: 'Ruxsat yo\'q.' });
  }
  next();
};

// Ixtiyoriy autentifikatsiya (login bo'lsa req.user to'ldiriladi, bo'lmasa ham o'tadi)
exports.optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    try {
      const decoded = jwt.verify(token, SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch {
      // Token noto'g'ri bo'lsa ham davom etamiz
    }
  }
  next();
};
