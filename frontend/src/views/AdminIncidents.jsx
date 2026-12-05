import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import DataTable from "../components/DataTable.jsx";
import { ETATS } from "../utils/materiel.js";
import { GRAVITES, STATUTS_INCIDENT } from "../utils/incident.js";

export default function AdminIncidents() {
  const [incidents, setIncidents] = useState(undefined);
  const [statut, setStatut] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams();
    if (statut) params.set("statut", statut);
    let ignore = false;
    apiFetch(`/incidents?${params}`)
      .then((data) => {
        if (!ignore) setIncidents(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [statut, reload]);

  async function modifier(incident, body, texte) {
    setError(null);
    setMessage(null);
    try {
      const maj = await apiFetch(`/incidents/${incident.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      setMessage(`${texte}. ${maj.Materiel.nom} : ${ETATS[maj.Materiel.etat]}`);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const columns = [
    {
      key: "createdAt",
      title: "Date",
      sortable: true,
      render: (i) => new Date(i.createdAt).toLocaleDateString("fr-FR"),
    },
    {
      key: "materiel",
      title: "Matériel",
      render: (i) => <Link to={`/materiels/${i.Materiel.id}`}>{i.Materiel.nom}</Link>,
    },
    { key: "etatMateriel", title: "État du matériel", render: (i) => <span className={`badge badge-${i.Materiel.etat}`}>{ETATS[i.Materiel.etat]}</span> },
    { key: "client", title: "Signalé par", render: (i) => i.User.nom },
    { key: "gravite", title: "Gravité", sortable: true, render: (i) => <span className={`badge badge-${i.gravite}`}>{GRAVITES[i.gravite]}</span> },
    { key: "description", title: "Description" },
    { key: "statut", title: "Statut", sortable: true, render: (i) => <span className={`badge badge-${i.statut}`}>{STATUTS_INCIDENT[i.statut]}</span> },
  ];

  const actions = [
    {
      label: "Prendre en charge",
      show: (i) => i.statut === "ouvert",
      onClick: (i) => modifier(i, { statut: "en_cours" }, "Incident pris en charge"),
    },
    {
      label: "Résoudre",
      show: (i) => i.statut !== "resolu",
      onClick: (i) => modifier(i, { statut: "resolu" }, "Incident résolu"),
    },
    {
      label: "Mettre en maintenance",
      show: (i) => i.statut !== "resolu" && i.Materiel.etat === "disponible",
      onClick: (i) => modifier(i, { maintenance: true }, "Matériel mis en maintenance"),
    },
  ];

  return (
    <div>
      <h1>Incidents</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <label htmlFor="filtre-statut">Statut : </label>
      <select id="filtre-statut" value={statut} onChange={(e) => setStatut(e.target.value)}>
        <option value="">Tous</option>
        {Object.entries(STATUTS_INCIDENT).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <DataTable
        columns={columns}
        rows={error && incidents === undefined ? [] : incidents}
        actions={actions}
        emptyMessage="Aucun incident"
        style={{ margin: "0 auto" }}
      />
    </div>
  );
}