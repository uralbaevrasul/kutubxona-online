import { useEffect, useState } from "react";
import { api } from "../api";
import BookCard from "../components/BookCard.jsx";

// * ✅ [TALAB 6, 8] Bazadagi kitoblar API orqali olinadi va ko'rsatiladi + QIDIRUV (debounce bilan)
export default function Books() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState("title");
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ data: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/categories").then(setCategories).catch(() => {});
  }, []);

  // Foydalanuvchi yozishni to'xtatgach 400ms o'tib qidiruv yuboriladi
  useEffect(() => {
    const t = setTimeout(() => { setSearch(input.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [input]);

  // * ✅ [TALAB 8] Qidiruv so'rovi backend API ga ketadi: GET /api/books?search=...
  useEffect(() => {
    setLoading(true);
    setError("");
    api("/books", { params: { search, categoryId, onlyAvailable, sort, page, limit: 8 } })
      .then(setResult)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, categoryId, onlyAvailable, sort, page]);

  const reset = () => { setInput(""); setSearch(""); setCategoryId(""); setOnlyAvailable(false); setSort("title"); setPage(1); };

  return (
    <>
      <section className="hero">
        <h1>Kitoblar olamiga xush kelibsiz</h1>
        <p>Nomi, muallifi, ISBN yoki kategoriyasi bo'yicha qidiring</p>
        <input
          className="search-input"
          type="search"
          placeholder="🔍 Masalan: Qodiriy, Clean Code, roman..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </section>

      <section className="filters">
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
          <option value="">Barcha kategoriyalar</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c._count.books})</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="title">Nomi bo'yicha (A-Z)</option>
          <option value="year">Yangi yil bo'yicha</option>
          <option value="newest">Yangi qo'shilganlar</option>
        </select>
        <label className="check">
          <input type="checkbox" checked={onlyAvailable} onChange={(e) => { setOnlyAvailable(e.target.checked); setPage(1); }} />
          Faqat mavjudlari
        </label>
        <button className="btn btn-outline" onClick={reset}>Tozalash</button>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {!error && !loading && (
        <p className="muted result-count">
          {search ? <>“<b>{search}</b>” bo'yicha </> : null}
          <b>{result.total}</b> ta kitob topildi
        </p>
      )}

      {loading && <p className="muted center">Yuklanmoqda...</p>}

      {/* * ✅ [TALAB 8] Qidiruv natijasi topilmagan holat */}
      {!loading && !error && result.data.length === 0 && (
        <div className="card center empty">
          <div style={{ fontSize: 48 }}>🔎</div>
          <h3>Hech narsa topilmadi</h3>
          <p className="muted">{search ? `“${search}” so'rovi bo'yicha kitob mavjud emas.` : "Bu filtr bo'yicha kitob yo'q."} Boshqa so'z bilan urinib ko'ring.</p>
          <button className="btn" onClick={reset}>Barcha kitoblarni ko'rsatish</button>
        </div>
      )}

      <div className="grid">
        {!loading && result.data.map((b) => <BookCard key={b.id} book={b} />)}
      </div>

      {result.pages > 1 && (
        <div className="pagination">
          <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Oldingi</button>
          <span>{page} / {result.pages}</span>
          <button className="btn btn-outline" disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Keyingi →</button>
        </div>
      )}
    </>
  );
}
