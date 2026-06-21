import {
  grinderProfiles,
  recipeBounds,
  waterTemperatureBounds,
  type GrinderModel,
  type GrindSize,
  type Recipe,
  type Recommendation,
} from "../recommendation";
import { grindExamples, grindLabels, roastLabels, variableLabels } from "../constants/labels";
import { sectionEmojis } from "../constants/emojis";
import { grindSizes, roastLevels } from "../constants/presets";
import { formatBrewDuration, formatWaterPerPour } from "../utils/format";
import { EmojiText } from "./EmojiText";
import { NumberField } from "./NumberField";
import { RangeField } from "./RangeField";

const grinderModels: GrinderModel[] = [
  "generic",
  "comandanteC40",
  "timemoreC2C3",
  "oneZpresso",
  "hario",
  "variaVS3",
  "fellowOde",
];

export function RecipePanel({
  highlightedVariable,
  recipe,
  onApplyRoastPreset,
  onUpdateRecipe,
  onUpdateGrinderModel,
}: {
  highlightedVariable: Recommendation["variable"] | null;
  recipe: Recipe;
  onApplyRoastPreset: (roastLevel: Recipe["roastLevel"]) => void;
  onUpdateRecipe: <K extends keyof Recipe>(key: K, value: Recipe[K]) => void;
  onUpdateGrinderModel: (grinderModel: GrinderModel) => void;
}) {
  function isHighlighted(variable: Recommendation["variable"]) {
    return highlightedVariable === variable;
  }

  return (
    <section className="panel recipe-panel" aria-labelledby="recipe-title">
      <div className="section-heading">
        <div>
          <h2 id="recipe-title">
            <EmojiText emoji={sectionEmojis.recipe}>現在の設定</EmojiText>
          </h2>
        </div>
        <div className="segmented" aria-label="焙煎度プリセット">
          {roastLevels.map((roastLevel) => (
            <button
              className={recipe.roastLevel === roastLevel ? "active" : ""}
              key={roastLevel}
              type="button"
              onClick={() => onApplyRoastPreset(roastLevel)}
            >
              {roastLabels[roastLevel]}
            </button>
          ))}
        </div>
      </div>

      <label className="field bean-note-field">
        <span>豆メモ</span>
        <input
          aria-label="豆メモ"
          placeholder="銘柄・焙煎日など"
          type="text"
          value={recipe.beanNote}
          onChange={(event) => onUpdateRecipe("beanNote", event.target.value)}
        />
        <small className="field-help" aria-hidden="true">
          &nbsp;
        </small>
      </label>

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
            highlighted={isHighlighted("beanDoseGrams")}
            label="豆量"
            max={recipeBounds.beanDoseGrams.max}
            min={recipeBounds.beanDoseGrams.min}
            step={1}
            unit="g"
            value={recipe.beanDoseGrams}
            onChange={(value) => onUpdateRecipe("beanDoseGrams", value)}
          />
          <NumberField
            highlighted={isHighlighted("waterGrams")}
            label="湯量"
            max={recipeBounds.waterGrams.max}
            min={recipeBounds.waterGrams.min}
            step={5}
            unit="g"
            value={recipe.waterGrams}
            onChange={(value) => onUpdateRecipe("waterGrams", value)}
          />
          <RangeField
            highlighted={isHighlighted("waterTemperatureCelsius")}
            label="湯温"
            max={waterTemperatureBounds.max}
            min={waterTemperatureBounds.min}
            step={1}
            unit="C"
            value={recipe.waterTemperatureCelsius}
            onChange={(value) =>
              onUpdateRecipe("waterTemperatureCelsius", value)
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
                onUpdateGrinderModel(event.target.value as GrinderModel)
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
            <label
              className={`field grind-field${isHighlighted("grindSize") ? " field-highlighted" : ""}`}
            >
              <span>挽き目</span>
              <select
                aria-describedby="grind-example"
                aria-label="挽き目"
                value={recipe.grindSize}
                onChange={(event) =>
                  onUpdateRecipe("grindSize", event.target.value as GrindSize)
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
              highlighted={isHighlighted("grindSize")}
              label="挽き目番号"
              max={grinderProfiles[recipe.grinderModel].max}
              min={grinderProfiles[recipe.grinderModel].min}
              step={1}
              unit=""
              value={recipe.grindSetting}
              onChange={(value) => onUpdateRecipe("grindSetting", value)}
            />
          )}
        </fieldset>

        <fieldset className="recipe-group">
          <legend>蒸らし</legend>
          <NumberField
            highlighted={isHighlighted("bloomWaterGrams")}
            label="蒸らし湯量"
            max={recipeBounds.bloomWaterGrams.max}
            min={recipeBounds.bloomWaterGrams.min}
            step={5}
            unit="g"
            value={recipe.bloomWaterGrams}
            onChange={(value) => onUpdateRecipe("bloomWaterGrams", value)}
          />
          <NumberField
            highlighted={isHighlighted("bloomSeconds")}
            label="蒸らし時間"
            max={recipeBounds.bloomSeconds.max}
            min={recipeBounds.bloomSeconds.min}
            step={5}
            unit="秒"
            value={recipe.bloomSeconds}
            onChange={(value) => onUpdateRecipe("bloomSeconds", value)}
          />
        </fieldset>

        <fieldset className="recipe-group">
          <legend>本抽出</legend>
          <NumberField
            helperText={formatWaterPerPour(recipe)}
            highlighted={isHighlighted("pourCount")}
            label="本抽出の注湯回数"
            max={recipeBounds.pourCount.max}
            min={recipeBounds.pourCount.min}
            step={1}
            unit="回"
            value={recipe.pourCount}
            onChange={(value) => onUpdateRecipe("pourCount", value)}
          />
          <NumberField
            helperText={formatBrewDuration(recipe.totalBrewSeconds)}
            highlighted={isHighlighted("totalBrewSeconds")}
            label={variableLabels.totalBrewSeconds}
            max={recipeBounds.totalBrewSeconds.max}
            min={recipeBounds.totalBrewSeconds.min}
            step={5}
            unit="秒"
            value={recipe.totalBrewSeconds}
            onChange={(value) => onUpdateRecipe("totalBrewSeconds", value)}
          />
        </fieldset>
      </div>
    </section>
  );
}
