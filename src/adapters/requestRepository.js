import { OWNER_EDITABLE_STATUSES } from "../config.js";
import { seedRequests, seedVotes } from "../data/seed.js";
import { buildNormalizedKey, computeTrendScore, rankDuplicateCandidates, searchRequests } from "./searchAdapter.js";

const STORAGE_KEY = "signal-room-data";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function nowIso() {
  return new Date().toISOString();
}

function deriveTitles(payload) {
  if (payload.type === "person") {
    return {
      title: payload.fields.name.trim(),
      subtitle: "Person request"
    };
  }

  if (payload.type === "title") {
    const year = payload.fields.year ? ` (${payload.fields.year.trim()})` : "";
    return {
      title: `${payload.fields.titleName.trim()}${year}`,
      subtitle: `${payload.fields.format.trim() || "Title"} coverage request`
    };
  }

  const season = payload.fields.season ? `S${payload.fields.season.trim()}` : "S?";
  const episode = payload.fields.episode ? `E${payload.fields.episode.trim()}` : "E?";
  const timestamp = payload.fields.timestamp ? ` at ${payload.fields.timestamp.trim()}` : "";
  return {
    title: payload.fields.titleName.trim(),
    subtitle: `${season} ${episode}${timestamp}`.trim()
  };
}

function hydratePayload(payload) {
  const description =
    payload.description?.trim() ||
    payload.fields.sceneDescription?.trim() ||
    payload.fields.notes?.trim() ||
    "";

  const base = {
    type: payload.type,
    description,
    fields: clone(payload.fields)
  };

  const titles = deriveTitles(base);
  return {
    ...base,
    title: titles.title,
    subtitle: titles.subtitle,
    normalizedKey: buildNormalizedKey({ ...base, ...titles })
  };
}

export function createRequestRepository({ storage, users }) {
  let state = load();

  function load() {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { requests: clone(seedRequests), votes: clone(seedVotes) };
    }

    try {
      return JSON.parse(raw);
    } catch {
      return { requests: clone(seedRequests), votes: clone(seedVotes) };
    }
  }

  function save() {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function userById(userId) {
    return users.find((user) => user.id === userId) ?? null;
  }

  function votesForRequest(requestId) {
    return state.votes.filter((vote) => vote.requestId === requestId);
  }

  function enrich(request) {
    const voteCount = votesForRequest(request.id).length;
    return {
      ...request,
      votes: voteCount,
      trendScore: computeTrendScore(request, voteCount),
      submittedByUser: userById(request.submittedBy)
    };
  }

  function allRequests() {
    return state.requests.map(enrich);
  }

  function ensureAdmin(isAdmin) {
    if (!isAdmin) {
      throw new Error("Admin access required");
    }
  }

  function ensureOwnerEditable(request, userId, isAdmin) {
    if (isAdmin) {
      return;
    }

    if (request.submittedBy !== userId) {
      throw new Error("Only the submitting user can edit this request");
    }

    if (!OWNER_EDITABLE_STATUSES.has(request.status)) {
      throw new Error("This request can no longer be edited");
    }
  }

  function findRawRequest(requestId) {
    return state.requests.find((request) => request.id === requestId) ?? null;
  }

  function createId() {
    return `req-${Math.random().toString(36).slice(2, 10)}`;
  }

  return {
    listRequests(params = {}) {
      return searchRequests(allRequests(), params);
    },
    getRequest(requestId) {
      const request = findRawRequest(requestId);
      return request ? enrich(request) : null;
    },
    getAllRequests() {
      return allRequests();
    },
    listMyRequests(userId) {
      return allRequests().filter((request) => request.submittedBy === userId).sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt));
    },
    findPotentialDuplicates(payload, options = {}) {
      const hydrated = hydratePayload(payload);
      return rankDuplicateCandidates(hydrated, allRequests(), options);
    },
    submitRequest(payload, userId) {
      const hydrated = hydratePayload(payload);
      const timestamp = nowIso();
      const record = {
        id: createId(),
        ...hydrated,
        status: "pending",
        votes: 0,
        trendScore: 0,
        createdAt: timestamp,
        updatedAt: timestamp,
        submittedBy: userId,
        duplicateOf: null,
        declineReason: "",
        completionUrl: ""
      };

      state.requests.unshift(record);
      save();
      return enrich(record);
    },
    editRequest(requestId, payload, userId, isAdmin = false) {
      const existing = findRawRequest(requestId);
      if (!existing) {
        throw new Error("Request not found");
      }

      ensureOwnerEditable(existing, userId, isAdmin);
      const hydrated = hydratePayload(payload);
      Object.assign(existing, hydrated, { updatedAt: nowIso() });
      save();
      return enrich(existing);
    },
    toggleVote(requestId, userId) {
      const request = findRawRequest(requestId);
      if (!request) {
        throw new Error("Request not found");
      }

      const existingVoteIndex = state.votes.findIndex((vote) => vote.requestId === requestId && vote.userId === userId);
      if (existingVoteIndex >= 0) {
        state.votes.splice(existingVoteIndex, 1);
      } else {
        state.votes.push({
          requestId,
          userId,
          createdAt: nowIso()
        });
      }

      request.updatedAt = nowIso();
      save();
      return enrich(request);
    },
    hasUserVoted(requestId, userId) {
      return state.votes.some((vote) => vote.requestId === requestId && vote.userId === userId);
    },
    updateStatus(requestId, input, isAdmin = false) {
      ensureAdmin(isAdmin);
      const request = findRawRequest(requestId);
      if (!request) {
        throw new Error("Request not found");
      }

      request.status = input.status;
      request.updatedAt = nowIso();
      request.declineReason = input.status === "declined" ? (input.declineReason ?? "").trim() : "";
      request.completionUrl = input.status === "completed" ? (input.completionUrl ?? "").trim() : "";
      if (input.status !== "duplicate") {
        request.duplicateOf = null;
      }
      save();
      return enrich(request);
    },
    mergeDuplicate(sourceId, targetId, isAdmin = false) {
      ensureAdmin(isAdmin);
      const source = findRawRequest(sourceId);
      const target = findRawRequest(targetId);
      if (!source || !target || source.id === target.id) {
        throw new Error("Invalid duplicate merge");
      }

      const targetVotes = new Set(state.votes.filter((vote) => vote.requestId === targetId).map((vote) => vote.userId));
      state.votes = state.votes.map((vote) => {
        if (vote.requestId !== sourceId) {
          return vote;
        }

        if (targetVotes.has(vote.userId)) {
          return null;
        }

        targetVotes.add(vote.userId);
        return { ...vote, requestId: targetId };
      }).filter(Boolean);

      source.status = "duplicate";
      source.duplicateOf = targetId;
      source.updatedAt = nowIso();
      source.declineReason = "";
      source.completionUrl = "";
      target.updatedAt = nowIso();
      save();
      return {
        source: enrich(source),
        target: enrich(target)
      };
    },
    listAdminMetrics() {
      const requests = allRequests();
      const topNamesMap = new Map();

      for (const request of requests) {
        const label =
          request.type === "person"
            ? request.fields.name
            : request.type === "title"
              ? request.fields.titleName
              : `${request.fields.titleName} ${request.subtitle}`;

        topNamesMap.set(label, (topNamesMap.get(label) ?? 0) + request.votes);
      }

      const topNames = Array.from(topNamesMap.entries())
        .map(([label, votes]) => ({ label, votes }))
        .sort((left, right) => right.votes - left.votes)
        .slice(0, 5);

      const monthlyVolumeMap = new Map();
      for (const request of requests) {
        const date = new Date(request.createdAt);
        const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
        monthlyVolumeMap.set(key, (monthlyVolumeMap.get(key) ?? 0) + 1);
      }

      const monthlyVolume = Array.from(monthlyVolumeMap.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((left, right) => left.label.localeCompare(right.label));

      const openQueue = requests
        .filter((request) => ["pending", "under review", "in progress"].includes(request.status))
        .sort((left, right) => right.votes - left.votes || new Date(right.createdAt) - new Date(left.createdAt));

      return {
        cards: {
          total: requests.length,
          open: openQueue.length,
          completed: requests.filter((request) => request.status === "completed").length,
          duplicates: requests.filter((request) => request.status === "duplicate").length
        },
        topNames,
        monthlyVolume,
        queue: openQueue
      };
    },
    reset() {
      state = { requests: clone(seedRequests), votes: clone(seedVotes) };
      save();
    }
  };
}
