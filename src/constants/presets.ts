import type { Recipe, RoastLevel, TasteReport } from "../recommendation";

export const historyStorageKey = "brew-memo.history";

export const roastPresets: Record<RoastLevel, Recipe> = {
  light: {
    beanDoseGrams: 15,
    waterGrams: 240,
    waterTemperatureCelsius: 94,
    grinderModel: "generic",
    grindSize: "mediumFine",
    grindSetting: 3,
    bloomWaterGrams: 30,
    bloomSeconds: 30,
    totalBrewSeconds: 180,
    pourCount: 3,
    roastLevel: "light",
    beanNote: "",
  },
  medium: {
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
  },
  dark: {
    beanDoseGrams: 15,
    waterGrams: 225,
    waterTemperatureCelsius: 88,
    grinderModel: "generic",
    grindSize: "mediumCoarse",
    grindSetting: 4,
    bloomWaterGrams: 30,
    bloomSeconds: 30,
    totalBrewSeconds: 150,
    pourCount: 3,
    roastLevel: "dark",
    beanNote: "",
  },
};

export const initialTaste: TasteReport = {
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

export const roastLevels: RoastLevel[] = ["light", "medium", "dark"];

export const grindSizes = [
  "fine",
  "mediumFine",
  "medium",
  "mediumCoarse",
  "coarse",
] as const;
