// config/seed.js — Demo ma'lumotlarni bazaga yuklash
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const { Staff, Club } = require('../models/Other');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/talaba_plus';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ MongoDB ulandi');

  // Admin foydalanuvchi
  await User.deleteMany({});
  const admin = await User.create({
    name: 'Admin Talaba+',
    email: 'admin@tatu.uz',
    password: 'admin123',
    role: 'admin',
    faculty: 'Ma\'muriyat',
    year: 1,
    gpa: 5.0,
    credits: 24,
  });

  const student = await User.create({
    name: 'Ali Valiyev',
    email: 'ali@tatu.uz',
    password: 'password123',
    role: 'student',
    faculty: 'Dasturiy Injiniring',
    year: 4,
    studentId: 'TATU-2021-001',
    gpa: 4.6,
    credits: 18,
  });

  console.log('👤 Foydalanuvchilar yaratildi');

  // Kitoblar
  await Book.deleteMany({});
  await Book.insertMany([
    { title: 'Algoritmlar va Ma\'lumotlar Tuzilmasi', author: 'Thomas H. Cormen', category: 'Informatika', totalCopies: 5, language: 'Ingliz' },
    { title: 'Clean Code', author: 'Robert C. Martin', category: 'Dasturlash', totalCopies: 3, isDigital: true, language: 'Ingliz' },
    { title: 'Design Patterns', author: 'Gang of Four', category: 'Arxitektura', totalCopies: 4, language: 'Ingliz' },
    { title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', category: 'Dasturlash', totalCopies: 6, isDigital: true, language: 'Ingliz' },
    { title: 'Veб dasturlash asoslari', author: 'A. Tursunov', category: 'Veb', totalCopies: 10, language: "O'zbek" },
    { title: 'Ma\'lumotlar bazasi', author: 'M. Yusupov', category: 'Ma\'lumotlar Bazasi', totalCopies: 8, language: "O'zbek" },
    { title: 'Kiberxavfsizlik asoslari', author: 'B. Karimov', category: 'Xavfsizlik', totalCopies: 5, language: "O'zbek" },
    { title: 'Python dasturlash', author: 'E. Rahimov', category: 'Dasturlash', totalCopies: 7, isDigital: true, language: "O'zbek" },
  ]);
  console.log('📚 Kitoblar yaratildi');

  // Xodimlar
  await Staff.deleteMany({});
  await Staff.insertMany([
    { name: 'Prof. Dr. Aziz Karimov', position: 'Rektor', department: 'Rektorat', phone: '+998 71 238 64 82', email: 'rektor@tatu.uz', order: 1 },
    { name: 'Dr. Malika Toshmatova', position: 'O\'quv ishlari bo\'yicha prorektor', department: 'Prorektorat', phone: '+998 71 238 64 83', email: 'prorektor1@tatu.uz', order: 2 },
    { name: 'Sardor Xolmatov', position: 'Dekan — Dasturiy Injiniring', department: 'Dasturiy Injiniring', phone: '+998 71 238 64 90', email: 'di.dekan@tatu.uz', order: 3, room: 'A-201' },
    { name: 'Nilufar Ergasheva', position: 'Dekan — Axborot Tizimlari', department: 'Axborot Tizimlari', phone: '+998 71 238 64 91', email: 'at.dekan@tatu.uz', order: 4, room: 'B-101' },
    { name: 'Bobur Qodirov', position: 'Dekanat xodimi', department: 'Dasturiy Injiniring', phone: '+998 71 238 64 92', email: 'di.dekanat@tatu.uz', order: 5, room: 'A-202', workingHours: 'Du-Ju: 9:00-17:00' },
    { name: 'Xurshid Nazarov', position: 'Kutubxona mudiri', department: 'Kutubxona', phone: '+998 71 238 64 95', email: 'library@tatu.uz', order: 6, room: 'K-001' },
  ]);
  console.log('👔 Xodimlar yaratildi');

  // Klublar
  await Club.deleteMany({});
  await Club.insertMany([
    { name: 'AI & Robotics Club', category: 'tech', description: 'Sun\'iy intellekt va robotika loyihalari', meetingTime: 'Seshanba, 17:00', location: 'B-315', maxMembers: 30 },
    { name: 'Futbol Klubi', category: 'sport', description: 'Talabalar futbol musobaqalari', meetingTime: 'Payshanba, 16:00', location: 'Stadion', maxMembers: 22 },
    { name: 'Kitobxonlar Klubi', category: 'academic', description: 'Oylik kitob muhokamasi', meetingTime: 'Juma, 15:00', location: 'Kutubxona', maxMembers: 25 },
    { name: 'Web Dev Club', category: 'tech', description: 'Veb texnologiyalar va loyihalar', meetingTime: 'Chorshanba, 18:00', location: 'A-312', maxMembers: 40 },
    { name: 'Raqs va San\'at', category: 'art', description: 'Milliy va zamonaviy raqslar', meetingTime: 'Dushanba, 17:30', location: 'Aktoviy zal', maxMembers: 50 },
  ]);
  console.log('🏆 Klublar yaratildi');

  console.log('\n✅ Seed muvaffaqiyatli yakunlandi!');
  console.log('📧 Admin: admin@tatu.uz / admin123');
  console.log('📧 Talaba: ali@tatu.uz / password123');
  await mongoose.disconnect();
}

seed().catch(err => { console.error('❌', err); process.exit(1); });
