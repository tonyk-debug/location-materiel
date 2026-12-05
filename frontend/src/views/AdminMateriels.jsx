import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import DataTable from "../components/DataTable.jsx";
import FormBuilder from "../components/FormBuilder.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { ETATS, formatPrix } from "../utils/materiel.js";

const LIMIT = 10;

export default function AdminMateriels() {
  const [materiels, setMateriels] = useState(undefined);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("nom");
  const [categorie, setCategorie] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reload, setReload] = useState(0);
  const [edition, setEdition] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  useEffect(() => {
    apiFetch("/categories")
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page, limit: LIMIT, sort });
    if (search) params.set("search", search);
    if (categorie) params.set("categorie", categorie);
    let ignore = false;
    apiFetch(`/materiels?${params}`)
      .then((data) => {
        if (ignore) return;
        if (data.data.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setMateriels(data.data);
        setTotal(data.total);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [page, search, sort, categorie, reload]);

  const fields = [
    { name: "nom", label: "Nom", required: true },
    { name: "reference", label: "Référence", required: true },
    { name: "prixJour", label: "Prix par jour (€)", type: "number", required: true },
    {
      name: "categorieId",
      label: "Catégorie",
      type: "select",
      required: true,
      options: categories.map((c) => ({ value: c.id, label: c.nom })),
    },
    {
      name: "etat",
      label: "État",
      type: "select",
      required: true,
      options: Object.entries(ETATS).map(([value, label]) => ({ value, label })),
    },
    { name: "description", label: "Description", type: "textarea" },
  ];

  function effacerMessages() {
    setError(null);
    setMessage(null);
  }

  function nouveauMateriel() {
    effacerMessages();
    setEdition({ etat: "disponible" });
  }

  function modifierMateriel(m) {
    effacerMessages();
    setEdition({
      id: m.id,
      nom: m.nom,
      reference: m.reference,
      prixJour: m.prixJour,
      categorieId: m.CategorieId,
      etat: m.etat,
      description: m.description,
    });
  }

  function demanderSuppression(m) {
    effacerMessages();
    setASupprimer(m);
  }

  function changerCategorie(e) {
    setCategorie(e.target.value);
    setPage(1);
  }

  async function enregistrer(values) {
    const body = JSON.stringify({
      nom: values.nom,
      reference: values.reference,
      prixJour: values.prixJour,
      categorieId: values.categorieId,
      etat: values.etat,
      description: values.description || null,
    });

    if (edition.id) {
      await apiFetch(`/materiels/${edition.id}`, { method: "PUT", body });
      setMessage(`Matériel "${values.nom}" modifié`);
    } else {
      await apiFetch("/materiels", { method: "POST", body });
      setMessage(`Matériel "${values.nom}" créé`);
    }
    setEdition(null);
    setReload((r) => r + 1);
  }

  async function supprimer() {
    try {
      await apiFetch(`/materiels/${aSupprimer.id}`, { method: "DELETE" });
      setMessage(`Matériel "${aSupprimer.nom}" supprimé`);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setASupprimer(null);
    }
  }

  const columns = [
    {
      key: "nom",
      title: "Nom",
      sortable: true,
      render: (m) => <Link to={`/materiels/${m.id}`}>{m.nom}</Link>,
    },
    { key: "reference", title: "Référence", sortable: true },
    { key: "categorie", title: "Catégorie", render: (m) => m.Categorie?.nom },
    { key: "prixJour", title: "Prix / jour", sortable: true, render: (m) => formatPrix(m.prixJour) },
    { key: "etat", title: "État", sortable: true, render: (m) => <span className={`badge badge-${m.etat}`}>{ETATS[m.etat]}</span> },
  ];

  const actions = [
    { label: "Modifier", onClick: modifierMateriel },
    { label: "Supprimer", onClick: demanderSuppression },
  ];

  return (
    <div>
      <h1>Matériels</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      {edition === null ? (
        <button type="button" onClick={nouveauMateriel}>
          Nouveau matériel
        </button>
      ) : (
        <div>
          <h2>{edition.id ? `Modifier "${edition.nom}"` : "Nouveau matériel"}</h2>
          <FormBuilder
            key={edition.id ?? "nouveau"}
            fields={fields}
            initialValues={edition}
            onSubmit={enregistrer}
            submitLabel={edition.id ? "Enregistrer" : "Créer"}
          />
          <button type="button" onClick={() => setEdition(null)}>
            Annuler
          </button>
        </div>
      )}

      <div>
        <label htmlFor="filtre-categorie">Catégorie : </label>
        <select id="filtre-categorie" value={categorie} onChange={changerCategorie}>
          <option value="">Toutes</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={error && materiels === undefined ? [] : materiels}
        total={total}
        page={page}
        itemsPerPage={LIMIT}
        onPageChange={setPage}
        onSearch={setSearch}
        onSortChange={setSort}
        actions={actions}
        emptyMessage="Aucun matériel trouvé"
        style={{ margin: "0 auto" }}
      />

      <ConfirmModal
        open={aSupprimer !== null}
        title="Supprimer le matériel"
        message={`Supprimer "${aSupprimer?.nom}" (${aSupprimer?.reference}) ?`}
        confirmLabel="Supprimer"
        danger
        onConfirm={supprimer}
        onCancel={() => setASupprimer(null)}
      />
    </div>
  );
}