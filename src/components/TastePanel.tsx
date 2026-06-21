import type { TasteReport } from "../recommendation";
import { sectionEmojis } from "../constants/emojis";
import { EmojiText } from "./EmojiText";
import { TasteField } from "./TasteField";

export function TastePanel({
  taste,
  onUpdateTaste,
}: {
  taste: TasteReport;
  onUpdateTaste: <K extends keyof TasteReport>(
    key: K,
    value: TasteReport[K],
  ) => void;
}) {
  return (
    <section className="panel taste-panel" aria-labelledby="taste-title">
      <div className="section-heading">
        <div>
          <h2 id="taste-title">
            <EmojiText emoji={sectionEmojis.taste}>抽出結果</EmojiText>
          </h2>
        </div>
      </div>

      <div className="taste-groups">
        <fieldset className="taste-group">
          <legend>結果</legend>
          <div className="taste-grid taste-grid-positive">
            <TasteField
              label="美味しい"
              checked={taste.delicious}
              onChange={(value) => onUpdateTaste("delicious", value)}
            />
          </div>
        </fieldset>

        <fieldset className="taste-group">
          <legend>味</legend>
          <div className="taste-grid">
            <TasteField
              label="酸っぱい"
              checked={taste.tooSour}
              onChange={(value) => onUpdateTaste("tooSour", value)}
            />
            <TasteField
              label="苦い"
              checked={taste.tooBitter}
              onChange={(value) => onUpdateTaste("tooBitter", value)}
            />
            <TasteField
              label="渋い"
              checked={taste.tooAstringent}
              onChange={(value) => onUpdateTaste("tooAstringent", value)}
            />
            <TasteField
              label="えぐみがある"
              checked={taste.tooHarsh}
              onChange={(value) => onUpdateTaste("tooHarsh", value)}
            />
            <TasteField
              ariaLabel="甘さが足りない"
              label="甘さ不足"
              checked={taste.notSweet}
              onChange={(value) => onUpdateTaste("notSweet", value)}
            />
            <TasteField
              label="薄い"
              checked={taste.tooWeak}
              onChange={(value) => onUpdateTaste("tooWeak", value)}
            />
            <TasteField
              label="重い"
              checked={taste.tooHeavy}
              onChange={(value) => onUpdateTaste("tooHeavy", value)}
            />
            <TasteField
              label="平坦"
              checked={taste.flat}
              onChange={(value) => onUpdateTaste("flat", value)}
            />
            <TasteField
              label="香りが弱い"
              checked={taste.weakAroma}
              onChange={(value) => onUpdateTaste("weakAroma", value)}
            />
          </div>
        </fieldset>

        <fieldset className="taste-group">
          <legend>抽出</legend>
          <div className="taste-grid">
            <TasteField
              label="ぬるい"
              checked={taste.tooCool}
              onChange={(value) => onUpdateTaste("tooCool", value)}
            />
            <TasteField
              label="落ちるのが速い"
              checked={taste.fastDrawdown}
              onChange={(value) => onUpdateTaste("fastDrawdown", value)}
            />
            <TasteField
              label="落ちるのが遅い"
              checked={taste.slowDrawdown}
              onChange={(value) => onUpdateTaste("slowDrawdown", value)}
            />
            <TasteField
              label="雑味がある"
              checked={taste.muddy}
              onChange={(value) => onUpdateTaste("muddy", value)}
            />
          </div>
        </fieldset>
      </div>
    </section>
  );
}
