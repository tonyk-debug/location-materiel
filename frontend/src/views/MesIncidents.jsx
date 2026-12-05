import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import DataTable from "../components/DataTable.jsx";
import { GRAVITES, STATUTS_INCIDENT } from "../utils/incident.js";

export default function MesIncidents() {
  const [incidents, setIncidents] = useState(undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch("/incidents")
      .then((data) => setIncidents(data))
      .catch((err) => setError(err.message));
  }, []);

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
    { key: "gravite", title: "Gravité", sortable: true, render: (i) => <span className={`badge badge-${i.gravite}`}>{GRAVITES[i.gravite]}</span> },
    { key: "description", title: "Description" },
    { key: "statut", title: "Statut", sortable: true, render: (i) => <span className={`badge badge-${i.statut}`}>{STATUTS_INCIDENT[i.statut]}</span> },
  ];

  return (
    <div>
      <h1>Mes incidents</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <DataTable
        columns={columns}
        rows={error ? [] : incidents}
        emptyMessage="Vous n'avez signalé aucun incident"
        style={{ margin: "0 auto" }}
      />
    </div>
  );
}