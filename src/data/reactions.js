export const REACTIONS = [
  { id: "like", label: "Thích", emoji: "👍", color: "#1877F2", bg: "#E7F1FE" },
  { id: "love", label: "Yêu thích", emoji: "❤️", color: "#E11D48", bg: "#FFE4E6" },
  { id: "haha", label: "Haha", emoji: "😆", color: "#D97706", bg: "#FEF3C7" },
  { id: "wow", label: "Wow", emoji: "😮", color: "#D97706", bg: "#FEF3C7" },
  { id: "sad", label: "Buồn", emoji: "😢", color: "#D97706", bg: "#FEF3C7" },
  { id: "angry", label: "Phẫn nộ", emoji: "😡", color: "#DC2626", bg: "#FEE2E2" },
];

export const REACTION_MAP = Object.fromEntries(
  REACTIONS.map((reaction) => [reaction.id, reaction])
);

export function getTotalReactions(reactions = {}) {
  return Object.values(reactions).reduce((sum, count) => sum + count, 0);
}

export function getTopReactions(reactions = {}, limit = 3) {
  return REACTIONS.filter((item) => (reactions[item.id] ?? 0) > 0)
    .sort((a, b) => (reactions[b.id] ?? 0) - (reactions[a.id] ?? 0))
    .slice(0, limit);
}
