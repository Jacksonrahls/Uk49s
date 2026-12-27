import { NavLink, useNavigate } from "react-router-dom";
import { clearToken } from "../api";

export default function AdminNav() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate("/admin/login");
  }

  return (
    <header className="page__header page__header--row">
      <nav className="admin-nav">
        <NavLink to="/admin" end className={({ isActive }) => (isActive ? "is-active" : "")}>
          Results &amp; WhatsApp
        </NavLink>
        <NavLink to="/admin/chat" className={({ isActive }) => (isActive ? "is-active" : "")}>
          Support Inbox
        </NavLink>
        <NavLink to="/admin/site" className={({ isActive }) => (isActive ? "is-active" : "")}>
          Site Settings
        </NavLink>
        <NavLink to="/admin/fixed-numbers" className={({ isActive }) => (isActive ? "is-active" : "")}>
          Fixed Numbers
        </NavLink>
        <NavLink to="/admin/winning-proofs" className={({ isActive }) => (isActive ? "is-active" : "")}>
          Winning Proofs
        </NavLink>
        <NavLink to="/admin/testimonials" className={({ isActive }) => (isActive ? "is-active" : "")}>
          Testimonials
        </NavLink>
      </nav>
      <button className="secondary" onClick={handleLogout}>
        Log out
      </button>
    </header>
  );
}
