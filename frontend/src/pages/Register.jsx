import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

// * ✅ [TALAB 9] Ro'yxatdan o'tish sahifasi (parol serverda bcrypt bilan xeshlanadi)
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Parollar bir xil emas");
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/", { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="card auth-card">
      <h2>Ro'yxatdan o'tish</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit} className="form">
        <label>Ism<input value={form.name} onChange={set("name")} required minLength={2} /></label>
        <label>Email<input type="email" value={form.email} onChange={set("email")} required /></label>
        <label>Parol (kamida 6 belgi)<input type="password" value={form.password} onChange={set("password")} required minLength={6} /></label>
        <label>Parolni takrorlang<input type="password" value={form.confirm} onChange={set("confirm")} required /></label>
        <button className="btn" disabled={busy}>{busy ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}</button>
      </form>
      <p className="muted">Hisobingiz bormi? <Link to="/login">Kirish</Link></p>
    </div>
  );
}
