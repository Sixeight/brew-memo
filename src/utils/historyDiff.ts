import { applyRecommendation } from "../applyRecommendation";
import { variableLabels } from "../constants/labels";
import { formatValue } from "./format";
import type { BrewLog } from "../types";
import type { Recipe } from "../recommendation";

export function getEffectiveRecipe(log: BrewLog): Recipe {
  return applyRecommendation(log.recipe, log.recommendation);
}

export function formatLogDiff(
  current: BrewLog,
  previous: BrewLog | undefined,
): string | null {
  if (!previous) {
    return null;
  }

  const currentRecipe = getEffectiveRecipe(current);
  const previousRecipe = getEffectiveRecipe(previous);
  const changes: string[] = [];

  compareNumber(
    changes,
    "waterTemperatureCelsius",
    previousRecipe,
    currentRecipe,
  );
  compareNumber(changes, "waterGrams", previousRecipe, currentRecipe);
  compareNumber(changes, "beanDoseGrams", previousRecipe, currentRecipe);
  compareNumber(changes, "totalBrewSeconds", previousRecipe, currentRecipe);
  compareNumber(changes, "bloomWaterGrams", previousRecipe, currentRecipe);
  compareNumber(changes, "bloomSeconds", previousRecipe, currentRecipe);
  compareNumber(changes, "pourCount", previousRecipe, currentRecipe);

  if (
    previousRecipe.grinderModel === currentRecipe.grinderModel &&
    previousRecipe.grinderModel === "generic" &&
    previousRecipe.grindSize !== currentRecipe.grindSize
  ) {
    changes.push(
      `${variableLabels.grindSize}: ${formatValue("grindSize", previousRecipe.grindSize)} -> ${formatValue("grindSize", currentRecipe.grindSize)}`,
    );
  }

  if (
    previousRecipe.grinderModel === currentRecipe.grinderModel &&
    previousRecipe.grinderModel !== "generic" &&
    previousRecipe.grindSetting !== currentRecipe.grindSetting
  ) {
    changes.push(
      `${variableLabels.grindSize}: ${previousRecipe.grindSetting} -> ${currentRecipe.grindSetting}`,
    );
  }

  if (changes.length === 0) {
    return "前回と同じ設定";
  }

  return `前回比: ${changes.join(", ")}`;
}

function compareNumber(
  changes: string[],
  key:
    | "waterTemperatureCelsius"
    | "waterGrams"
    | "beanDoseGrams"
    | "totalBrewSeconds"
    | "bloomWaterGrams"
    | "bloomSeconds"
    | "pourCount",
  previous: Recipe,
  current: Recipe,
) {
  if (previous[key] !== current[key]) {
    changes.push(
      `${variableLabels[key]}: ${formatValue(key, previous[key])} -> ${formatValue(key, current[key])}`,
    );
  }
}
