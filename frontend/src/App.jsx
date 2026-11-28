import { Routes, Route, Link } from "react-router-dom";
import Accueil from "./views/Accueil.jsx";
import Login from "./views/Login.jsx";
import Register from "./views/Register.jsx";
import Catalogue from "./views/Catalogue.jsx";
import MesReservations from "./views/MesReservations.jsx";
import Admin from "./views/Admin.jsx";

export default function App() {
  return (
    <div>
      <nav>
        <Link to="/">Accueil</Link> |{" "}
        <Link to="/catalogue">Catalogue</Link> |{" "}
        <Link to="/mes-reservations">Mes réservations</Link> |{" "}
        <Link to="/admin">Admin</Link> |{" "}
        <Link to="/login">Connexion</Link> |{" "}
        <Link to="/register">Inscription</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/mes-reservations" element={<MesReservations />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
}