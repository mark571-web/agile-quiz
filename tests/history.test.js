const test = require("node:test");
const assert = require("node:assert");
const history = require("../js/history.js");

function fakeStorage() {
  const data = {};
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => {
      delete data[key];
    }
  };
}

const result = { topic: "scrum", correct: 7, total: 10, percentage: 70 };

test("the history is empty at the start", () => {
  assert.deepStrictEqual(history.loadHistory(fakeStorage()), []);
});

test("saveResult saves one entry with the date as text", () => {
  const storage = fakeStorage();
  const saved = history.saveResult(storage, result, new Date("2026-12-01T10:00:00Z"));
  assert.strictEqual(saved, true);
  const list = history.loadHistory(storage);
  assert.strictEqual(list.length, 1);
  assert.deepStrictEqual(list[0], {
    date: "2026-12-01T10:00:00.000Z",
    topic: "scrum",
    correct: 7,
    total: 10,
    percentage: 70
  });
});

test("the newest entry is first", () => {
  const storage = fakeStorage();
  history.saveResult(storage, Object.assign({}, result, { topic: "kanban" }), new Date("2026-12-01T10:00:00Z"));
  history.saveResult(storage, Object.assign({}, result, { topic: "xp" }), new Date("2026-12-02T10:00:00Z"));
  const list = history.loadHistory(storage);
  assert.deepStrictEqual(list.map((e) => e.topic), ["xp", "kanban"]);
});

test("the history keeps at most 50 entries", () => {
  const storage = fakeStorage();
  for (let i = 0; i < 55; i++) {
    history.saveResult(storage, Object.assign({}, result, { correct: i }), new Date(2026, 11, 1, 10, i));
  }
  const list = history.loadHistory(storage);
  assert.strictEqual(list.length, history.MAX_ITEMS);
  assert.strictEqual(list[0].correct, 54);
});

test("clearHistory removes all entries", () => {
  const storage = fakeStorage();
  history.saveResult(storage, result, new Date());
  assert.strictEqual(history.clearHistory(storage), true);
  assert.deepStrictEqual(history.loadHistory(storage), []);
});

test("broken saved text gives an empty history", () => {
  const storage = fakeStorage();
  storage.setItem(history.HISTORY_KEY, "{not json");
  assert.deepStrictEqual(history.loadHistory(storage), []);
});

test("saved data that is not a list gives an empty history", () => {
  const storage = fakeStorage();
  storage.setItem(history.HISTORY_KEY, JSON.stringify({ a: 1 }));
  assert.deepStrictEqual(history.loadHistory(storage), []);
});

test("saveResult and clearHistory return false when the storage fails", () => {
  const broken = {
    getItem: () => null,
    setItem: () => {
      throw new Error("storage is full");
    },
    removeItem: () => {
      throw new Error("storage is blocked");
    }
  };
  assert.strictEqual(history.saveResult(broken, result, new Date()), false);
  assert.strictEqual(history.clearHistory(broken), false);
});
