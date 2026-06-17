import { useMemo, useState } from "react";

import {
  getRecommendation,
  grinderProfiles,
  recipeBounds,
  waterTemperatureBounds,
  type GrindSize,
  type GrinderModel,
  type Recipe,
  type Recommendation,
  type RoastLevel,
  type TasteReport,
} from "./recommendation";

type BrewLog = {
  id: string;
  recipe: Recipe;
  taste: TasteReport;
  recommendation: Recommendation;
};

const historyStorageKey = "brew-slider.history";

const roastPresets: Record<RoastLevel, Recipe> = {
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
  },
};

const initialTaste: TasteReport = {
  tooSour: false,
  tooBitter: false,
  tooAstringent: false,
  tooWeak: false,
  tooHeavy: false,
  notSweet: false,
  flat: false,
  weakAroma: false,
  tooCool: false,
  fastDrawdown: false,
  slowDrawdown: false,
  muddy: false,
};

const roastLabels: Record<RoastLevel, string> = {
  light: "浅煎り",
  medium: "中煎り",
  dark: "深煎り",
};

const grindLabels: Record<GrindSize, string> = {
  fine: "細挽き",
  mediumFine: "中細挽き",
  medium: "中挽き",
  mediumCoarse: "中粗挽き",
  coarse: "粗挽き",
};

const grindExamples: Record<GrindSize, string> = {
  fine: "上白糖くらい",
  mediumFine: "グラニュー糖より少し細かい",
  medium: "グラニュー糖くらい",
  mediumCoarse: "ザラメより少し細かい",
  coarse: "ザラメくらい",
};

const grinderModels: GrinderModel[] = [
  "generic",
  "comandanteC40",
  "timemoreC2C3",
  "oneZpresso",
  "hario",
  "variaVS3",
  "fellowOde",
];

const variableLabels: Record<Recommendation["variable"], string> = {
  waterTemperatureCelsius: "湯温",
  grindSize: "挽き目",
  totalBrewSeconds: "総抽出時間",
  waterGrams: "湯量",
  beanDoseGrams: "豆量",
  bloomWaterGrams: "蒸らし湯量",
  bloomSeconds: "蒸らし時間",
  pourCount: "注湯回数",
};

const unitLabels: Partial<Record<Recommendation["variable"], string>> = {
  waterTemperatureCelsius: "C",
  totalBrewSeconds: "秒",
  waterGrams: "g",
  beanDoseGrams: "g",
  bloomWaterGrams: "g",
  bloomSeconds: "秒",
  pourCount: "回",
};

const tasteLabels: Record<keyof TasteReport, string> = {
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
};

export default function App() {
  const [initialState] = useState(readInitialState);
  const [recipe, setRecipe] = useState<Recipe>(initialState.recipe);
  const [taste, setTaste] = useState<TasteReport>(initialState.taste);
  const [logs, setLogs] = useState<BrewLog[]>(initialState.logs);
  const recommendation = useMemo(
    () => getRecommendation(recipe, taste),
    [recipe, taste],
  );
  const currentRecommendationValue = recommendation
    ? formatValue(recommendation.variable, recommendation.currentValue)
    : null;
  const nextRecommendationValue = recommendation
    ? formatValue(recommendation.variable, recommendation.nextValue)
    : null;

  function applyRoastPreset(roastLevel: RoastLevel) {
    setRecipe(roastPresets[roastLevel]);
  }

  function updateRecipe<K extends keyof Recipe>(key: K, value: Recipe[K]) {
    setRecipe((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateGrinderModel(grinderModel: GrinderModel) {
    setRecipe((current) => ({
      ...current,
      grinderModel,
      grindSetting: grinderProfiles[grinderModel].defaultSetting,
    }));
  }

  function updateTaste<K extends keyof TasteReport>(
    key: K,
    value: TasteReport[K],
  ) {
    setTaste((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function recordBrew() {
    if (!recommendation) {
      return;
    }

    const nextLogs = [
      {
        id: crypto.randomUUID(),
        recipe,
        taste,
        recommendation,
      },
      ...logs,
    ];

    setLogs(nextLogs);
    localStorage.setItem(historyStorageKey, JSON.stringify(nextLogs));
  }

  function applyBrewLog(log: BrewLog) {
    setRecipe(log.recipe);
    setTaste(log.taste);
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Hand drip calibration</p>
          <h1>Brew Slider</h1>
        </div>
      </header>

      <div className="workspace">
        <section className="panel recipe-panel" aria-labelledby="recipe-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Recipe</p>
              <h2 id="recipe-title">現在の設定</h2>
            </div>
            <div className="segmented" aria-label="焙煎度プリセット">
              {roastLevels.map((roastLevel) => (
                <button
                  className={recipe.roastLevel === roastLevel ? "active" : ""}
                  key={roastLevel}
                  type="button"
                  onClick={() => applyRoastPreset(roastLevel)}
                >
                  {roastLabels[roastLevel]}
                </button>
              ))}
            </div>
          </div>

          <div className="recipe-groups">
            <fieldset className="recipe-group basic-recipe-group">
              <legend>基本設定</legend>
              <div className="ratio-meter">
                <span>抽出比率</span>
                <strong>
                  1:{Math.round(recipe.waterGrams / recipe.beanDoseGrams)}
                </strong>
              </div>
              <NumberField
                label="豆量"
                max={recipeBounds.beanDoseGrams.max}
                min={recipeBounds.beanDoseGrams.min}
                step={1}
                unit="g"
                value={recipe.beanDoseGrams}
                onChange={(value) => updateRecipe("beanDoseGrams", value)}
              />
              <NumberField
                label="湯量"
                max={recipeBounds.waterGrams.max}
                min={recipeBounds.waterGrams.min}
                step={5}
                unit="g"
                value={recipe.waterGrams}
                onChange={(value) => updateRecipe("waterGrams", value)}
              />
              <RangeField
                label="湯温"
                max={waterTemperatureBounds.max}
                min={waterTemperatureBounds.min}
                step={1}
                unit="C"
                value={recipe.waterTemperatureCelsius}
                onChange={(value) =>
                  updateRecipe("waterTemperatureCelsius", value)
                }
              />
            </fieldset>

            <fieldset className="recipe-group grinder-recipe-group">
              <legend>挽き目</legend>
              <label className="field">
                <span>グラインダー</span>
                <select
                  aria-label="グラインダー"
                  value={recipe.grinderModel}
                  onChange={(event) =>
                    updateGrinderModel(event.target.value as GrinderModel)
                  }
                >
                  {grinderModels.map((grinderModel) => (
                    <option key={grinderModel} value={grinderModel}>
                      {grinderProfiles[grinderModel].label}
                    </option>
                  ))}
                </select>
                <small className="field-help" aria-hidden="true">
                  &nbsp;
                </small>
              </label>
              {recipe.grinderModel === "generic" ? (
                <label className="field grind-field">
                  <span>挽き目</span>
                  <select
                    aria-describedby="grind-example"
                    aria-label="挽き目"
                    value={recipe.grindSize}
                    onChange={(event) =>
                      updateRecipe("grindSize", event.target.value as GrindSize)
                    }
                  >
                    {grindSizes.map((grindSize) => (
                      <option key={grindSize} value={grindSize}>
                        {grindLabels[grindSize]}
                      </option>
                    ))}
                  </select>
                  <small id="grind-example">
                    {grindExamples[recipe.grindSize]}
                  </small>
                </label>
              ) : (
                <NumberField
                  label="挽き目番号"
                  max={grinderProfiles[recipe.grinderModel].max}
                  min={grinderProfiles[recipe.grinderModel].min}
                  step={1}
                  unit=""
                  value={recipe.grindSetting}
                  onChange={(value) => updateRecipe("grindSetting", value)}
                />
              )}
            </fieldset>

            <fieldset className="recipe-group">
              <legend>蒸らし</legend>
              <NumberField
                label="蒸らし湯量"
                max={recipeBounds.bloomWaterGrams.max}
                min={recipeBounds.bloomWaterGrams.min}
                step={5}
                unit="g"
                value={recipe.bloomWaterGrams}
                onChange={(value) => updateRecipe("bloomWaterGrams", value)}
              />
              <NumberField
                label="蒸らし時間"
                max={recipeBounds.bloomSeconds.max}
                min={recipeBounds.bloomSeconds.min}
                step={5}
                unit="秒"
                value={recipe.bloomSeconds}
                onChange={(value) => updateRecipe("bloomSeconds", value)}
              />
            </fieldset>

            <fieldset className="recipe-group">
              <legend>本抽出</legend>
              <NumberField
                helperText={formatWaterPerPour(recipe)}
                label="本抽出の注湯回数"
                max={recipeBounds.pourCount.max}
                min={recipeBounds.pourCount.min}
                step={1}
                unit="回"
                value={recipe.pourCount}
                onChange={(value) => updateRecipe("pourCount", value)}
              />
              <NumberField
                helperText={formatBrewDuration(recipe.totalBrewSeconds)}
                label="総抽出時間"
                max={recipeBounds.totalBrewSeconds.max}
                min={recipeBounds.totalBrewSeconds.min}
                step={5}
                unit="秒"
                value={recipe.totalBrewSeconds}
                onChange={(value) => updateRecipe("totalBrewSeconds", value)}
              />
            </fieldset>
          </div>
        </section>

        <section className="panel taste-panel" aria-labelledby="taste-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Taste</p>
              <h2 id="taste-title">抽出結果</h2>
            </div>
          </div>

          <div className="taste-groups">
            <fieldset className="taste-group">
              <legend>味</legend>
              <div className="taste-grid">
                <TasteField
                  label="酸っぱい"
                  checked={taste.tooSour}
                  onChange={(value) => updateTaste("tooSour", value)}
                />
                <TasteField
                  label="苦い"
                  checked={taste.tooBitter}
                  onChange={(value) => updateTaste("tooBitter", value)}
                />
                <TasteField
                  label="渋い"
                  checked={taste.tooAstringent}
                  onChange={(value) => updateTaste("tooAstringent", value)}
                />
                <TasteField
                  ariaLabel="甘さが足りない"
                  label="甘さ不足"
                  checked={taste.notSweet}
                  onChange={(value) => updateTaste("notSweet", value)}
                />
                <TasteField
                  label="薄い"
                  checked={taste.tooWeak}
                  onChange={(value) => updateTaste("tooWeak", value)}
                />
                <TasteField
                  label="重い"
                  checked={taste.tooHeavy}
                  onChange={(value) => updateTaste("tooHeavy", value)}
                />
                <TasteField
                  label="平坦"
                  checked={taste.flat}
                  onChange={(value) => updateTaste("flat", value)}
                />
                <TasteField
                  label="香りが弱い"
                  checked={taste.weakAroma}
                  onChange={(value) => updateTaste("weakAroma", value)}
                />
              </div>
            </fieldset>

            <fieldset className="taste-group">
              <legend>抽出</legend>
              <div className="taste-grid">
                <TasteField
                  label="ぬるい"
                  checked={taste.tooCool}
                  onChange={(value) => updateTaste("tooCool", value)}
                />
                <TasteField
                  label="落ちるのが速い"
                  checked={taste.fastDrawdown}
                  onChange={(value) => updateTaste("fastDrawdown", value)}
                />
                <TasteField
                  label="落ちるのが遅い"
                  checked={taste.slowDrawdown}
                  onChange={(value) => updateTaste("slowDrawdown", value)}
                />
                <TasteField
                  label="雑味がある"
                  checked={taste.muddy}
                  onChange={(value) => updateTaste("muddy", value)}
                />
              </div>
            </fieldset>
          </div>
        </section>

        <section className="panel recommendation-panel" aria-labelledby="next-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Next brew</p>
              <h2 id="next-title">{makeRecommendationTitle(recommendation)}</h2>
            </div>
            <button
              className="primary-action"
              disabled={!recommendation}
              type="button"
              onClick={recordBrew}
            >
              記録する
            </button>
          </div>

          {recommendation ? (
            <>
              <div
                aria-label={`${currentRecommendationValue} -> ${nextRecommendationValue}`}
                className="recommendation-value"
                role="status"
              >
                {currentRecommendationValue}
                <span>-&gt;</span>
                {nextRecommendationValue}
              </div>
              <p className="reason">{recommendation.reason}</p>
            </>
          ) : (
            <p className="empty-recommendation">
              抽出結果を入力してください
            </p>
          )}
        </section>

        <section
          aria-label="抽出履歴"
          className="panel history-panel"
        >
          <div className="section-heading">
            <div>
              <p className="section-kicker">History</p>
              <h2>抽出履歴</h2>
            </div>
          </div>

          {logs.length === 0 ? (
            <p className="empty-history">まだ記録はない。</p>
          ) : (
            <ol className="history-list">
              {logs.map((log) => (
                <li key={log.id}>
                  <div>
                    <strong>{formatHistoryRecipe(log.recipe)}</strong>
                    <span>{formatHistoryTaste(log.taste)}</span>
                    <span>{formatRecommendationAction(log.recommendation)}</span>
                  </div>
                  <button
                    aria-label={`${formatHistoryRecipe(log.recipe)}を適用`}
                    className="secondary-action"
                    type="button"
                    onClick={() => applyBrewLog(log)}
                  >
                    適用
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}

const roastLevels: RoastLevel[] = ["light", "medium", "dark"];
const grindSizes: GrindSize[] = [
  "fine",
  "mediumFine",
  "medium",
  "mediumCoarse",
  "coarse",
];

function NumberField({
  helperText,
  label,
  max,
  min,
  onChange,
  step,
  unit,
  value,
}: {
  helperText?: string;
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  unit: string;
  value: number;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="number-input">
        <input
          aria-label={label}
          max={max}
          min={min}
          step={step}
          type="number"
          value={value}
          onChange={(event) => {
            const nextValue = event.currentTarget.valueAsNumber;

            if (!Number.isNaN(nextValue)) {
              onChange(nextValue);
            }
          }}
        />
        {unit ? <span>{unit}</span> : null}
      </div>
      <small className="field-help" aria-hidden={!helperText}>
        {helperText || "\u00a0"}
      </small>
    </label>
  );
}

function RangeField({
  label,
  max,
  min,
  onChange,
  step,
  unit,
  value,
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  unit: string;
  value: number;
}) {
  return (
    <label className="field range-field">
      <span>{label}</span>
      <input
        aria-label={label}
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        onChange={(event) => {
          const nextValue = event.currentTarget.valueAsNumber;

          if (!Number.isNaN(nextValue)) {
            onChange(nextValue);
          }
        }}
      />
      <strong>
        {value} {unit}
      </strong>
    </label>
  );
}

function TasteField({
  ariaLabel,
  checked,
  label,
  onChange,
}: {
  ariaLabel?: string;
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="taste-field">
      <input
        aria-label={ariaLabel || label}
        checked={checked}
        type="checkbox"
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

function makeRecommendationTitle(recommendation: Recommendation | null) {
  if (!recommendation) {
    return "次回の調整";
  }

  const variableLabel = variableLabels[recommendation.variable];
  const directionLabel = formatDirectionLabel(recommendation.direction);

  return `次回は${variableLabel}だけを${directionLabel}`;
}

function formatRecommendationAction(recommendation: Recommendation) {
  const variableLabel = variableLabels[recommendation.variable];
  const directionLabel = formatDirectionLabel(recommendation.direction);

  return `${variableLabel}を${recommendation.amountLabel}${directionLabel}`;
}

function formatHistoryRecipe(recipe: Recipe) {
  return `${roastLabels[recipe.roastLevel]} / ${recipe.beanDoseGrams} g / ${recipe.waterGrams} g`;
}

function formatHistoryTaste(taste: TasteReport) {
  const selectedLabels = Object.entries(tasteLabels)
    .filter(([key]) => taste[key as keyof TasteReport])
    .map(([, label]) => label);

  if (selectedLabels.length === 0) {
    return "抽出結果: 未入力";
  }

  return `抽出結果: ${selectedLabels.join(", ")}`;
}

function formatDirectionLabel(direction: Recommendation["direction"]) {
  if (direction === "finer") {
    return "細かくする";
  }

  if (direction === "coarser") {
    return "粗くする";
  }

  return direction === "increase" ? "上げる" : "下げる";
}

function formatBrewDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}分${seconds.toString().padStart(2, "0")}秒`;
}

function formatWaterPerPour(recipe: Recipe) {
  const mainPourWaterGrams = recipe.waterGrams - recipe.bloomWaterGrams;
  const waterPerPour = Math.round(mainPourWaterGrams / recipe.pourCount);

  return `1投あたり約${waterPerPour} g`;
}

function formatValue(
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

function readLogs() {
  const item = localStorage.getItem(historyStorageKey);

  if (!item) {
    return [];
  }

  try {
    const logs = JSON.parse(item);

    return Array.isArray(logs) ? (logs as BrewLog[]) : [];
  } catch {
    return [];
  }
}

function readInitialState() {
  const logs = readLogs();
  const latestLog = logs[0];

  return {
    logs,
    recipe: latestLog?.recipe || roastPresets.medium,
    taste: latestLog?.taste || initialTaste,
  };
}
