import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { formatDate } from "../utils/date.js";
import { GRAVITES } from "../utils/incident.js";
import FormBuilder from "./FormBuilder.jsx";

const RESERVATIONS_OK = ["validee", "en_cours", "rendue"];

export default function IncidentForm({ materielId }) {
  const [reservations, setReservations] = useState(undefined);
  const [error, setError] = useState(null);
  const [ouvert, setOuvert] = useState(false);
  const [succes, setSucces] = useState(false);

  useEffect(() => {
    let ignore = false;
    apiFetch("/reservations")
      .then((data) => {
        if (ignore) return;
        setReservations(
          data.filter((r) => r.MaterielId === materielId && RESERVATIONS_OK.includes(r.statut))
        );
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [materielId]);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (reservations === undefined) return null;

  if (reservations.length === 0) {
    return (
      <div>
        <h2>Incident</h2>
        <p>Vous pourrez signaler un incident sur ce matériel une fois votre réservation validée.</p>
      </div>
    );
  }

  const fields = [
    {
      name: "reservationId",
      label: "Réservation concernée",
      type: "select",
      required: true,
      options: reservations.map((r) => ({
        value: r.id,
        label: `Du ${formatDate(r.dateDebut)} au ${formatDate(r.dateFin)}`,
      })),
    },
    {
      name: "gravite",
      label: "Gravité",
      type: "select",
      required: true,
      options: Object.entries(GRAVITES).map(([value, label]) => ({ value, label })),
    },
    { name: "description", label: "Description du problème", type: "textarea", required: true },
  ];

  async function signaler(values) {
    await apiFetch("/incidents", {
      method: "POST",
      body: JSON.stringify({
        materielId,
        reservationId: values.reservationId,
        gravite: values.gravite,
        description: values.description,
      }),
    });
    setOuvert(false);
    setSucces(true);
  }

  function ouvrir() {
    setSucces(false);
    setOuvert(true);
  }

  return (
    <div>
      <h2>Incident</h2>

      {succes && (
        <p style={{ color: "green" }}>
          Incident signalé, un administrateur va le traiter.{" "}
          <Link to="/mes-incidents">Voir mes incidents</Link>
        </p>
      )}

      {ouvert ? (
        <div>
          <FormBuilder
            fields={fields}
            initialValues={{ reservationId: reservations[0].id }}
            onSubmit={signaler}
            submitLabel="Envoyer"
          />
          <button type="button" onClick={() => setOuvert(false)}>
            Annuler
          </button>
        </div>
      ) : (
        <button type="button" onClick={ouvrir}>
          Signaler un incident
        </button>
      )}
    </div>
  );
}