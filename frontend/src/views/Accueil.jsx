import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

export default function Accueil() {
  const [status, setStatus] = useState("Chargement...");

  useEffect(() => {
    apiFetch("/health")
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("API injoignable"));
  }, []);

  return (
    <div>
      <h1>Location de matériel</h1>
      <p>État de l'API : {status}</p>
    </div>
  );
}