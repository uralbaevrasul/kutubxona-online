import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div className="card center">
      <h2>404 — Sahifa topilmadi</h2>
      <Link className="btn" to="/">Bosh sahifaga qaytish</Link>
    </div>
  );
}
