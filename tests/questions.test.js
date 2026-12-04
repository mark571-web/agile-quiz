const test = require("node:test");
const assert = require("node:assert");
const QUESTIONS = require("../js/questions.js");

test("the bank has 30 questions, 10 for each topic", () => {
  assert.strictEqual(QUESTIONS.length, 30);
  for (const topic of ["scrum", "kanban", "xp"]) {
    const count = QUESTIONS.filter((q) => q.topic === topic).length;
    assert.strictEqual(count, 10, "topic " + topic + " has " + count + " questions");
  }
});

test("every question has an unique id", () => {
  const ids = new Set(QUESTIONS.map((q) => q.id));
  assert.strictEqual(ids.size, QUESTIONS.length);
});

test("every question has text, 4 different options, a valid answer and an explanation", () => {
  for (const q of QUESTIONS) {
    assert.ok(q.question.trim().length > 0, q.id + " has no question text");
    assert.strictEqual(q.options.length, 4, q.id + " does not have 4 options");
    assert.strictEqual(new Set(q.options).size, 4, q.id + " has equal options");
    assert.ok(q.options.every((o) => o.trim().length > 0), q.id + " has an empty option");
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.id + " has a wrong answer index");
    assert.ok(q.explanation.trim().length > 0, q.id + " has no explanation");
  }
});

test("the right answers are spread over all four positions", () => {
  const positions = new Set(QUESTIONS.map((q) => q.answer));
  assert.strictEqual(positions.size, 4);
});
