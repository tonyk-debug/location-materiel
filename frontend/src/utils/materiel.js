export const ETATS = {
  disponible: "Disponible",
  en_maintenance: "En maintenance",
  hors_service: "Hors service",
};

// l'api renvoie le prix en texte ("12.00")
export function formatPrix(prix) {
  return Number(prix).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}