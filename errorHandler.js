// Topilmagan route
exports.notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route topilmadi: ${req.method} ${req.originalUrl}` });
};

// Global xato handler
exports.errorHandler = (err, req, res, next) => {
  console.error('❌ Xato:', err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server xatosi';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(e => e.message).join('. ');
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Bu ${field} allaqachon ro'yxatdan o'tgan.`;
  }

  // Mongoose cast error (noto'g'ri ID)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Noto\'g\'ri ID format.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

// Async wrapper - try/catch ni avtomatik bajarish
exports.asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
