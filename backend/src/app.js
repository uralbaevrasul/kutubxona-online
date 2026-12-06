const express = require("express");
const cors = require("cors");
const prisma = require("./prisma");

const authRoutes = require("./routes/auth");
const bookRoutes = require("./routes/books");
const { authors, categories } = require("./routes/catalog");
const loanRoutes = require("./routes/loans");
const adminRoutes = require("./routes/admin");

const app = express();

// * ✅ [TALAB 3] React (5173-port) va backend (5000-port) o'rtasida CORS orqali aloqa
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

// * ✅ [TALAB 7] Ulanishni tekshirish: GET /api/health — SQLite bazaga so'rov yuboradi
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [users, books, authorsCount, categoriesCount, loans] = await Promise.all([
      prisma.user.count(),
      prisma.book.count(),
      prisma.author.count(),
      prisma.category.count(),
      prisma.loan.count(),
    ]);
    res.json({
      status: "ok",
      database: "SQLite connected",
      counts: { users, books, authors: authorsCount, categories: categoriesCount, loans },
    });
  } catch (err) {
    res.status(500).json({ status: "error", database: "SQLite connection failed", message: err.message });
  }
});

// * ✅ [TALAB 3] REST API marshrutlari
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/authors", authors);
app.use("/api/categories", categories);
app.use("/api/loans", loanRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", (req, res) => res.status(404).json({ error: "Bunday API manzil topilmadi" }));

// * ✅ [TALAB 7] Xatolarni markazlashgan holda qayta ishlash
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error("❌ Server xatosi:", err);
  res.status(status).json({ error: status === 500 ? "Serverda xatolik yuz berdi" : err.message });
});

module.exports = app;
