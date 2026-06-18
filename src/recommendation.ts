export type RoastLevel = "light" | "medium" | "dark";
export type GrindSize =
  | "fine"
  | "mediumFine"
  | "medium"
  | "mediumCoarse"
  | "coarse";
export type GrinderModel =
  | "generic"
  | "comandanteC40"
  | "timemoreC2C3"
  | "oneZpresso"
  | "hario"
  | "variaVS3"
  | "fellowOde";

export type Recipe = {
  beanDoseGrams: number;
  waterGrams: number;
  waterTemperatureCelsius: number;
  grinderModel: GrinderModel;
  grindSize: GrindSize;
  grindSetting: number;
  bloomWaterGrams: number;
  bloomSeconds: number;
  totalBrewSeconds: number;
  pourCount: number;
  roastLevel: RoastLevel;
  beanNote: string;
};

export type TasteReport = {
  tooSour: boolean;
  tooBitter: boolean;
  tooAstringent: boolean;
  tooWeak: boolean;
  tooHeavy: boolean;
  notSweet: boolean;
  flat: boolean;
  weakAroma: boolean;
  tooCool: boolean;
  fastDrawdown: boolean;
  slowDrawdown: boolean;
  muddy: boolean;
  delicious: boolean;
};

export type Recommendation = {
  variable:
    | "waterTemperatureCelsius"
    | "grindSize"
    | "totalBrewSeconds"
    | "waterGrams"
    | "beanDoseGrams"
    | "bloomWaterGrams"
    | "bloomSeconds"
    | "pourCount";
  direction: "increase" | "decrease" | "coarser" | "finer";
  currentValue: number | GrindSize;
  nextValue: number | GrindSize;
  amountLabel: string;
  reason: string;
};

export const waterTemperatureBounds = {
  min: 80,
  max: 96,
} as const;

export const recipeBounds = {
  beanDoseGrams: {
    min: 10,
    max: 30,
  },
  waterGrams: {
    min: 150,
    max: 500,
  },
  bloomWaterGrams: {
    min: 15,
    max: 75,
  },
  bloomSeconds: {
    min: 20,
    max: 45,
  },
  totalBrewSeconds: {
    min: 135,
    max: 210,
  },
  pourCount: {
    min: 2,
    max: 5,
  },
} as const;

const grindOrder: GrindSize[] = [
  "fine",
  "mediumFine",
  "medium",
  "mediumCoarse",
  "coarse",
];

export const grinderProfiles: Record<
  GrinderModel,
  {
    label: string;
    min: number;
    max: number;
    defaultSetting: number;
  }
> = {
  generic: {
    label: "汎用",
    min: 1,
    max: 5,
    defaultSetting: 3,
  },
  comandanteC40: {
    label: "Comandante C40",
    min: 15,
    max: 35,
    defaultSetting: 25,
  },
  timemoreC2C3: {
    label: "Timemore C2/C3",
    min: 12,
    max: 28,
    defaultSetting: 20,
  },
  oneZpresso: {
    label: "1Zpresso",
    min: 45,
    max: 120,
    defaultSetting: 75,
  },
  hario: {
    label: "Hario",
    min: 4,
    max: 14,
    defaultSetting: 8,
  },
  variaVS3: {
    label: "Varia VS3",
    min: 4,
    max: 12,
    defaultSetting: 8,
  },
  fellowOde: {
    label: "Fellow Ode",
    min: 1,
    max: 11,
    defaultSetting: 5,
  },
};

export function getRecommendation(
  recipe: Recipe,
  taste: TasteReport,
): Recommendation | null {
  if (taste.tooAstringent) {
    return makeGrindRecommendation(
      recipe,
      "coarser",
      "渋みが強いため、挽き目を粗くして過抽出を抑える。",
    );
  }

  if (taste.tooBitter && taste.tooHeavy) {
    return makeNumberRecommendation({
      variable: "waterGrams",
      direction: "increase",
      currentValue: recipe.waterGrams,
      desiredValue: recipe.waterGrams + 10,
      min: recipeBounds.waterGrams.min,
      max: recipeBounds.waterGrams.max,
      unit: "g",
      reason: "重く苦いため、湯量を増やして濃度を少し下げる。",
    });
  }

  if (taste.tooBitter && recipe.roastLevel === "dark") {
    return makeNumberRecommendation({
      variable: "waterTemperatureCelsius",
      direction: "decrease",
      currentValue: recipe.waterTemperatureCelsius,
      desiredValue: recipe.waterTemperatureCelsius - 3,
      min: waterTemperatureBounds.min,
      max: waterTemperatureBounds.max,
      unit: "C",
      reason: "深煎りで苦味が強いため、湯温を下げて抽出を少し弱める。",
    });
  }

  if (taste.tooBitter) {
    return makeNumberRecommendation({
      variable: "totalBrewSeconds",
      direction: "decrease",
      currentValue: recipe.totalBrewSeconds,
      desiredValue: recipe.totalBrewSeconds - 15,
      min: recipeBounds.totalBrewSeconds.min,
      max: recipeBounds.totalBrewSeconds.max,
      unit: "秒",
      reason: "苦味が強いため、総抽出時間を短くして抽出後半の苦味を抑える。",
    });
  }

  if (taste.tooSour && taste.notSweet) {
    return makeGrindRecommendation(
      recipe,
      "finer",
      "酸味が強く甘さが弱いため、挽き目を細かくして抽出を進める。",
    );
  }

  if (taste.fastDrawdown) {
    return makeGrindRecommendation(
      recipe,
      "finer",
      "落ちるのが速いため、挽き目を細かくして接触時間を増やす。",
    );
  }

  if (taste.slowDrawdown) {
    return makeGrindRecommendation(
      recipe,
      "coarser",
      "落ちるのが遅いため、挽き目を粗くして詰まりを抑える。",
    );
  }

  if (taste.flat) {
    return makeWaterTemperatureIncreaseRecommendation(
      recipe,
      2,
      "味が平坦なため、湯温を少し上げて抽出を強める。",
    );
  }

  if (taste.tooCool) {
    return makeWaterTemperatureIncreaseRecommendation(
      recipe,
      2,
      "飲み口がぬるいため、湯温を上げて温度低下の余白を作る。",
    );
  }

  if (taste.tooWeak) {
    return makeNumberRecommendation({
      variable: "waterGrams",
      direction: "decrease",
      currentValue: recipe.waterGrams,
      desiredValue: recipe.waterGrams - 10,
      min: recipeBounds.waterGrams.min,
      max: recipeBounds.waterGrams.max,
      unit: "g",
      reason: "薄く感じるため、湯量を減らして抽出比率を濃くする。",
    });
  }

  if (taste.muddy) {
    return makeNumberRecommendation({
      variable: "pourCount",
      direction: "decrease",
      currentValue: recipe.pourCount,
      desiredValue: recipe.pourCount - 1,
      min: recipeBounds.pourCount.min,
      max: recipeBounds.pourCount.max,
      unit: "回",
      reason: "雑味があるため、注湯回数を減らして攪拌を少し抑える。",
    });
  }

  if (taste.weakAroma) {
    return makeNumberRecommendation({
      variable: "bloomWaterGrams",
      direction: "increase",
      currentValue: recipe.bloomWaterGrams,
      desiredValue: recipe.bloomWaterGrams + 5,
      min: recipeBounds.bloomWaterGrams.min,
      max: recipeBounds.bloomWaterGrams.max,
      unit: "g",
      reason: "香りが弱いため、蒸らし湯量を少し増やして粉全体を湿らせる。",
    });
  }

  if (taste.notSweet) {
    return makeNumberRecommendation({
      variable: "totalBrewSeconds",
      direction: "increase",
      currentValue: recipe.totalBrewSeconds,
      desiredValue: recipe.totalBrewSeconds + 15,
      min: recipeBounds.totalBrewSeconds.min,
      max: recipeBounds.totalBrewSeconds.max,
      unit: "秒",
      reason: "甘さが弱いため、総抽出時間を伸ばして抽出を少し進める。",
    });
  }

  return null;
}

function makeWaterTemperatureIncreaseRecommendation(
  recipe: Recipe,
  amount: number,
  reason: string,
): Recommendation | null {
  return makeNumberRecommendation({
    variable: "waterTemperatureCelsius",
    direction: "increase",
    currentValue: recipe.waterTemperatureCelsius,
    desiredValue: recipe.waterTemperatureCelsius + amount,
    min: waterTemperatureBounds.min,
    max: waterTemperatureBounds.max,
    unit: "C",
    reason,
  });
}

function moveGrind(grindSize: GrindSize, step: -1 | 1): GrindSize {
  const index = grindOrder.indexOf(grindSize);
  const nextIndex = Math.min(Math.max(index + step, 0), grindOrder.length - 1);

  return grindOrder[nextIndex];
}

function makeGrindRecommendation(
  recipe: Recipe,
  direction: "coarser" | "finer",
  reason: string,
): Recommendation | null {
  if (recipe.grinderModel !== "generic") {
    const profile = grinderProfiles[recipe.grinderModel];
    const step = direction === "coarser" ? 1 : -1;
    const nextValue = Math.min(
      Math.max(recipe.grindSetting + step, profile.min),
      profile.max,
    );

    if (nextValue === recipe.grindSetting) {
      return null;
    }

    return {
      variable: "grindSize",
      direction,
      currentValue: recipe.grindSetting,
      nextValue,
      amountLabel: "1目盛り",
      reason,
    };
  }

  const nextValue = moveGrind(
    recipe.grindSize,
    direction === "coarser" ? 1 : -1,
  );

  if (nextValue === recipe.grindSize) {
    return null;
  }

  return {
    variable: "grindSize",
    direction,
    currentValue: recipe.grindSize,
    nextValue,
    amountLabel: "1段階",
    reason,
  };
}

function makeNumberRecommendation({
  currentValue,
  desiredValue,
  direction,
  max,
  min,
  reason,
  unit,
  variable,
}: {
  currentValue: number;
  desiredValue: number;
  direction: "increase" | "decrease";
  max: number;
  min: number;
  reason: string;
  unit: "C" | "g" | "秒" | "回";
  variable: Extract<
    Recommendation["variable"],
    | "waterTemperatureCelsius"
    | "totalBrewSeconds"
    | "waterGrams"
    | "bloomWaterGrams"
    | "bloomSeconds"
    | "pourCount"
  >;
}): Recommendation | null {
  const nextValue = Math.min(Math.max(desiredValue, min), max);

  if (nextValue === currentValue) {
    return null;
  }

  return {
    variable,
    direction,
    currentValue,
    nextValue,
    amountLabel: formatAmount(Math.abs(nextValue - currentValue), unit),
    reason,
  };
}

function formatAmount(amount: number, unit: "C" | "g" | "秒" | "回") {
  if (unit === "C" || unit === "g") {
    return `${amount} ${unit}`;
  }

  return `${amount}${unit}`;
}
