import { useId, useState } from "react";
import { useNavigate } from "react-router";
import InputField from "../components/InputField";
import useAuth from "../hooks/useAuth";

// formulaire de connexion
function Login() {
  const title = "Connexion";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const emailInputId = useId();
  const passwordInputId = useId();

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    // champs vides : on n'appelle même pas le serveur
    if (email.trim() === "" || password.trim() === "") {
      setError(
        "Merci de renseigner une adresse mail et un mot de passe pour vous connecter",
      );
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      await login(email, password);
      navigate("/my-requests");
    } catch (err) {
      // erreur 401 : message de client.js
      setError(err.message);
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1 className="text-2xl font-bold mb-8 text-black">{title}</h1>
      <label htmlFor={emailInputId} className="mb-2 block text-sm">
        E-mail
      </label>
      <InputField
        id={emailInputId}
        type="email"
        placeholder="Saisissez votre adresse e-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label htmlFor={passwordInputId} className="mb-2 block text-sm">
        Mot de passe
      </label>
      <InputField
        id={passwordInputId}
        type="password"
        placeholder="Saisissez votre mot de passe"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p role="alert" className="text-sm text-erreur mb-4">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-primary-700 text-white rounded p-2 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? "Connexion en cours…" : "Se connecter"}
      </button>
    </form>
  );
}

export default Login;
