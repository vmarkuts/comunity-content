export const seedUsers = [
  {
    id: "user-harper",
    displayName: "Harper Lane",
    avatar: "HL",
    roles: ["member"]
  },
  {
    id: "user-ellis",
    displayName: "Ellis Shaw",
    avatar: "ES",
    roles: ["member"]
  },
  {
    id: "user-morgan",
    displayName: "Morgan Reyes",
    avatar: "MR",
    roles: ["member", "admin"]
  }
];

export const seedRequests = [
  {
    id: "req-1001",
    type: "person",
    status: "pending",
    title: "Rebecca Ferguson",
    subtitle: "Person request",
    description: "Add a full profile page with credits, gallery, and related titles.",
    normalizedKey: "person-rebecca-ferguson",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-03-12T08:10:00.000Z",
    updatedAt: "2026-03-12T08:10:00.000Z",
    submittedBy: "user-harper",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      name: "Rebecca Ferguson",
      knownFor: "Dune, Silo, Mission: Impossible",
      notes: "There is strong audience interest from recent sci-fi releases."
    }
  },
  {
    id: "req-1002",
    type: "title",
    status: "under review",
    title: "Severance (2022)",
    subtitle: "Series coverage request",
    description: "Users want episode guides, cast pages, and scene-level highlights.",
    normalizedKey: "title-severance-2022-series",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-03-06T15:22:00.000Z",
    updatedAt: "2026-03-08T09:40:00.000Z",
    submittedBy: "user-ellis",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      titleName: "Severance",
      year: "2022",
      format: "Series"
    }
  },
  {
    id: "req-1003",
    type: "scene",
    status: "in progress",
    title: "The Last of Us",
    subtitle: "S1 E3 at 00:47:10",
    description: "Specific request for the Bill and Frank piano scene with timing and stills.",
    normalizedKey: "scene-the-last-of-us-s1-e3-004710",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-02-26T11:08:00.000Z",
    updatedAt: "2026-03-10T14:20:00.000Z",
    submittedBy: "user-harper",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      titleName: "The Last of Us",
      season: "1",
      episode: "3",
      timestamp: "00:47:10",
      sceneDescription: "Bill plays piano for Frank in the dining room."
    }
  },
  {
    id: "req-1004",
    type: "title",
    status: "completed",
    title: "Challengers (2024)",
    subtitle: "Film coverage request",
    description: "Film page and lead cast profiles requested repeatedly after release.",
    normalizedKey: "title-challengers-2024-film",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-02-19T12:45:00.000Z",
    updatedAt: "2026-03-02T16:11:00.000Z",
    submittedBy: "user-ellis",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "https://media.example.com/titles/challengers-2024",
    fields: {
      titleName: "Challengers",
      year: "2024",
      format: "Film"
    }
  },
  {
    id: "req-1005",
    type: "person",
    status: "duplicate",
    title: "Pedro Pascal",
    subtitle: "Merged into main request",
    description: "Merged after importing overlapping email backlog entries.",
    normalizedKey: "person-pedro-pascal",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-02-01T09:10:00.000Z",
    updatedAt: "2026-02-20T08:13:00.000Z",
    submittedBy: "user-ellis",
    duplicateOf: "req-1006",
    declineReason: "",
    completionUrl: "",
    fields: {
      name: "Pedro Pascal",
      knownFor: "The Last of Us, Narcos, The Mandalorian",
      notes: "Email backlog duplicate."
    }
  },
  {
    id: "req-1006",
    type: "person",
    status: "pending",
    title: "Pedro Pascal",
    subtitle: "Person request",
    description: "High-volume actor page request from both site feedback and email submissions.",
    normalizedKey: "person-pedro-pascal",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-01-28T10:18:00.000Z",
    updatedAt: "2026-03-04T13:12:00.000Z",
    submittedBy: "user-harper",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      name: "Pedro Pascal",
      knownFor: "The Last of Us, Gladiator II, Fantastic Four",
      notes: "Would benefit from filmography plus scene backlinks."
    }
  },
  {
    id: "req-1007",
    type: "scene",
    status: "pending",
    title: "The Bear",
    subtitle: "S2 E7 at 00:13:40",
    description: "Need a dedicated scene card for the kitchen breakdown sequence.",
    normalizedKey: "scene-the-bear-s2-e7-001340",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-03-11T17:30:00.000Z",
    updatedAt: "2026-03-11T17:30:00.000Z",
    submittedBy: "user-ellis",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      titleName: "The Bear",
      season: "2",
      episode: "7",
      timestamp: "00:13:40",
      sceneDescription: "Carmy loses control during prep and service."
    }
  },
  {
    id: "req-1008",
    type: "title",
    status: "declined",
    title: "Obscure Fan Edit",
    subtitle: "Non-canonical release",
    description: "Declined because the title is not an official public release.",
    normalizedKey: "title-obscure-fan-edit-2025-special",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-01-10T14:54:00.000Z",
    updatedAt: "2026-01-14T09:01:00.000Z",
    submittedBy: "user-harper",
    duplicateOf: null,
    declineReason: "Only official theatrical, streaming, or broadcast releases are eligible.",
    completionUrl: "",
    fields: {
      titleName: "Obscure Fan Edit",
      year: "2025",
      format: "Special"
    }
  },
  {
    id: "req-1009",
    type: "scene",
    status: "under review",
    title: "Euphoria",
    subtitle: "S2 E5 at 00:31:22",
    description: "Requested scene package with captions and cast links.",
    normalizedKey: "scene-euphoria-s2-e5-003122",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-03-02T19:15:00.000Z",
    updatedAt: "2026-03-09T07:18:00.000Z",
    submittedBy: "user-harper",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      titleName: "Euphoria",
      season: "2",
      episode: "5",
      timestamp: "00:31:22",
      sceneDescription: "Cassie hallway confrontation."
    }
  },
  {
    id: "req-1010",
    type: "title",
    status: "pending",
    title: "Silo (2023)",
    subtitle: "Series coverage request",
    description: "Community wants a full title page and cast links for current episodes.",
    normalizedKey: "title-silo-2023-series",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-03-13T10:42:00.000Z",
    updatedAt: "2026-03-13T10:42:00.000Z",
    submittedBy: "user-ellis",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      titleName: "Silo",
      year: "2023",
      format: "Series"
    }
  },
  {
    id: "req-1011",
    type: "person",
    status: "in progress",
    title: "Ayo Edebiri",
    subtitle: "Person request",
    description: "Requested for title associations and scene backlinks across multiple releases.",
    normalizedKey: "person-ayo-edebiri",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-02-14T18:04:00.000Z",
    updatedAt: "2026-03-03T12:51:00.000Z",
    submittedBy: "user-ellis",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "",
    fields: {
      name: "Ayo Edebiri",
      knownFor: "The Bear, Bottoms, Inside Out 2",
      notes: "Likely to drive cross-link traffic from current title coverage."
    }
  },
  {
    id: "req-1012",
    type: "scene",
    status: "completed",
    title: "House of the Dragon",
    subtitle: "S2 E4 at 00:52:05",
    description: "Completed scene request with stills and cast mentions.",
    normalizedKey: "scene-house-of-the-dragon-s2-e4-005205",
    votes: 0,
    trendScore: 0,
    createdAt: "2026-02-05T08:22:00.000Z",
    updatedAt: "2026-02-27T10:30:00.000Z",
    submittedBy: "user-harper",
    duplicateOf: null,
    declineReason: "",
    completionUrl: "https://media.example.com/scenes/house-of-the-dragon-s2e4-dragonpit",
    fields: {
      titleName: "House of the Dragon",
      season: "2",
      episode: "4",
      timestamp: "00:52:05",
      sceneDescription: "Dragonpit confrontation with named cast links."
    }
  }
];

export const seedVotes = [
  { requestId: "req-1001", userId: "user-morgan", createdAt: "2026-03-12T09:00:00.000Z" },
  { requestId: "req-1001", userId: "user-ellis", createdAt: "2026-03-12T09:05:00.000Z" },
  { requestId: "req-1002", userId: "user-harper", createdAt: "2026-03-07T10:01:00.000Z" },
  { requestId: "req-1002", userId: "user-morgan", createdAt: "2026-03-07T10:08:00.000Z" },
  { requestId: "req-1003", userId: "user-morgan", createdAt: "2026-03-01T11:12:00.000Z" },
  { requestId: "req-1003", userId: "user-ellis", createdAt: "2026-03-01T11:20:00.000Z" },
  { requestId: "req-1004", userId: "user-harper", createdAt: "2026-02-21T18:40:00.000Z" },
  { requestId: "req-1006", userId: "user-harper", createdAt: "2026-01-28T11:01:00.000Z" },
  { requestId: "req-1006", userId: "user-ellis", createdAt: "2026-01-28T11:03:00.000Z" },
  { requestId: "req-1006", userId: "user-morgan", createdAt: "2026-01-28T11:08:00.000Z" },
  { requestId: "req-1007", userId: "user-harper", createdAt: "2026-03-11T18:02:00.000Z" },
  { requestId: "req-1007", userId: "user-morgan", createdAt: "2026-03-11T18:09:00.000Z" },
  { requestId: "req-1009", userId: "user-ellis", createdAt: "2026-03-04T12:17:00.000Z" },
  { requestId: "req-1010", userId: "user-harper", createdAt: "2026-03-13T11:21:00.000Z" },
  { requestId: "req-1010", userId: "user-morgan", createdAt: "2026-03-13T11:23:00.000Z" },
  { requestId: "req-1011", userId: "user-harper", createdAt: "2026-02-15T10:33:00.000Z" },
  { requestId: "req-1011", userId: "user-morgan", createdAt: "2026-02-15T10:36:00.000Z" },
  { requestId: "req-1012", userId: "user-ellis", createdAt: "2026-02-07T09:15:00.000Z" }
];

