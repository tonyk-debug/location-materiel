import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";
import DataTable from "../components/DataTable.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import FormBuilder from "../components/FormBuilder.jsx";
import StatutFilter from "../components/StatutFilter.jsx";
import { aujourdhui, formatDate } from "../utils/date.js";
import { aplatir, formatRetour, STATUT_LABELS } from "../utils/reservation.js";

const TRANSITIONS = [
  { depuis: "en_attente", vers: "validee", label: "Valider", danger: false },
  { depuis: "en_attente", vers: "refusee", label: "Refuser", danger: true },
  { depuis: "validee", vers: "en_cours", label: "Remettre au client", danger: false },
];

const RETOUR_FIELDS = [
  { name: "dateRetour", label: "Date de retour", type: "date", required: true },
  { name: "commentaireRetour", label: "Commentaire (état du matériel...)", type: "textarea" },
];

export default function AdminReservations() {
  const [reservations, setReservations] = useState(undefined);
  const [statut, setStatut] = useState("");
  const [reload, setReload] = useState(0);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [retour, setRetour] = useState(null);

  useEffect(() => {
    let ignore = false;
    apiFetch(`/reservations${statut ? `?statut=${statut}` : ""}`)
      .then((data) => {
        if (!ignore) setReservations(data.map(aplatir));
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [statut, reload]);

  async function patchStatut(reservation, body) {
    await apiFetch(`/reservations/${reservation.id}/statut`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    setReload((r) => r + 1);
  }

  async function confirmer() {
    const { reservation, transition } = confirmation;
    setError(null);
    setMessage(null);
    try {
      await patchStatut(reservation, { statut: transition.vers });
      setMessage(`Réservation de ${reservation.clientNom} : ${STATUT_LABELS[transition.vers]}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmation(null);
    }
  }

  async function enregistrerRetour(values) {
    await patchStatut(retour, { statut: "rendue", ...values });
    setMessage(`Retour de ${retour.materielNom} enregistré`);
    setRetour(null);
  }

  const columns = [
    { key: "clientNom", title: "Client", sortable: true },
    { key: "materielNom", title: "Matériel", sortable: true },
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

  const actions = [
    ...TRANSITIONS.map((t) => ({
      label: t.label,
      show: (r) => r.statut === t.depuis,
      onClick: (r) => setConfirmation({ reservation: r, transition: t }),
    })),
    {
      label: "Enregistrer le retour",
      show: (r) => r.statut === "en_cours",
      onClick: (r) => {
        setMessage(null);
        setRetour(r);
      },
    },
  ];

  return (
    <div>
      <h1>Réservations</h1>

      <StatutFilter value={statut} onChange={setStatut} />

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <DataTable
        columns={columns}
        rows={reservations}
        actions={actions}
        emptyMessage="Aucune réservation"
        style={{ margin: "0 auto" }}
      />

      {retour && (
        <div>
          <h2>
            Retour : {retour.materielNom} ({retour.clientNom})
          </h2>
          <FormBuilder
            key={retour.id}
            fields={RETOUR_FIELDS}
            initialValues={{ dateRetour: aujourdhui() }}
            onSubmit={enregistrerRetour}
            submitLabel="Enregistrer le retour"
          />
          <button type="button" onClick={() => setRetour(null)}>
            Fermer
          </button>
        </div>
      )}

      <ConfirmModal
        open={confirmation !== null}
        title={confirmation?.transition.label}
        message={
          confirmation &&
          `${confirmation.transition.label} la réservation de ${confirmation.reservation.clientNom} (${confirmation.reservation.materielNom}, du ${formatDate(confirmation.reservation.dateDebut)} au ${formatDate(confirmation.reservation.dateFin)}) ?`
        }
        confirmLabel={confirmation?.transition.label}
        danger={confirmation?.transition.danger}
        onConfirm={confirmer}
        onCancel={() => setConfirmation(null)}
      />
    </div>
  );
}