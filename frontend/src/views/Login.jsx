import { Link, useNavigate } from "react-router-dom";
import FormBuilder from "../components/FormBuilder.jsx";
import { useAuth } from "../context/useAuth.js";

const fields = [
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Mot de passe", type: "password", required: true },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(values) {
    await login(values.email, values.password);
    navigate("/catalogue");
  }

  return (
    <div>
      <h1>Connexion</h1>
      <FormBuilder fields={fields} submitLabel="Se connecter" onSubmit={handleLogin} />
      <p>
        Pas encore de compte ? <Link to="/register">Inscription</Link>
      </p>
    </div>
  );
}