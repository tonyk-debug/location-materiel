import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import Accueil from "./views/Accueil.jsx";
import Login from "./views/Login.jsx";
import Register from "./views/Register.jsx";
import Catalogue from "./views/Catalogue.jsx";
import FicheMateriel from "./views/FicheMateriel.jsx";
import MesReservations from "./views/MesReservations.jsx";
import MesIncidents from "./views/MesIncidents.jsx";
import Admin from "./views/Admin.jsx";
import AdminIncidents from "./views/AdminIncidents.jsx";
import AdminUsers from "./views/AdminUsers.jsx";
import AdminReservations from "./views/AdminReservations.jsx";
import AdminCategories from "./views/AdminCategories.jsx";
import AdminMateriels from "./views/AdminMateriels.jsx";

export default function App() {
  return (
    <div>
      <Navbar />

      <Routes>
        {/* Pages publiques */}
        <Route path="/" element={<Accueil />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/materiels/:id" element={<FicheMateriel />} />

        {/* Utilisateurs connectés */}
        <Route element={<ProtectedRoute />}>
          <Route path="/mes-reservations" element={<MesReservations />} />
          <Route path="/mes-incidents" element={<MesIncidents />} />

          {/* Admins seulement */}
          <Route element={<AdminRoute />}>
                      <Route path="/admin/incidents" element={<AdminIncidents />} />
            <Route path="/admin/utilisateurs" element={<AdminUsers />} />
            <Route path="/admin/reservations" element={<AdminReservations />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
                        <Route path="/admin/materiels" element={<AdminMateriels />} />
            <Route path="/admin/*" element={<Admin />} />
          </Route>

          
        </Route>
      </Routes>
    </div>
  );
}