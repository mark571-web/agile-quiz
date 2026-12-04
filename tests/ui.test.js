const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const QUESTIONS = require("../js/questions.js");

const root = path.join(__dirname, "..");
const scripts = ["js/questions.js", "js/logic.js", "js/history.js", "js/app.js"];

function tick() {
  return new Promise((resolve) => setTimeout(resolve, 15));
}

function openApp(confirmAnswer) {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8").replace(/<script[^>]*><\/script>/g, "");
  const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const win = dom.window;
  win.scrollTo = () => {};
  win.confirm = () => confirmAnswer !== false;
  for (const file of scripts) {
    win.eval(fs.readFileSync(path.join(root, file), "utf8"));
  }
  return win;
}

function startQuiz(win, topic, count) {
  const doc = win.document;
  if (topic) {
    doc.getElementById("topic-" + topic).checked = true;
  }
  if (count) {
    doc.getElementById("count").value = String(count);
  }
  doc.querySelector("form button[type=submit]").click();
}

function currentQuestion(win) {
  const text = win.document.querySelector("h2").textContent;
  return QUESTIONS.find((q) => q.question === text);
}

function optionButtons(win) {
  return Array.from(win.document.querySelectorAll("button.option"));
}

function optionText(button) {
  return button.querySelector("span:last-child").textContent;
}

function clickRight(win) {
  const q = currentQuestion(win);
  optionButtons(win).find((b) => optionText(b) === q.options[q.answer]).click();
}

function clickWrong(win) {
  const q = currentQuestion(win);
  optionButtons(win).find((b) => optionText(b) !== q.options[q.answer]).click();
}

async function playAll(win, count, clicker) {
  for (let i = 0; i < count; i++) {
    clicker(win);
    win.document.getElementById("next").click();
    await tick();
  }
}

function historyRows(win) {
  return win.document.querySelectorAll("tbody tr");
}

test("home screen shows 4 topics, a count choice and a start button", () => {
  const win = openApp();
  const doc = win.document;
  assert.strictEqual(doc.querySelectorAll("input[name=topic]").length, 4);
  assert.strictEqual(doc.querySelectorAll("#count option").length, 2);
  assert.ok(doc.querySelector("form button[type=submit]"));
  assert.ok(doc.querySelector("h1").textContent.length > 0);
});

test("starting without a topic shows a message and stays on the home screen", async () => {
  const win = openApp();
  startQuiz(win, null, 5);
  await tick();
  assert.strictEqual(win.document.querySelector(".message").textContent, "Please choose a topic.");
  assert.ok(win.document.querySelector("form"));
  assert.strictEqual(win.document.querySelectorAll("button.option").length, 0);
});

test("starting a Scrum quiz with 5 questions shows question 1 of 5 with 4 options", async () => {
  const win = openApp();
  startQuiz(win, "scrum", 5);
  await tick();
  assert.strictEqual(win.location.hash, "#/quiz");
  assert.match(win.document.querySelector(".meta").textContent, /Scrum \| Question 1 of 5/);
  assert.strictEqual(optionButtons(win).length, 4);
  assert.strictEqual(currentQuestion(win).topic, "scrum");
  assert.strictEqual(win.document.querySelector(".progress").getAttribute("aria-valuenow"), "0");
});

test("10 questions of all topics are possible", async () => {
  const win = openApp();
  startQuiz(win, "all", 10);
  await tick();
  assert.match(win.document.querySelector(".meta").textContent, /All topics \| Question 1 of 10/);
});

test("a right answer is marked green and shows the explanation and a next button", async () => {
  const win = openApp();
  startQuiz(win, "kanban", 5);
  await tick();
  const q = currentQuestion(win);
  clickRight(win);
  const buttons = optionButtons(win);
  assert.strictEqual(buttons.filter((b) => b.classList.contains("correct")).length, 1);
  assert.strictEqual(buttons.filter((b) => b.classList.contains("wrong")).length, 0);
  const feedback = win.document.querySelector(".feedback");
  assert.ok(feedback.classList.contains("good"));
  assert.match(feedback.textContent, /^Right!/);
  assert.ok(feedback.textContent.includes(q.explanation));
  assert.strictEqual(win.document.getElementById("next").textContent, "Next question");
});

test("a wrong answer is marked red and the right one is shown", async () => {
  const win = openApp();
  startQuiz(win, "xp", 5);
  await tick();
  const q = currentQuestion(win);
  clickWrong(win);
  const buttons = optionButtons(win);
  assert.strictEqual(buttons.filter((b) => b.classList.contains("wrong")).length, 1);
  const green = buttons.filter((b) => b.classList.contains("correct"));
  assert.strictEqual(green.length, 1);
  assert.strictEqual(optionText(green[0]), q.options[q.answer]);
  const feedback = win.document.querySelector(".feedback");
  assert.ok(feedback.classList.contains("bad"));
  assert.match(feedback.textContent, /^Not right\./);
});

test("a second click on another option does not change the answer", async () => {
  const win = openApp();
  startQuiz(win, "scrum", 5);
  await tick();
  clickRight(win);
  clickWrong(win);
  const buttons = optionButtons(win);
  assert.strictEqual(buttons.filter((b) => b.classList.contains("wrong")).length, 0);
  assert.strictEqual(buttons.filter((b) => b.classList.contains("correct")).length, 1);
  assert.match(win.document.querySelector(".feedback").textContent, /^Right!/);
});

test("the next button shows the next question and the progress bar grows", async () => {
  const win = openApp();
  startQuiz(win, "scrum", 5);
  await tick();
  clickRight(win);
  win.document.getElementById("next").click();
  assert.match(win.document.querySelector(".meta").textContent, /Question 2 of 5/);
  assert.strictEqual(win.document.querySelector(".progress").getAttribute("aria-valuenow"), "20");
  assert.strictEqual(win.document.querySelector(".feedback").textContent, "");
  assert.strictEqual(win.document.getElementById("next"), null);
});

test("the last question has a See result button", async () => {
  const win = openApp();
  startQuiz(win, "scrum", 5);
  await tick();
  for (let i = 0; i < 4; i++) {
    clickRight(win);
    win.document.getElementById("next").click();
  }
  assert.match(win.document.querySelector(".meta").textContent, /Question 5 of 5/);
  clickRight(win);
  assert.strictEqual(win.document.getElementById("next").textContent, "See result");
});

test("all right answers give 5 / 5 (100%), no review and one history entry", async () => {
  const win = openApp();
  startQuiz(win, "scrum", 5);
  await tick();
  await playAll(win, 5, clickRight);
  assert.strictEqual(win.location.hash, "#/result");
  assert.strictEqual(win.document.querySelector(".score").textContent, "5 / 5 (100%)");
  assert.ok(win.document.body.textContent.includes("Excellent!"));
  assert.ok(win.document.body.textContent.includes("No wrong answers"));
  win.location.hash = "#/history";
  await tick();
  assert.strictEqual(historyRows(win).length, 1);
  assert.ok(historyRows(win)[0].textContent.includes("Scrum"));
  assert.ok(historyRows(win)[0].textContent.includes("5 / 5"));
  assert.ok(historyRows(win)[0].textContent.includes("100%"));
});

test("all wrong answers give 0 / 5 and a review of every question", async () => {
  const win = openApp();
  startQuiz(win, "kanban", 5);
  await tick();
  await playAll(win, 5, clickWrong);
  assert.strictEqual(win.document.querySelector(".score").textContent, "0 / 5 (0%)");
  assert.strictEqual(win.document.querySelectorAll(".review").length, 5);
  const first = win.document.querySelector(".review").textContent;
  assert.ok(first.includes("Your answer:"));
  assert.ok(first.includes("Right answer:"));
});

test("opening the result again does not save the same result twice", async () => {
  const win = openApp();
  startQuiz(win, "xp", 5);
  await tick();
  await playAll(win, 5, clickRight);
  win.location.hash = "#/history";
  await tick();
  win.location.hash = "#/result";
  await tick();
  win.location.hash = "#/history";
  await tick();
  assert.strictEqual(historyRows(win).length, 1);
});

test("Try again starts a new quiz with the same topic and count", async () => {
  const win = openApp();
  startQuiz(win, "xp", 10);
  await tick();
  await playAll(win, 10, clickRight);
  win.document.getElementById("again").click();
  await tick();
  assert.match(win.document.querySelector(".meta").textContent, /XP \| Question 1 of 10/);
});

test("the history is empty at the start and shows a message", async () => {
  const win = openApp();
  win.location.hash = "#/history";
  await tick();
  assert.ok(win.document.getElementById("empty"));
  assert.strictEqual(win.document.getElementById("clear"), null);
});

test("Clear history removes the entries after the user agrees", async () => {
  const win = openApp(true);
  startQuiz(win, "scrum", 5);
  await tick();
  await playAll(win, 5, clickRight);
  win.location.hash = "#/history";
  await tick();
  win.document.getElementById("clear").click();
  assert.ok(win.document.getElementById("empty"));
});

test("Clear history keeps the entries when the user says no", async () => {
  const win = openApp(false);
  startQuiz(win, "scrum", 5);
  await tick();
  await playAll(win, 5, clickRight);
  win.location.hash = "#/history";
  await tick();
  win.document.getElementById("clear").click();
  assert.strictEqual(historyRows(win).length, 1);
});

test("the quiz and result screens go back home when no quiz is running", async () => {
  const win = openApp();
  win.location.hash = "#/quiz";
  await tick();
  assert.ok(win.document.querySelector("form"));
  win.location.hash = "#/result";
  await tick();
  assert.ok(win.document.querySelector("form"));
  assert.strictEqual(win.location.hash, "#/");
});

test("the navigation marks the current page", async () => {
  const win = openApp();
  assert.strictEqual(win.document.querySelector("nav a[aria-current=page]").textContent, "Home");
  win.location.hash = "#/history";
  await tick();
  assert.strictEqual(win.document.querySelector("nav a[aria-current=page]").textContent, "History");
});
