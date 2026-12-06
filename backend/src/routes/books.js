const express = require("express");
const prisma = require("../prisma");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();
const STAFF = ["ADMIN", "LIBRARIAN"];

const bookInclude = {
  author: { select: { id: true, name: true } },
  category: { select: { id: true, name: true } },
};

// * ✅ [TALAB 8] QIDIRUV TIZIMI: GET /api/books?search=...&categoryId=...&authorId=...&onlyAvailable=true&sort=...&page=...
//   Qidiruv so'rovi SQLite bazasiga Prisma orqali yuboriladi (title, isbn, muallif, kategoriya, tavsif bo'yicha)
router.get("/", async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);

    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { isbn: { contains: search } },
        { description: { contains: search } },
        { author: { name: { contains: search } } },
        { category: { name: { contains: search } } },
      ];
    }
    if (req.query.categoryId) where.categoryId = parseInt(req.query.categoryId);
    if (req.query.authorId) where.authorId = parseInt(req.query.authorId);
    if (req.query.onlyAvailable === "true") where.available = { gt: 0 };

    const sortMap = {
      title: { title: "asc" },
      newest: { createdAt: "desc" },
      year: { year: "desc" },
    };
    const orderBy = sortMap[req.query.sort] || sortMap.title;

    const [total, data] = await Promise.all([
      prisma.book.count({ where }),
      prisma.book.findMany({
        where,
        include: bookInclude,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    // * ✅ [TALAB 8] Natija topilmasa — bo'sh massiv + total=0 qaytadi, React "topilmadi" xabarini ko'rsatadi
    res.json({ data, total, page, pages: Math.max(Math.ceil(total / limit), 1), search });
  } catch (err) {
    next(err);
  }
});

// * ✅ [TALAB 6] Bitta kitob (muallif, kategoriya, sharhlar va o'rtacha reyting bilan)
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID noto'g'ri" });

    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        ...bookInclude,
        reviews: {
          orderBy: { createdAt: "desc" },
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });

    const avgRating = book.reviews.length
      ? book.reviews.reduce((s, r) => s + r.rating, 0) / book.reviews.length
      : null;
    res.json({ ...book, avgRating });
  } catch (err) {
    next(err);
  }
});

function validateBook(body) {
  const title = String(body.title || "").trim();
  const isbn = String(body.isbn || "").trim();
  const year = parseInt(body.year);
  const pages = parseInt(body.pages);
  const totalCopies = parseInt(body.totalCopies ?? 1);
  const authorId = parseInt(body.authorId);
  const categoryId = parseInt(body.categoryId);

  if (!title) return { error: "Kitob nomi majburiy" };
  if (!isbn) return { error: "ISBN majburiy" };
  if (!(year > 0 && year <= new Date().getFullYear())) return { error: "Yil noto'g'ri" };
  if (!(pages > 0)) return { error: "Sahifalar soni noto'g'ri" };
  if (!(totalCopies >= 0)) return { error: "Nusxalar soni noto'g'ri" };
  if (Number.isNaN(authorId) || Number.isNaN(categoryId)) return { error: "Muallif va kategoriyani tanlang" };

  return {
    data: {
      title,
      isbn,
      year,
      pages,
      totalCopies,
      authorId,
      categoryId,
      description: body.description ? String(body.description) : null,
      language: body.language ? String(body.language) : "Uzbek",
    },
  };
}

// * ✅ [TALAB 9] Kitob qo'shish — faqat ADMIN yoki LIBRARIAN roli
router.post("/", authenticate, requireRole(...STAFF), async (req, res, next) => {
  try {
    const { data, error } = validateBook(req.body);
    if (error) return res.status(400).json({ error });
    const book = await prisma.book.create({
      data: { ...data, available: data.totalCopies },
      include: bookInclude,
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "Bu ISBN raqamli kitob allaqachon mavjud" });
    if (err.code === "P2003") return res.status(400).json({ error: "Muallif yoki kategoriya topilmadi" });
    next(err);
  }
});

// * ✅ [TALAB 9] Kitobni tahrirlash — ADMIN yoki LIBRARIAN
router.put("/:id", authenticate, requireRole(...STAFF), async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { data, error } = validateBook(req.body);
    if (error) return res.status(400).json({ error });

    const current = await prisma.book.findUnique({ where: { id } });
    if (!current) return res.status(404).json({ error: "Kitob topilmadi" });

    // Nusxalar sonini o'zgartirganda mavjud nusxalar ham mos ravishda o'zgaradi
    const diff = data.totalCopies - current.totalCopies;
    const available = Math.max(current.available + diff, 0);
    const book = await prisma.book.update({
      where: { id },
      data: { ...data, available },
      include: bookInclude,
    });
    res.json(book);
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "Bu ISBN raqamli kitob allaqachon mavjud" });
    next(err);
  }
});

// * ✅ [TALAB 9] Kitobni o'chirish — faqat ADMIN
router.delete("/:id", authenticate, requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.book.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Kitob o'chirildi" });
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Kitob topilmadi" });
    next(err);
  }
});

// * ✅ [TALAB 2] Sharh qoldirish (Review jadvali, User↔Book bog'lanishi). Bitta foydalanuvchi — bitta kitobga bitta sharh
router.post("/:id/reviews", authenticate, async (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id);
    const rating = parseInt(req.body.rating);
    if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: "Reyting 1 dan 5 gacha bo'lishi kerak" });

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });

    const review = await prisma.review.upsert({
      where: { userId_bookId: { userId: req.user.id, bookId } },
      update: { rating, comment: req.body.comment || null },
      create: { rating, comment: req.body.comment || null, userId: req.user.id, bookId },
      include: { user: { select: { id: true, name: true } } },
    });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
