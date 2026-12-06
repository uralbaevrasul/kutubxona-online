import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

// * ✅ [TALAB 9] Tizimga kirish sahifasi (backend /api/auth/login ga murojaat qiladi)
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      await login(email, password);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="card auth-card">
      <h2>Tizimga kirish</h2>
      {location.state?.from && <div className="alert alert-info">Bu sahifani ko'rish uchun avval tizimga kiring.</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit} className="form">
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="ali@mail.uz" /></label>
        <label>Parol<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" /></label>
        <button className="btn" disabled={busy}>{busy ? "Kirilmoqda..." : "Kirish"}</button>
      </form>
      <p className="muted">Hisobingiz yo'qmi? <Link to="/register">Ro'yxatdan o'ting</Link></p>
      <details className="demo">
        <summary>Demo hisoblar</summary>
        <ul>
          <li>Admin: <code>admin@kutubxona.uz</code> / <code>Admin123!</code></li>
          <li>Kutubxonachi: <code>kutubxonachi@kutubxona.uz</code> / <code>Lib12345!</code></li>
          <li>Foydalanuvchi: <code>ali@mail.uz</code> / <code>User1234!</code></li>
        </ul>
      </details>
    </div>
  );
}
