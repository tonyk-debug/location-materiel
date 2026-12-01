/*
  DataTable

  columns : [{ key, title, render, sortable }]
  rows : les lignes (undefined = chargement)
  actions : [{ label, onClick, show }] boutons sur chaque ligne, show(row) pour cacher un bouton

  Mode client (par defaut) : on donne toutes les lignes, la table fait
  la recherche, le tri et la pagination elle-meme.

  Mode serveur (si on donne total) : on donne seulement la page courante.
  La table appelle onPageChange(page), onSearch(texte) et onSortChange(sort)
  et c'est la page parente qui rappelle l'API. sort = "nom" ou "-nom".
*/
import { useRef, useState } from "react";

function cellText(row, key) {
  const value = row[key];
  if (value === null || value === undefined || typeof value === "object") return "";
  return String(value);
}

export default function DataTable({
  columns,
  rows,
  rowKey = "id",
  actions = [],
  searchable = true,
  itemsPerPage = 10,
  loading = false,
  emptyMessage = "Aucun résultat",
  total,
  page = 1,
  onPageChange,
  onSearch,
  onSortChange,
  ...otherProps
}) {
  const serverMode = total !== undefined;

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [clientPage, setClientPage] = useState(1);
  const searchTimer = useRef(null);

  const sortDesc = sort.startsWith("-");
  const sortKey = sortDesc ? sort.slice(1) : sort;

  let visibleRows = rows ?? [];
  let totalItems = total;

  if (!serverMode) {
    // recherche
    const text = search.trim().toLowerCase();
    if (text !== "") {
      visibleRows = visibleRows.filter((row) =>
        columns.some((col) => cellText(row, col.key).toLowerCase().includes(text))
      );
    }

    // tri sur une copie pour pas modifier rows
    if (sortKey !== "") {
      visibleRows = [...visibleRows].sort((a, b) => {
        const result = cellText(a, sortKey).localeCompare(cellText(b, sortKey), "fr", { numeric: true });
        return sortDesc ? -result : result;
      });
    }

    totalItems = visibleRows.length;
  }

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  // si on supprime la derniere ligne de la derniere page
  const currentPage = Math.min(serverMode ? page : clientPage, totalPages);

  if (!serverMode) {
    const start = (currentPage - 1) * itemsPerPage;
    visibleRows = visibleRows.slice(start, start + itemsPerPage);
  }

  function changePage(newPage) {
    if (serverMode) onPageChange?.(newPage);
    else setClientPage(newPage);
  }

  function handleSort(col) {
    if (!col.sortable) return;
    const newSort = sort === col.key ? "-" + col.key : col.key;
    setSort(newSort);
    if (serverMode) onSortChange?.(newSort);
    changePage(1);
  }

  function handleSearch(e) {
    const value = e.target.value;
    setSearch(value);

    if (!serverMode) {
      setClientPage(1);
      return;
    }

    // on attend que l'utilisateur arrete de taper avant d'appeler l'api
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      onSearch?.(value);
      onPageChange?.(1);
    }, 300);
  }

  const nbColumns = columns.length + (actions.length > 0 ? 1 : 0);
  let body;

  if (rows === undefined || loading) {
    body = (
      <tr>
        <td colSpan={nbColumns}>Chargement...</td>
      </tr>
    );
  } else if (visibleRows.length === 0) {
    body = (
      <tr>
        <td colSpan={nbColumns}>{emptyMessage}</td>
      </tr>
    );
  } else {
    body = visibleRows.map((row) => (
      <tr key={row[rowKey]}>
        {columns.map((col) => (
          <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
        ))}
        {actions.length > 0 && (
          <td>
            {actions
              .filter((action) => !action.show || action.show(row))
              .map((action) => (
                <button key={action.label} type="button" onClick={() => action.onClick(row)}>
                  {action.label}
                </button>
              ))}
          </td>
        )}
      </tr>
    ));
  }

  return (
    <div>
      {searchable && (
        <input
          type="search"
          placeholder="Rechercher..."
          value={search}
          onChange={handleSearch}
        />
      )}

      <table {...otherProps}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col)}
                style={col.sortable ? { cursor: "pointer" } : undefined}
              >
                {col.title}
                {sortKey === col.key && (sortDesc ? " ▼" : " ▲")}
              </th>
            ))}
            {actions.length > 0 && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>

      {totalPages > 1 && (
        <div>
          <button type="button" disabled={currentPage <= 1} onClick={() => changePage(currentPage - 1)}>
            Précédent
          </button>
          <span> Page {currentPage} / {totalPages} </span>
          <button type="button" disabled={currentPage >= totalPages} onClick={() => changePage(currentPage + 1)}>
            Suivant
          </button>
        </div>
      )}
    </div>
  );
}