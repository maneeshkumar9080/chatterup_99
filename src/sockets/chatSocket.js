import { getRecentMessages, saveMessage } from "../controllers/chatController.js";
import {
  addOnlineUser,
  getOnlineUserCount,
  getOnlineUsers,
  getUserBySocket,
  removeOnlineUser
} from "../services/userService.js";

function sanitizeMessage(message) {
  return String(message || "").trim().slice(0, 1200);
}

export function registerChatSocket(io) {
  io.on("connection", (socket) => {
    socket.on("user:join", async ({ name }) => {
      const username = String(name || "").trim().slice(0, 40);
      if (!username) {
        socket.emit("chat:error", { message: "Name is required." });
        return;
      }

      const profile = addOnlineUser(socket.id, username);
      const history = await getRecentMessages();

      socket.emit("chat:history", {
        profile,
        history,
        userCount: getOnlineUserCount()
      });

      io.emit("users:update", {
        users: getOnlineUsers(),
        userCount: getOnlineUserCount()
      });

      socket.broadcast.emit("users:joined", {
        user: profile
      });
    });

    socket.on("chat:message", async ({ content }) => {
      const sender = getUserBySocket(socket.id);
      if (!sender) {
        return;
      }

      const cleanContent = sanitizeMessage(content);
      if (!cleanContent) {
        return;
      }

      const storedMessage = await saveMessage({
        username: sender.name,
        avatar: sender.avatar,
        content: cleanContent
      });

      io.emit("chat:message", storedMessage);
    });

    socket.on("typing:start", () => {
      const sender = getUserBySocket(socket.id);
      if (!sender) {
        return;
      }

      socket.broadcast.emit("typing:update", {
        username: sender.name,
        isTyping: true
      });
    });

    socket.on("typing:stop", () => {
      const sender = getUserBySocket(socket.id);
      if (!sender) {
        return;
      }

      socket.broadcast.emit("typing:update", {
        username: sender.name,
        isTyping: false
      });
    });

    socket.on("disconnect", () => {
      const removedUser = removeOnlineUser(socket.id);
      if (!removedUser) {
        return;
      }

      io.emit("users:update", {
        users: getOnlineUsers(),
        userCount: getOnlineUserCount()
      });

      socket.broadcast.emit("users:left", {
        user: removedUser
      });

      socket.broadcast.emit("typing:update", {
        username: removedUser.name,
        isTyping: false
      });
    });
  });
}
