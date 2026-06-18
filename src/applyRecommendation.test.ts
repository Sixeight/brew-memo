import { describe, expect, it } from "vitest";

import { applyRecommendation } from "./applyRecommendation";
import type { Recipe, Recommendation } from "./recommendation";

const baseRecipe: Recipe = {
  beanDoseGrams: 15,
  waterGrams: 240,
  waterTemperatureCelsius: 92,
  grinderModel: "generic",
  grindSize: "medium",
  grindSetting: 3,
  bloomWaterGrams: 30,
  bloomSeconds: 30,
  totalBrewSeconds: 165,
  pourCount: 3,
  roastLevel: "medium",
  beanNote: "",
};

describe("applyRecommendation", () => {
  it("提案がない時はレシピをそのまま返す", () => {
    expect(applyRecommendation(baseRecipe, null)).toEqual(baseRecipe);
  });

  it("湯温の提案をレシピに反映する", () => {
    const recommendation: Recommendation = {
      variable: "waterTemperatureCelsius",
      direction: "decrease",
      currentValue: 92,
      nextValue: 89,
      amountLabel: "3 C",
      reason: "test",
    };

    expect(applyRecommendation(baseRecipe, recommendation)).toMatchObject({
      waterTemperatureCelsius: 89,
    });
  });

  it("実機グラインダーの挽き目番号を反映する", () => {
    const recipe = { ...baseRecipe, grinderModel: "fellowOde" as const };
    const recommendation: Recommendation = {
      variable: "grindSize",
      direction: "finer",
      currentValue: 5,
      nextValue: 4,
      amountLabel: "1目盛り",
      reason: "test",
    };

    expect(applyRecommendation(recipe, recommendation)).toMatchObject({
      grindSetting: 4,
    });
  });
});
