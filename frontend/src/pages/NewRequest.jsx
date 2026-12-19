import { useId, useState } from "react";
import { useNavigate } from "react-router";
import InputField from "../components/InputField";
import useAuth from "../hooks/useAuth";
import { createRequest } from "../api/client";

// page de création d'une demande d'approvisionnement
function NewRequest() {
  const [title, setTitle] = useState("");
  const [quantity, setQuantity] = useState("");
  const [justification, setJustification] = useState("");

  // un message d'erreur par champ, vide quand le champ est correct
  const [errors, setErrors] = useState({
    title: "",
    quantity: "",
    justification: "",
  });
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const titleId = useId();
  const quantityId = useId();
  const justificationId = useId();

  const { logout } = useAuth();
  const navigate = useNavigate();

  // vérifie les 3 champs ; renvoie true si tout est correct
  function validate() {
    const newErrors = { title: "", quantity: "", justification: "" };
    let isValid = true;

    if (title.trim() === "") {
      newErrors.title = "Merci d'indiquer la désignation.";
      isValid = false;
    }
    if (quantity === "" || Number(quantity) <= 0) {
      newErrors.quantity = "La quantité doit être supérieure à 0.";
      isValid = false;
    }
    if (justification.trim() === "") {
      newErrors.justification = "Merci d'indiquer l'utilité de la demande.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    // champ invalide : on n'envoie rien
    if (!validate()) {
      return;
    }

    setIsLoading(true);
    try {
      const created = await createRequest({ title, quantity, justification });
      navigate("/my-requests", {
        state: { createdReference: created.reference },
      });
    } catch (err) {
      // session expirée : on se déconnecte, ProtectedRoute renvoie vers /login
      if (err.status === 401) {
        logout();
        return;
      }
      setFormError(err.message);
      setIsLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold font-titre text-black">
        Nouvelle demande
      </h1>
      <p className="mt-2 mb-8">
        Créer une nouvelle demande d'approvisionnement.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white p-10 rounded"
      >
        <label htmlFor={titleId} className="mb-2 block font-semibold">
          Désignation
        </label>
        <InputField
          id={titleId}
          type="text"
          placeholder="Ex. Ramettes de papier A4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && (
          <p role="alert" className="text-sm text-erreur mb-4">
            {errors.title}
          </p>
        )}

        <label htmlFor={quantityId} className="mb-2 block font-semibold">
          Quantité
        </label>
        <InputField
          id={quantityId}
          type="number"
          placeholder="Indiquez la quantité souhaitée"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        {errors.quantity && (
          <p role="alert" className="text-sm text-erreur mb-4">
            {errors.quantity}
          </p>
        )}

        <label htmlFor={justificationId} className="mb-2 block font-semibold">
          Utilité de la demande
        </label>
        <textarea
          id={justificationId}
          rows={5}
          placeholder="Décrivez brièvement l'utilité de votre demande"
          value={justification}
          onChange={(e) => setJustification(e.target.value)}
          className="w-full rounded border border-gris p-3 mb-2"
        />
        {errors.justification && (
          <p role="alert" className="text-sm text-erreur mb-4">
            {errors.justification}
          </p>
        )}

        {formError && (
          <p role="alert" className="text-sm text-erreur mb-4">
            {formError}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate("/my-requests")}
            className="rounded border border-primary-700 px-8 py-2 font-medium text-primary-700 hover:bg-primary-100"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded bg-primary-700 px-8 py-2 font-medium text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Envoi en cours…" : "Envoyer la demande"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewRequest;
