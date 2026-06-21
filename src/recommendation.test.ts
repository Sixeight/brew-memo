import { describe, expect, it } from "vitest";

import {
  getRecommendation,
  type Recipe,
  type TasteReport,
} from "./recommendation";

const mediumRecipe: Recipe = {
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

const balancedTaste: TasteReport = {
  tooSour: false,
  tooBitter: false,
  tooAstringent: false,
  tooHarsh: false,
  tooWeak: false,
  tooHeavy: false,
  notSweet: false,
  flat: false,
  weakAroma: false,
  tooCool: false,
  fastDrawdown: false,
  slowDrawdown: false,
  muddy: false,
  delicious: false,
};

describe("getRecommendation", () => {
  it("悪いところがない時は提案しない", () => {
    const recommendation = getRecommendation(mediumRecipe, balancedTaste);

    expect(recommendation).toBeNull();
  });

  it("深煎りで苦味が強い時は湯温を下げる", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        roastLevel: "dark",
        waterTemperatureCelsius: 92,
      },
      {
        ...balancedTaste,
        tooBitter: true,
      },
    );

    expect(recommendation).toMatchObject({
      variable: "waterTemperatureCelsius",
      direction: "decrease",
      nextValue: 89,
    });
  });

  it("湯温を80 C未満には下げない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        roastLevel: "dark",
        waterTemperatureCelsius: 82,
      },
      {
        ...balancedTaste,
        tooBitter: true,
      },
    );

    expect(recommendation).toMatchObject({
      variable: "waterTemperatureCelsius",
      direction: "decrease",
      nextValue: 80,
      amountLabel: "2 C",
    });
  });


  it("渋みが強い時は苦味より渋みを優先する", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooBitter: true,
      tooAstringent: true,
    });

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "coarser",
      nextValue: "mediumCoarse",
    });
  });

  it("えぐみがある時は蒸らし時間を伸ばす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooHarsh: true,
    });

    expect(recommendation).toMatchObject({
      variable: "bloomSeconds",
      direction: "increase",
      nextValue: 35,
      reason:
        "えぐみは湿りムラで局所的な過抽出が混ざりやすい。蒸らし時間を伸ばして粉床を均一に飽和させる。",
    });
  });

  it("渋みはえぐみより優先する", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooHarsh: true,
      tooAstringent: true,
    });

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "coarser",
    });
  });

  it("酸味だけが強い時も挽き目を細かくする", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooSour: true,
    });

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "finer",
      nextValue: "mediumFine",
    });
  });

  it("重いだけの時は湯量を増やす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooHeavy: true,
    });

    expect(recommendation).toMatchObject({
      variable: "waterGrams",
      direction: "increase",
      nextValue: 250,
    });
  });

  it("浅煎りで苦味が強い時は総抽出時間ではなく挽き目を粗くする", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        roastLevel: "light",
      },
      {
        ...balancedTaste,
        tooBitter: true,
      },
    );

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "coarser",
      nextValue: "mediumCoarse",
    });
  });

  it("中煎りで苦味が強い時は総抽出時間を短くする", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooBitter: true,
    });

    expect(recommendation).toMatchObject({
      variable: "totalBrewSeconds",
      direction: "decrease",
      nextValue: 150,
    });
  });

  it("重い評価は薄い評価より優先する", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooHeavy: true,
      tooWeak: true,
    });

    expect(recommendation).toMatchObject({
      variable: "waterGrams",
      direction: "increase",
      nextValue: 250,
    });
  });

  it("酸味が強く甘さが弱い時は挽き目を細かくする", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooSour: true,
      notSweet: true,
    });

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "finer",
      nextValue: "mediumFine",
    });
  });

  it("実機グラインダーでは挽き目を番号で提案する", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        grinderModel: "fellowOde",
        grindSetting: 5,
      },
      {
        ...balancedTaste,
        tooSour: true,
        notSweet: true,
      },
    );

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "finer",
      currentValue: 5,
      nextValue: 4,
      amountLabel: "1目盛り",
    });
  });

  it("挽き目が端でこれ以上動かせない時は提案しない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        grindSize: "fine",
      },
      {
        ...balancedTaste,
        tooSour: true,
        notSweet: true,
      },
    );

    expect(recommendation).toBeNull();
  });

  it("実機グラインダーの番号が端でこれ以上動かせない時は提案しない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        grinderModel: "fellowOde",
        grindSetting: 1,
      },
      {
        ...balancedTaste,
        tooSour: true,
        notSweet: true,
      },
    );

    expect(recommendation).toBeNull();
  });


  it("味が薄い時は湯量を減らす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooWeak: true,
    });

    expect(recommendation).toMatchObject({
      variable: "waterGrams",
      direction: "decrease",
      nextValue: 230,
    });
  });

  it("湯量を150 g未満には下げない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        waterGrams: 150,
      },
      {
        ...balancedTaste,
        tooWeak: true,
      },
    );

    expect(recommendation).toBeNull();
  });

  it("湯量を500 gより上には上げない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        waterGrams: 500,
      },
      {
        ...balancedTaste,
        tooHeavy: true,
      },
    );

    expect(recommendation).toBeNull();
  });

  it("重く苦い時は湯量を増やす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      tooBitter: true,
      tooHeavy: true,
    });

    expect(recommendation).toMatchObject({
      variable: "waterGrams",
      direction: "increase",
      nextValue: 250,
    });
  });

  it("甘さだけが足りない時は総抽出時間を伸ばす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      notSweet: true,
    });

    expect(recommendation).toMatchObject({
      variable: "totalBrewSeconds",
      direction: "increase",
      nextValue: 180,
      amountLabel: "15秒",
    });
  });

  it("総抽出時間を210秒より上には伸ばさない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        totalBrewSeconds: 210,
      },
      {
        ...balancedTaste,
        notSweet: true,
      },
    );

    expect(recommendation).toBeNull();
  });

  it("香りが弱い時は蒸らし湯量を増やす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      weakAroma: true,
    });

    expect(recommendation).toMatchObject({
      variable: "bloomWaterGrams",
      direction: "increase",
      nextValue: 35,
      amountLabel: "5 g",
    });
  });

  it("蒸らし湯量を75 gより上には増やさない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        bloomWaterGrams: 75,
      },
      {
        ...balancedTaste,
        weakAroma: true,
      },
    );

    expect(recommendation).toBeNull();
  });

  it("総抽出時間を135秒未満には短くしない", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        totalBrewSeconds: 135,
      },
      {
        ...balancedTaste,
        tooBitter: true,
      },
    );

    expect(recommendation).toBeNull();
  });

  it("ぬるい時は湯温を上げる", () => {
    const recommendation = getRecommendation(
      {
        ...mediumRecipe,
        waterTemperatureCelsius: 95,
      },
      {
        ...balancedTaste,
        tooCool: true,
      },
    );

    expect(recommendation).toMatchObject({
      variable: "waterTemperatureCelsius",
      direction: "increase",
      nextValue: 96,
      amountLabel: "1 C",
    });
  });

  it("落ちるのが速い時は挽き目を細かくする", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      fastDrawdown: true,
    });

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "finer",
      nextValue: "mediumFine",
    });
  });

  it("落ちるのが遅い時は挽き目を粗くする", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      slowDrawdown: true,
    });

    expect(recommendation).toMatchObject({
      variable: "grindSize",
      direction: "coarser",
      nextValue: "mediumCoarse",
    });
  });

  it("雑味がある時は注湯回数を減らす", () => {
    const recommendation = getRecommendation(mediumRecipe, {
      ...balancedTaste,
      muddy: true,
    });

    expect(recommendation).toMatchObject({
      variable: "pourCount",
      direction: "decrease",
      nextValue: 2,
      amountLabel: "1回",
    });
  });
});
