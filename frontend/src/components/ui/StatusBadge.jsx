import { statusLabels } from "../../labels";

const statusStyles = {
  SUBMITTED: "bg-information-bg text-information",
  ENDORSED: "bg-attention-bg text-attention",
  VALIDATED: "bg-succes-bg text-succes",
  PROCESSED: "bg-primary-700 text-white",
  DELIVERED: "bg-succes text-white",
  REJECTED: "bg-erreur-bg text-erreur",
  CANCELLED: "bg-neutre-bg text-neutre line-through",
};

function StatusBadge({ status }) {
  return (
    <span
      className={
        "inline-block rounded-full px-3 py-1 text-sm font-medium " +
        (statusStyles[status] ?? "bg-neutre-bg text-neutre")
      }
    >
      {statusLabels[status] ?? status}
    </span>
  );
}
export default StatusBadge;
