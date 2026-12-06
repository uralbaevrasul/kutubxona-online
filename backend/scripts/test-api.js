// * ✅ [TALAB 7] API va bazaga ulanishni avtomatik tekshirish. Ishlatish: serverni yoqing (npm run dev), keyin boshqa terminalda: npm run test:api
const BASE = process.env.API_URL || "http://localhost:5000/api";
let passed = 0;
let failed = 0;

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* bo'sh javob */ }
  return { status: res.status, data };
}

function check(name, condition, extra = "") {
  if (condition) { passed++; console.log(`  ✅ ${name}`); }
  else { failed++; console.log(`  ❌ ${name} ${extra}`); }
}

(async () => {
  console.log("\n— 1. Ulanish (health) —");
  let r = await call("GET", "/health");
  check("SQLite ulangan", r.status === 200 && r.data.status === "ok");
  check("Baza bo'sh emas (seed kiritilgan)", r.data?.counts?.books > 0, JSON.stringify(r.data?.counts));

  console.log("\n— 2. Kitoblar ro'yxati va qidiruv —");
  r = await call("GET", "/books");
  check("Kitoblar ro'yxati keladi", r.status === 200 && r.data.data.length > 0);
  r = await call("GET", "/books?search=qodiriy");
  check("Muallif bo'yicha qidiruv ('qodiriy')", r.data.total >= 2);
  r = await call("GET", "/books?search=clean");
  check("Nomi bo'yicha qidiruv ('clean')", r.data.total === 1);
  r = await call("GET", "/books?search=zzzxxxyyy");
  check("Topilmagan qidiruv bo'sh natija qaytaradi", r.status === 200 && r.data.total === 0 && r.data.data.length === 0);

  console.log("\n— 3. Autentifikatsiya —");
  r = await call("POST", "/auth/login", { email: "ali@mail.uz", password: "xato" });
  check("Noto'g'ri parol -> 401", r.status === 401);
  r = await call("POST", "/auth/login", { email: "ali@mail.uz", password: "User1234!" });
  check("To'g'ri login -> token", r.status === 200 && !!r.data.token);
  const userToken = r.data.token;
  r = await call("POST", "/auth/login", { email: "admin@kutubxona.uz", password: "Admin123!" });
  const adminToken = r.data.token;
  check("Admin login", !!adminToken);

  const email = `test${Date.now()}@mail.uz`;
  r = await call("POST", "/auth/register", { name: "Test User", email, password: "test1234" });
  check("Ro'yxatdan o'tish -> 201 va rol USER", r.status === 201 && r.data.user.role === "USER");
  r = await call("POST", "/auth/register", { name: "Test User", email, password: "test1234" });
  check("Takroriy email -> 409", r.status === 409);

  console.log("\n— 4. Avtorizatsiya (rollar) —");
  r = await call("GET", "/loans/my");
  check("Tokensiz himoyalangan API -> 401", r.status === 401);
  r = await call("GET", "/loans/my", null, userToken);
  check("Token bilan o'z kitoblari -> 200", r.status === 200 && Array.isArray(r.data));
  r = await call("GET", "/admin/users", null, userToken);
  check("USER admin API'ga kira olmaydi -> 403", r.status === 403);
  r = await call("GET", "/admin/users", null, adminToken);
  check("ADMIN admin API'ga kiradi -> 200", r.status === 200 && r.data.length >= 4);
  r = await call("POST", "/books", { title: "x" }, userToken);
  check("USER kitob qo'sha olmaydi -> 403", r.status === 403);

  console.log("\n— 5. Kitob olish / qaytarish —");
  r = await call("GET", "/books?search=Alkimyogar");
  const book = r.data.data[0];
  const before = book.available;
  r = await call("POST", "/loans", { bookId: book.id }, userToken);
  check("Kitob olish -> 201", r.status === 201);
  const loanId = r.data?.id;
  r = await call("POST", "/loans", { bookId: book.id }, userToken);
  check("Bir kitobni ikki marta olib bo'lmaydi -> 409", r.status === 409);
  r = await call("GET", `/books/${book.id}`);
  check("Mavjud nusxa 1 taga kamaydi", r.data.available === before - 1);
  r = await call("PATCH", `/loans/${loanId}/return`, null, userToken);
  check("Kitobni qaytarish -> 200", r.status === 200 && !!r.data.returnedAt);
  r = await call("GET", `/books/${book.id}`);
  check("Mavjud nusxa tiklandi", r.data.available === before);

  console.log(`\nNatija: ${passed} ta o'tdi, ${failed} ta xato\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error("❌ Server ishlamayapti? Avval 'npm run dev' ni ishga tushiring.\n", e.message);
  process.exit(1);
});
