// Shared helpers for rendering a testimonial avatar. When a profile picture
// isn't provided we fall back to the person's initials on a deterministic,
// per-name colored background (so the same name always gets the same color).

const AVATAR_COLORS = [
  "linear-gradient(135deg, #f59e0b, #ea580c)",
  "linear-gradient(135deg, #3b82f6, #1d4ed8)",
  "linear-gradient(135deg, #ec4899, #be185d)",
  "linear-gradient(135deg, #8b5cf6, #6d28d9)",
  "linear-gradient(135deg, #22c55e, #15803d)",
  "linear-gradient(135deg, #14b8a6, #0f766e)",
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function initials(name) {
  return (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export function avatarBackground(name) {
  return AVATAR_COLORS[hashString(name || "") % AVATAR_COLORS.length];
}