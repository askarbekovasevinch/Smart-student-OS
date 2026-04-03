const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: [true, 'Ism majburiy'], trim: true },
  email:        { type: String, required: [true, 'Email majburiy'], unique: true, lowercase: true },
  password:     { type: String, required: [true, 'Parol majburiy'], minlength: 6, select: false },
  studentId:    { type: String, unique: true, sparse: true },
  university:   { type: String, default: 'TATU' },
  faculty:      { type: String, default: '' },
  year:         { type: Number, min: 1, max: 6, default: 1 },
  gpa:          { type: Number, default: 0, min: 0, max: 5 },
  credits:      { type: Number, default: 0 },
  totalCredits: { type: Number, default: 24 },
  avatar:       { type: String, default: '' },
  role:         { type: String, enum: ['student', 'admin', 'staff'], default: 'student' },
  isVerified:   { type: Boolean, default: false },
  phone:        { type: String, default: '' },
  telegram:     { type: String, default: '' },
  bio:          { type: String, default: '' },
}, { timestamps: true });

// Parolni saqlashdan oldin hash qilish
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Parolni tekshirish
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// JSON'ga o'zgartirish — parolni olib tashlash
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
