import { Message } from "../models/Message.js";
import { isDatabaseConnected } from "../config/db.js";
import {
  getCachedMessages,
  isCacheHydrated,
  pushCachedMessage,
  setInitialMessages
} from "../services/messageCacheService.js";

import { randomUUID } from "node:crypto";

function createLocalMessage({ username, avatar, content }) {
  return {
    _id: randomUUID(),
    username,
    avatar,
    content,
    createdAt: new Date().toISOString()
  };
}

export async function getRecentMessages() {
  if (isCacheHydrated()) {
    return getCachedMessages();
  }

  if (!isDatabaseConnected()) {
    setInitialMessages([]);
    return getCachedMessages();
  }

  const messages = await Message.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const orderedMessages = messages.reverse();
  setInitialMessages(orderedMessages);

  return orderedMessages;
}

export async function saveMessage({ username, avatar, content }) {
  if (!isDatabaseConnected()) {
    const localMessage = createLocalMessage({ username, avatar, content });
    pushCachedMessage(localMessage);
    return localMessage;
  }

  const message = await Message.create({
    username,
    avatar,
    content
  });

  const serialized = {
    _id: message._id,
    username: message.username,
    avatar: message.avatar,
    content: message.content,
    createdAt: message.createdAt
  };

  pushCachedMessage(serialized);

  return serialized;
}
