import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";

export default function AdminUsers() {
  const { user: moi } = useAuth();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    apiFetch(`/users?page=${page}&limit=10`)
      .then((data) => {
        setUsers(data.data);
        setTotalPages(data.totalPages);
      })
      .catch((err) => setError(err.message));
  }, [page, reload]);

  async function changerRole(u) {
    const nouveauRole = u.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Passer ${u.nom} en ${nouveauRole} ?`)) return;

    setError(null);
    try {
      await apiFetch(`/users/${u.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nouveauRole }),
      });
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function supprimer(u) {
    if (!window.confirm(`Supprimer définitivement ${u.nom} ?`)) return;

    setError(null);
    try {
      await apiFetch(`/users/${u.id}`, { method: "DELETE" });
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>Utilisateurs</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <table style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>
                {u.id === moi.id ? (
                  "(vous)"
                ) : (
                  <>
                    <button onClick={() => changerRole(u)}>
                      {u.role === "admin" ? "Passer en user" : "Passer en admin"}
                    </button>
                    <button onClick={() => supprimer(u)}>Supprimer</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Précédent
        </button>
        <span> Page {page} / {totalPages} </span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Suivant
        </button>
      </div>
    </div>
  );
}