const express = require("express");
const prisma = require("../prisma");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();
const ROLES = ["USER", "LIBRARIAN", "ADMIN"];

// * ✅ [TALAB 9] Bu routerdagi hamma narsa faqat ADMIN roli uchun
router.use(authenticate, requireRole("ADMIN"));

router.get("/users", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { loans: true } } },
      orderBy: { id: "asc" },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.patch("/users/:id/role", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const role = String(req.body.role || "");
    if (!ROLES.includes(role)) return res.status(400).json({ error: "Rol noto'g'ri" });
    if (id === req.user.id) return res.status(400).json({ error: "O'z rolingizni o'zgartira olmaysiz" });
    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json(user);
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Foydalanuvchi topilmadi" });
    next(err);
  }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (id === req.user.id) return res.status(400).json({ error: "O'zingizni o'chira olmaysiz" });
    await prisma.user.delete({ where: { id } });
    res.json({ message: "Foydalanuvchi o'chirildi" });
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Foydalanuvchi topilmadi" });
    next(err);
  }
});

module.exports = router;
