import type { Recommendation, TasteReport } from "../recommendation";
import { tasteLabels } from "../constants/labels";
import { sectionEmojis } from "../constants/emojis";
import { formatValue, makeRecommendationTitle } from "../utils/format";
import { getSelectedTasteIssues, hasTasteInput } from "../utils/taste";
import { EmojiText } from "./EmojiText";

export function RecommendationPanel({
  recommendation,
  taste,
  onRecord,
}: {
  recommendation: Recommendation | null;
  taste: TasteReport;
  onRecord: () => void;
}) {
  const tasteEntered = hasTasteInput(taste);
  const selectedIssues = getSelectedTasteIssues(taste);
  const selectedIssueLabels = selectedIssues.map((key) => tasteLabels[key]);
  const currentRecommendationValue = recommendation
    ? formatValue(recommendation.variable, recommendation.currentValue)
    : null;
  const nextRecommendationValue = recommendation
    ? formatValue(recommendation.variable, recommendation.nextValue)
    : null;

  const title = tasteEntered
    ? makeRecommendationTitle(recommendation)
    : "抽出結果を入力してください";

  return (
    <section
      className="panel recommendation-panel"
      aria-labelledby="next-title"
    >
      <div className="section-heading">
        <div>
          <h2 id="next-title">
            <EmojiText emoji={sectionEmojis.recommendation}>{title}</EmojiText>
          </h2>
        </div>
        <button
          className="primary-action"
          disabled={!tasteEntered}
          type="button"
          onClick={onRecord}
        >
          <EmojiText emoji="📝">記録して次へ</EmojiText>
        </button>
      </div>

      {!tasteEntered ? (
        <p className="empty-recommendation">
          味や抽出の評価を選ぶと、次回の調整案が表示されます。
        </p>
      ) : recommendation ? (
        <>
          {selectedIssueLabels.length > 0 ? (
            <p className="recommendation-context">
              評価: {selectedIssueLabels.join("、")}
              {selectedIssueLabels.length > 1
                ? "。今回は1項目だけ変えます。"
                : null}
            </p>
          ) : null}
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
          {taste.delicious ? (
            <>
              <span aria-hidden="true" className="emoji">
                😋
              </span>
              美味しかった。この設定を記録して次回も使えます。
            </>
          ) : (
            "問題がなければこの設定でOK。記録すると次回も同じ設定が使われます。"
          )}
        </p>
      )}
    </section>
  );
}
