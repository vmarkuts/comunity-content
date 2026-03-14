const STORAGE_KEY = "signal-room-auth";

export function createAuthAdapter({ users, storage, loginUrl }) {
  const defaults = {
    guest: null,
    member: "user-harper",
    admin: "user-morgan"
  };

  let session = load();

  function load() {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { mode: "guest", userId: null };
    }

    try {
      return JSON.parse(raw);
    } catch {
      return { mode: "guest", userId: null };
    }
  }

  function save() {
    storage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  function getUserById(userId) {
    return users.find((user) => user.id === userId) ?? null;
  }

  function getSnapshot() {
    const currentUser = getUserById(session.userId);
    return {
      currentUser,
      isAuthenticated: Boolean(currentUser),
      isAdmin: Boolean(currentUser?.roles.includes("admin")),
      loginUrl,
      mode: session.mode
    };
  }

  return {
    currentUser() {
      return getSnapshot().currentUser;
    },
    isAuthenticated() {
      return getSnapshot().isAuthenticated;
    },
    isAdmin() {
      return getSnapshot().isAdmin;
    },
    getSnapshot,
    setMode(mode) {
      session = {
        mode,
        userId: defaults[mode] ?? null
      };
      save();
      return getSnapshot();
    },
    buildLoginUrl(targetRoute = "#/new") {
      return `${loginUrl}?next=${encodeURIComponent(targetRoute)}`;
    },
    reset() {
      session = { mode: "guest", userId: null };
      save();
    }
  };
}

