// * ✅ [TALAB 1] .env dagi DATABASE_URL, JWT_SECRET va PORT ni yuklash
require("dotenv").config();

const app = require("./app");
const prisma = require("./prisma");

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("❌ .env faylida JWT_SECRET topilmadi");
    process.exit(1);
  }
  try {
    // * ✅ [TALAB 7] Server ishga tushishida SQLite ulanishini tekshirish
    await prisma.$connect();
    console.log("✅ SQLite bazasiga ulandi");
  } catch (err) {
    console.error("❌ Bazaga ulanib bo'lmadi. 'npm run setup' ni ishga tushirdingizmi?\n", err.message);
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`🚀 Server: http://localhost:${PORT}  (API: /api/health)`));
}

start();

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
