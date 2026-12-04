import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";
import DataTable from "../components/DataTable.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import StatutFilter from "../components/StatutFilter.jsx";
import { aujourdhui, formatDate } from "../utils/date.js";
import { aplatir, formatRetour } from "../utils/reservation.js";

function peutAnnuler(r) {
  return ["en_attente", "validee"].includes(r.statut) && r.dateDebut > aujourdhui();
}

export default function MesReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState(undefined);
  const [statut, setStatut] = useState("");
  const [reload, setReload] = useState(0);
  const [error, setError] = useState(null);
  const [aAnnuler, setAAnnuler] = useState(null);

  useEffect(() => {
    let ignore = false;
    apiFetch(`/reservations${statut ? `?statut=${statut}` : ""}`)
      .then((data) => {
        if (ignore) return;
        setReservations(data.filter((r) => r.UserId === user.id).map(aplatir));
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [statut, reload, user.id]);

  async function annuler() {
    setError(null);
    try {
      await apiFetch(`/reservations/${aAnnuler.id}/annuler`, { method: "PATCH" });
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setAAnnuler(null);
    }
  }

  const columns = [
    {
      key: "materielNom",
      title: "Matériel",
      sortable: true,
      render: (r) => <Link to={`/materiels/${r.MaterielId}`}>{r.materielNom}</Link>,
    },
    { key: "dateDebut", title: "Du", sortable: true, render: (r) => formatDate(r.dateDebut) },
    { key: "dateFin", title: "Au", sortable: true, render: (r) => formatDate(r.dateFin) },
    {
      key: "statutLabel",
      title: "Statut",
      sortable: true,
      render: (r) => (
        <span style={r.enRetard ? { color: "red", fontWeight: "bold" } : undefined}>
          {r.statutLabel}
        </span>
      ),
    },
    { key: "dateRetour", title: "Retour", render: formatRetour },
  ];

  const actions = [{ label: "Annuler", onClick: setAAnnuler, show: peutAnnuler }];

  return (
    <div>
      <h1>Mes réservations</h1>

      <StatutFilter value={statut} onChange={setStatut} />

      {error && <p style={{ color: "red" }}>{error}</p>}

      <DataTable
        columns={columns}
        rows={reservations}
        actions={actions}
        emptyMessage="Aucune réservation"
        style={{ margin: "0 auto" }}
      />

      <ConfirmModal
        open={aAnnuler !== null}
        title="Annuler la réservation"
        message={
          aAnnuler &&
          `Annuler la réservation de ${aAnnuler.materielNom} du ${formatDate(aAnnuler.dateDebut)} au ${formatDate(aAnnuler.dateFin)} ?`
        }
        confirmLabel="Annuler la réservation"
        cancelLabel="Garder"
        danger
        onConfirm={annuler}
        onCancel={() => setAAnnuler(null)}
      />
    </div>
  );
}