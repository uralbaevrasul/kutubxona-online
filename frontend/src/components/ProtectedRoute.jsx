import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

// * ✅ [TALAB 9] Himoyalangan sahifa: kirmagan -> /login, roli mos kelmasa -> 403 xabari
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="muted center">Yuklanmoqda...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="card center">
        <h2>403 — Ruxsat yo'q</h2>
        <p className="muted">Bu sahifa uchun sizning rolingiz ({user.role}) yetarli emas.</p>
      </div>
    );
  }
  return children;
}
