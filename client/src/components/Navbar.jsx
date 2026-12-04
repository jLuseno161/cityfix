import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="flex items-center justify-between bg-slate-900 px-6 py-3 text-white">
      <Link to="/" className="text-lg font-bold">CityFix</Link>
      <div className="flex items-center gap-4 text-sm">
        {user ? (
          <>
            <Link to="/new">Report an issue</Link>
            {user.role === "ADMIN" && <Link to="/admin">Admin</Link>}
            <span className="text-slate-300">{user.name}</span>
            <button onClick={() => { logout(); navigate("/"); }} className="rounded bg-slate-700 px-3 py-1">Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="rounded bg-teal-600 px-3 py-1">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}