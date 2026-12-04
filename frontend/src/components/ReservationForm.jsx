import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { formatDate } from "../utils/date.js";
import FormBuilder from "./FormBuilder.jsx";

const FIELDS = [
  { name: "dateDebut", label: "Date de début", type: "date", required: true },
  { name: "dateFin", label: "Date de fin", type: "date", required: true },
];

export default function ReservationForm({ materielId }) {
  const [succes, setSucces] = useState(null);
  const [formKey, setFormKey] = useState(0);

  async function reserver({ dateDebut, dateFin }) {
    setSucces(null);

    if (dateFin < dateDebut) {
      throw new Error("La date de fin doit être après la date de début");
    }

    // check si disponible
    const dispo = await apiFetch(
      `/materiels/${materielId}/disponibilite?debut=${dateDebut}&fin=${dateFin}`
    );
    if (!dispo.disponible) {
      if (dispo.periodesOccupees.length === 0) {
        throw new Error("Ce matériel n'est plus disponible à la réservation");
      }
      const periodes = dispo.periodesOccupees
        .map((p) => `du ${formatDate(p.debut)} au ${formatDate(p.fin)}`)
        .join(", ");
      throw new Error(`Déjà réservé ${periodes}. Choisissez d'autres dates.`);
    }

    // Reserve
    await apiFetch("/reservations", {
      method: "POST",
      body: JSON.stringify({ materielId, dateDebut, dateFin }),
    });

    setSucces(
      `Réservation envoyée du ${formatDate(dateDebut)} au ${formatDate(dateFin)}. Elle est en attente de validation.`
    );
    setFormKey((k) => k + 1);
  }

  return (
    <div>
      {succes && (
        <p style={{ color: "green" }}>
          {succes} <Link to="/mes-reservations">Voir mes réservations</Link>
        </p>
      )}
      <FormBuilder key={formKey} fields={FIELDS} onSubmit={reserver} submitLabel="Réserver" />
    </div>
  );
}