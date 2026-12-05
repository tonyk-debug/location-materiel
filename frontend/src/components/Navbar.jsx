import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <nav className="nav-main">
        <Link to="/" className="brand">
          <span className="brand-logo">L</span>
          LocaMat
        </Link>

        <div className="nav-links">
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/catalogue">Catalogue</NavLink>
          {user && (
            <>
              <NavLink to="/mes-reservations">Mes réservations</NavLink>
              <NavLink to="/mes-incidents">Mes incidents</NavLink>
            </>
          )}
        </div>

        <div className="nav-user">
          {user ? (
            <>
              <span>Bonjour {user.nom}</span>
              <button type="button" className="outline secondary" onClick={handleLogout}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <Link to="/register" role="button">Inscription</Link>
            </>
          )}
        </div>
      </nav>

      {user?.role === "admin" && (
        <nav className="nav-admin">
          <strong>Admin</strong>
          <NavLink to="/admin/utilisateurs">Utilisateurs</NavLink>
          <NavLink to="/admin/categories">Catégories</NavLink>
          <NavLink to="/admin/materiels">Matériels</NavLink>
          <NavLink to="/admin/reservations">Réservations</NavLink>
          <NavLink to="/admin/incidents">Incidents</NavLink>
        </nav>
      )}
    </header>
  );
}
