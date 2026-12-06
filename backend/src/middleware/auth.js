const jwt = require("jsonwebtoken");
const prisma = require("../prisma");

// * ✅ [TALAB 9] JWT token yaratish
function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
  );
}

// * ✅ [TALAB 9] Autentifikatsiya: "Authorization: Bearer <token>" sarlavhasini tekshiradi
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ error: "Tizimga kirish talab qilinadi (token yo'q)" });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Foydalanuvchi hali bazada borligini va roli o'zgarmaganini tekshiramiz
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) return res.status(401).json({ error: "Foydalanuvchi topilmadi" });
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token muddati tugagan, qayta kiring" });
    }
    return res.status(401).json({ error: "Yaroqsiz token" });
  }
}

// * ✅ [TALAB 9] Avtorizatsiya: foydalanuvchi roli bo'yicha ruxsat (masalan requireRole("ADMIN", "LIBRARIAN"))
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Tizimga kirish talab qilinadi" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Bu amal uchun huquqingiz yetarli emas" });
    }
    next();
  };
}

module.exports = { signToken, authenticate, requireRole };
