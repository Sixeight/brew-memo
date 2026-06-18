import type { GrindSize, Recipe, Recommendation } from "./recommendation";

export function applyRecommendation(
  recipe: Recipe,
  recommendation: Recommendation | null,
): Recipe {
  if (!recommendation) {
    return recipe;
  }

  const { variable, nextValue } = recommendation;

  switch (variable) {
    case "grindSize":
      if (recipe.grinderModel === "generic") {
        return { ...recipe, grindSize: nextValue as GrindSize };
      }

      return { ...recipe, grindSetting: nextValue as number };
    case "waterTemperatureCelsius":
      return { ...recipe, waterTemperatureCelsius: nextValue as number };
    case "totalBrewSeconds":
      return { ...recipe, totalBrewSeconds: nextValue as number };
    case "waterGrams":
      return { ...recipe, waterGrams: nextValue as number };
    case "beanDoseGrams":
      return { ...recipe, beanDoseGrams: nextValue as number };
    case "bloomWaterGrams":
      return { ...recipe, bloomWaterGrams: nextValue as number };
    case "bloomSeconds":
      return { ...recipe, bloomSeconds: nextValue as number };
    case "pourCount":
      return { ...recipe, pourCount: nextValue as number };
    default:
      return recipe;
  }
}
