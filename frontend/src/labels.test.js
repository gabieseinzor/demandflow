import { describe, it, expect } from "vitest";
import {
  statusLabels,
  inProgressStatuses,
  finishedStatuses,
  roleLabels,
} from "./labels";

describe("labels", () => {
  it("définit un libellé pour chacun des 7 statuts", () => {
    expect(Object.keys(statusLabels)).toHaveLength(7);
    expect(statusLabels.SUBMITTED).toBe("Soumise");
    expect(statusLabels.PROCESSED).toBe("Traitée");
  });

  it("répartit les 7 statuts entre « En cours » et « Terminées », sans doublon", () => {
    const all = [...inProgressStatuses, ...finishedStatuses];
    expect(all).toHaveLength(7);
    expect(new Set(all).size).toBe(7);
    expect(all.sort()).toEqual(Object.keys(statusLabels).sort());
  });

  it("classe Livrée, Rejetée et Annulée comme états finaux", () => {
    expect([...finishedStatuses].sort()).toEqual(
      ["CANCELLED", "DELIVERED", "REJECTED"],
    );
  });

  it("définit un libellé pour chacun des 4 rôles", () => {
    expect(Object.keys(roleLabels)).toHaveLength(4);
  });
});
