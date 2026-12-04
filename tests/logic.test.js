const test = require("node:test");
const assert = require("node:assert");
const QUESTIONS = require("../js/questions.js");
const logic = require("../js/logic.js");

function seededRandom(seed) {
  let a = seed;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("shuffle keeps all items and does not change the original list", () => {
  const original = [1, 2, 3, 4, 5, 6];
  const result = logic.shuffle(original, seededRandom(1));
  assert.deepStrictEqual(original, [1, 2, 3, 4, 5, 6]);
  assert.deepStrictEqual(result.slice().sort(), [1, 2, 3, 4, 5, 6]);
});

test("shuffle gives the same order for the same seed", () => {
  const a = logic.shuffle([1, 2, 3, 4, 5, 6, 7, 8], seededRandom(7));
  const b = logic.shuffle([1, 2, 3, 4, 5, 6, 7, 8], seededRandom(7));
  assert.deepStrictEqual(a, b);
});

test("shuffleOptions keeps the right answer pointing at the right text", () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const q of QUESTIONS) {
      const shuffled = logic.shuffleOptions(q, seededRandom(seed));
      assert.strictEqual(shuffled.options[shuffled.answer], q.options[q.answer], q.id);
      assert.deepStrictEqual(shuffled.options.slice().sort(), q.options.slice().sort(), q.id);
    }
  }
});

test("pickQuestions returns the asked number of questions of the asked topic", () => {
  const picked = logic.pickQuestions(QUESTIONS, "kanban", 5, seededRandom(3));
  assert.strictEqual(picked.length, 5);
  assert.ok(picked.every((q) => q.topic === "kanban"));
});

test("pickQuestions does not repeat a question", () => {
  const picked = logic.pickQuestions(QUESTIONS, "scrum", 10, seededRandom(4));
  assert.strictEqual(new Set(picked.map((q) => q.id)).size, 10);
});

test("pickQuestions with topic all can use every topic", () => {
  const picked = logic.pickQuestions(QUESTIONS, "all", 30, seededRandom(5));
  const topics = new Set(picked.map((q) => q.topic));
  assert.deepStrictEqual([...topics].sort(), ["kanban", "scrum", "xp"]);
});

test("pickQuestions does not change the question bank", () => {
  const before = JSON.stringify(QUESTIONS);
  logic.pickQuestions(QUESTIONS, "all", 10, seededRandom(6));
  assert.strictEqual(JSON.stringify(QUESTIONS), before);
});

test("pickQuestions gives another order for another seed", () => {
  const a = logic.pickQuestions(QUESTIONS, "all", 10, seededRandom(1)).map((q) => q.id);
  const b = logic.pickQuestions(QUESTIONS, "all", 10, seededRandom(2)).map((q) => q.id);
  assert.notDeepStrictEqual(a, b);
});

test("pickQuestions refuses a wrong count", () => {
  assert.throws(() => logic.pickQuestions(QUESTIONS, "xp", 0, Math.random));
  assert.throws(() => logic.pickQuestions(QUESTIONS, "xp", 2.5, Math.random));
  assert.throws(() => logic.pickQuestions(QUESTIONS, "xp", -3, Math.random));
  assert.throws(() => logic.pickQuestions(QUESTIONS, "xp", 11, Math.random));
});

test("calculatePercentage rounds to a whole number and handles zero", () => {
  assert.strictEqual(logic.calculatePercentage(0, 0), 0);
  assert.strictEqual(logic.calculatePercentage(7, 10), 70);
  assert.strictEqual(logic.calculatePercentage(1, 3), 33);
  assert.strictEqual(logic.calculatePercentage(2, 3), 67);
  assert.strictEqual(logic.calculatePercentage(10, 10), 100);
});

test("calculateScore counts right answers and lists the wrong ones", () => {
  const questions = [
    { id: "a", answer: 1 },
    { id: "b", answer: 0 },
    { id: "c", answer: 3 },
    { id: "d", answer: 2 }
  ];
  const score = logic.calculateScore(questions, [1, 2, 3, null]);
  assert.strictEqual(score.correct, 2);
  assert.strictEqual(score.total, 4);
  assert.strictEqual(score.percentage, 50);
  assert.deepStrictEqual(score.wrong.map((w) => w.question.id), ["b", "d"]);
  assert.strictEqual(score.wrong[0].chosen, 2);
  assert.strictEqual(score.wrong[1].chosen, null);
});

test("calculateScore with all right and with no answers", () => {
  const questions = [{ id: "a", answer: 0 }, { id: "b", answer: 2 }];
  assert.strictEqual(logic.calculateScore(questions, [0, 2]).percentage, 100);
  assert.strictEqual(logic.calculateScore(questions, [0, 2]).wrong.length, 0);
  const none = logic.calculateScore(questions, []);
  assert.strictEqual(none.correct, 0);
  assert.strictEqual(none.wrong.length, 2);
});

test("resultMessage changes at 90, 70 and 50 percent", () => {
  assert.strictEqual(logic.resultMessage(100), "Excellent!");
  assert.strictEqual(logic.resultMessage(90), "Excellent!");
  assert.strictEqual(logic.resultMessage(89), "Good job.");
  assert.strictEqual(logic.resultMessage(70), "Good job.");
  assert.strictEqual(logic.resultMessage(69), "Not bad, keep practicing.");
  assert.strictEqual(logic.resultMessage(50), "Not bad, keep practicing.");
  assert.strictEqual(logic.resultMessage(49), "Read the explanations and try again.");
  assert.strictEqual(logic.resultMessage(0), "Read the explanations and try again.");
});

test("validateChoice accepts every topic with 5 or 10 questions", () => {
  for (const topic of ["all", "scrum", "kanban", "xp"]) {
    for (const count of [5, 10]) {
      assert.strictEqual(logic.validateChoice(topic, count), "");
    }
  }
});

test("validateChoice gives a message for a missing topic or a wrong count", () => {
  assert.strictEqual(logic.validateChoice("", 5), "Please choose a topic.");
  assert.strictEqual(logic.validateChoice("lean", 5), "Please choose a topic.");
  assert.strictEqual(logic.validateChoice("scrum", 7), "Please choose 5 or 10 questions.");
  assert.strictEqual(logic.validateChoice("scrum", NaN), "Please choose 5 or 10 questions.");
});
