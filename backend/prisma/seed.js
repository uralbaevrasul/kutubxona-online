// * ✅ [TALAB 5] Bazani boshlang'ich ma'lumotlar bilan to'ldirish (Prisma Seed). Ishga tushirish: npm run db:seed
// Eslatma: kitob ma'lumotlari (ISBN, sahifalar soni) o'quv maqsadidagi namunaviy qiymatlardir.
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();
const day = 24 * 60 * 60 * 1000;

async function main() {
  console.log("🌱 Seed boshlandi...");

  // Seed qayta ishga tushirilganda takrorlanmasligi uchun avval tozalaymiz (bog'liqlik tartibida)
  await prisma.review.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // ---------- 1) Foydalanuvchilar (parollar bcrypt bilan xeshlanadi) ----------
  const hash = (p) => bcrypt.hash(p, 10);
  const admin = await prisma.user.create({
    data: { name: "Administrator", email: "admin@kutubxona.uz", password: await hash("Admin123!"), role: "ADMIN" },
  });
  const librarian = await prisma.user.create({
    data: { name: "Kutubxonachi Dilnoza", email: "kutubxonachi@kutubxona.uz", password: await hash("Lib12345!"), role: "LIBRARIAN" },
  });
  const ali = await prisma.user.create({
    data: { name: "Ali Valiyev", email: "ali@mail.uz", password: await hash("User1234!"), role: "USER" },
  });
  const malika = await prisma.user.create({
    data: { name: "Malika Karimova", email: "malika@mail.uz", password: await hash("User1234!"), role: "USER" },
  });

  // ---------- 2) Kategoriyalar ----------
  const catNames = ["Roman", "Hikoya va qissa", "She'riyat", "Tarixiy asar", "Jahon adabiyoti", "Dasturlash", "Fantastika", "Bolalar adabiyoti"];
  const cat = {};
  for (const name of catNames) cat[name] = await prisma.category.create({ data: { name } });

  // ---------- 3) Mualliflar ----------
  const authorData = [
    { name: "Abdulla Qodiriy", country: "O'zbekiston", bio: "O'zbek romanchiligining asoschisi." },
    { name: "Cho'lpon", country: "O'zbekiston", bio: "Shoir, yozuvchi va dramaturg, jadid adabiyoti vakili." },
    { name: "Oybek", country: "O'zbekiston", bio: "Yozuvchi, shoir va olim." },
    { name: "O'tkir Hoshimov", country: "O'zbekiston", bio: "Xalq yozuvchisi." },
    { name: "Abdulla Qahhor", country: "O'zbekiston", bio: "O'zbek hikoyachiligining yirik namoyandasi." },
    { name: "Pirimqul Qodirov", country: "O'zbekiston", bio: "Tarixiy romanlar muallifi." },
    { name: "Alisher Navoiy", country: "O'zbekiston", bio: "Buyuk mutafakkir va shoir." },
    { name: "Tohir Malik", country: "O'zbekiston", bio: "Zamonaviy o'zbek yozuvchisi." },
    { name: "Fyodor Dostoyevskiy", country: "Rossiya", bio: "Rus yozuvchisi." },
    { name: "Lev Tolstoy", country: "Rossiya", bio: "Rus yozuvchisi." },
    { name: "George Orwell", country: "Buyuk Britaniya", bio: "Ingliz yozuvchisi va publitsist." },
    { name: "Paulo Koelo", country: "Braziliya", bio: "Braziliyalik yozuvchi." },
    { name: "Antuan de Sent-Ekzyuperi", country: "Fransiya", bio: "Fransuz yozuvchisi va uchuvchi." },
    { name: "Robert C. Martin", country: "AQSh", bio: "Dasturiy ta'minot muhandisi va muallif." },
    { name: "Douglas Crockford", country: "AQSh", bio: "JavaScript bo'yicha mutaxassis." },
  ];
  const au = {};
  for (const a of authorData) au[a.name] = await prisma.author.create({ data: a });

  // ---------- 4) Kitoblar ----------
  const bookData = [
    ["O'tgan kunlar", "978-9943-00-001-1", "Otabek va Kumushbibi sevgisi haqidagi mashhur tarixiy roman.", 1926, 400, "Abdulla Qodiriy", "Roman", 5],
    ["Mehrobdan chayon", "978-9943-00-002-8", "XIX asr Qo'qon xonligi hayotidan roman.", 1929, 350, "Abdulla Qodiriy", "Tarixiy asar", 3],
    ["Kecha va kunduz", "978-9943-00-003-5", "Jadid adabiyotining yirik asari.", 1936, 380, "Cho'lpon", "Roman", 4],
    ["Navoiy", "978-9943-00-004-2", "Alisher Navoiy hayoti haqida roman.", 1944, 520, "Oybek", "Tarixiy asar", 3],
    ["Dunyoning ishlari", "978-9943-00-005-9", "Bolalik xotiralari va hayot haqidagi qissa.", 1982, 280, "O'tkir Hoshimov", "Hikoya va qissa", 6],
    ["Sinchalak", "978-9943-00-006-6", "Abdulla Qahhorning mashhur qissasi.", 1958, 120, "Abdulla Qahhor", "Hikoya va qissa", 4],
    ["Yulduzli tunlar", "978-9943-00-007-3", "Zahiriddin Muhammad Bobur hayotiga bag'ishlangan tarixiy roman.", 1978, 460, "Pirimqul Qodirov", "Tarixiy asar", 4],
    ["Xamsa", "978-9943-00-008-0", "Navoiyning besh dostondan iborat to'plami.", 1485, 600, "Alisher Navoiy", "She'riyat", 2],
    ["Shaytanat", "978-9943-00-009-7", "Tohir Malikning ko'p jildli romani.", 1992, 550, "Tohir Malik", "Roman", 3],
    ["Jinoyat va jazo", "978-9943-00-010-3", "Dostoyevskiyning psixologik romani.", 1866, 570, "Fyodor Dostoyevskiy", "Jahon adabiyoti", 3],
    ["Urush va tinchlik", "978-9943-00-011-0", "Napoleon urushlari davri haqidagi epopeya.", 1869, 1200, "Lev Tolstoy", "Jahon adabiyoti", 2],
    ["1984", "978-9943-00-012-7", "Antiutopik roman.", 1949, 330, "George Orwell", "Fantastika", 4],
    ["Alkimyogar", "978-9943-00-013-4", "Cho'pon bola Santyagoning o'z taqdirini izlashi haqida.", 1988, 200, "Paulo Koelo", "Roman", 5],
    ["Kichik shahzoda", "978-9943-00-014-1", "Hamma yoshdagilar uchun falsafiy ertak.", 1943, 100, "Antuan de Sent-Ekzyuperi", "Bolalar adabiyoti", 5],
    ["Clean Code", "978-0-13-235088-4", "Toza kod yozish bo'yicha amaliy qo'llanma.", 2008, 464, "Robert C. Martin", "Dasturlash", 3],
    ["JavaScript: The Good Parts", "978-0-596-51774-8", "JavaScript tilining eng foydali jihatlari.", 2008, 176, "Douglas Crockford", "Dasturlash", 2],
  ];
  const books = {};
  for (const [title, isbn, description, year, pages, author, category, copies] of bookData) {
    books[title] = await prisma.book.create({
      data: {
        title, isbn, description, year, pages,
        language: au[author].country === "O'zbekiston" ? "O'zbek" : "Tarjima",
        totalCopies: copies,
        available: copies,
        authorId: au[author].id,
        categoryId: cat[category].id,
      },
    });
  }

  // ---------- 5) Ijaralar (Loan) — mavjud nusxalar soni ham mos ravishda kamaytiriladi ----------
  const loanSeed = [
    { user: ali, book: "O'tgan kunlar", borrowed: -5, returned: null },
    { user: ali, book: "Clean Code", borrowed: -20, returned: null }, // muddati o'tgan
    { user: ali, book: "Sinchalak", borrowed: -30, returned: -18 }, // qaytarilgan
    { user: malika, book: "Kichik shahzoda", borrowed: -3, returned: null },
    { user: malika, book: "1984", borrowed: -10, returned: null },
  ];
  for (const l of loanSeed) {
    const borrowedAt = new Date(Date.now() + l.borrowed * day);
    await prisma.loan.create({
      data: {
        userId: l.user.id,
        bookId: books[l.book].id,
        borrowedAt,
        dueDate: new Date(borrowedAt.getTime() + 14 * day),
        returnedAt: l.returned === null ? null : new Date(Date.now() + l.returned * day),
      },
    });
    if (l.returned === null) {
      await prisma.book.update({ where: { id: books[l.book].id }, data: { available: { decrement: 1 } } });
    }
  }

  // ---------- 6) Sharhlar ----------
  const reviewSeed = [
    [ali, "O'tgan kunlar", 5, "Eng sevimli romanlarimdan biri."],
    [malika, "O'tgan kunlar", 5, "Juda ta'sirli asar."],
    [ali, "Sinchalak", 4, "Qisqa, lekin ma'noli."],
    [malika, "Kichik shahzoda", 5, "Har yoshda qayta o'qish mumkin."],
    [ali, "Clean Code", 4, "Dasturchilar uchun foydali."],
  ];
  for (const [user, title, rating, comment] of reviewSeed) {
    await prisma.review.create({ data: { userId: user.id, bookId: books[title].id, rating, comment } });
  }

  console.log(
    `✅ Seed tugadi: users=${await prisma.user.count()}, categories=${await prisma.category.count()}, authors=${await prisma.author.count()}, books=${await prisma.book.count()}, loans=${await prisma.loan.count()}, reviews=${await prisma.review.count()}`
  );
  console.log("🔑 Admin: admin@kutubxona.uz / Admin123!   |   Foydalanuvchi: ali@mail.uz / User1234!");
}

main()
  .catch((e) => {
    console.error("❌ Seed xatosi:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
