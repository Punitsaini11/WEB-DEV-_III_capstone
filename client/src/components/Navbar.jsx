import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">🐾 PawHome</Link>
        <nav>
          <NavLink to="/">Browse Pets</NavLink>
          {user?.role === "adopter" && (<>
            <NavLink to="/favourites">Favourites</NavLink>
            <NavLink to="/my-applications">My Applications</NavLink>
          </>)}
          {user?.role === "shelter" && (<>
            <NavLink to="/shelter" end>Dashboard</NavLink>
            <NavLink to="/shelter/pets">My Pets</NavLink>
            <NavLink to="/shelter/applications">Applications</NavLink>
          </>)}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-right">
          {user ? (<>
            <span className="muted">{user.name} <span className="badge">{user.role}</span></span>
            <button className="btn btn-sm btn-outline" onClick={() => { logout(); navigate("/"); }}>Logout</button>
          </>) : (<>
            <Link className="btn btn-sm btn-outline" to="/login">Login</Link>
            <Link className="btn btn-sm" to="/register">Sign up</Link>
          </>)}
        </div>
      </div>
    </header>
  );
}
