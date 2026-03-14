import { STATUS_OPTIONS, TYPE_FIELDS } from "../config.js";

const statusOrder = STATUS_OPTIONS.map((status) => status.value);

export function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(value = "") {
  return Array.from(new Set(normalizeText(value).split(" ").filter(Boolean)));
}

export function buildRequestText(entry) {
  const fields = entry.fields ?? {};
  const fieldNames = TYPE_FIELDS[entry.type] ?? [];
  const fieldText = fieldNames.map((fieldName) => fields[fieldName] ?? "").join(" ");
  return [entry.title, entry.subtitle, entry.description, fieldText].join(" ").trim();
}

export function buildNormalizedKey(entry) {
  if (entry.type === "person") {
    return `person-${normalizeText(entry.fields?.name ?? entry.title).replace(/\s+/g, "-")}`;
  }

  if (entry.type === "title") {
    const titleName = normalizeText(entry.fields?.titleName ?? entry.title).replace(/\s+/g, "-");
    const year = normalizeText(entry.fields?.year ?? "");
    const format = normalizeText(entry.fields?.format ?? "");
    return `title-${[titleName, year, format].filter(Boolean).join("-")}`;
  }

  const titleName = normalizeText(entry.fields?.titleName ?? entry.title).replace(/\s+/g, "-");
  const season = normalizeText(entry.fields?.season ?? "");
  const episode = normalizeText(entry.fields?.episode ?? "");
  const timestamp = normalizeText(entry.fields?.timestamp ?? "").replace(/\s+/g, "");
  return `scene-${[titleName, `s${season}`, `e${episode}`, timestamp].filter(Boolean).join("-")}`;
}

export function computeTrendScore(request, voteCount) {
  const ageInDays = Math.max(0, (Date.now() - new Date(request.createdAt).getTime()) / 86400000);
  const recencyBonus = Math.max(0, 18 - ageInDays);
  return Number((voteCount * 10 + recencyBonus).toFixed(2));
}

function queryScore(request, queryTokens) {
  if (!queryTokens.length) {
    return 0;
  }

  const requestTokens = tokenize(buildRequestText(request));
  const overlap = queryTokens.filter((token) => requestTokens.includes(token)).length;
  if (!overlap) {
    return -1;
  }

  return overlap * 20 + (normalizeText(request.title).includes(queryTokens.join(" ")) ? 15 : 0);
}

export function searchRequests(requests, params = {}) {
  const query = params.query ?? "";
  const type = params.type ?? "all";
  const status = params.status ?? "all";
  const sort = params.sort ?? "trending";
  const queryTokens = tokenize(query);

  const filtered = requests
    .map((request) => ({
      request,
      matchScore: queryScore(request, queryTokens)
    }))
    .filter(({ request, matchScore }) => {
      if (type !== "all" && request.type !== type) {
        return false;
      }

      if (status !== "all" && request.status !== status) {
        return false;
      }

      if (queryTokens.length && matchScore < 0) {
        return false;
      }

      return true;
    });

  const sorted = [...filtered].sort((left, right) => {
    const leftRequest = left.request;
    const rightRequest = right.request;

    if (sort === "newest") {
      return new Date(rightRequest.createdAt) - new Date(leftRequest.createdAt);
    }

    if (sort === "votes") {
      return rightRequest.votes - leftRequest.votes || new Date(rightRequest.createdAt) - new Date(leftRequest.createdAt);
    }

    if (sort === "status") {
      return statusOrder.indexOf(leftRequest.status) - statusOrder.indexOf(rightRequest.status) || rightRequest.votes - leftRequest.votes;
    }

    return (
      rightRequest.trendScore - leftRequest.trendScore ||
      rightRequest.votes - leftRequest.votes ||
      new Date(rightRequest.createdAt) - new Date(leftRequest.createdAt)
    );
  });

  return sorted.map(({ request }) => ({ ...request }));
}

function duplicateScore(entry, candidate) {
  if (entry.type !== candidate.type) {
    return 0;
  }

  const candidateKey = candidate.normalizedKey ?? buildNormalizedKey(candidate);
  const entryKey = buildNormalizedKey(entry);
  if (candidateKey === entryKey) {
    return 100;
  }

  const entryTokens = tokenize(buildRequestText(entry));
  const candidateTokens = tokenize(buildRequestText(candidate));
  const shared = entryTokens.filter((token) => candidateTokens.includes(token)).length;
  const union = new Set([...entryTokens, ...candidateTokens]).size || 1;
  let score = Math.round((shared / union) * 70);

  if (entry.type === "scene") {
    if ((entry.fields?.titleName ?? "") && normalizeText(entry.fields?.titleName) === normalizeText(candidate.fields?.titleName)) {
      score += 20;
    }

    if ((entry.fields?.season ?? "") && entry.fields?.season === candidate.fields?.season) {
      score += 10;
    }

    if ((entry.fields?.episode ?? "") && entry.fields?.episode === candidate.fields?.episode) {
      score += 10;
    }

    if ((entry.fields?.timestamp ?? "") && entry.fields?.timestamp === candidate.fields?.timestamp) {
      score += 12;
    }
  }

  if (entry.type === "title" && normalizeText(entry.fields?.titleName) === normalizeText(candidate.fields?.titleName)) {
    score += 18;
  }

  if (entry.type === "person" && normalizeText(entry.fields?.name) === normalizeText(candidate.fields?.name)) {
    score += 18;
  }

  return score;
}

export function rankDuplicateCandidates(entry, requests, options = {}) {
  const limit = options.limit ?? 4;
  const excludeId = options.excludeId ?? null;

  return requests
    .filter((candidate) => candidate.id !== excludeId)
    .map((candidate) => {
      const score = duplicateScore(entry, candidate);
      return {
        id: candidate.id,
        score,
        title: candidate.title,
        status: candidate.status,
        votes: candidate.votes,
        subtitle: candidate.subtitle,
        type: candidate.type
      };
    })
    .filter((candidate) => candidate.score >= 28)
    .sort((left, right) => right.score - left.score || right.votes - left.votes)
    .slice(0, limit);
}
