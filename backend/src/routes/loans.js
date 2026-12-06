const express = require("express");
const prisma = require("../prisma");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();
const LOAN_DAYS = 14;
const STAFF = ["ADMIN", "LIBRARIAN"];

const loanInclude = {
  book: { select: { id: true, title: true, author: { select: { name: true } } } },
  user: { select: { id: true, name: true, email: true } },
};

// * ✅ [TALAB 9] Barcha routelar himoyalangan (token talab qilinadi)
router.use(authenticate);

// * ✅ [TALAB 3] Kitob olish: tranzaksiya ichida nusxa kamaytiriladi va Loan yozuvi yaratiladi
router.post("/", async (req, res, next) => {
  try {
    const bookId = parseInt(req.body.bookId);
    if (Number.isNaN(bookId)) return res.status(400).json({ error: "bookId majburiy" });

    const loan = await prisma.$transaction(async (tx) => {
      const book = await tx.book.findUnique({ where: { id: bookId } });
      if (!book) throw Object.assign(new Error("Kitob topilmadi"), { status: 404 });
      if (book.available < 1) throw Object.assign(new Error("Hozircha bo'sh nusxa yo'q"), { status: 409 });

      const already = await tx.loan.findFirst({ where: { userId: req.user.id, bookId, returnedAt: null } });
      if (already) throw Object.assign(new Error("Bu kitobni allaqachon olgansiz"), { status: 409 });

      await tx.book.update({ where: { id: bookId }, data: { available: { decrement: 1 } } });
      const dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
      return tx.loan.create({
        data: { userId: req.user.id, bookId, dueDate },
        include: loanInclude,
      });
    });
    res.status(201).json(loan);
  } catch (err) {
    next(err);
  }
});

// * ✅ [TALAB 9] Foydalanuvchi faqat O'ZINING kitoblarini ko'radi
router.get("/my", async (req, res, next) => {
  try {
    const loans = await prisma.loan.findMany({
      where: { userId: req.user.id },
      include: loanInclude,
      orderBy: { borrowedAt: "desc" },
    });
    res.json(loans);
  } catch (err) {
    next(err);
  }
});

// * ✅ [TALAB 9] Barcha ijaralarni faqat ADMIN / LIBRARIAN ko'ra oladi
router.get("/", requireRole(...STAFF), async (req, res, next) => {
  try {
    const loans = await prisma.loan.findMany({ include: loanInclude, orderBy: { borrowedAt: "desc" } });
    res.json(loans);
  } catch (err) {
    next(err);
  }
});

// * ✅ [TALAB 3] Kitobni qaytarish: egasi yoki xodim qaytara oladi
router.patch("/:id/return", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findUnique({ where: { id } });
      if (!loan) throw Object.assign(new Error("Yozuv topilmadi"), { status: 404 });
      if (loan.userId !== req.user.id && !STAFF.includes(req.user.role)) {
        throw Object.assign(new Error("Bu yozuv sizga tegishli emas"), { status: 403 });
      }
      if (loan.returnedAt) throw Object.assign(new Error("Kitob allaqachon qaytarilgan"), { status: 409 });

      await tx.book.update({ where: { id: loan.bookId }, data: { available: { increment: 1 } } });
      return tx.loan.update({ where: { id }, data: { returnedAt: new Date() }, include: loanInclude });
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
