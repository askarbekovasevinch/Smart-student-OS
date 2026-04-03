# Talaba+ — Student Platform

Toshkent universiteti talabalari uchun to'liq boshqaruv tizimi.

---

## 🗂 Loyiha tuzilmasi

```
talaba-plus/
├── backend/
│   ├── server.js              ← Express + Socket.io server
│   ├── package.json
│   ├── .env.example
│   ├── models/
│   │   ├── User.js            ← Foydalanuvchi modeli (bcrypt)
│   │   ├── Schedule.js        ← Dars jadvali modeli
│   │   ├── Book.js            ← Kitob + borrowings modeli
│   │   ├── Problem.js         ← Muammolar + comments
│   │   ├── Idea.js            ← G'oyalar + comments
│   │   └── Other.js           ← Staff, Service, Club, Attendance, ChatMsg
│   ├── middleware/
│   │   ├── auth.js            ← JWT protect, adminOnly, optionalAuth
│   │   └── errorHandler.js    ← Global xato handler, asyncHandler
│   ├── routes/
│   │   ├── auth.js            ← Register, login, me, profile, change-password
│   │   ├── schedule.js        ← CRUD + today endpoint
│   │   ├── library.js         ← Kitoblar + bron + qaytarish
│   │   ├── problems.js        ← CRUD + upvote + comment + status
│   │   └── features.js        ← Ideas, Staff, Services, Clubs, Attendance
│   └── config/
│       └── seed.js            ← Demo ma'lumotlar yuklash
│
└── frontend/
    └── index.html             ← To'liq SPA (landing + 11 sahifa)
```

---

## 🚀 Ishga tushirish

### Backend

```bash
cd backend
npm install
cp .env.example .env
# .env ni tahrirlang (MONGODB_URI, JWT_SECRET, QR_SECRET)
npm run seed        # Demo ma'lumotlarni yuklash
npm run dev         # nodemon bilan ishga tushirish
```

### Frontend

```bash
# index.html ni brauzerda oching (Live Server yoki to'g'ridan)
# yoki:
cd frontend && npx serve .
```

---

## 🔑 Demo hisob ma'lumotlari

| Rol | Email | Parol |
|-----|-------|-------|
| Admin | admin@tatu.uz | admin123 |
| Talaba | ali@tatu.uz | password123 |

> **Muhim:** API ulanmasa ham frontend demo rejimda ishlaydi!

---

## 📡 API Endpointlar

### Auth
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| POST | /api/auth/register | Ro'yxatdan o'tish |
| POST | /api/auth/login | Kirish → JWT token |
| GET | /api/auth/me | Joriy foydalanuvchi |
| PUT | /api/auth/profile | Profil yangilash |
| PUT | /api/auth/change-password | Parol o'zgartirish |

### Jadval
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/schedule | Foydalanuvchi jadvali |
| GET | /api/schedule/today | Bugungi darslar |
| POST | /api/schedule | Yangi dars qo'shish |
| PUT | /api/schedule/:id | Darsni yangilash |
| DELETE | /api/schedule/:id | Darsni o'chirish |

### Kutubxona
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/library | Kitoblar (qidiruv, filter) |
| GET | /api/library/:id | Bitta kitob |
| POST | /api/library/borrow/:id | Kitob bron qilish |
| POST | /api/library/return/:id | Kitob qaytarish |
| POST | /api/library | Admin: yangi kitob |

### Muammolar
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/problems | Barcha muammolar |
| POST | /api/problems | Yangi muammo |
| POST | /api/problems/:id/upvote | Ovoz berish/olish |
| POST | /api/problems/:id/comment | Izoh qo'shish |
| PUT | /api/problems/:id/status | Admin: status o'zgartirish |
| DELETE | /api/problems/:id | Muammo o'chirish |

### G'oyalar
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/ideas | Barcha g'oyalar |
| POST | /api/ideas | Yangi g'oya |
| POST | /api/ideas/:id/upvote | Ovoz berish |
| POST | /api/ideas/:id/comment | Izoh |
| PUT | /api/ideas/:id/status | Admin: status |

### Xodimlar
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/staff | Xodimlar (qidiruv) |
| POST | /api/staff | Admin: qo'shish |
| PUT | /api/staff/:id | Admin: tahrirlash |
| DELETE | /api/staff/:id | Admin: o'chirish |

### Xizmatlar
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/services | Faol e'lonlar |
| POST | /api/services | E'lon joylash |
| PUT | /api/services/:id | E'lonni tahrirlash |
| DELETE | /api/services/:id | O'chirish |

### Klublar
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/clubs | Barcha klublar |
| POST | /api/clubs | Yangi klub |
| POST | /api/clubs/:id/join | Klubga qo'shilish |
| POST | /api/clubs/:id/leave | Klubdan chiqish |

### Davomat (Smart QR)
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | /api/attendance/generate-qr/:scheduleId | Dinamik QR (10s) |
| POST | /api/attendance/check-in | Davomat belgilash |
| GET | /api/attendance/my | Mening davomat tarixi |
| GET | /api/attendance/stats/:scheduleId | Fan statistikasi |

---

## 🔌 Socket.io Events

### Client → Server
| Event | Payload | Tavsif |
|-------|---------|--------|
| `join_random` | `{name, faculty}` | Random Chat ga qo'shilish |
| `send_message` | `{roomId, message}` | Xabar yuborish |
| `leave_chat` | `{roomId}` | Suhbatdan chiqish |
| `typing` | `{roomId, isTyping}` | Yozish indikatori |
| `cancel_wait` | — | Kutishni bekor qilish |

### Server → Client
| Event | Payload | Tavsif |
|-------|---------|--------|
| `waiting` | — | Navbatda kutilmoqda |
| `matched` | `{roomId, partner}` | Suhbatdosh topildi |
| `receive_message` | `{id, message, senderId, time}` | Yangi xabar |
| `partner_typing` | `{isTyping}` | Suhbatdosh yozmoqda |
| `partner_disconnected` | `{message}` | Suhbatdosh ketdi |
| `system_message` | `{text, time}` | Tizim xabari |

---

## 🛡 QR Davomat Mexanizmi

```
1. O'qituvchi sahifasida scheduleId uchun QR generatsiya qilinadi
2. Har 10 soniyada yangi HMAC-SHA256 hash hosil bo'ladi:
   hash = HMAC-SHA256(secret, scheduleId + "_" + timeSlot)
3. Talaba QR ni skanerlaydi va /api/attendance/check-in ga yuboradi
4. Server joriy va oldingi time slot uchun hash ni tekshiradi
5. Faqat bugungi uchun bir marta qayd etiladi (duplicate prevention)
```

---

## 🛠 Tech Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.io, JWT, bcryptjs
- **Frontend:** Vanilla HTML/CSS/JS (bitta fayl, demo rejim bor)
- **Real-time:** Socket.io WebSockets
- **Auth:** JWT Bearer Token
- **QR Security:** HMAC-SHA256 + 10s sliding window

---

## 📝 Muhim Eslatmalar

1. `QR_SECRET` ni production da o'zgartiring
2. `JWT_SECRET` ni production da kuchli qiling
3. MongoDB Atlas yoki local MongoDB kerak
4. CORS `CLIENT_URL` ni to'g'ri sozlang
5. Frontend `API = 'http://localhost:5000/api'` ni o'zgartiring
