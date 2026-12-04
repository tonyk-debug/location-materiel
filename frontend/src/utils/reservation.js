export const STATUT_LABELS = {
  en_attente: "En attente",
  validee: "Validée",
  refusee: "Refusée",
  en_cours: "En cours",
  rendue: "Rendue",
  annulee: "Annulée",
};

export function aplatir(r) {
  return {
    ...r,
    materielNom: r.Materiel?.nom ?? "",
    clientNom: r.User?.nom ?? "Compte supprimé",
    statutLabel: STATUT_LABELS[r.statut] + (r.enRetard ? " (en retard)" : ""),
  };
}

export function formatRetour(r) {
  if (!r.dateRetour) return "";
  const date = r.dateRetour.split("-").reverse().join("/");
  return r.commentaireRetour ? `${date} : ${r.commentaireRetour}` : date;
}