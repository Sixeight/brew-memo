import type { TasteReport } from "../recommendation";

export function hasTasteInput(taste: TasteReport) {
  return Object.values(taste).some(Boolean);
}
