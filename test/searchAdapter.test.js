import test from "node:test";
import assert from "node:assert/strict";
import { seedRequests } from "../src/data/seed.js";
import { buildNormalizedKey, normalizeText, rankDuplicateCandidates, searchRequests } from "../src/adapters/searchAdapter.js";

test("normalizeText strips punctuation and normalizes spacing", () => {
  assert.equal(normalizeText(" Pedro   Pascal!!! "), "pedro pascal");
});

test("buildNormalizedKey produces stable scene keys", () => {
  const key = buildNormalizedKey({
    type: "scene",
    title: "The Last of Us",
    fields: {
      titleName: "The Last of Us",
      season: "1",
      episode: "3",
      timestamp: "00:47:10"
    }
  });

  assert.equal(key, "scene-the-last-of-us-s1-e3-004710");
});

test("rankDuplicateCandidates prioritizes exact person duplicates", () => {
  const duplicates = rankDuplicateCandidates(
    {
      type: "person",
      title: "Pedro Pascal",
      description: "Add cast page",
      fields: {
        name: "Pedro Pascal",
        knownFor: "The Last of Us",
        notes: "High demand"
      }
    },
    seedRequests.map((request) => ({ ...request, votes: 3 }))
  );

  assert.equal(duplicates[0].id, "req-1005");
  assert.ok(duplicates[0].score >= 100);
});

test("searchRequests respects type and query filters", () => {
  const results = searchRequests(
    seedRequests.map((request, index) => ({ ...request, votes: index + 1, trendScore: 50 - index })),
    {
      query: "severance",
      type: "title",
      status: "all",
      sort: "trending"
    }
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].id, "req-1002");
});

