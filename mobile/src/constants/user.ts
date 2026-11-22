import type { Ionicons } from "@expo/vector-icons";

export type IconName = keyof typeof Ionicons.glyphMap;

export const CURRENT_USER = {
  name: "Alex",
  handle: "@alexquest",
  bio: "Cazador de logros y RPGs por turnos. Siempre con algo pendiente en la biblioteca.",
  memberSince: "Miembro desde 2024",
} as const;
