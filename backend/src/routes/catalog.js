const express = require("express");
const prisma = require("../prisma");
const { authenticate, requireRole } = require("../middleware/auth");

// * ✅ [TALAB 3] Mualliflar va kategoriyalar API'si (kitoblar bilan bog'liq ma'lumotnomalar)
const authors = express.Router();
const categories = express.Router();
const STAFF = ["ADMIN", "LIBRARIAN"];

authors.get("/", async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();
    const data = await prisma.author.findMany({
      where: search ? { name: { contains: search } } : undefined,
      orderBy: { name: "asc" },
      include: { _count: { select: { books: true } } },
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

authors.post("/", authenticate, requireRole(...STAFF), async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ error: "Muallif ismi majburiy" });
    const author = await prisma.author.create({
      data: { name, country: req.body.country || null, bio: req.body.bio || null },
    });
    res.status(201).json(author);
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "Bunday muallif mavjud" });
    next(err);
  }
});

authors.delete("/:id", authenticate, requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.author.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Muallif o'chirildi" });
  } catch (err) {
    if (err.code === "P2003") return res.status(409).json({ error: "Muallifning kitoblari bor, avval kitoblarni o'chiring" });
    if (err.code === "P2025") return res.status(404).json({ error: "Muallif topilmadi" });
    next(err);
  }
});

categories.get("/", async (req, res, next) => {
  try {
    const data = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { books: true } } },
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

categories.post("/", authenticate, requireRole(...STAFF), async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ error: "Kategoriya nomi majburiy" });
    const category = await prisma.category.create({ data: { name } });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "Bunday kategoriya mavjud" });
    next(err);
  }
});

module.exports = { authors, categories };
