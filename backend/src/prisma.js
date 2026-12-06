// * ✅ [TALAB 4] Prisma Client — SQLite bazasiga yagona ulanish (barcha route'lar shu obyektdan foydalanadi)
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

module.exports = prisma;
