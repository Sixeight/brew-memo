import type { BrewLog } from "../types";
import { formatRecommendationAction, formatRecordedAt } from "../utils/format";
import { getEffectiveRecipe } from "../utils/historyDiff";
import { roastLabels } from "../constants/labels";

export function TracePanel({ logs }: { logs: BrewLog[] }) {
  if (logs.length === 0) {
    return null;
  }

  const beanNotes = [...new Set(
    logs.map((log) => log.recipe.beanNote.trim()).filter(Boolean),
  )];

  return (
    <section className="panel trace-panel" aria-labelledby="trace-title">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Trace</p>
          <h2 id="trace-title">調整トレース</h2>
        </div>
      </div>

      {beanNotes.length > 0 ? (
        <div className="trace-groups">
          {beanNotes.map((beanNote) => (
            <TraceGroup
              beanNote={beanNote}
              logs={logs.filter((log) => log.recipe.beanNote.trim() === beanNote)}
              key={beanNote}
            />
          ))}
        </div>
      ) : (
        <TraceGroup beanNote={null} logs={logs} />
      )}
    </section>
  );
}

function TraceGroup({
  beanNote,
  logs,
}: {
  beanNote: string | null;
  logs: BrewLog[];
}) {
  const sorted = [...logs].sort(
    (a, b) =>
      new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime(),
  );

  return (
    <div className="trace-group">
      {beanNote ? <h3>{beanNote}</h3> : null}
      <ol className="trace-list">
        {sorted.map((log, index) => {
          const effective = getEffectiveRecipe(log);

          return (
            <li key={log.id}>
              <span className="trace-step">{index + 1}</span>
              <div>
                <strong>{formatRecordedAt(log.recordedAt)}</strong>
                <span>
                  {roastLabels[effective.roastLevel]} / {effective.beanDoseGrams}{" "}
                  g / {effective.waterGrams} g / {effective.waterTemperatureCelsius}{" "}
                  C
                </span>
                <span>{formatRecommendationAction(log.recommendation)}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
