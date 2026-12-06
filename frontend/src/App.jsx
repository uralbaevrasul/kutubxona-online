import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Books from "./pages/Books.jsx";
import BookDetail from "./pages/BookDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MyLoans from "./pages/MyLoans.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Books />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* * ✅ [TALAB 9] Himoyalangan sahifalar: faqat tizimga kirganlar */}
          <Route path="/my-loans" element={<ProtectedRoute><MyLoans /></ProtectedRoute>} />

          {/* * ✅ [TALAB 9] Rolga qarab himoya: faqat ADMIN va LIBRARIAN */}
          <Route path="/admin" element={<ProtectedRoute roles={["ADMIN", "LIBRARIAN"]}><Admin /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">© 2026 Online Kutubxona · React + Express + Prisma + SQLite</footer>
    </>
  );
}
