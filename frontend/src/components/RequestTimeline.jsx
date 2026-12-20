import { Circle, CircleCheck, CircleX } from "lucide-react";
import { historyLabels } from "../labels";
import { formatDateTime } from "../utils/dates";

// les 5 étapes d'une demande qui suit son cours normal
const progressSteps = [
  { action: "CREATED", label: "Demande soumise" },
  { action: "ENDORSED", label: "Visa du chef de service" },
  { action: "VALIDATED", label: "Validation" },
  { action: "PROCESSED", label: "Traitée" },
  { action: "DELIVERED", label: "Livrée" },
];

// icône de l'étape selon son état
function renderIcon(item) {
  if (item.state === "done") {
    return <CircleCheck size={24} className="text-succes" />;
  }
  if (item.state === "stopped") {
    if (item.entry.action === "REJECTED") {
      return <CircleX size={24} className="text-erreur" />;
    }
    return <CircleX size={24} className="text-neutre" />;
  }
  if (item.state === "current") {
    return <Circle size={24} className="text-primary-700" />;
  }
  return <Circle size={24} className="text-neutre" />;
}

// suivi d'une demande : liste d'étapes avec leur date, leur auteur ou leur état
function RequestTimeline({ request }) {
  const history = request.history;
  const items = [];

  if (request.status === "REJECTED" || request.status === "CANCELLED") {
    // demande arrêtée : on affiche seulement ce qui s'est réellement passé
    for (const entry of history) {
      let state = "done";
      if (entry.action === "REJECTED" || entry.action === "CANCELLED") {
        state = "stopped";
      }
      items.push({
        key: entry.id,
        label: historyLabels[entry.action],
        entry: entry,
        state: state,
      });
    }
  } else {
    // demande en cours : les 5 étapes, faites ou à venir
    let doneCount = 0;
    for (const step of progressSteps) {
      if (history.some((e) => e.action === step.action)) {
        doneCount = doneCount + 1;
      }
    }

    progressSteps.forEach((step, index) => {
      const entry = history.find((e) => e.action === step.action);
      let state = "waiting";
      if (entry) {
        state = "done";
      } else if (index === doneCount) {
        state = "current";
      }
      items.push({
        key: step.action,
        label: step.label,
        entry: entry,
        state: state,
      });
    });
  }

  return (
    <ol>
      {items.map((item) => (
        <li
          key={item.key}
          className="relative pb-8 pl-10 last:pb-0 before:absolute before:bottom-0 before:left-3 before:top-7 before:w-px before:bg-gris last:before:hidden"
        >
          <span className="absolute left-0 top-0" aria-hidden="true">
            {renderIcon(item)}
          </span>
          <p className="font-semibold text-black">{item.label}</p>
          {item.entry && (
            <>
              <p>Le {formatDateTime(item.entry.createdAt)}</p>
              <p>Par {item.entry.actorName}</p>
            </>
          )}
          {item.state === "current" && <p className="text-neutre">En cours</p>}
          {item.state === "waiting" && (
            <p className="text-neutre">En attente</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export default RequestTimeline;
