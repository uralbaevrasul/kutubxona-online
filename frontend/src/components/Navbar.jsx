import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout(); // * ✅ [TALAB 9] Tizimdan chiqish
    navigate("/login");
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">📚 Online Kutubxona</Link>
        <nav className="nav-links">
          <NavLink to="/" end>Kitoblar</NavLink>
          {user && <NavLink to="/my-loans">Mening kitoblarim</NavLink>}
          {user && ["ADMIN", "LIBRARIAN"].includes(user.role) && <NavLink to="/admin">Boshqaruv</NavLink>}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <span className="user-chip">{user.name} <small className={`role role-${user.role}`}>{user.role}</small></span>
              <button className="btn btn-outline" onClick={handleLogout}>Chiqish</button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline" to="/login">Kirish</Link>
              <Link className="btn" to="/register">Ro'yxatdan o'tish</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
