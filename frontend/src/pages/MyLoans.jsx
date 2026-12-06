import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

const fmt = (d) => new Date(d).toLocaleDateString("uz-UZ");

// * ✅ [TALAB 9] HIMOYALANGAN SAHIFA: foydalanuvchining o'z ijaralari (GET /api/loans/my, token talab qilinadi)
export default function MyLoans() {
  const [loans, setLoans] = useState(null);
  const [error, setError] = useState("");
  const load = () => api("/loans/my").then(setLoans).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const giveBack = async (id) => {
    try { await api(`/loans/${id}/return`, { method: "PATCH" }); load(); }
    catch (e) { setError(e.message); }
  };

  if (!loans && !error) return <p className="muted center">Yuklanmoqda...</p>;
  return (
    <div className="card">
      <h2>Mening kitoblarim</h2>
      {error && <div className="alert alert-error">{error}</div>}
      {loans?.length === 0 && <p className="muted">Siz hali kitob olmagansiz. <Link to="/">Kitoblarni ko'rish</Link></p>}
      {loans?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Kitob</th><th>Olingan</th><th>Qaytarish muddati</th><th>Holati</th><th></th></tr></thead>
            <tbody>
              {loans.map((l) => {
                const overdue = !l.returnedAt && new Date(l.dueDate) < new Date();
                return (
                  <tr key={l.id}>
                    <td><Link to={`/books/${l.book.id}`}>{l.book.title}</Link><br /><small className="muted">{l.book.author.name}</small></td>
                    <td>{fmt(l.borrowedAt)}</td>
                    <td>{fmt(l.dueDate)}</td>
                    <td>{l.returnedAt ? <span className="badge ok-b">Qaytarilgan {fmt(l.returnedAt)}</span> : overdue ? <span className="badge bad-b">Muddati o'tgan</span> : <span className="badge warn-b">O'qilmoqda</span>}</td>
                    <td>{!l.returnedAt && <button className="btn btn-sm" onClick={() => giveBack(l.id)}>Qaytarish</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
