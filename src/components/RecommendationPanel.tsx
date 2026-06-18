import type { Recommendation, TasteReport } from "../recommendation";
import {
  formatValue,
  makeRecommendationTitle,
} from "../utils/format";
import { hasTasteInput } from "../utils/taste";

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
          <p className="section-kicker">Next brew</p>
          <h2 id="next-title">{title}</h2>
        </div>
        <button
          className="primary-action"
          disabled={!tasteEntered}
          type="button"
          onClick={onRecord}
        >
          記録して次回設定を適用
        </button>
      </div>

      {!tasteEntered ? (
        <p className="empty-recommendation">
          味や抽出の評価を選ぶと、次回の調整案が表示されます。
        </p>
      ) : recommendation ? (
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
          {taste.delicious
            ? "美味しかった。この設定を記録して次回も使えます。"
            : "問題がなければこの設定でOK。記録すると次回も同じ設定が使われます。"}
        </p>
      )}
    </section>
  );
}
