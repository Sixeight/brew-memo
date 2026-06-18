import type { Recommendation } from "../recommendation";
import {
  formatValue,
  getUnchangedVariableLabels,
  makeRecommendationTitle,
} from "../utils/format";

export function RecommendationPanel({
  recommendation,
  onRecord,
}: {
  recommendation: Recommendation | null;
  onRecord: () => void;
}) {
  const currentRecommendationValue = recommendation
    ? formatValue(recommendation.variable, recommendation.currentValue)
    : null;
  const nextRecommendationValue = recommendation
    ? formatValue(recommendation.variable, recommendation.nextValue)
    : null;
  const unchangedLabels = recommendation
    ? getUnchangedVariableLabels(recommendation)
    : [];

  return (
    <section
      className="panel recommendation-panel"
      aria-labelledby="next-title"
    >
      <div className="section-heading">
        <div>
          <p className="section-kicker">Next brew</p>
          <h2 id="next-title">{makeRecommendationTitle(recommendation)}</h2>
        </div>
        <button className="primary-action" type="button" onClick={onRecord}>
          記録して次回設定を適用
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
          <p className="unchanged-variables">
            今回は変えない: {unchangedLabels.join("、")}
          </p>
        </>
      ) : (
        <>
          <p className="empty-recommendation">
            問題がなければこの設定でOK。記録すると次回も同じ設定が使われます。
          </p>
        </>
      )}
    </section>
  );
}
