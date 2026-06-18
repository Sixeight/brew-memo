import { useMemo } from "react";

import { HistoryPanel } from "./components/HistoryPanel";
import { EmojiText } from "./components/EmojiText";
import { RecipePanel } from "./components/RecipePanel";
import { RecommendationPanel } from "./components/RecommendationPanel";
import { TastePanel } from "./components/TastePanel";
import { useBrewHistory } from "./hooks/useBrewHistory";
import { getRecommendation } from "./recommendation";
import { sectionEmojis } from "./constants/emojis";

export default function App() {
  const {
    recipe,
    taste,
    logs,
    highlightedVariable,
    updateRecipe,
    updateTaste,
    applyRoastPreset,
    updateGrinderModel,
    recordBrew,
    applyBrewLog,
    clearHistory,
    importLogs,
  } = useBrewHistory();

  function handleApplyBrewLog(log: Parameters<typeof applyBrewLog>[0]) {
    applyBrewLog(log);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const recommendation = useMemo(
    () => getRecommendation(recipe, taste),
    [recipe, taste],
  );

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>
            <EmojiText emoji={sectionEmojis.app}>珈琲抽出メモ</EmojiText>
          </h1>
          <p className="app-subtitle">一杯ずつ、一つだけ変える。</p>
        </div>
      </header>

      <div className="workspace">
        <div className="brew-flow">
          <RecipePanel
            highlightedVariable={highlightedVariable}
            recipe={recipe}
            onApplyRoastPreset={applyRoastPreset}
            onUpdateGrinderModel={updateGrinderModel}
            onUpdateRecipe={updateRecipe}
          />

          <TastePanel taste={taste} onUpdateTaste={updateTaste} />

          <RecommendationPanel
            recommendation={recommendation}
            taste={taste}
            onRecord={() => recordBrew(recommendation)}
          />
        </div>

        <HistoryPanel
          logs={logs}
          onApplyBrewLog={handleApplyBrewLog}
          onClearHistory={clearHistory}
          onImportLogs={importLogs}
        />
      </div>
    </main>
  );
}
