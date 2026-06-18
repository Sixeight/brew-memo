import { useMemo } from "react";

import { HistoryPanel } from "./components/HistoryPanel";
import { RecipePanel } from "./components/RecipePanel";
import { RecommendationPanel } from "./components/RecommendationPanel";
import { TastePanel } from "./components/TastePanel";
import { useBrewHistory } from "./hooks/useBrewHistory";
import { getRecommendation } from "./recommendation";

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

  const recommendation = useMemo(
    () => getRecommendation(recipe, taste),
    [recipe, taste],
  );

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Hand drip calibration</p>
          <h1>Brew Slider</h1>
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
          onApplyBrewLog={applyBrewLog}
          onClearHistory={clearHistory}
          onImportLogs={importLogs}
        />

      </div>
    </main>
  );
}
