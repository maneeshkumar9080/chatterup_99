const socket = io();

const onboardingModal = document.getElementById("onboardingModal");
const onboardingForm = document.getElementById("onboardingForm");
const nameInput = document.getElementById("nameInput");
const welcomeText = document.getElementById("welcomeText");

const messagesContainer = document.getElementById("messages");
const typingIndicator = document.getElementById("typingIndicator");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");

const userCountEl = document.getElementById("userCount");
const onlineUsersEl = document.getElementById("onlineUsers");
const activityFeed = document.getElementById("activityFeed");

const TYPING_DEBOUNCE_MS = 900;
let typingTimer = null;
let isTyping = false;
let currentProfile = null;
let typingUsers = new Set();

function escapeHtml(input) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatTime(dateInput) {
  const date = new Date(dateInput);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function playMessageTone() {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = 620;
  gainNode.gain.value = 0.035;

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.12);
}

function addActivity(text) {
  const li = document.createElement("li");
  li.textContent = text;
  activityFeed.prepend(li);

  while (activityFeed.children.length > 14) {
    activityFeed.removeChild(activityFeed.lastChild);
  }
}

function renderMessage(message) {
  const article = document.createElement("article");
  article.className = "message-item";
  article.innerHTML = `
    <img src="${message.avatar}" alt="${escapeHtml(message.username)} avatar" />
    <div>
      <div class="message-meta">
        <strong>${escapeHtml(message.username)}</strong>
        <span class="message-time">${formatTime(message.createdAt)}</span>
      </div>
      <p class="message-content">${escapeHtml(message.content)}</p>
    </div>
  `;

  messagesContainer.appendChild(article);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function renderOnlineUsers(users, userCount) {
  userCountEl.textContent = `${userCount} ${userCount === 1 ? "person" : "people"} here`;
  onlineUsersEl.innerHTML = "";

  users.forEach((user) => {
    const li = document.createElement("li");
    li.className = "online-user";
    li.innerHTML = `
      <span class="online-dot" aria-label="online"></span>
      <img src="${user.avatar}" alt="${escapeHtml(user.name)} avatar" />
      <span>${escapeHtml(user.name)}</span>
    `;

    onlineUsersEl.appendChild(li);
  });
}

function updateTypingIndicator() {
  if (typingUsers.size === 0) {
    typingIndicator.textContent = "";
    return;
  }

  const names = [...typingUsers];
  const label = names.length > 1 ? `${names.join(", ")} are typing...` : `${names[0]} is typing...`;
  typingIndicator.textContent = label;
}

function startTyping() {
  if (!isTyping) {
    isTyping = true;
    socket.emit("typing:start");
  }

  window.clearTimeout(typingTimer);
  typingTimer = window.setTimeout(stopTyping, TYPING_DEBOUNCE_MS);
}

function stopTyping() {
  if (isTyping) {
    isTyping = false;
    socket.emit("typing:stop");
  }

  if (typingTimer) {
    window.clearTimeout(typingTimer);
    typingTimer = null;
  }
}

function getSavedName() {
  return localStorage.getItem("chatterup:name") || "";
}

function setSavedName(name) {
  localStorage.setItem("chatterup:name", name);
}

function joinWithName(name) {
  const trimmed = name.trim();
  if (!trimmed) {
    return;
  }

  socket.emit("user:join", { name: trimmed });
}

const storedName = getSavedName();
if (storedName) {
  onboardingModal.classList.add("hidden");
  joinWithName(storedName);
} else {
  nameInput.focus();
}

onboardingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    return;
  }

  setSavedName(name);
  onboardingModal.classList.add("hidden");
  joinWithName(name);
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const content = messageInput.value.trim();
  if (!content) {
    return;
  }

  socket.emit("chat:message", { content });
  messageInput.value = "";
  stopTyping();
});

messageInput.addEventListener("input", () => {
  if (messageInput.value.trim()) {
    startTyping();
  } else {
    stopTyping();
  }
});

messageInput.addEventListener("blur", stopTyping);

socket.on("chat:history", ({ profile, history, userCount }) => {
  currentProfile = profile;
  welcomeText.textContent = `Welcome back, ${profile.name}.`; 
  userCountEl.textContent = `${userCount} ${userCount === 1 ? "person" : "people"} here`;

  messagesContainer.innerHTML = "";
  history.forEach(renderMessage);
  addActivity(`You joined as ${profile.name}.`);
});

socket.on("chat:message", (message) => {
  renderMessage(message);

  if (currentProfile && message.username !== currentProfile.name) {
    playMessageTone();
  }
});

socket.on("users:update", ({ users, userCount }) => {
  renderOnlineUsers(users, userCount);
});

socket.on("users:joined", ({ user }) => {
  addActivity(`${user.name} joined the room.`);
});

socket.on("users:left", ({ user }) => {
  addActivity(`${user.name} left the room.`);
});

socket.on("typing:update", ({ username, isTyping: active }) => {
  if (active) {
    typingUsers.add(username);
  } else {
    typingUsers.delete(username);
  }

  updateTypingIndicator();
});

socket.on("chat:error", ({ message }) => {
  addActivity(`Error: ${message}`);
});
