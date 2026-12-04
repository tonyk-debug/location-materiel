import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";
import DataTable from "../components/DataTable.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

const LIMIT = 10;

export default function AdminUsers() {
  const { user: moi } = useAuth();
  const [users, setUsers] = useState(undefined);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    apiFetch(`/users?page=${page}&limit=${LIMIT}`)
      .then((data) => {
        setUsers(data.data);
        setTotal(data.total);
      })
      .catch((err) => setError(err.message));
  }, [page, reload]);

  function demanderRole(u, nouveauRole) {
    setConfirmation({
      title: "Changer le rôle",
      message: `Passer ${u.nom} en ${nouveauRole} ?`,
      confirmLabel: `Passer en ${nouveauRole}`,
      danger: false,
      action: () =>
        apiFetch(`/users/${u.id}/role`, {
          method: "PATCH",
          body: JSON.stringify({ role: nouveauRole }),
        }),
    });
  }

  function demanderSuppression(u) {
    setConfirmation({
      title: "Supprimer l'utilisateur",
      message: `Supprimer définitivement ${u.nom} (${u.email}) ? Cette action est irréversible.`,
      confirmLabel: "Supprimer",
      danger: true,
      action: () => apiFetch(`/users/${u.id}`, { method: "DELETE" }),
    });
  }

  async function confirmer() {
    setError(null);
    try {
      await confirmation.action();
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmation(null);
    }
  }

  const pasMoi = (u) => u.id !== moi.id;

  const columns = [
    { key: "nom", title: "Nom", render: (u) => (pasMoi(u) ? u.nom : `${u.nom} (vous)`) },
    { key: "email", title: "Email" },
    { key: "role", title: "Rôle" },
  ];

  const actions = [
    {
      label: "Passer en admin",
      onClick: (u) => demanderRole(u, "admin"),
      show: (u) => pasMoi(u) && u.role === "user",
    },
    {
      label: "Passer en user",
      onClick: (u) => demanderRole(u, "user"),
      show: (u) => pasMoi(u) && u.role === "admin",
    },
    { label: "Supprimer", onClick: demanderSuppression, show: pasMoi },
  ];

  return (
    <div>
      <h1>Utilisateurs</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <DataTable
        columns={columns}
        rows={users}
        actions={actions}
        searchable={false}
        total={total}
        page={page}
        itemsPerPage={LIMIT}
        onPageChange={setPage}
        style={{ margin: "0 auto" }}
      />

      <ConfirmModal
        open={confirmation !== null}
        title={confirmation?.title}
        message={confirmation?.message}
        confirmLabel={confirmation?.confirmLabel}
        danger={confirmation?.danger}
        onConfirm={confirmer}
        onCancel={() => setConfirmation(null)}
      />
    </div>
  );
}