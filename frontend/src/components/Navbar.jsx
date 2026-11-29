import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const style = { display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" };

  return (
    <nav>
      <div style={style}>
        <Link to="/">Accueil</Link>
        <Link to="/catalogue">Catalogue</Link>

        {user && (
          <>
            <Link to="/mes-reservations">Mes réservations</Link>
            <Link to="/mes-incidents">Mes incidents</Link>
          </>
        )}

        {user ? (
          <>
            <span>Bonjour {user.nom}</span>
            <button onClick={handleLogout}>Déconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </>
        )}
      </div>

      {user?.role === "admin" && (
        <div style={style}>
          <strong>Admin :</strong>
          <Link to="/admin/utilisateurs">Utilisateurs</Link>
          <Link to="/admin/categories">Catégories</Link>
          <Link to="/admin/materiels">Matériels</Link>
          <Link to="/admin/reservations">Réservations</Link>
          <Link to="/admin/incidents">Incidents</Link>
        </div>
      )}
    </nav>
  );
}