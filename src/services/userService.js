import { getAvatarForName } from "../utils/avatar.js";

const onlineUsersBySocket = new Map();
const profilesByName = new Map();

export function addOnlineUser(socketId, username) {
  const cleanName = username.trim();

  if (!profilesByName.has(cleanName)) {
    profilesByName.set(cleanName, {
      name: cleanName,
      avatar: getAvatarForName(cleanName)
    });
  }

  const profile = profilesByName.get(cleanName);
  onlineUsersBySocket.set(socketId, profile);

  return profile;
}

export function getOnlineUsers() {
  return [...onlineUsersBySocket.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function getOnlineUserCount() {
  return onlineUsersBySocket.size;
}

export function getUserBySocket(socketId) {
  return onlineUsersBySocket.get(socketId) || null;
}

export function removeOnlineUser(socketId) {
  const profile = onlineUsersBySocket.get(socketId) || null;
  onlineUsersBySocket.delete(socketId);
  return profile;
}
