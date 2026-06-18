import { useRef, type ChangeEvent } from "react";

import type { BrewLog } from "../types";
import {
  formatHistoryRecipe,
  formatHistoryTaste,
  formatRecordedAt,
  formatRecommendationAction,
} from "../utils/format";
import { formatLogDiff } from "../utils/historyDiff";

export function HistoryPanel({
  logs,
  onApplyBrewLog,
  onClearHistory,
  onImportLogs,
}: {
  logs: BrewLog[];
  onApplyBrewLog: (log: BrewLog) => void;
  onClearHistory: () => void;
  onImportLogs: (logs: BrewLog[]) => void;
}) {
  const importInputRef = useRef<HTMLInputElement>(null);

  function exportHistory() {
    const blob = new Blob([JSON.stringify(logs, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `brew-slider-history-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);

      if (!Array.isArray(parsed)) {
        throw new Error("invalid format");
      }

      onImportLogs(parsed as BrewLog[]);
    } catch {
      alert("インポートに失敗しました。JSON形式を確認してください。");
    }

    event.target.value = "";
  }

  return (
    <section aria-label="抽出履歴" className="panel history-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">History</p>
          <h2>抽出履歴</h2>
        </div>
        <div className="history-actions">
          {logs.length > 0 ? (
            <>
              <button
                className="secondary-action"
                type="button"
                onClick={exportHistory}
              >
                エクスポート
              </button>
              <button
                className="secondary-action"
                type="button"
                onClick={() => importInputRef.current?.click()}
              >
                インポート
              </button>
              <button
                className="secondary-action"
                type="button"
                onClick={onClearHistory}
              >
                履歴を消去
              </button>
            </>
          ) : (
            <button
              className="secondary-action"
              type="button"
              onClick={() => importInputRef.current?.click()}
            >
              インポート
            </button>
          )}
        </div>
      </div>

      <input
        ref={importInputRef}
        accept="application/json"
        className="hidden-input"
        type="file"
        onChange={handleImport}
      />

      {logs.length === 0 ? (
        <p className="empty-history">まだ記録はない。</p>
      ) : (
        <ol className="history-list">
          {logs.map((log, index) => (
            <li key={log.id}>
              <div>
                <span className="history-date">
                  {formatRecordedAt(log.recordedAt)}
                </span>
                <strong>{formatHistoryRecipe(log.recipe)}</strong>
                <span>{formatHistoryTaste(log.taste)}</span>
                <span>{formatRecommendationAction(log.recommendation)}</span>
                <span>{formatLogDiff(log, logs[index + 1])}</span>
              </div>
              <button
                aria-label={`${formatHistoryRecipe(log.recipe)}を適用`}
                className="secondary-action"
                type="button"
                onClick={() => onApplyBrewLog(log)}
              >
                適用
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
