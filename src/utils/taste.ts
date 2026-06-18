import type { TasteReport } from "../recommendation";

export function hasTasteInput(taste: TasteReport) {
  return Object.values(taste).some(Boolean);
}

export function getSelectedTasteIssues(taste: TasteReport) {
  return (Object.keys(taste) as (keyof TasteReport)[]).filter(
    (key) => key !== "delicious" && taste[key],
  );
}
