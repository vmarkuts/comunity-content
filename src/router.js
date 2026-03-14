export function getRoute(hash = window.location.hash) {
  const cleaned = hash.replace(/^#/, "");
  const path = cleaned || "/board";
  const segments = path.split("/").filter(Boolean);

  if (!segments.length || segments[0] === "board") {
    return { name: "board", id: null };
  }

  if (segments[0] === "request" && segments[1]) {
    return { name: "request", id: segments[1] };
  }

  if (segments[0] === "new") {
    return { name: "new", id: null };
  }

  if (segments[0] === "edit" && segments[1]) {
    return { name: "edit", id: segments[1] };
  }

  if (segments[0] === "my-requests") {
    return { name: "my-requests", id: null };
  }

  if (segments[0] === "admin") {
    return { name: "admin", id: null };
  }

  return { name: "not-found", id: null };
}

export function navigate(path) {
  const target = path.startsWith("#") ? path : `#${path.startsWith("/") ? path : `/${path}`}`;
  window.location.hash = target;
}

