import { Link } from "react-router-dom";

const COLORS = ["#7c3aed", "#0ea5e9", "#16a34a", "#e11d48", "#d97706", "#0d9488", "#4f46e5", "#c026d3"];

export default function BookCard({ book }) {
  const color = COLORS[book.id % COLORS.length];
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="cover" style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}>
        <span>{book.title}</span>
      </div>
      <div className="book-info">
        <h3>{book.title}</h3>
        <p className="muted">{book.author.name}</p>
        <div className="row-between">
          <span className="tag">{book.category.name}</span>
          <span className={book.available > 0 ? "ok" : "bad"}>
            {book.available > 0 ? `${book.available}/${book.totalCopies} mavjud` : "Band"}
          </span>
        </div>
      </div>
    </Link>
  );
}
