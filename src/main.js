import { LOGIN_URL } from "./config.js";
import { createAuthAdapter } from "./adapters/authAdapter.js";
import { createRequestRepository } from "./adapters/requestRepository.js";
import { seedUsers } from "./data/seed.js";
import { getRoute, navigate } from "./router.js";
import { readFormPayload, renderApp, renderDuplicateResults, syncTypePanels } from "./views/render.js";

const storage = window.localStorage;
const authAdapter = createAuthAdapter({
  users: seedUsers,
  storage,
  loginUrl: LOGIN_URL
});

const requestRepository = createRequestRepository({
  storage,
  users: seedUsers
});

const app = document.getElementById("app");
const uiState = {
  boardFilters: {
    query: "",
    type: "all",
    status: "all",
    sort: "trending"
  },
  toast: "",
  loginPrompt: null
};

let toastTimer = null;

function showToast(message) {
  uiState.toast = message;
  render();
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    uiState.toast = "";
    render();
  }, 2600);
}

function showLoginPrompt(targetRoute, message) {
  uiState.loginPrompt = {
    redirectUrl: authAdapter.buildLoginUrl(targetRoute),
    targetRoute,
    message
  };
  render();
}

function currentAuth() {
  return authAdapter.getSnapshot();
}

function attachVoteState(requests, auth) {
  return requests.map((request) => ({
    ...request,
    userHasVoted: auth.currentUser ? requestRepository.hasUserVoted(request.id, auth.currentUser.id) : false
  }));
}

function buildModel() {
  const route = getRoute();
  const auth = currentAuth();
  const allRequests = attachVoteState(requestRepository.getAllRequests(), auth);
  const metrics = requestRepository.listAdminMetrics();
  const boardResults = attachVoteState(requestRepository.listRequests(uiState.boardFilters), auth);
  const trending = [...boardResults].slice(0, 3);
  const detailRequest = route.name === "request" ? allRequests.find((request) => request.id === route.id) ?? null : null;
  const relatedDuplicates = detailRequest
    ? requestRepository.findPotentialDuplicates(
        {
          type: detailRequest.type,
          description: detailRequest.description,
          fields: detailRequest.fields
        },
        { excludeId: detailRequest.id }
      )
    : [];
  const editRequest = route.name === "edit" ? allRequests.find((request) => request.id === route.id) ?? null : null;
  const canEditRequest = Boolean(
    editRequest &&
      auth.currentUser &&
      (auth.isAdmin || editRequest.submittedBy === auth.currentUser.id)
  );
  const myRequests = auth.currentUser ? attachVoteState(requestRepository.listMyRequests(auth.currentUser.id), auth) : [];

  return {
    route,
    auth,
    metrics,
    allRequests,
    boardResults,
    boardFilters: uiState.boardFilters,
    trending,
    detailRequest,
    relatedDuplicates,
    editRequest,
    canEditRequest,
    myRequests,
    toast: uiState.toast,
    loginPrompt: uiState.loginPrompt
  };
}

function syncFormDuplicates() {
  const form = document.getElementById("request-form");
  if (!form) {
    return;
  }

  syncTypePanels(form);
  const payload = readFormPayload(form);
  const route = getRoute();
  const candidates = requestRepository.findPotentialDuplicates(payload, {
    excludeId: route.name === "edit" ? route.id : null
  });
  const target = document.getElementById("duplicate-results");
  if (target) {
    target.innerHTML = renderDuplicateResults(candidates);
  }
}

function render() {
  app.innerHTML = renderApp(buildModel());
  syncFormDuplicates();
}

function applyBoardFilters(form) {
  const data = new FormData(form);
  uiState.boardFilters = {
    query: data.get("query")?.toString() ?? "",
    type: data.get("type")?.toString() ?? "all",
    status: data.get("status")?.toString() ?? "all",
    sort: data.get("sort")?.toString() ?? "trending"
  };
  render();
}

function handleVote(requestId) {
  const auth = currentAuth();
  if (!auth.isAuthenticated || !auth.currentUser) {
    showLoginPrompt(`#/request/${requestId}`, "Voting requires an authenticated session tied to the existing Firebase login flow.");
    return;
  }

  requestRepository.toggleVote(requestId, auth.currentUser.id);
  showToast("Vote state updated");
}

function handleEditRequest(requestId) {
  const auth = currentAuth();
  if (!auth.isAuthenticated) {
    showLoginPrompt(`#/edit/${requestId}`, "Editing is limited to authenticated users and eligible statuses.");
    return;
  }

  navigate(`/edit/${requestId}`);
}

function handleRequestSubmit(form) {
  const auth = currentAuth();
  if (!auth.isAuthenticated || !auth.currentUser) {
    showLoginPrompt("#/new", "Submitting a request requires login through the existing site flow.");
    return;
  }

  const payload = readFormPayload(form);
  const mode = form.dataset.mode;
  try {
    const request =
      mode === "edit"
        ? requestRepository.editRequest(form.dataset.requestId, payload, auth.currentUser.id, auth.isAdmin)
        : requestRepository.submitRequest(payload, auth.currentUser.id);

    navigate(`/request/${request.id}`);
    showToast(mode === "edit" ? "Request updated" : "Request submitted");
  } catch (error) {
    showToast(error.message);
  }
}

function handleAdminUpdate(trigger) {
  const auth = currentAuth();
  if (!auth.isAdmin) {
    showLoginPrompt("#/admin", "Admin-only moderation controls are gated by role.");
    return;
  }

  const form = trigger.closest(".admin-form");
  const requestId = trigger.dataset.requestId;
  const data = new FormData(form);
  const status = data.get("status")?.toString() ?? "pending";
  const duplicateTarget = data.get("duplicateTarget")?.toString() ?? "";
  const declineReason = data.get("declineReason")?.toString() ?? "";
  const completionUrl = data.get("completionUrl")?.toString() ?? "";

  try {
    if (status === "duplicate" && duplicateTarget) {
      requestRepository.mergeDuplicate(requestId, duplicateTarget, true);
      showToast("Duplicate merged into canonical request");
    } else {
      requestRepository.updateStatus(
        requestId,
        {
          status,
          declineReason,
          completionUrl
        },
        true
      );
      showToast("Admin update applied");
    }
  } catch (error) {
    showToast(error.message);
  }
}

window.addEventListener("hashchange", render);

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) {
    return;
  }

  const action = trigger.dataset.action;

  if (action === "set-session") {
    authAdapter.setMode(trigger.dataset.mode);
    uiState.loginPrompt = null;
    render();
    return;
  }

  if (action === "reset-demo") {
    requestRepository.reset();
    uiState.boardFilters = {
      query: "",
      type: "all",
      status: "all",
      sort: "trending"
    };
    showToast("Demo state reset");
    return;
  }

  if (action === "vote") {
    handleVote(trigger.dataset.requestId);
    return;
  }

  if (action === "show-login-demo") {
    showLoginPrompt(
      trigger.dataset.targetRoute || "#/new",
      "Switch to needed role in the demo session control."
    );
    return;
  }

  if (action === "edit-request") {
    handleEditRequest(trigger.dataset.requestId);
    return;
  }

  if (action === "apply-admin-status") {
    handleAdminUpdate(trigger);
    return;
  }

  if (action === "close-login-prompt") {
    uiState.loginPrompt = null;
    render();
  }
});

document.addEventListener("change", (event) => {
  const boardForm = event.target.closest("#board-filters");
  if (boardForm) {
    applyBoardFilters(boardForm);
    return;
  }

  const requestForm = event.target.closest("#request-form");
  if (requestForm) {
    syncFormDuplicates();
  }
});

document.addEventListener("input", (event) => {
  const requestForm = event.target.closest("#request-form");
  if (requestForm) {
    syncFormDuplicates();
  }
});

document.addEventListener("submit", (event) => {
  const requestForm = event.target.closest("#request-form");
  if (!requestForm) {
    return;
  }

  event.preventDefault();
  handleRequestSubmit(requestForm);
});

if (!window.location.hash) {
  navigate("/board");
} else {
  render();
}
