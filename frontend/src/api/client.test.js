import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Tests unitaires de src/api/client.js (le client API simulé).
// Chaque test repart d'un navigateur vide : localStorage, sessionStorage et module rechargé.

let client;

// le client attend 400 ms avant de répondre : on avance l'horloge à la main
// pour que les tests soient instantanés. run() renvoie { ok, value } ou { ok, error }.
async function run(promise) {
  const settled = promise.then(
    (value) => ({ ok: true, value }),
    (error) => ({ ok: false, error }),
  );
  await vi.advanceTimersByTimeAsync(500);
  return settled;
}

beforeEach(async () => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
  vi.resetModules(); // le token est lu à l'import : on réimporte un module neuf
  client = await import("./client");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("login", () => {
  it("connecte un utilisateur connu et renvoie un token", async () => {
    const result = await run(client.login("gabrielle@demandflow.test", "x"));
    expect(result.ok).toBe(true);
    expect(result.value.user.firstName).toBe("Gabrielle");
    expect(client.getToken()).toBe("fake-token-1");
  });

  it("refuse un e-mail inconnu (401)", async () => {
    const result = await run(client.login("inconnu@demandflow.test", "x"));
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(401);
    expect(client.getToken()).toBeNull();
  });

  it("refuse un mot de passe vide avec le même message que l'e-mail inconnu", async () => {
    const empty = await run(client.login("gabrielle@demandflow.test", ""));
    const unknown = await run(client.login("inconnu@demandflow.test", "x"));
    expect(empty.error.status).toBe(401);
    expect(empty.error.message).toBe(unknown.error.message);
  });

  it("ignore les espaces et les majuscules de l'e-mail", async () => {
    const result = await run(
      client.login("  Gabrielle@DemandFlow.test ", "x"),
    );
    expect(result.ok).toBe(true);
  });
});

describe("getRequests", () => {
  it("refuse l'accès sans être connecté (401)", async () => {
    const result = await run(client.getRequests());
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(401);
  });

  it("renvoie seulement les demandes de l'utilisateur connecté", async () => {
    await run(client.login("gabrielle@demandflow.test", "x"));
    const gabrielle = await run(client.getRequests());
    expect(gabrielle.value).toHaveLength(7);

    await run(client.login("benjamin@demandflow.test", "x"));
    const benjamin = await run(client.getRequests());
    expect(benjamin.value).toHaveLength(1);
    expect(benjamin.value[0].reference).toBe("DM-2026-0017");
  });

  it("trie les demandes de la plus récente à la plus ancienne", async () => {
    await run(client.login("gabrielle@demandflow.test", "x"));
    const result = await run(client.getRequests());
    const dates = result.value.map((r) => r.createdAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe("getRequest", () => {
  beforeEach(async () => {
    await run(client.login("benjamin@demandflow.test", "x"));
  });

  it("renvoie la même erreur 404 pour une demande d'un autre et pour une demande inexistante", async () => {
    const otherUser = await run(client.getRequest(10)); // demande de Gabrielle
    const missing = await run(client.getRequest(999));
    expect(otherUser.error.status).toBe(404);
    expect(missing.error.status).toBe(404);
    expect(otherUser.error.message).toBe(missing.error.message);
  });

  it("renvoie la demande avec son historique", async () => {
    const result = await run(client.getRequest(17));
    expect(result.value.history).toHaveLength(1);
    expect(result.value.history[0].action).toBe("CREATED");
  });
});

describe("createRequest", () => {
  const valid = {
    title: "Casque",
    quantity: 2,
    justification: "Visioconférences",
  };

  beforeEach(async () => {
    await run(client.login("gabrielle@demandflow.test", "x"));
  });

  it("crée une demande Soumise, au nom de l'utilisateur connecté", async () => {
    const result = await run(client.createRequest(valid));
    expect(result.value.status).toBe("SUBMITTED");
    expect(result.value.requesterId).toBe(1);
    expect(result.value.reference).toMatch(/^DM-\d{4}-0018$/);
  });

  it("écrit la première ligne de l'historique (CREATED)", async () => {
    const created = await run(client.createRequest(valid));
    const detail = await run(client.getRequest(created.value.id));
    expect(detail.value.history[0].action).toBe("CREATED");
  });

  it.each([
    ["titre vide", { ...valid, title: "  " }],
    ["justification vide", { ...valid, justification: "" }],
    ["quantité à 0", { ...valid, quantity: 0 }],
    ["quantité négative", { ...valid, quantity: -3 }],
    ["quantité non numérique", { ...valid, quantity: "abc" }],
  ])("refuse une demande invalide : %s (400)", async (_name, data) => {
    const result = await run(client.createRequest(data));
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(400);
  });
});
