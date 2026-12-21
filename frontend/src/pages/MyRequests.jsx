import { useId, useState } from "react";
import { Link, useLocation } from "react-router";
import useRequests from "../hooks/useRequests";
import StatusBadge from "../components/ui/StatusBadge";
import LoadingState from "../components/ui/LoadingState";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import { inProgressStatuses, finishedStatuses } from "../labels";
import { Eye } from "lucide-react";
import { formatDate } from "../utils/dates";

// liste des demandes de l'utilisateur connecté
function MyRequests() {
  const { requests, isLoading, error } = useRequests();
  const [filter, setFilter] = useState("ALL");
  const filterId = useId();

  // la page précédente (formulaire) peut avoir transmis la référence d'une demande créée
  const location = useLocation();
  let createdReference = null;
  if (location.state) {
    createdReference = location.state.createdReference;
  }

  // on garde seulement les demandes du filtre choisi
  let displayedRequests = requests;
  if (filter === "IN_PROGRESS") {
    displayedRequests = requests.filter((r) =>
      inProgressStatuses.includes(r.status),
    );
  }
  if (filter === "FINISHED") {
    displayedRequests = requests.filter((r) =>
      finishedStatuses.includes(r.status),
    );
  }

  // contenu sous le titre : un seul des 4 cas s'affiche
  let content;
  if (isLoading) {
    content = <LoadingState message="Chargement de vos demandes…" />;
  } else if (error) {
    content = <ErrorMessage message={error} />;
  } else if (requests.length === 0) {
    content = (
      <EmptyState message="Vous n'avez pas encore fait de demande.">
        <Link
          to="/new-request"
          className="mt-2 inline-block font-medium text-primary-700 underline"
        >
          Faire une première demande
        </Link>
      </EmptyState>
    );
  } else if (displayedRequests.length === 0) {
    content = <EmptyState message="Aucune demande dans cette catégorie." />;
  } else {
    content = (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">
            Liste de vos demandes d'approvisionnement
          </caption>
          <thead>
            <tr className="border-b border-gris">
              <th scope="col" className="px-4 py-3 font-semibold">
                N° de demande
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Désignation
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Quantité
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Statut
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Date
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedRequests.map((request) => (
              <tr key={request.id} className="border-b border-gris-clair">
                <td className="px-4 py-3">{request.reference}</td>
                <td className="px-4 py-3">{request.title}</td>
                <td className="px-4 py-3">{request.quantity}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={request.status} />
                </td>
                <td className="px-4 py-3">{formatDate(request.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link
                    to={"/my-requests/" + request.id}
                    aria-label={
                      "Voir le détail de la demande " + request.reference
                    }
                    className="inline-block text-primary-700 hover:text-primary-900"
                  >
                    <Eye size={22} aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-titre text-black">
            Mes demandes
          </h1>
          <p className="mt-2">
            Consultez et suivez l'ensemble de vos demandes d'approvisionnement.
          </p>
        </div>
        <Link
          to="/new-request"
          className="rounded bg-primary-700 px-6 py-2 font-medium text-white hover:bg-primary-900"
        >
          Nouvelle demande
        </Link>
      </div>

      {createdReference && (
        <p role="status" className="mb-4 rounded bg-succes-bg p-4 text-succes">
          Votre demande {createdReference} a bien été envoyée.
        </p>
      )}

      <div className="rounded bg-white p-6">
        <label htmlFor={filterId} className="sr-only">
          Filtrer par statut
        </label>
        <select
          id={filterId}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="mb-4 rounded border border-gris bg-white px-4 py-2"
        >
          <option value="ALL">Tous les statuts</option>
          <option value="IN_PROGRESS">En cours</option>
          <option value="FINISHED">Terminées</option>
        </select>

        {content}
      </div>
    </div>
  );
}

export default MyRequests;
