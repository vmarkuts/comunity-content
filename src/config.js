export const APP_NAME = "Signal Room";
export const LOGIN_URL = "https://media.example.com/login";

export const REQUEST_TYPES = [
  { value: "person", label: "Person" },
  { value: "title", label: "Title" },
  { value: "scene", label: "Scene" }
];

export const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "under review", label: "Under review" },
  { value: "in progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "declined", label: "Declined" },
  { value: "duplicate", label: "Duplicate" }
];

export const SORT_OPTIONS = [
  { value: "trending", label: "Trending" },
  { value: "newest", label: "Newest" },
  { value: "status", label: "Status" },
  { value: "votes", label: "Most votes" }
];

export const OWNER_EDITABLE_STATUSES = new Set(["pending", "under review"]);

export const TYPE_FIELDS = {
  person: ["name", "knownFor", "notes"],
  title: ["titleName", "year", "format"],
  scene: ["titleName", "season", "episode", "timestamp", "sceneDescription"]
};

export const STATUS_TONE = {
  pending: "neutral",
  "under review": "warm",
  "in progress": "active",
  completed: "success",
  declined: "danger",
  duplicate: "muted"
};

