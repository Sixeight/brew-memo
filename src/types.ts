import type { Recipe, Recommendation, TasteReport } from "./recommendation";

export type BrewLog = {
  id: string;
  recordedAt: string;
  recipe: Recipe;
  taste: TasteReport;
  recommendation: Recommendation | null;
};
