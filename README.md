# 📚 Online Kutubxona — React + Express + Prisma + SQLite

Veb tizimlari amaliy ish №4. Mavzu: **Online kutubxona**.

```
kutubxona/
├── frontend/            # React (Vite) — interfeys
│   ├── src/ (pages, components, api.js, AuthContext.jsx)
│   └── package.json
├── backend/             # Node.js + Express API
│   ├── prisma/
│   │   ├── schema.prisma      # ma'lumotlar modeli (SQLite)
│   │   ├── migrations/        # jadvallarni yaratuvchi SQL
│   │   └── seed.js            # boshlang'ich ma'lumotlar
│   ├── src/ (app.js, routes/, middleware/auth.js)
│   ├── scripts/test-api.js    # API avto-test
│   ├── .env                   # DATABASE_URL, JWT_SECRET (GitHub'ga YUKLANMAYDI)
│   └── package.json
└── README.md
```

## 🚀 Ishga tushirish (VS Code terminalida)

Kerak: **Node.js 18+** (tekshirish: `node -v`).

```bash
# 1) Hamma kutubxonalarni o'rnatish (bir marta)
npm run install:all

# 2) Bazani yaratish + jadvallar + boshlang'ich ma'lumotlar (bir marta)
npm run setup

# 3) Backend (5000) va Frontend (5173) ni birga ishga tushirish
npm run dev
```

Brauzerda oching: **http://localhost:5173**

Alohida terminalda ishlatmoqchi bo'lsangiz:
`cd backend && npm run dev` va `cd frontend && npm run dev`.

> Agar `npm run setup` da migratsiya xato bersa: `cd backend && npx prisma generate && npx prisma db push && npx prisma db seed`.

### Demo hisoblar

| Rol | Email | Parol |
|---|---|---|
| ADMIN | admin@kutubxona.uz | Admin123! |
| LIBRARIAN | kutubxonachi@kutubxona.uz | Lib12345! |
| USER | ali@mail.uz | User1234! |

### Foydali buyruqlar
| Buyruq | Vazifa |
|---|---|
| `cd backend && npx prisma studio` | Bazani brauzerda ko'rish (skrinshot uchun yaxshi) |
| `npm run test:api` | API ni avtomatik sinash (server yoqilgan bo'lishi kerak) |
| `cd backend && npm run db:reset` | Bazani tozalab, qayta to'ldirish |
| Brauzerda `http://localhost:5000/api/health` | SQLite ulanishini tekshirish |

## 🗄 Ma'lumotlar bazasi tuzilmasi

```mermaid
erDiagram
    users ||--o{ loans : "oladi"
    users ||--o{ reviews : "yozadi"
    books ||--o{ loans : "beriladi"
    books ||--o{ reviews : "baholanadi"
    authors ||--o{ books : "yozgan"
    categories ||--o{ books : "tegishli"
```

| Jadval | Asosiy maydonlar | Kalitlar |
|---|---|---|
| **users** | id, name, email, password (bcrypt xesh), role (USER/LIBRARIAN/ADMIN), createdAt | PK id; UNIQUE email |
| **authors** | id, name, country, bio, createdAt | PK id; UNIQUE name |
| **categories** | id, name | PK id; UNIQUE name |
| **books** | id, title, isbn, description, year, pages, language, totalCopies, available, createdAt | PK id; **FK authorId → authors.id**; **FK categoryId → categories.id**; UNIQUE isbn |
| **loans** | id, borrowedAt, dueDate, returnedAt | PK id; **FK userId → users.id**; **FK bookId → books.id** |
| **reviews** | id, rating (1–5), comment, createdAt | PK id; **FK userId**, **FK bookId**; UNIQUE(userId, bookId) |

**Bog'lanishlar:**
- `authors 1 — N books`, `categories 1 — N books` (One-to-Many)
- `users N — M books` — `loans` oraliq jadvali orqali (Many-to-Many)
- `users N — M books` — `reviews` jadvali orqali (sharh va reyting)

## 🔌 API

| Metod | Manzil | Kirish huquqi |
|---|---|---|
| GET | `/api/health` | ochiq (bazaga ulanishni tekshiradi) |
| POST | `/api/auth/register`, `/api/auth/login` | ochiq |
| GET | `/api/auth/me` | token |
| POST | `/api/auth/logout` | token |
| GET | `/api/books?search=&categoryId=&authorId=&onlyAvailable=&sort=&page=&limit=` | ochiq (**qidiruv**) |
| GET | `/api/books/:id` | ochiq |
| POST / PUT | `/api/books`, `/api/books/:id` | ADMIN, LIBRARIAN |
| DELETE | `/api/books/:id` | faqat ADMIN |
| POST | `/api/books/:id/reviews` | token |
| GET | `/api/authors`, `/api/categories` | ochiq |
| POST | `/api/authors`, `/api/categories` | ADMIN, LIBRARIAN |
| POST | `/api/loans` (kitob olish) | token |
| GET | `/api/loans/my` | token (faqat o'zinikini) |
| PATCH | `/api/loans/:id/return` | egasi yoki xodim |
| GET | `/api/loans` | ADMIN, LIBRARIAN |
| GET/PATCH/DELETE | `/api/admin/users...` | faqat ADMIN |

## ✅ Talablar bajarilishi (kodda `// * ✅ [TALAB N]` belgisi bilan)

| № | Talab | Qayerda |
|---|---|---|
| 1 | SQLite bazasi va ulanish | `backend/prisma/schema.prisma`, `backend/.env` |
| 2 | Jadvallar, PK/FK | `backend/prisma/schema.prisma`, `migrations/` |
| 3 | Backend (Express) — React bazaga bevosita ulanmaydi | `backend/src/`, `frontend/vite.config.js`, `frontend/src/api.js` |
| 4 | Prisma ORM | `backend/src/prisma.js`, barcha `routes/` |
| 5 | Seed | `backend/prisma/seed.js` |
| 6 | Ma'lumotlarni React'da ko'rsatish | `frontend/src/pages/Books.jsx`, `BookDetail.jsx`, `MyLoans.jsx` |
| 7 | Ulanish va so'rovlarni tekshirish | `/api/health`, `backend/scripts/test-api.js`, markaziy xato ishlovchi `app.js` |
| 8 | Qidiruv (natija topilmasa ham) | `backend/src/routes/books.js`, `frontend/src/pages/Books.jsx` |
| 9 | Auth: JWT, bcrypt, rollar | `backend/src/middleware/auth.js`, `routes/auth.js`, `ProtectedRoute.jsx`, `AuthContext.jsx` |

> 💡 **Rangli izohlar uchun** VS Code'da **Better Comments** kengaytmasini o'rnating (loyiha ochilganda o'zi taklif qiladi). Shunda `// * ✅ ...` izohlar yashil rangda ko'rinadi.

## 📸 Hisobot uchun skrinshotlar ro'yxati
1. `npx prisma studio` — jadvallar va seed ma'lumotlari
2. Bosh sahifa — kitoblar ro'yxati (bazadan)
3. Qidiruv: "qodiriy" yozilgan natija
4. Qidiruv: "zzzz" — "Hech narsa topilmadi"
5. Ro'yxatdan o'tish sahifasi va muvaffaqiyatli natija
6. Kirish (login) va chiqish
7. Kirmasdan `/my-loans` ochilsa → `/login` ga yo'naltiradi
8. `ali@mail.uz` bilan `/admin` → "403 — Ruxsat yo'q"
9. `admin@kutubxona.uz` bilan `/admin` — boshqaruv paneli
10. Terminalda `npm run test:api` natijasi
11. `http://localhost:5000/api/health` javobi

## 🔒 Xavfsizlik
- Parollar **bcrypt** bilan xeshlanadi (bazada ochiq parol yo'q).
- JWT token 2 soat amal qiladi; `JWT_SECRET` `.env` da.
- `.env` va `*.db` `.gitignore` da — GitHub'ga yuklanmaydi (`backend/.env.example` namuna sifatida bor).
- Ro'yxatdan o'tganda rol doim `USER` — rolni faqat ADMIN o'zgartira oladi.
