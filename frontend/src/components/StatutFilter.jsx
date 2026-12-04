import { STATUT_LABELS } from "../utils/reservation.js";

export default function StatutFilter({ value, onChange }) {
  return (
    <label>
      Statut :{" "}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Tous</option>
        {Object.entries(STATUT_LABELS).map(([cle, label]) => (
          <option key={cle} value={cle}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}