import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusBadge from "./StatusBadge";
import { statusLabels } from "../../labels";

describe("StatusBadge", () => {
  it.each(Object.entries(statusLabels))(
    "affiche le statut %s en texte : %s",
    (code, label) => {
      render(<StatusBadge status={code} />);
      // le statut est lisible sans la couleur (critère d'accessibilité)
      expect(screen.getByText(label)).toBeTruthy();
    },
  );
});
