import { Link, useParams } from "react-router";
import { ArrowLeft, FileText } from "lucide-react";
import useRequest from "../hooks/useRequest";
import StatusBadge from "../components/ui/StatusBadge";
import LoadingState from "../components/ui/LoadingState";
import ErrorMessage from "../components/ui/ErrorMessage";
import RequestTimeline from "../components/RequestTimeline";
import { formatDateTime, formatLongDateTime } from "../utils/dates";

// une ligne "libellé / valeur" de la fiche
function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-3 gap-4 border-t border-gris py-4">
      <dt className="text-neutre">{label}</dt>
      <dd className="col-span-2 text-black">{children}</dd>
    </div>
  );
}

// détail d'une demande : fiche + suivi
function RequestDetail() {
  const { id } = useParams();
  const { request, isLoading, error } = useRequest(id);

  const backLinkClass =
    "flex items-center gap-2 rounded border border-primary-700 px-6 py-2 font-medium text-primary-700 hover:bg-primary-100";

  if (isLoading) {
    return <LoadingState message="Chargement de la demande…" />;
  }

  if (error) {
    return (
      <div>
        <ErrorMessage message={error} />
        <Link to="/my-requests" className={backLinkClass + " w-fit"}>
          <ArrowLeft size={20} aria-hidden="true" />
          Retour à la liste
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-titre text-black">
            Détail de la demande
          </h1>
          <div className="mt-4 flex items-center gap-4">
            <h2 className="text-xl font-semibold font-titre text-black">
              Demande #{request.reference}
            </h2>
            <StatusBadge status={request.status} />
          </div>
          <p className="mt-4">
            Créée le {formatLongDateTime(request.createdAt)}
          </p>
        </div>
        <Link to="/my-requests" className={backLinkClass}>
          <ArrowLeft size={20} aria-hidden="true" />
          Retour à la liste
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded bg-white p-8 lg:col-span-2">
          <div className="mb-8 flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex h-14 w-14 items-center justify-center rounded bg-primary-100 text-primary-900"
            >
              <FileText size={28} />
            </span>
            <h2 className="text-xl font-semibold font-titre text-black">
              {request.title}
            </h2>
          </div>

          <dl>
            <DetailRow label="Quantité">{request.quantity}</DetailRow>
            <DetailRow label="Date de création">
              {formatDateTime(request.createdAt)}
            </DetailRow>
            <DetailRow label="Dernière mise à jour">
              {formatDateTime(request.updatedAt)}
            </DetailRow>
            <DetailRow label="Demandeur">{request.requesterName}</DetailRow>
            <DetailRow label="Service">{request.departmentName}</DetailRow>
            <DetailRow label="Utilité de la demande">
              {request.justification}
            </DetailRow>
            {request.rejectionReason && (
              <DetailRow label="Motif du refus">
                {request.rejectionReason}
              </DetailRow>
            )}
            {request.processingComment && (
              <DetailRow label="Commentaire de traitement">
                {request.processingComment}
              </DetailRow>
            )}
          </dl>
        </section>

        <section className="rounded bg-white p-8">
          <h2 className="mb-6 border-b border-gris pb-4 text-xl font-semibold font-titre text-black">
            Suivi de la demande
          </h2>
          <RequestTimeline request={request} />
        </section>
      </div>
    </div>
  );
}

export default RequestDetail;
