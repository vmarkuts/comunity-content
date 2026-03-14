import test from "node:test";
import assert from "node:assert/strict";
import { createRequestRepository } from "../src/adapters/requestRepository.js";
import { seedUsers } from "../src/data/seed.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, value);
    }
  };
}

function createRepository() {
  return createRequestRepository({
    storage: createMemoryStorage(),
    users: seedUsers
  });
}

test("toggleVote enforces one vote per user per request", () => {
  const repository = createRepository();
  const requestId = "req-1001";

  const firstPass = repository.toggleVote(requestId, "user-harper");
  assert.equal(firstPass.votes, 3);

  const secondPass = repository.toggleVote(requestId, "user-harper");
  assert.equal(secondPass.votes, 2);
});

test("submitRequest creates a pending record with normalized fields", () => {
  const repository = createRepository();
  const created = repository.submitRequest(
    {
      type: "title",
      description: "Need page coverage and cast links",
      fields: {
        titleName: "Andor",
        year: "2022",
        format: "Series"
      }
    },
    "user-harper"
  );

  assert.equal(created.status, "pending");
  assert.equal(created.title, "Andor (2022)");
  assert.equal(created.fields.titleName, "Andor");
});

test("editRequest blocks non-owner updates outside admin mode", () => {
  const repository = createRepository();

  assert.throws(() => {
    repository.editRequest(
      "req-1002",
      {
        type: "title",
        description: "Updated",
        fields: {
          titleName: "Severance",
          year: "2022",
          format: "Series"
        }
      },
      "user-harper",
      false
    );
  });
});

test("mergeDuplicate moves unique votes to the target", () => {
  const repository = createRepository();
  const beforeSource = repository.getRequest("req-1005");
  const beforeTarget = repository.getRequest("req-1006");

  repository.mergeDuplicate("req-1005", "req-1006", true);

  const afterSource = repository.getRequest("req-1005");
  const afterTarget = repository.getRequest("req-1006");

  assert.equal(afterSource.status, "duplicate");
  assert.equal(afterSource.duplicateOf, "req-1006");
  assert.equal(afterTarget.votes, beforeTarget.votes + beforeSource.votes);
});

test("admin metrics expose queue and volume data", () => {
  const repository = createRepository();
  const metrics = repository.listAdminMetrics();

  assert.ok(metrics.cards.total >= 10);
  assert.ok(metrics.queue.length >= 1);
  assert.ok(metrics.monthlyVolume.length >= 1);
  assert.ok(metrics.topNames.some((item) => item.label.includes("Pedro Pascal")));
});

