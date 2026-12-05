import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";
import { ETATS, formatPrix } from "../utils/materiel.js";
import ReservationForm from "../components/ReservationForm.jsx";
import IncidentForm from "../components/IncidentForm.jsx";

export default function FicheMateriel() {
  const { id } = useParams();
  const { user } = useAuth();
  const [materiel, setMateriel] = useState(undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    apiFetch(`/materiels/${id}`)
      .then((data) => {
        if (ignore) return;
        setMateriel(data);
        setError(null);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (error) {
    return (
      <div>
        <p style={{ color: "red" }}>{error}</p>
        <Link to="/catalogue">Retour au catalogue</Link>
      </div>
    );
  }
  if (materiel === undefined) return <p>Chargement...</p>;
  
  const reservable = materiel.etat === "disponible";
  let reservation;
  if (!reservable) {
    reservation = <p>Ce matériel n'est pas réservable pour le moment ({ETATS[materiel.etat]}).</p>;
  } else if (!user) {
    reservation = (
      <p>
        <Link to="/login">Connectez-vous</Link> pour réserver ce matériel.
      </p>
    );
  } else {
      reservation = <ReservationForm materielId={materiel.id} />;
  }

  return (
    <div>
      <Link to="/catalogue" className="retour">
        ← Retour au catalogue
      </Link>

      <div className="fiche">
        <section>
          <p className="fiche-categorie">{materiel.Categorie?.nom}</p>
          <h1>{materiel.nom}</h1>
          <p className="fiche-prix">
            {formatPrix(materiel.prixJour)} <small>/ jour</small>
          </p>
          <p>
            <span className={`badge badge-${materiel.etat}`}>{ETATS[materiel.etat]}</span>
          </p>
          <p className="fiche-ref">Référence : {materiel.reference}</p>
          {materiel.description && <p>{materiel.description}</p>}
        </section>

        <section className="fiche-actions">
          <h2>Réservation</h2>
          {reservation}
          {user?.role === "user" && <IncidentForm materielId={materiel.id} />}
        </section>
      </div>
    </div>
  );
}
