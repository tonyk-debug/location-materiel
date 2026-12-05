import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";

export default function Accueil() {
  const { user } = useAuth();
  const [status, setStatus] = useState("Chargement...");

  useEffect(() => {
    apiFetch("/health")
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("API injoignable"));
  }, []);

  return (
    <div className="accueil">
      <section className="hero">
        <h1>Louez le matériel dont vous avez besoin</h1>
        <p>
          Outillage, jardin, événementiel : consultez le catalogue, réservez en ligne et signalez un
          problème en quelques clics.
        </p>
        <div className="hero-actions">
          <Link to="/catalogue" role="button">
            Voir le catalogue
          </Link>
          {!user && (
            <Link to="/register" role="button" className="outline">
              Créer un compte
            </Link>
          )}
        </div>
      </section>

      <section className="features">
        <article>
          <span className="icone">🔍</span>
          <h3>Catalogue</h3>
          <p>Recherchez un matériel, filtrez par catégorie et consultez sa fiche.</p>
        </article>
        <article>
          <span className="icone">📅</span>
          <h3>Réservation</h3>
          <p>Choisissez vos dates, un administrateur valide votre demande.</p>
        </article>
        <article>
          <span className="icone">🛠️</span>
          <h3>Incidents</h3>
          <p>Un problème avec le matériel ? Signalez-le, il sera pris en charge.</p>
        </article>
      </section>

      <p className="api-status">État de l'API : {status}</p>
    </div>
  );
}
