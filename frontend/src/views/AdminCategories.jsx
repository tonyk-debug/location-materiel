import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";
import DataTable from "../components/DataTable.jsx";
import FormBuilder from "../components/FormBuilder.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

const FIELDS = [
  { name: "nom", label: "Nom", required: true },
  { name: "description", label: "Description", type: "textarea" },
];

export default function AdminCategories() {
  const [categories, setCategories] = useState(undefined);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reload, setReload] = useState(0);
  const [edition, setEdition] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  useEffect(() => {
    apiFetch("/categories")
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message));
  }, [reload]);

  function effacerMessages() {
    setError(null);
    setMessage(null);
  }

  function ouvrirFormulaire(categorie) {
    effacerMessages();
    setEdition(categorie);
  }

  function demanderSuppression(categorie) {
    effacerMessages();
    setASupprimer(categorie);
  }

  async function enregistrer(values) {
    const body = JSON.stringify({
      nom: values.nom,
      description: values.description || null,
    });

    if (edition.id) {
      await apiFetch(`/categories/${edition.id}`, { method: "PUT", body });
      setMessage(`Catégorie "${values.nom}" modifiée`);
    } else {
      await apiFetch("/categories", { method: "POST", body });
      setMessage(`Catégorie "${values.nom}" créée`);
    }
    setEdition(null);
    setReload((r) => r + 1);
  }

  async function supprimer() {
    try {
      await apiFetch(`/categories/${aSupprimer.id}`, { method: "DELETE" });
      setMessage(`Catégorie "${aSupprimer.nom}" supprimée`);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setASupprimer(null);
    }
  }

  const columns = [
    { key: "nom", title: "Nom", sortable: true },
    { key: "description", title: "Description" },
  ];

  const actions = [
    { label: "Modifier", onClick: ouvrirFormulaire },
    { label: "Supprimer", onClick: demanderSuppression },
  ];

  return (
    <div>
      <h1>Catégories</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      {edition === null ? (
        <button type="button" onClick={() => ouvrirFormulaire({})}>
          Nouvelle catégorie
        </button>
      ) : (
        <div>
          <h2>{edition.id ? `Modifier "${edition.nom}"` : "Nouvelle catégorie"}</h2>
          <FormBuilder
            key={edition.id ?? "nouvelle"}
            fields={FIELDS}
            initialValues={edition}
            onSubmit={enregistrer}
            submitLabel={edition.id ? "Enregistrer" : "Créer"}
          />
          <button type="button" onClick={() => setEdition(null)}>
            Annuler
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={error && categories === undefined ? [] : categories}
        actions={actions}
        emptyMessage="Aucune catégorie"
        style={{ margin: "0 auto" }}
      />

      <ConfirmModal
        open={aSupprimer !== null}
        title="Supprimer la catégorie"
        message={`Supprimer la catégorie "${aSupprimer?.nom}" ?`}
        confirmLabel="Supprimer"
        danger
        onConfirm={supprimer}
        onCancel={() => setASupprimer(null)}
      />
    </div>
  );
}