import {
  recipeBounds,
  waterTemperatureBounds,
  grinderProfiles,
  type Recipe,
} from "./recommendation";

export function clampRecipeValue<K extends keyof Recipe>(
  key: K,
  value: Recipe[K],
  recipe: Recipe,
): Recipe[K] {
  if (typeof value !== "number") {
    return value;
  }

  switch (key) {
    case "waterTemperatureCelsius":
      return clampNumber(
        value,
        waterTemperatureBounds.min,
        waterTemperatureBounds.max,
      ) as Recipe[K];
    case "beanDoseGrams":
      return clampNumber(
        value,
        recipeBounds.beanDoseGrams.min,
        recipeBounds.beanDoseGrams.max,
      ) as Recipe[K];
    case "waterGrams":
      return clampNumber(
        value,
        recipeBounds.waterGrams.min,
        recipeBounds.waterGrams.max,
      ) as Recipe[K];
    case "bloomWaterGrams":
      return clampNumber(
        value,
        recipeBounds.bloomWaterGrams.min,
        recipeBounds.bloomWaterGrams.max,
      ) as Recipe[K];
    case "bloomSeconds":
      return clampNumber(
        value,
        recipeBounds.bloomSeconds.min,
        recipeBounds.bloomSeconds.max,
      ) as Recipe[K];
    case "totalBrewSeconds":
      return clampNumber(
        value,
        recipeBounds.totalBrewSeconds.min,
        recipeBounds.totalBrewSeconds.max,
      ) as Recipe[K];
    case "pourCount":
      return clampNumber(
        value,
        recipeBounds.pourCount.min,
        recipeBounds.pourCount.max,
      ) as Recipe[K];
    case "grindSetting": {
      const profile = grinderProfiles[recipe.grinderModel];

      return clampNumber(value, profile.min, profile.max) as Recipe[K];
    }
    default:
      return value;
  }
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
