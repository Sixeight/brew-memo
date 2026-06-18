import type { GrindSize, Recommendation, RoastLevel, TasteReport } from "../recommendation";

export const roastLabels: Record<RoastLevel, string> = {
  light: "浅煎り",
  medium: "中煎り",
  dark: "深煎り",
};

export const grindLabels: Record<GrindSize, string> = {
  fine: "細挽き",
  mediumFine: "中細挽き",
  medium: "中挽き",
  mediumCoarse: "中粗挽き",
  coarse: "粗挽き",
};

export const grindExamples: Record<GrindSize, string> = {
  fine: "上白糖くらい",
  mediumFine: "グラニュー糖より少し細かい",
  medium: "グラニュー糖くらい",
  mediumCoarse: "ザラメより少し細かい",
  coarse: "ザラメくらい",
};

export const variableLabels: Record<Recommendation["variable"], string> = {
  waterTemperatureCelsius: "湯温",
  grindSize: "挽き目",
  totalBrewSeconds: "総抽出時間",
  waterGrams: "湯量",
  beanDoseGrams: "豆量",
  bloomWaterGrams: "蒸らし湯量",
  bloomSeconds: "蒸らし時間",
  pourCount: "注湯回数",
};

export const unitLabels: Partial<Record<Recommendation["variable"], string>> = {
  waterTemperatureCelsius: "C",
  totalBrewSeconds: "秒",
  waterGrams: "g",
  beanDoseGrams: "g",
  bloomWaterGrams: "g",
  bloomSeconds: "秒",
  pourCount: "回",
};

export const tasteLabels: Record<keyof TasteReport, string> = {
  tooSour: "酸っぱい",
  tooBitter: "苦い",
  tooAstringent: "渋い",
  tooWeak: "薄い",
  tooHeavy: "重い",
  notSweet: "甘さ不足",
  flat: "平坦",
  weakAroma: "香りが弱い",
  tooCool: "ぬるい",
  fastDrawdown: "落ちるのが速い",
  slowDrawdown: "落ちるのが遅い",
  muddy: "雑味がある",
  delicious: "美味しい",
};

export const trackedVariables: Recommendation["variable"][] = [
  "waterTemperatureCelsius",
  "grindSize",
  "totalBrewSeconds",
  "waterGrams",
  "beanDoseGrams",
  "bloomWaterGrams",
  "bloomSeconds",
  "pourCount",
];
