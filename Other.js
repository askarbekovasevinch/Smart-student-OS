const mongoose = require('mongoose');

// ─── Staff ────────────────────────────────────────────────────────────────────
const staffSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Ism majburiy'], trim: true },
  position:    { type: String, required: [true, 'Lavozim majburiy'] },
  department:  { type: String, default: '' },
  phone:       { type: String, default: '' },
  email:       { type: String, default: '' },
  photo:       { type: String, default: '' },
  workingHours:{ type: String, default: 'Du-Ju: 9:00-18:00' },
  room:        { type: String, default: '' },
  bio:         { type: String, default: '' },
  order:       { type: Number, default: 0 }, // Ko'rsatish tartib
}, { timestamps: true });

const Staff = mongoose.model('Staff', staffSchema);


// ─── Service ──────────────────────────────────────────────────────────────────
const serviceSchema = new mongoose.Schema({
  title:       { type: String, required: [true, 'Sarlavha majburiy'], trim: true },
  description: { type: String, default: '' },
  category:    { type: String, enum: ['rental', 'job', 'tutoring', 'sale', 'other'], default: 'other' },
  price:       { type: Number, default: 0 },
  priceType:   { type: String, enum: ['fixed', 'per_hour', 'negotiable'], default: 'fixed' },
  contact:     { type: String, required: [true, 'Aloqa majburiy'] },
  author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isActive:    { type: Boolean, default: true },
  location:    { type: String, default: '' },
  images:      [{ type: String }],
  views:       { type: Number, default: 0 },
}, { timestamps: true });

serviceSchema.index({ category: 1, isActive: 1, createdAt: -1 });
const Service = mongoose.model('Service', serviceSchema);


// ─── Club ─────────────────────────────────────────────────────────────────────
const clubSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Klub nomi majburiy'], trim: true },
  description: { type: String, default: '' },
  category:    { type: String, enum: ['sport', 'academic', 'art', 'tech', 'culture', 'other'], default: 'other' },
  leader:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  members:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  meetingTime: { type: String, default: '' },
  location:    { type: String, default: '' },
  photo:       { type: String, default: '' },
  maxMembers:  { type: Number, default: 50 },
  isOpen:      { type: Boolean, default: true },
  contact:     { type: String, default: '' },
  achievements:[{ type: String }],
}, { timestamps: true });

const Club = mongoose.model('Club', clubSchema);


// ─── Attendance ───────────────────────────────────────────────────────────────
const attendanceSchema = new mongoose.Schema({
  studentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule', required: true },
  date:       { type: Date, required: true },
  status:     { type: String, enum: ['present', 'absent', 'late', 'excused'], default: 'present' },
  checkedAt:  { type: Date, default: Date.now },
  qrCode:     { type: String },
  location:   {
    lat: { type: Number },
    lng: { type: Number },
    accuracy: { type: Number },
  },
  ipAddress:  { type: String },
}, { timestamps: true });

attendanceSchema.index({ studentId: 1, scheduleId: 1, date: 1 }, { unique: true });
const Attendance = mongoose.model('Attendance', attendanceSchema);


// ─── Chat Message ─────────────────────────────────────────────────────────────
const chatMsgSchema = new mongoose.Schema({
  roomId:    { type: String, required: true, index: true },
  sender:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  senderName:{ type: String, default: 'Anonim' },
  message:   { type: String, required: true },
  type:      { type: String, enum: ['text', 'image', 'system'], default: 'text' },
}, { timestamps: true });

const ChatMsg = mongoose.model('ChatMsg', chatMsgSchema);


module.exports = { Staff, Service, Club, Attendance, ChatMsg };
