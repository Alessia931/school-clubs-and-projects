const starterActivities = [
  { id: "art-room", name: "The Art Room", category: "Arts", emoji: "🎨", description: "Make things, try new materials, and share whatever you dream up.", meeting: "Thursdays · Art room" },
  { id: "code-lab", name: "Code Lab", category: "Tech", emoji: "💻", description: "Build little games, learn to code, and help each other figure it out.", meeting: "Tuesdays · Computer lab" },
  { id: "green-team", name: "Green Team", category: "Outdoors", emoji: "🌱", description: "Make our school greener, one plant and good idea at a time.", meeting: "Wednesdays · Garden" },
  { id: "film-club", name: "Friday Film Club", category: "Arts", emoji: "🎬", description: "Watch, talk about, and make films together. Snacks are a bonus.", meeting: "Fridays · Room 12" },
  { id: "good-neighbors", name: "Good Neighbors", category: "Community", emoji: "💛", description: "Find small ways to make a big difference in our community.", meeting: "Mondays · Library" },
  { id: "chess-break", name: "Chess Break", category: "Community", emoji: "♟️", description: "New to chess or already a pro? Pull up a chair and play.", meeting: "Thursdays · Room 8" }
];

const storageKey = "gather-school-demo-v1";
let savedState = loadState();
let activeFilter = "All";
let searchTerm = "";
let toastTimer;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return {
      activities: Array.isArray(saved.activities) ? saved.activities : [],
      requests: Array.isArray(saved.requests) ? saved.requests : []
    };
  } catch (error) {
    console.warn("Could not load saved demo data.", error);
    return { activities: [], requests: [] };
  }
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(savedState));
  } catch (error) {
    console.warn("Could not save demo data in this browser.", error);
    showToast("Your browser could not save this change.");
  }
}

function allActivities() {
  return [...starterActivities, ...savedState.activities];
}

function createActivityCard(activity) {
  const card = document.createElement("article");
  card.className = "activity-card";

  const top = document.createElement("div");
  top.className = "card-top";
  const tag = document.createElement("span");
  tag.className = "category-tag";
  tag.dataset.category = activity.category;
  tag.textContent = activity.category;
  const emoji = document.createElement("span");
  emoji.className = "card-emoji";
  emoji.setAttribute("aria-hidden", "true");
  emoji.textContent = activity.emoji || "✨";
  top.append(tag, emoji);

  const title = document.createElement("h3");
  title.textContent = activity.name;
  const description = document.createElement("p");
  description.textContent = activity.description;
  const footer = document.createElement("div");
  footer.className = "card-footer";

  if (activity.pending) {
    const meeting = document.createElement("span");
    meeting.className = "meeting-note";
    meeting.textContent = "Submitted just now";
    const status = document.createElement("span");
    status.className = "pending-tag";
    status.textContent = "Awaiting review";
    footer.append(meeting, status);
  } else {
    const meeting = document.createElement("span");
    meeting.className = "meeting-note";
    meeting.textContent = activity.meeting;
    const joinButton = document.createElement("button");
    joinButton.type = "button";
    joinButton.className = "join-button";
    const requested = savedState.requests.includes(activity.id);
    joinButton.textContent = requested ? "Request sent ✓" : "Ask to join →";
    joinButton.disabled = requested;
    joinButton.setAttribute("aria-label", `${requested ? "Join request sent for" : "Ask to join"} ${activity.name}`);
    joinButton.addEventListener("click", () => requestToJoin(activity));
    footer.append(meeting, joinButton);
  }

  card.append(top, title, description, footer);
  return card;
}

function renderActivities() {
  const grid = document.querySelector("#activity-grid");
  const empty = document.querySelector("#empty-state");
  const activities = allActivities().filter((activity) => {
    const matchesCategory = activeFilter === "All" || activity.category === activeFilter;
    const searchable = `${activity.name} ${activity.category} ${activity.description}`.toLowerCase();
    return matchesCategory && searchable.includes(searchTerm);
  });

  grid.replaceChildren(...activities.map(createActivityCard));
  empty.hidden = activities.length > 0;
  document.querySelector("#activity-count").textContent = allActivities().length;
}

function renderRequests() {
  const list = document.querySelector("#requests-list");
  const requested = savedState.requests
    .map((id) => starterActivities.find((activity) => activity.id === id))
    .filter(Boolean);

  if (!requested.length) {
    const message = document.createElement("p");
    message.className = "muted";
    message.textContent = "You haven’t requested to join anything yet.";
    list.replaceChildren(message);
    return;
  }

  list.replaceChildren(...requested.map((activity) => {
    const row = document.createElement("div");
    row.className = "request-item";
    const name = document.createElement("strong");
    name.textContent = activity.name;
    const status = document.createElement("span");
    status.className = "request-status";
    status.textContent = "REQUEST SENT";
    row.append(name, status);
    return row;
  }));
}

function requestToJoin(activity) {
  if (!savedState.requests.includes(activity.id)) {
    savedState.requests.push(activity.id);
    saveState();
    renderActivities();
    renderRequests();
    showToast(`Your request to join ${activity.name} has been noted.`);
  }
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
}

const dialog = document.querySelector("#create-dialog");
document.querySelector("#open-create").addEventListener("click", () => dialog.showModal());
document.querySelector("#open-create-bottom").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-create").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelector("#create-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "");
  if (!name || !description) return;

  const emojiByCategory = { Arts: "🎨", Tech: "💡", Community: "💛", Outdoors: "🌱" };
  savedState.activities.push({
    id: `idea-${Date.now()}`,
    name,
    description,
    category,
    emoji: emojiByCategory[category] || "✨",
    pending: true
  });
  saveState();
  renderActivities();
  form.reset();
  document.querySelector("#form-message").textContent = "Your idea is waiting for teacher review.";
  showToast("Idea submitted for teacher review.");
  window.setTimeout(() => {
    dialog.close();
    document.querySelector("#form-message").textContent = "";
  }, 1100);
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item === button));
    renderActivities();
  });
});

document.querySelector("#search").addEventListener("input", (event) => {
  searchTerm = event.currentTarget.value.trim().toLowerCase();
  renderActivities();
});

renderActivities();
renderRequests();
