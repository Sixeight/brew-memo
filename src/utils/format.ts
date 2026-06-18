import {
  grindLabels,
  roastLabels,
  tasteLabels,
  unitLabels,
  variableLabels,
} from "../constants/labels";
import type { GrindSize, Recipe, Recommendation, TasteReport } from "../recommendation";

export function formatDirectionLabel(direction: Recommendation["direction"]) {
  if (direction === "finer") {
    return "細かくする";
  }

  if (direction === "coarser") {
    return "粗くする";
  }

  return direction === "increase" ? "上げる" : "下げる";
}

export function formatBrewDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}分${seconds.toString().padStart(2, "0")}秒`;
}

export function formatWaterPerPour(recipe: Recipe) {
  const mainPourWaterGrams = recipe.waterGrams - recipe.bloomWaterGrams;
  const waterPerPour = Math.round(mainPourWaterGrams / recipe.pourCount);

  return `1投あたり約${waterPerPour} g`;
}

export function formatValue(
  variable: Recommendation["variable"],
  value: Recommendation["currentValue"],
) {
  if (variable === "grindSize") {
    return typeof value === "number"
      ? `${value}`
      : grindLabels[value as GrindSize];
  }

  return `${value} ${unitLabels[variable]}`;
}

export function makeRecommendationTitle(recommendation: Recommendation | null) {
  if (!recommendation) {
    return "次回は変更不要";
  }

  const variableLabel = variableLabels[recommendation.variable];
  const directionLabel = formatDirectionLabel(recommendation.direction);

  return `次回は${variableLabel}だけを${directionLabel}`;
}

export function formatRecommendationAction(
  recommendation: Recommendation | null,
) {
  if (!recommendation) {
    return "調整不要";
  }

  const variableLabel = variableLabels[recommendation.variable];
  const directionLabel = formatDirectionLabel(recommendation.direction);

  return `${variableLabel}を${recommendation.amountLabel}${directionLabel}`;
}

export function formatHistoryRecipe(recipe: Recipe) {
  const note = recipe.beanNote.trim();
  const base = `${roastLabels[recipe.roastLevel]} / ${recipe.beanDoseGrams} g / ${recipe.waterGrams} g`;

  return note ? `${note} / ${base}` : base;
}

export function formatHistoryTaste(taste: TasteReport) {
  const selectedLabels = Object.entries(tasteLabels)
    .filter(([key]) => taste[key as keyof TasteReport])
    .map(([, label]) => label);

  if (selectedLabels.length === 0) {
    return "抽出結果: 問題なし";
  }

  return `抽出結果: ${selectedLabels.join(", ")}`;
}

export function formatRecordedAt(recordedAt: string) {
  const date = new Date(recordedAt);

  return date.toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getUnchangedVariableLabels(
  recommendation: Recommendation,
): string[] {
  return Object.entries(variableLabels)
    .filter(([key]) => key !== recommendation.variable)
    .map(([, label]) => label);
}
