import type { Note } from "./types";

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function uid(prefix = "n"): string {
  // Human-ish ids: timestamp + random chunk.
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${t}_${r}`;
}

export const NOTE_COLORS = ["#FFF3B0", "#FFD6E7", "#CDEBFF", "#D9FDD3", "#F3D9FF"] as const;

export function pickColor(i: number): string {
  return NOTE_COLORS[i % NOTE_COLORS.length];
}

export function nextZ(notes: Note[]): number {
  let z = 1;
  for (const n of notes) z = Math.max(z, n.z + 1);
  return z;
}
