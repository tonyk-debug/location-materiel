import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import DataTable from "../components/DataTable.jsx";
import { ETATS, formatPrix } from "../utils/materiel.js";

const LIMIT = 10;

export default function Catalogue() {
  const [materiels, setMateriels] = useState(undefined);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("nom");
  const [categorie, setCategorie] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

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
        setMateriels(data.data);
        setTotal(data.total);
        setError(null);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [page, search, sort, categorie]);

  function changerCategorie(e) {
    setCategorie(e.target.value);
    setPage(1);
  }

  const columns = [
    {
      key: "nom",
      title: "Nom",
      sortable: true,
      render: (m) => <Link to={`/materiels/${m.id}`}>{m.nom}</Link>,
    },
    { key: "categorie", title: "Catégorie", render: (m) => m.Categorie?.nom },
    { key: "prixJour", title: "Prix / jour", sortable: true, render: (m) => formatPrix(m.prixJour) },
    { key: "etat", title: "État", sortable: true, render: (m) => <span className={`badge badge-${m.etat}`}>{ETATS[m.etat]}</span> },
  ];

  return (
    <div>
      <h1>Catalogue</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <label htmlFor="categorie">Catégorie : </label>
      <select id="categorie" value={categorie} onChange={changerCategorie}>
        <option value="">Toutes</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nom}
          </option>
        ))}
      </select>

      <DataTable
        columns={columns}
        rows={error && materiels === undefined ? [] : materiels}
        total={total}
        page={page}
        itemsPerPage={LIMIT}
        onPageChange={setPage}
        onSearch={setSearch}
        onSortChange={setSort}
        emptyMessage="Aucun matériel trouvé"
        style={{ margin: "0 auto" }}
      />
    </div>
  );
}