import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

// * ✅ [TALAB 6] Bitta kitob: muallif, kategoriya (FK bog'lanishlar) va sharhlar bazadan olinadi
export default function BookDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = () => api(`/books/${id}`).then(setBook).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  const borrow = async () => {
    if (!user) return navigate("/login", { state: { from: `/books/${id}` } });
    setMsg(""); setError("");
    try {
      await api("/loans", { method: "POST", body: { bookId: Number(id) } });
      setMsg("✅ Kitob muvaffaqiyatli olindi! 14 kun ichida qaytaring.");
      load();
    } catch (e) { setError(e.message); }
  };

  const sendReview = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      await api(`/books/${id}/reviews`, { method: "POST", body: { rating, comment } });
      setComment("");
      setMsg("✅ Sharhingiz saqlandi");
      load();
    } catch (e2) { setError(e2.message); }
  };

  if (error && !book) return <div className="alert alert-error">{error} <Link to="/">← Orqaga</Link></div>;
  if (!book) return <p className="muted center">Yuklanmoqda...</p>;

  return (
    <>
      <Link to="/" className="back">← Barcha kitoblar</Link>
      <div className="card detail">
        <h1>{book.title}</h1>
        <p className="muted">Muallif: <b>{book.author.name}</b> · <span className="tag">{book.category.name}</span></p>
        <p>{book.description}</p>
        <div className="facts">
          <div><small>ISBN</small><b>{book.isbn}</b></div>
          <div><small>Yil</small><b>{book.year}</b></div>
          <div><small>Sahifalar</small><b>{book.pages}</b></div>
          <div><small>Til</small><b>{book.language}</b></div>
          <div><small>Mavjud</small><b className={book.available > 0 ? "ok" : "bad"}>{book.available}/{book.totalCopies}</b></div>
          <div><small>Reyting</small><b>{book.avgRating ? `⭐ ${book.avgRating.toFixed(1)}` : "—"}</b></div>
        </div>
        {msg && <div className="alert alert-ok">{msg}</div>}
        {error && <div className="alert alert-error">{error}</div>}
        <button className="btn" disabled={book.available < 1} onClick={borrow}>
          {book.available < 1 ? "Hozircha band" : user ? "📖 Kitobni olish" : "Olish uchun kiring"}
        </button>
      </div>

      <div className="card">
        <h2>Sharhlar ({book.reviews.length})</h2>
        {book.reviews.length === 0 && <p className="muted">Hali sharhlar yo'q.</p>}
        {book.reviews.map((r) => (
          <div key={r.id} className="review">
            <b>{r.user.name}</b> <span>{"⭐".repeat(r.rating)}</span>
            {r.comment && <p>{r.comment}</p>}
          </div>
        ))}
        {user ? (
          <form onSubmit={sendReview} className="form inline-form">
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ⭐</option>)}
            </select>
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Fikringizni yozing..." />
            <button className="btn">Yuborish</button>
          </form>
        ) : (
          <p className="muted">Sharh qoldirish uchun <Link to="/login">tizimga kiring</Link>.</p>
        )}
      </div>
    </>
  );
}
