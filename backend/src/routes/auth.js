const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../prisma");
const { signToken, authenticate } = require("../middleware/auth");

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// * ✅ [TALAB 9] Ro'yxatdan o'tish: parol bcrypt bilan xeshlanadi, rol har doim USER bo'ladi
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2) return res.status(400).json({ error: "Ism kamida 2 ta belgidan iborat bo'lishi kerak" });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Email noto'g'ri formatda" });
    if (password.length < 6) return res.status(400).json({ error: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" });

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: "Bu email bilan foydalanuvchi allaqachon mavjud" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role: "USER" },
      select: { id: true, name: true, email: true, role: true },
    });
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

// * ✅ [TALAB 9] Tizimga kirish: parol xeshi solishtiriladi, muvaffaqiyatli bo'lsa JWT qaytariladi
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ error: "Email va parolni kiriting" });

    const user = await prisma.user.findUnique({ where: { email } });
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) return res.status(401).json({ error: "Email yoki parol noto'g'ri" });

    const safe = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ token: signToken(safe), user: safe });
  } catch (err) {
    next(err);
  }
});

// * ✅ [TALAB 9] Joriy foydalanuvchi (token tekshiruvi — himoyalangan endpoint)
router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

// * ✅ [TALAB 9] Tizimdan chiqish: JWT stateless bo'lgani uchun token klientda o'chiriladi
router.post("/logout", authenticate, (req, res) => {
  res.json({ message: "Tizimdan chiqildi. Tokenni klientdan o'chiring." });
});

module.exports = router;
