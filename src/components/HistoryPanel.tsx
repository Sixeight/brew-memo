import { useEffect, useRef, type ChangeEvent } from "react";

import type { BrewLog } from "../types";
import { sectionEmojis } from "../constants/emojis";
import {
  formatHistoryRecipe,
  formatHistoryTaste,
  formatRecordedAt,
  formatRecommendationAction,
} from "../utils/format";
import { formatLogDiff } from "../utils/historyDiff";
import { EmojiText } from "./EmojiText";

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
  const menuRef = useRef<HTMLDetailsElement>(null);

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
    closeMenu();
  }

  function closeMenu() {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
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
    closeMenu();
  }

  function handleClearHistory() {
    onClearHistory();
    closeMenu();
  }

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const menu = menuRef.current;

      if (!menu?.open) {
        return;
      }

      if (!menu.contains(event.target as Node)) {
        menu.open = false;
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <section aria-label="抽出履歴" className="panel history-panel">
      <div className="section-heading">
        <div>
          <h2>
            <EmojiText emoji={sectionEmojis.history}>抽出履歴</EmojiText>
          </h2>
        </div>
        <details ref={menuRef} className="submenu">
          <summary aria-label="履歴の操作" className="submenu-trigger">
            ⋯
          </summary>
          <div className="submenu-panel" role="menu">
            {logs.length > 0 ? (
              <button
                className="submenu-item"
                role="menuitem"
                type="button"
                onClick={exportHistory}
              >
                エクスポート
              </button>
            ) : null}
            <button
              className="submenu-item"
              role="menuitem"
              type="button"
              onClick={() => importInputRef.current?.click()}
            >
              インポート
            </button>
            {logs.length > 0 ? (
              <button
                className="submenu-item submenu-item-danger"
                role="menuitem"
                type="button"
                onClick={handleClearHistory}
              >
                履歴を消去
              </button>
            ) : null}
          </div>
        </details>
      </div>

      <input
        ref={importInputRef}
        accept="application/json"
        className="hidden-input"
        type="file"
        onChange={handleImport}
      />

      {logs.length === 0 ? (
        <p className="empty-history">
          <EmojiText emoji="📭">まだ記録はない。</EmojiText>
        </p>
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
