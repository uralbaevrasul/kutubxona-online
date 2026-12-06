import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

const fmt = (d) => new Date(d).toLocaleDateString("uz-UZ");
const EMPTY = { title: "", isbn: "", year: 2024, pages: 100, totalCopies: 1, authorId: "", categoryId: "", description: "", language: "Uzbek" };

// * ✅ [TALAB 9] ROL BO'YICHA NAZORAT: sahifaga ADMIN/LIBRARIAN kiradi; foydalanuvchilarni boshqarish va kitob o'chirish faqat ADMIN
export default function Admin() {
  const { user } = useAuth();
  const isAdmin = user.role === "ADMIN";
  const [tab, setTab] = useState("books");
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [newAuthor, setNewAuthor] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const flash = (m) => { setMsg(m); setError(""); };
  const fail = (e) => { setError(e.message); setMsg(""); };

  const loadBooks = () => api("/books", { params: { limit: 50 } }).then((d) => setBooks(d.data)).catch(fail);
  const loadAuthors = () => api("/authors").then(setAuthors).catch(fail);
  const loadLoans = () => api("/loans").then(setLoans).catch(fail);
  const loadUsers = () => isAdmin && api("/admin/users").then(setUsers).catch(fail);

  useEffect(() => {
    loadBooks(); loadAuthors(); loadLoans(); loadUsers();
    api("/categories").then(setCategories).catch(fail);
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const addBook = async (e) => {
    e.preventDefault();
    try {
      await api("/books", { method: "POST", body: form });
      flash("✅ Kitob qo'shildi");
      setForm(EMPTY);
      loadBooks();
    } catch (err) { fail(err); }
  };

  const addAuthor = async () => {
    if (!newAuthor.trim()) return;
    try {
      const a = await api("/authors", { method: "POST", body: { name: newAuthor } });
      setNewAuthor(""); flash(`✅ Muallif qo'shildi: ${a.name}`); loadAuthors();
    } catch (err) { fail(err); }
  };

  const delBook = async (b) => {
    if (!confirm(`“${b.title}” kitobini o'chirasizmi?`)) return;
    try { await api(`/books/${b.id}`, { method: "DELETE" }); flash("🗑 Kitob o'chirildi"); loadBooks(); loadLoans(); }
    catch (err) { fail(err); }
  };

  const returnLoan = async (id) => {
    try { await api(`/loans/${id}/return`, { method: "PATCH" }); flash("✅ Qaytarildi"); loadLoans(); loadBooks(); }
    catch (err) { fail(err); }
  };

  const changeRole = async (u, role) => {
    try { await api(`/admin/users/${u.id}/role`, { method: "PATCH", body: { role } }); flash(`✅ ${u.name} roli: ${role}`); loadUsers(); }
    catch (err) { fail(err); }
  };

  const delUser = async (u) => {
    if (!confirm(`${u.name} ni o'chirasizmi?`)) return;
    try { await api(`/admin/users/${u.id}`, { method: "DELETE" }); flash("🗑 Foydalanuvchi o'chirildi"); loadUsers(); }
    catch (err) { fail(err); }
  };

  return (
    <>
      <h1>Boshqaruv paneli <small className={`role role-${user.role}`}>{user.role}</small></h1>
      <div className="tabs">
        <button className={tab === "books" ? "active" : ""} onClick={() => setTab("books")}>Kitoblar</button>
        <button className={tab === "loans" ? "active" : ""} onClick={() => setTab("loans")}>Ijaralar</button>
        {isAdmin && <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>Foydalanuvchilar</button>}
      </div>
      {msg && <div className="alert alert-ok">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {tab === "books" && (
        <>
          <div className="card">
            <h2>Yangi kitob qo'shish</h2>
            <form onSubmit={addBook} className="form grid-form">
              <label>Nomi<input value={form.title} onChange={set("title")} required /></label>
              <label>ISBN<input value={form.isbn} onChange={set("isbn")} required /></label>
              <label>Muallif
                <select value={form.authorId} onChange={set("authorId")} required>
                  <option value="">Tanlang...</option>
                  {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </label>
              <label>Kategoriya
                <select value={form.categoryId} onChange={set("categoryId")} required>
                  <option value="">Tanlang...</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label>Yil<input type="number" value={form.year} onChange={set("year")} required /></label>
              <label>Sahifalar<input type="number" value={form.pages} onChange={set("pages")} required /></label>
              <label>Nusxalar<input type="number" min="0" value={form.totalCopies} onChange={set("totalCopies")} required /></label>
              <label>Til<input value={form.language} onChange={set("language")} /></label>
              <label className="full">Tavsif<textarea rows={2} value={form.description} onChange={set("description")} /></label>
              <button className="btn">Qo'shish</button>
            </form>
            <div className="inline-form" style={{ marginTop: 12 }}>
              <input placeholder="Yangi muallif ismi" value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} />
              <button type="button" className="btn btn-outline" onClick={addAuthor}>+ Muallif qo'shish</button>
            </div>
          </div>

          <div className="card">
            <h2>Kitoblar ({books.length})</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Nomi</th><th>Muallif</th><th>Kategoriya</th><th>Mavjud</th><th></th></tr></thead>
                <tbody>
                  {books.map((b) => (
                    <tr key={b.id}>
                      <td>{b.id}</td><td>{b.title}</td><td>{b.author.name}</td><td>{b.category.name}</td>
                      <td>{b.available}/{b.totalCopies}</td>
                      <td>{isAdmin && <button className="btn btn-sm btn-danger" onClick={() => delBook(b)}>O'chirish</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === "loans" && (
        <div className="card">
          <h2>Barcha ijaralar ({loans.length})</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Foydalanuvchi</th><th>Kitob</th><th>Olingan</th><th>Muddat</th><th>Holat</th><th></th></tr></thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id}>
                    <td>{l.user.name}<br /><small className="muted">{l.user.email}</small></td>
                    <td>{l.book.title}</td>
                    <td>{fmt(l.borrowedAt)}</td>
                    <td>{fmt(l.dueDate)}</td>
                    <td>{l.returnedAt ? <span className="badge ok-b">Qaytarilgan</span> : new Date(l.dueDate) < new Date() ? <span className="badge bad-b">Muddati o'tgan</span> : <span className="badge warn-b">Faol</span>}</td>
                    <td>{!l.returnedAt && <button className="btn btn-sm" onClick={() => returnLoan(l.id)}>Qaytarildi</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "users" && isAdmin && (
        <div className="card">
          <h2>Foydalanuvchilar ({users.length})</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Ism</th><th>Email</th><th>Rol</th><th>Ijaralar</th><th>Ro'yxatdan o'tgan</th><th></th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td>
                    <td>
                      <select value={u.role} disabled={u.id === user.id} onChange={(e) => changeRole(u, e.target.value)}>
                        <option>USER</option><option>LIBRARIAN</option><option>ADMIN</option>
                      </select>
                    </td>
                    <td>{u._count.loans}</td>
                    <td>{fmt(u.createdAt)}</td>
                    <td>{u.id !== user.id && <button className="btn btn-sm btn-danger" onClick={() => delUser(u)}>O'chirish</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
