import { APP_NAME, REQUEST_TYPES, SORT_OPTIONS, STATUS_OPTIONS, STATUS_TONE, TYPE_FIELDS } from "../config.js";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(value, style = "short") {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en", {
    month: style === "short" ? "short" : "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function formatTypeLabel(type) {
  return REQUEST_TYPES.find((entry) => entry.value === type)?.label ?? type;
}

function statusBadge(status) {
  return `<span class="status-badge status-badge-${STATUS_TONE[status] ?? "neutral"}">${escapeHtml(status)}</span>`;
}

function avatar(user) {
  if (!user) {
    return `<span class="avatar avatar-muted">?</span>`;
  }

  return `<span class="avatar">${escapeHtml(user.avatar)}</span>`;
}

function renderHeader({ auth, route }) {
  const snapshot = auth;
  const userLabel = snapshot.currentUser ? snapshot.currentUser.displayName : "Guest";

  return `
    <header class="topbar">
      <div class="brand-block">
        <a class="brand" href="#/board">
          <span class="brand-mark">SR</span>
          <span>
            <strong>${APP_NAME}</strong>
            <small>Community request board</small>
          </span>
        </a>
      </div>
      <nav class="topnav">
        <a class="${route.name === "board" ? "is-current" : ""}" href="#/board">Board</a>
        <a class="${route.name === "new" ? "is-current" : ""}" href="#/new">New request</a>
        <a class="${route.name === "my-requests" ? "is-current" : ""}" href="#/my-requests">My requests</a>
        <a class="${route.name === "admin" ? "is-current" : ""}" href="#/admin">Admin</a>
      </nav>
      <div class="session-chip">
        ${avatar(snapshot.currentUser)}
        <span>
          <strong>${escapeHtml(userLabel)}</strong>
          <small>${snapshot.isAdmin ? "Admin mode" : snapshot.isAuthenticated ? "Member mode" : "Guest mode"}</small>
        </span>
      </div>
    </header>
  `;
}

function renderDemoDock(auth) {
  return `
    <aside class="demo-dock">
      <div class="demo-dock-panel">
        <p class="eyebrow">Demo session</p>
        <h3>Switch the review state</h3>
        <div class="session-toggle">
          <button class="${auth.mode === "guest" ? "is-active" : ""}" data-action="set-session" data-mode="guest">Guest</button>
          <button class="${auth.mode === "member" ? "is-active" : ""}" data-action="set-session" data-mode="member">Member</button>
          <button class="${auth.mode === "admin" ? "is-active" : ""}" data-action="set-session" data-mode="admin">Admin</button>
        </div>
        <p class="support-copy">Guest shows public browsing only. Member unlocks submit, edit, and vote. Admin unlocks triage and analytics.</p>
        <button class="ghost-button" data-action="reset-demo">Reset demo data</button>
      </div>
    </aside>
  `;
}

function renderMetricRibbon(metrics) {
  return `
    <div class="metric-ribbon">
      <article>
        <strong>${metrics.cards.total}</strong>
        <span>Total requests</span>
      </article>
      <article>
        <strong>${metrics.cards.open}</strong>
        <span>Open queue</span>
      </article>
      <article>
        <strong>${metrics.cards.completed}</strong>
        <span>Completed</span>
      </article>
      <article>
        <strong>${metrics.cards.duplicates}</strong>
        <span>Merged duplicates</span>
      </article>
    </div>
  `;
}

function renderTrending(trending) {
  return `
    <section class="trending-strip">
      <div class="section-heading">
        <div>
          <p class="eyebrow">What the backlog is pulling toward</p>
          <h2>Trending right now</h2>
        </div>
      </div>
      <div class="trending-grid">
        ${trending
          .map(
            (request) => `
              <a class="trending-card" href="#/request/${request.id}">
                <span class="capsule">${escapeHtml(formatTypeLabel(request.type))}</span>
                ${statusBadge(request.status)}
                <h3>${escapeHtml(request.title)}</h3>
                <p>${escapeHtml(request.subtitle)}</p>
                <footer>
                  <span>${request.votes} votes</span>
                  <span>${formatDate(request.createdAt)}</span>
                </footer>
              </a>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderRequestCard(request, auth, showOwner = false) {
  const owner = showOwner && request.submittedByUser ? `<span>${escapeHtml(request.submittedByUser.displayName)}</span>` : "";
  const voted = auth.currentUser ? request.userHasVoted : false;
  const voteLabel = voted ? "Voted" : "Vote";

  return `
    <article class="request-card">
      <div class="request-card-head">
        <span class="capsule">${escapeHtml(formatTypeLabel(request.type))}</span>
        ${statusBadge(request.status)}
      </div>
      <a class="request-card-link" href="#/request/${request.id}">
        <h3>${escapeHtml(request.title)}</h3>
        <p>${escapeHtml(request.subtitle)}</p>
      </a>
      <p class="request-card-description">${escapeHtml(request.description)}</p>
      <footer class="request-card-footer">
        <div class="request-card-meta">
          <span>${formatDate(request.createdAt)}</span>
          <span>${request.votes} votes</span>
          ${owner}
        </div>
        <button class="vote-button ${voted ? "is-voted" : ""}" data-action="vote" data-request-id="${request.id}">
          ${voteLabel}
        </button>
      </footer>
    </article>
  `;
}

function renderBoardPage({ boardResults, boardFilters, trending, metrics, auth }) {
  return `
    <section class="hero hero-board">
      <div class="hero-copy">
        <p class="eyebrow">Public board</p>
        <h1>Let the community surface what gets covered next.</h1>
        <p>Browse the imported backlog, spot duplicate demand, and show how voting shapes the internal queue without forcing users into email threads.</p>
        <div class="hero-actions">
          <a class="primary-button" href="#/new">Submit a request</a>
          <a class="ghost-button" href="#/admin">View admin triage</a>
        </div>
      </div>
      <div class="hero-panel">
        ${renderMetricRibbon(metrics)}
      </div>
    </section>

    <section class="panel filter-panel">
      <form id="board-filters" class="filter-form">
        <label>
          <span>Search requests</span>
          <input type="search" name="query" value="${escapeHtml(boardFilters.query)}" placeholder="Search people, titles, scenes" />
        </label>
        <label>
          <span>Type</span>
          <select name="type">
            <option value="all"${boardFilters.type === "all" ? " selected" : ""}>All types</option>
            ${REQUEST_TYPES.map((type) => `<option value="${type.value}"${boardFilters.type === type.value ? " selected" : ""}>${escapeHtml(type.label)}</option>`).join("")}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select name="status">
            <option value="all"${boardFilters.status === "all" ? " selected" : ""}>All statuses</option>
            ${STATUS_OPTIONS.map((status) => `<option value="${status.value}"${boardFilters.status === status.value ? " selected" : ""}>${escapeHtml(status.label)}</option>`).join("")}
          </select>
        </label>
        <label>
          <span>Sort</span>
          <select name="sort">
            ${SORT_OPTIONS.map((sort) => `<option value="${sort.value}"${boardFilters.sort === sort.value ? " selected" : ""}>${escapeHtml(sort.label)}</option>`).join("")}
          </select>
        </label>
      </form>
    </section>

    ${renderTrending(trending)}

    <section class="section-heading">
      <div>
        <p class="eyebrow">Backlog view</p>
        <h2>${boardResults.length} requests in view</h2>
      </div>
    </section>

    <section class="request-grid">
      ${boardResults.map((request) => renderRequestCard(request, auth)).join("")}
    </section>
  `;
}

function renderFieldList(request) {
  const pairs =
    request.type === "person"
      ? [
          ["Name", request.fields.name],
          ["Known for", request.fields.knownFor],
          ["Notes", request.fields.notes]
        ]
      : request.type === "title"
        ? [
            ["Title", request.fields.titleName],
            ["Year", request.fields.year],
            ["Format", request.fields.format]
          ]
        : [
            ["Title", request.fields.titleName],
            ["Season", request.fields.season],
            ["Episode", request.fields.episode],
            ["Timestamp", request.fields.timestamp],
            ["Scene notes", request.fields.sceneDescription]
          ];

  return `
    <dl class="detail-grid">
      ${pairs
        .map(
          ([label, value]) => `
            <div>
              <dt>${escapeHtml(label)}</dt>
              <dd>${escapeHtml(value ?? "")}</dd>
            </div>
          `
        )
        .join("")}
    </dl>
  `;
}

function renderDetailPage({ request, relatedDuplicates, auth }) {
  if (!request) {
    return renderNotFound();
  }

  const voteLabel = request.userHasVoted ? "Voted" : "Vote for this";
  const ownerCanEdit = auth.currentUser && (auth.currentUser.id === request.submittedBy || auth.isAdmin);

  return `
    <section class="hero hero-detail">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(formatTypeLabel(request.type))}</p>
        <h1>${escapeHtml(request.title)}</h1>
        <p>${escapeHtml(request.description)}</p>
        <div class="hero-actions">
          <button class="primary-button ${request.userHasVoted ? "is-voted" : ""}" data-action="vote" data-request-id="${request.id}">
            ${voteLabel} · ${request.votes}
          </button>
          ${ownerCanEdit ? `<button class="ghost-button" data-action="edit-request" data-request-id="${request.id}">Edit request</button>` : ""}
        </div>
      </div>
      <aside class="detail-side panel">
        <div class="meta-stack">
          ${statusBadge(request.status)}
          <div>
            <small>Submitted</small>
            <strong>${formatDate(request.createdAt, "long")}</strong>
          </div>
          <div>
            <small>Updated</small>
            <strong>${formatDate(request.updatedAt, "long")}</strong>
          </div>
          <div>
            <small>Requested by</small>
            <strong>${escapeHtml(request.submittedByUser?.displayName ?? "Imported backlog")}</strong>
          </div>
        </div>
      </aside>
    </section>

    ${request.status === "duplicate" && request.duplicateOf ? `
      <section class="notice-banner">
        <strong>Merged as duplicate.</strong>
        <a href="#/request/${request.duplicateOf}">Open the canonical request</a>
      </section>
    ` : ""}

    ${request.status === "completed" && request.completionUrl ? `
      <section class="notice-banner notice-banner-success">
        <strong>Completed.</strong>
        <a href="${escapeHtml(request.completionUrl)}" target="_blank" rel="noreferrer">Open the linked page</a>
      </section>
    ` : ""}

    ${request.status === "declined" && request.declineReason ? `
      <section class="notice-banner notice-banner-danger">
        <strong>Declined.</strong>
        <span>${escapeHtml(request.declineReason)}</span>
      </section>
    ` : ""}

    <section class="content-split">
      <article class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Full request details</p>
            <h2>Structured payload</h2>
          </div>
        </div>
        ${renderFieldList(request)}
      </article>
      <aside class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Possible overlaps</p>
            <h2>Similar requests</h2>
          </div>
        </div>
        <div class="mini-list">
          ${relatedDuplicates.length
            ? relatedDuplicates
                .map(
                  (candidate) => `
                    <a class="mini-card" href="#/request/${candidate.id}">
                      <strong>${escapeHtml(candidate.title)}</strong>
                      <span>${escapeHtml(candidate.subtitle)}</span>
                      <footer>
                        <span>${candidate.score}% match</span>
                        <span>${candidate.votes} votes</span>
                      </footer>
                    </a>
                  `
                )
                .join("")
            : `<div class="empty-card"><strong>No close overlap found</strong><span>This request stands on its own in the current backlog.</span></div>`}
        </div>
      </aside>
    </section>
  `;
}

function renderAccessGate({ title, message, targetRoute = "#/new", compact = false }) {
  return `
    <section class="panel access-gate ${compact ? "is-compact" : ""}">
      <p class="eyebrow">Protected action</p>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(message)}</p>
      <button class="primary-button" data-action="show-login-demo" data-target-route="${escapeHtml(targetRoute)}">Preview auth redirect</button>
    </section>
  `;
}

function renderFormPage({ auth, request, isEdit }) {
  if (!auth.isAuthenticated) {
    return renderAccessGate({
      title: "Sign in to submit or edit requests",
      message: "The public board stays open, but request creation and editing follow the existing auth flow.",
      targetRoute: "#/new"
    });
  }

  const values = request ?? {
    type: "person",
    description: "",
    fields: {
      name: "",
      knownFor: "",
      notes: "",
      titleName: "",
      year: "",
      format: "",
      season: "",
      episode: "",
      timestamp: "",
      sceneDescription: ""
    }
  };

  return `
    <section class="hero hero-form">
      <div class="hero-copy">
        <p class="eyebrow">${isEdit ? "Edit request" : "New request"}</p>
        <h1>${isEdit ? "Refine an existing submission" : "Turn email chaos into a structured queue"}</h1>
        <p>Each request type uses a different payload shape. Duplicate suggestions stay visible while the user types so likely overlaps can be spotted before submit.</p>
      </div>
    </section>

    <section class="content-split">
      <form id="request-form" class="panel request-form" data-mode="${isEdit ? "edit" : "new"}" ${request ? `data-request-id="${request.id}"` : ""}>
        <label>
          <span>Request type</span>
          <select name="type">
            ${REQUEST_TYPES.map((type) => `<option value="${type.value}"${values.type === type.value ? " selected" : ""}>${escapeHtml(type.label)}</option>`).join("")}
          </select>
        </label>

        <div class="type-panels">
          <div class="type-panel" data-type-panel="person">
            <label>
              <span>Person name</span>
              <input name="name" value="${escapeHtml(values.fields.name ?? "")}" placeholder="Example: Rebecca Ferguson" />
            </label>
            <label>
              <span>Known for</span>
              <input name="knownFor" value="${escapeHtml(values.fields.knownFor ?? "")}" placeholder="Titles, franchises, standout roles" />
            </label>
            <label>
              <span>Notes</span>
              <textarea name="notes" rows="4" placeholder="Why is this person worth prioritizing?">${escapeHtml(values.fields.notes ?? "")}</textarea>
            </label>
          </div>

          <div class="type-panel" data-type-panel="title">
            <label>
              <span>Title name</span>
              <input name="titleName" value="${escapeHtml(values.fields.titleName ?? "")}" placeholder="Example: Severance" />
            </label>
            <div class="inline-grid">
              <label>
                <span>Year</span>
                <input name="year" value="${escapeHtml(values.fields.year ?? "")}" placeholder="2024" />
              </label>
              <label>
                <span>Format</span>
                <input name="format" value="${escapeHtml(values.fields.format ?? "")}" placeholder="Film, Series, Special" />
              </label>
            </div>
          </div>

          <div class="type-panel" data-type-panel="scene">
            <label>
              <span>Known title</span>
              <input name="sceneTitleName" value="${escapeHtml(values.fields.titleName ?? "")}" placeholder="Example: The Last of Us" />
            </label>
            <div class="inline-grid inline-grid-three">
              <label>
                <span>Season</span>
                <input name="season" value="${escapeHtml(values.fields.season ?? "")}" placeholder="1" />
              </label>
              <label>
                <span>Episode</span>
                <input name="episode" value="${escapeHtml(values.fields.episode ?? "")}" placeholder="3" />
              </label>
              <label>
                <span>Timestamp</span>
                <input name="timestamp" value="${escapeHtml(values.fields.timestamp ?? "")}" placeholder="00:47:10" />
              </label>
            </div>
            <label>
              <span>Scene notes</span>
              <textarea name="sceneDescription" rows="4" placeholder="Describe the exact moment the user wants covered.">${escapeHtml(values.fields.sceneDescription ?? "")}</textarea>
            </label>
          </div>
        </div>

        <label>
          <span>Why should this be covered?</span>
          <textarea name="description" rows="4" placeholder="Add context, demand signals, or the intended coverage angle.">${escapeHtml(values.description ?? "")}</textarea>
        </label>

        <div class="form-actions">
          <button class="primary-button" type="submit">${isEdit ? "Save changes" : "Submit request"}</button>
          <a class="ghost-button" href="#/board">Back to board</a>
        </div>
      </form>

      <aside class="panel duplicate-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Deduplication preview</p>
            <h2>Likely overlaps</h2>
          </div>
        </div>
        <div id="duplicate-results" class="mini-list"></div>
      </aside>
    </section>
  `;
}

function renderMyRequestsPage({ auth, requests }) {
  if (!auth.isAuthenticated) {
    return renderAccessGate({
      title: "Sign in to view your request history",
      message: "This screen is where authenticated users see status updates and refine eligible submissions.",
      targetRoute: "#/my-requests"
    });
  }

  return `
    <section class="hero hero-my">
      <div class="hero-copy">
        <p class="eyebrow">My requests</p>
        <h1>Your submitted backlog at a glance</h1>
        <p>Show what the existing user base would expect after logging in: status visibility, a concise backlog view, and edit access while triage is still open.</p>
      </div>
    </section>

    <section class="request-grid">
      ${requests.length
        ? requests
            .map(
              (request) => `
                <article class="request-card">
                  <div class="request-card-head">
                    <span class="capsule">${escapeHtml(formatTypeLabel(request.type))}</span>
                    ${statusBadge(request.status)}
                  </div>
                  <a class="request-card-link" href="#/request/${request.id}">
                    <h3>${escapeHtml(request.title)}</h3>
                    <p>${escapeHtml(request.subtitle)}</p>
                  </a>
                  <p class="request-card-description">${escapeHtml(request.description)}</p>
                  <footer class="request-card-footer">
                    <div class="request-card-meta">
                      <span>${formatDate(request.updatedAt)}</span>
                      <span>${request.votes} votes</span>
                    </div>
                    <button class="ghost-button" data-action="edit-request" data-request-id="${request.id}">Edit</button>
                  </footer>
                </article>
              `
            )
            .join("")
        : `<div class="empty-card"><strong>No requests yet</strong><span>Switch to member mode and submit the first item to populate this view.</span></div>`}
    </section>
  `;
}

function renderAdminPage({ auth, metrics, allRequests }) {
  if (!auth.isAdmin) {
    return renderAccessGate({
      title: "Admin access required",
      message: "This route demonstrates the role-gated triage queue, merge actions, and analytics layer.",
      targetRoute: "#/admin"
    });
  }

  const peakVolume = Math.max(...metrics.monthlyVolume.map((item) => item.count), 1);

  return `
    <section class="hero hero-admin">
      <div class="hero-copy">
        <p class="eyebrow">Admin dashboard</p>
        <h1>Triage the queue by heat, not by inbox order.</h1>
        <p>This view simulates the day-to-day moderation workflow: sort open requests by vote pressure, merge duplicates, decline with reason, and link completed coverage back to the main site.</p>
      </div>
    </section>

    ${renderMetricRibbon(metrics)}

    <section class="content-split">
      <article class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Demand signals</p>
            <h2>Top requested names</h2>
          </div>
        </div>
        <div class="leaderboard">
          ${metrics.topNames
            .map(
              (item) => `
                <div class="leaderboard-row">
                  <strong>${escapeHtml(item.label)}</strong>
                  <span>${item.votes} votes</span>
                </div>
              `
            )
            .join("")}
        </div>
      </article>
      <article class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Volume trend</p>
            <h2>Requests over time</h2>
          </div>
        </div>
        <div class="bar-chart">
          ${metrics.monthlyVolume
            .map(
              (item) => `
                <div class="bar-column">
                  <div class="bar" style="height:${Math.max(14, Math.round((item.count / peakVolume) * 180))}px"></div>
                  <strong>${escapeHtml(item.label)}</strong>
                  <span>${item.count}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </article>
    </section>

    <section class="section-heading">
      <div>
        <p class="eyebrow">Open queue</p>
        <h2>${metrics.queue.length} requests awaiting action</h2>
      </div>
    </section>

    <section class="queue-list">
      ${metrics.queue
        .map(
          (request) => `
            <article class="queue-card panel">
              <div class="queue-card-main">
                <div class="request-card-head">
                  <span class="capsule">${escapeHtml(formatTypeLabel(request.type))}</span>
                  ${statusBadge(request.status)}
                </div>
                <a class="request-card-link" href="#/request/${request.id}">
                  <h3>${escapeHtml(request.title)}</h3>
                  <p>${escapeHtml(request.subtitle)}</p>
                </a>
                <p class="request-card-description">${escapeHtml(request.description)}</p>
                <div class="request-card-meta">
                  <span>${request.votes} votes</span>
                  <span>${formatDate(request.createdAt)}</span>
                  <span>${escapeHtml(request.submittedByUser?.displayName ?? "Imported")}</span>
                </div>
              </div>
              <form class="admin-form" data-admin-request-id="${request.id}">
                <label>
                  <span>Status</span>
                  <select name="status">
                    ${STATUS_OPTIONS.map((status) => `<option value="${status.value}"${request.status === status.value ? " selected" : ""}>${escapeHtml(status.label)}</option>`).join("")}
                  </select>
                </label>
                <label>
                  <span>Duplicate target</span>
                  <select name="duplicateTarget">
                    <option value="">Select canonical request</option>
                    ${allRequests
                      .filter((candidate) => candidate.id !== request.id)
                      .sort((left, right) => right.votes - left.votes)
                      .map((candidate) => `<option value="${candidate.id}"${request.duplicateOf === candidate.id ? " selected" : ""}>${escapeHtml(candidate.title)} · ${candidate.votes} votes</option>`)
                      .join("")}
                  </select>
                </label>
                <label>
                  <span>Decline reason</span>
                  <input name="declineReason" value="${escapeHtml(request.declineReason ?? "")}" placeholder="Visible to the user on the request detail page" />
                </label>
                <label>
                  <span>Completion link</span>
                  <input name="completionUrl" value="${escapeHtml(request.completionUrl ?? "")}" placeholder="https://media.example.com/path" />
                </label>
                <button class="primary-button" type="button" data-action="apply-admin-status" data-request-id="${request.id}">Apply update</button>
              </form>
            </article>
          `
        )
        .join("")}
    </section>
  `;
}

function renderNotFound() {
  return `
    <section class="panel access-gate">
      <p class="eyebrow">Missing route</p>
      <h2>That page does not exist in the prototype</h2>
      <a class="primary-button" href="#/board">Return to board</a>
    </section>
  `;
}

function renderToast(toast) {
  if (!toast) {
    return "";
  }

  return `<div class="toast">${escapeHtml(toast)}</div>`;
}

function renderLoginPrompt(loginPrompt) {
  if (!loginPrompt) {
    return "";
  }

  return `
    <div class="overlay">
      <div class="overlay-card panel">
        <p class="eyebrow">Authentication required</p>
        <h2>Sign in required</h2>
        <p>${escapeHtml(loginPrompt.message)}</p>
        <div class="form-actions">
          <button class="ghost-button" data-action="close-login-prompt">Keep browsing</button>
        </div>
      </div>
    </div>
  `;
}

export function renderDuplicateResults(candidates) {
  if (!candidates.length) {
    return `<div class="empty-card"><strong>No strong duplicate yet</strong><span>The current input looks distinct enough to keep submitting.</span></div>`;
  }

  return candidates
    .map(
      (candidate) => `
        <a class="mini-card" href="#/request/${candidate.id}">
          <strong>${escapeHtml(candidate.title)}</strong>
          <span>${escapeHtml(candidate.subtitle)}</span>
          <footer>
            <span>${candidate.score}% similarity</span>
            <span>${candidate.votes} votes</span>
          </footer>
        </a>
      `
    )
    .join("");
}

export function renderApp(model) {
  const page =
    model.route.name === "board"
      ? renderBoardPage(model)
      : model.route.name === "request"
        ? renderDetailPage({
            request: model.detailRequest,
            relatedDuplicates: model.relatedDuplicates,
            auth: model.auth
          })
        : model.route.name === "new"
          ? renderFormPage({ auth: model.auth, request: null, isEdit: false })
          : model.route.name === "edit"
            ? model.editRequest
              ? model.canEditRequest
                ? renderFormPage({ auth: model.auth, request: model.editRequest, isEdit: true })
                : renderAccessGate({
                    title: "You cannot edit this request",
                    message: "Only the original submitter can edit while triage is still open. Admins can always override.",
                    targetRoute: `#/edit/${model.editRequest.id}`
                  })
              : renderNotFound()
            : model.route.name === "my-requests"
              ? renderMyRequestsPage({ auth: model.auth, requests: model.myRequests })
              : model.route.name === "admin"
                ? renderAdminPage({ auth: model.auth, metrics: model.metrics, allRequests: model.allRequests })
                : renderNotFound();

  return `
    <div class="app-shell">
      <div class="background-layer"></div>
      ${renderHeader(model)}
      <div class="layout-frame">
        <main class="page-content">
          ${page}
        </main>
        ${renderDemoDock(model.auth)}
      </div>
      ${renderToast(model.toast)}
      ${renderLoginPrompt(model.loginPrompt)}
    </div>
  `;
}

export function readFormPayload(form) {
  const formData = new FormData(form);
  const type = formData.get("type");

  if (type === "person") {
    return {
      type,
      description: formData.get("description")?.toString() ?? "",
      fields: {
        name: formData.get("name")?.toString() ?? "",
        knownFor: formData.get("knownFor")?.toString() ?? "",
        notes: formData.get("notes")?.toString() ?? ""
      }
    };
  }

  if (type === "title") {
    return {
      type,
      description: formData.get("description")?.toString() ?? "",
      fields: {
        titleName: formData.get("titleName")?.toString() ?? "",
        year: formData.get("year")?.toString() ?? "",
        format: formData.get("format")?.toString() ?? ""
      }
    };
  }

  return {
    type,
    description: formData.get("description")?.toString() ?? "",
    fields: {
      titleName: formData.get("sceneTitleName")?.toString() ?? "",
      season: formData.get("season")?.toString() ?? "",
      episode: formData.get("episode")?.toString() ?? "",
      timestamp: formData.get("timestamp")?.toString() ?? "",
      sceneDescription: formData.get("sceneDescription")?.toString() ?? ""
    }
  };
}

export function syncTypePanels(form) {
  if (!form) {
    return;
  }

  const type = form.elements.type.value;
  form.querySelectorAll("[data-type-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.typePanel !== type;
  });
}
