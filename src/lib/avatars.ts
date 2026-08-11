export type AvatarDef = {
  label: string;
  color: string;
  emoji: string;
};

/**
 * 12 pre-provided avatars — simple colored circles with fun expressions.
 * Rendered as inline SVG in AvatarPicker; stored by index in Identity.
 */
export const AVATARS: readonly AvatarDef[] = [
  { label: "Smile", color: "#4a90d9", emoji: "😊" },
  { label: "Star", color: "#e6a817", emoji: "⭐" },
  { label: "Heart", color: "#e0475b", emoji: "❤️" },
  { label: "Lightning", color: "#f59e0b", emoji: "⚡" },
  { label: "Leaf", color: "#32a852", emoji: "🌿" },
  { label: "Music", color: "#8b3fd1", emoji: "🎵" },
  { label: "Fire", color: "#e95520", emoji: "🔥" },
  { label: "Moon", color: "#3a6ea5", emoji: "🌙" },
  { label: "Rainbow", color: "#e95590", emoji: "🌈" },
  { label: "Rocket", color: "#14a9d5", emoji: "🚀" },
  { label: "Book", color: "#6366f1", emoji: "📖" },
  { label: "Sparkle", color: "#d946ef", emoji: "✨" },
] as const;

/** Render an avatar SVG data URI by index. */
export const avatarSvgDataUrl = (index: number): string => {
  const avatar = AVATARS[index] ?? AVATARS[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill="${avatar.color}" stroke="#fff" stroke-width="2"/>
    <text x="32" y="38" text-anchor="middle" font-size="28" font-family="Arial">${avatar.emoji}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

export const MAX_AVATAR_RASTER_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_AVATAR_RASTER_PX = 512;
export const MAX_AVATAR_SVG_BYTES = 512 * 1024; // 512 KB
export const ACCEPTED_AVATAR_TYPES = ["image/svg+xml", "image/jpeg", "image/png", "image/webp"];
