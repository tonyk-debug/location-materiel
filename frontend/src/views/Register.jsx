import { Link, useNavigate } from "react-router-dom";
import FormBuilder from "../components/FormBuilder.jsx";
import { useAuth } from "../context/useAuth.js";

const fields = [
  { name: "nom", label: "Nom", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Mot de passe", type: "password", required: true },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleRegister(values) {
    await register(values.nom, values.email, values.password);
    navigate("/catalogue");
  }

  return (
    <div>
      <h1>Inscription</h1>
      <FormBuilder fields={fields} submitLabel="Créer mon compte" onSubmit={handleRegister} />
      <p>
        Déjà inscrit ? <Link to="/login">Connexion</Link>
      </p>
    </div>
  );
}