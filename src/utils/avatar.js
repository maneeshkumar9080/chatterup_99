const DEFAULT_AVATARS = [
  "/assets/avatars/avatar-1.svg",
  "/assets/avatars/avatar-2.svg",
  "/assets/avatars/avatar-3.svg",
  "/assets/avatars/avatar-4.svg",
  "/assets/avatars/avatar-5.svg",
  "/assets/avatars/avatar-6.svg"
];

function hashString(input) {
  return [...input].reduce((acc, char) => {
    return (acc * 31 + char.charCodeAt(0)) >>> 0;
  }, 7);
}

export function getAvatarForName(name) {
  const hash = hashString(name.toLowerCase().trim());
  const index = hash % DEFAULT_AVATARS.length;
  return DEFAULT_AVATARS[index];
}
