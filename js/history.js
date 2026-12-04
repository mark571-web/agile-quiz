(function (root) {
  const HISTORY_KEY = "agileQuizHistory";
  const MAX_ITEMS = 50;

  function loadHistory(storage) {
    try {
      const text = storage.getItem(HISTORY_KEY);
      if (!text) {
        return [];
      }
      const list = JSON.parse(text);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

  function saveResult(storage, result, date) {
    const entry = {
      date: date.toISOString(),
      topic: result.topic,
      correct: result.correct,
      total: result.total,
      percentage: result.percentage
    };
    const list = loadHistory(storage);
    list.unshift(entry);
    try {
      storage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_ITEMS)));
      return true;
    } catch (error) {
      return false;
    }
  }

  function clearHistory(storage) {
    try {
      storage.removeItem(HISTORY_KEY);
      return true;
    } catch (error) {
      return false;
    }
  }

  const api = {
    HISTORY_KEY: HISTORY_KEY,
    MAX_ITEMS: MAX_ITEMS,
    loadHistory: loadHistory,
    saveResult: saveResult,
    clearHistory: clearHistory
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.QuizHistory = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
