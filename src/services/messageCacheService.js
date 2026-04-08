const MAX_CACHE_SIZE = 100;
let cache = [];
let hydrated = false;

export function setInitialMessages(messages) {
  cache = messages.slice(-MAX_CACHE_SIZE);
  hydrated = true;
}

export function getCachedMessages() {
  return cache;
}

export function isCacheHydrated() {
  return hydrated;
}

export function pushCachedMessage(message) {
  cache.push(message);
  if (cache.length > MAX_CACHE_SIZE) {
    cache = cache.slice(cache.length - MAX_CACHE_SIZE);
  }
}
