const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// ─── Socket.io ────────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST'],
  },
});

// ─── Express Middleware ────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/schedule',   require('./routes/schedule'));
app.use('/api/library',    require('./routes/library'));
app.use('/api/problems',   require('./routes/problems'));

const { ideas, staff, services, clubs, attendance } = require('./routes/features');
app.use('/api/ideas',      ideas);
app.use('/api/staff',      staff);
app.use('/api/services',   services);
app.use('/api/clubs',      clubs);
app.use('/api/attendance', attendance);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'OK',
    time: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// 404 & error handler
const { notFound, errorHandler } = require('./middleware/errorHandler');
app.use(notFound);
app.use(errorHandler);


// ─── Socket.io: Random Chat ───────────────────────────────────────────────────
// Kutayotgan foydalanuvchilar navbati
const waitingQueue = [];
// Faol xonalar: roomId → [socketId1, socketId2]
const activeRooms = new Map();
// Socket → foydalanuvchi ma'lumotlari
const socketUsers = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 Ulandi: ${socket.id}`);

  // Foydalanuvchi ma'lumotlarini saqlash
  socket.on('set_user', (userData) => {
    socketUsers.set(socket.id, { ...userData, socketId: socket.id });
  });

  // Random Chat ga qo'shilish
  socket.on('join_random', (userData) => {
    socketUsers.set(socket.id, { ...userData, socketId: socket.id });

    // Navbatda kutayotgan bor?
    const waitingIndex = waitingQueue.findIndex(id => id !== socket.id);

    if (waitingIndex !== -1) {
      const partnerId = waitingQueue.splice(waitingIndex, 1)[0];
      const roomId = `chat_${crypto.randomBytes(6).toString('hex')}`;

      // Ikkala foydalanuvchini xonaga qo'shish
      socket.join(roomId);
      io.sockets.sockets.get(partnerId)?.join(roomId);

      activeRooms.set(roomId, [socket.id, partnerId]);

      const partnerData = socketUsers.get(partnerId);

      // Ikkala tomonga xabar yuborish
      socket.emit('matched', {
        roomId,
        partner: { name: 'Anonim Talaba', faculty: partnerData?.faculty || '' }
      });
      io.to(partnerId).emit('matched', {
        roomId,
        partner: { name: 'Anonim Talaba', faculty: userData?.faculty || '' }
      });

      // Tizim xabari
      io.to(roomId).emit('system_message', {
        text: 'Suhbat boshlandi! Salomlashing 👋',
        time: new Date().toISOString(),
      });

    } else {
      // Navbatga qo'shish
      waitingQueue.push(socket.id);
      socket.emit('waiting');
    }
  });

  // Xabar yuborish
  socket.on('send_message', ({ roomId, message }) => {
    if (!message?.trim() || !roomId) return;
    const sender = socketUsers.get(socket.id);

    io.to(roomId).emit('receive_message', {
      id: crypto.randomBytes(4).toString('hex'),
      message: message.trim(),
      senderId: socket.id,
      senderName: 'Anonim',
      time: new Date().toISOString(),
    });
  });

  // Suhbatni tugatish
  socket.on('leave_chat', ({ roomId }) => {
    io.to(roomId).emit('partner_disconnected', { message: 'Suhbatdosh ketdi.' });
    socket.leave(roomId);
    activeRooms.delete(roomId);
  });

  // Ulanish uzilganda
  socket.on('disconnect', () => {
    console.log(`❌ Uzildi: ${socket.id}`);

    // Navbatdan olib tashlash
    const qi = waitingQueue.indexOf(socket.id);
    if (qi !== -1) waitingQueue.splice(qi, 1);

    // Faol xona bo'lsa partnerni xabardor qilish
    for (const [roomId, members] of activeRooms.entries()) {
      if (members.includes(socket.id)) {
        io.to(roomId).emit('partner_disconnected', { message: 'Suhbatdosh internetdan uzildi.' });
        activeRooms.delete(roomId);
        break;
      }
    }

    socketUsers.delete(socket.id);
  });

  // Yozayapti indikatori
  socket.on('typing', ({ roomId, isTyping }) => {
    socket.to(roomId).emit('partner_typing', { isTyping });
  });
});


// ─── MongoDB & Server Start ───────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/talaba_plus';
const PORT = process.env.PORT || 5000;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB ulandi:', MONGO_URI.replace(/\/\/.*@/, '//***@'));
    server.listen(PORT, () => {
      console.log(`🚀 Server ishlamoqda: http://localhost:${PORT}`);
      console.log(`📡 Socket.io tayyor`);
      console.log(`🌍 Muhit: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB xatosi:', err.message);
    process.exit(1);
  });

// Kutilmagan xatolarni tutib olish
process.on('unhandledRejection', (err) => {
  console.error('⚠️  Unhandled Rejection:', err.message);
});
