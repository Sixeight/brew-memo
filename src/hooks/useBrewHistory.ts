import { useState } from "react";

import { applyRecommendation } from "../applyRecommendation";
import { clampRecipeValue } from "../clampRecipe";
import {
  historyStorageKey,
  initialTaste,
  roastPresets,
} from "../constants/presets";
import type { BrewLog } from "../types";
import type { Recipe, Recommendation, TasteReport } from "../recommendation";
import { grinderProfiles, type GrinderModel } from "../recommendation";

function readLogs(): BrewLog[] {
  const item = localStorage.getItem(historyStorageKey);

  if (!item) {
    return [];
  }

  try {
    const logs = JSON.parse(item);

    if (!Array.isArray(logs)) {
      return [];
    }

    return logs.map(normalizeLog);
  } catch {
    return [];
  }
}

function normalizeLog(raw: BrewLog): BrewLog {
  return {
    ...raw,
    recipe: {
      ...raw.recipe,
      beanNote: raw.recipe.beanNote ?? "",
    },
    taste: {
      ...initialTaste,
      ...raw.taste,
    },
    recommendation: raw.recommendation ?? null,
    recordedAt: raw.recordedAt ?? new Date(0).toISOString(),
  };
}

function readInitialState() {
  const logs = readLogs();
  const latestLog = logs[0];

  return {
    logs,
    recipe: latestLog
      ? applyRecommendation(latestLog.recipe, latestLog.recommendation)
      : roastPresets.medium,
    taste: initialTaste,
  };
}

export function useBrewHistory() {
  const [initialState] = useState(readInitialState);
  const [recipe, setRecipe] = useState<Recipe>(initialState.recipe);
  const [taste, setTaste] = useState<TasteReport>(initialState.taste);
  const [logs, setLogs] = useState<BrewLog[]>(initialState.logs);
  const [highlightedVariable, setHighlightedVariable] =
    useState<Recommendation["variable"] | null>(null);

  function clearHighlight() {
    setHighlightedVariable(null);
  }

  function updateRecipe<K extends keyof Recipe>(key: K, value: Recipe[K]) {
    clearHighlight();
    setRecipe((current) => ({
      ...current,
      [key]: clampRecipeValue(key, value, current),
    }));
  }

  function updateTaste<K extends keyof TasteReport>(
    key: K,
    value: TasteReport[K],
  ) {
    clearHighlight();
    setTaste((current) => {
      if (key === "delicious" && value === true) {
        return { ...initialTaste, delicious: true };
      }

      if (key !== "delicious" && value === true) {
        return { ...current, [key]: true, delicious: false };
      }

      return {
        ...current,
        [key]: value,
      };
    });
  }

  function applyRoastPreset(roastLevel: Recipe["roastLevel"]) {
    clearHighlight();
    setRecipe((current) => ({
      ...roastPresets[roastLevel],
      grinderModel: current.grinderModel,
      grindSize: current.grindSize,
      grindSetting: current.grindSetting,
      beanNote: current.beanNote,
    }));
  }

  function updateGrinderModel(grinderModel: GrinderModel) {
    clearHighlight();
    setRecipe((current) => ({
      ...current,
      grinderModel,
      grindSetting: grinderProfiles[grinderModel].defaultSetting,
    }));
  }

  function recordBrew(recommendation: BrewLog["recommendation"]) {
    clearHighlight();
    const nextLogs: BrewLog[] = [
      {
        id: crypto.randomUUID(),
        recordedAt: new Date().toISOString(),
        recipe,
        taste,
        recommendation,
      },
      ...logs,
    ];

    setLogs(nextLogs);
    localStorage.setItem(historyStorageKey, JSON.stringify(nextLogs));

    const nextRecipe = applyRecommendation(recipe, recommendation);
    setRecipe(nextRecipe);
    setTaste(initialTaste);
  }

  function applyBrewLog(log: BrewLog) {
    setRecipe(applyRecommendation(log.recipe, log.recommendation));
    setTaste(initialTaste);
    setHighlightedVariable(log.recommendation?.variable ?? null);
  }

  function clearHistory() {
    setLogs([]);
    localStorage.removeItem(historyStorageKey);
  }

  function importLogs(importedLogs: BrewLog[]) {
    const normalized = importedLogs.map(normalizeLog);
    setLogs(normalized);
    localStorage.setItem(historyStorageKey, JSON.stringify(normalized));

    if (normalized[0]) {
      setRecipe(
        applyRecommendation(
          normalized[0].recipe,
          normalized[0].recommendation,
        ),
      );
      setTaste(initialTaste);
    }
  }

  return {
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
  };
}