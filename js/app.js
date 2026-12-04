(function () {
  const app = document.getElementById("app");

  const TOPIC_NAMES = {
    all: "All topics",
    scrum: "Scrum",
    kanban: "Kanban",
    xp: "XP"
  };

  const LETTERS = ["A", "B", "C", "D"];

  const state = {
    topic: "",
    count: 0,
    questions: [],
    answers: [],
    index: 0,
    finished: false,
    saved: false,
    saveFailed: false
  };

  function getStorage() {
    try {
      return window.localStorage;
    } catch (error) {
      return null;
    }
  }

  function h(tag, props, children) {
    const node = document.createElement(tag);
    Object.keys(props || {}).forEach((key) => {
      if (key === "text") {
        node.textContent = props[key];
      } else if (key.indexOf("on") === 0) {
        node.addEventListener(key.slice(2), props[key]);
      } else {
        node.setAttribute(key, props[key]);
      }
    });
    (children || []).forEach((child) => {
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function show(nodes) {
    app.innerHTML = "";
    nodes.forEach((node) => app.appendChild(node));
  }

  function go(hash) {
    if (location.hash === hash) {
      route();
    } else {
      location.hash = hash;
    }
  }

  function startQuiz(topic, count) {
    state.topic = topic;
    state.count = count;
    state.questions = QuizLogic.pickQuestions(QUESTIONS, topic, count, Math.random);
    state.answers = [];
    state.index = 0;
    state.finished = false;
    state.saved = false;
    state.saveFailed = false;
    go("#/quiz");
  }

  function renderHome() {
    const message = h("p", { class: "message", role: "alert" });

    const topicBox = h("fieldset", { class: "field" }, [h("legend", { text: "Choose a topic" })]);
    QuizLogic.TOPICS.forEach((key) => {
      const input = h("input", { type: "radio", name: "topic", value: key, id: "topic-" + key });
      topicBox.appendChild(h("label", { class: "choice", for: "topic-" + key }, [input, TOPIC_NAMES[key]]));
    });

    const countSelect = h("select", { id: "count", name: "count" });
    QuizLogic.COUNTS.forEach((number) => {
      countSelect.appendChild(h("option", { value: String(number), text: number + " questions" }));
    });
    const countBox = h("div", { class: "field" }, [
      h("label", { class: "field-label", for: "count", text: "Number of questions" }),
      countSelect
    ]);

    const form = h("form", { class: "card", novalidate: "novalidate" }, [
      h("h1", { text: "Practice Scrum, Kanban and XP" }),
      h("p", { text: "Pick a topic and answer short multiple choice questions. After every answer you see the explanation." }),
      topicBox,
      countBox,
      message,
      h("button", { type: "submit", class: "button primary", text: "Start quiz" })
    ]);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const checked = form.querySelector("input[name=topic]:checked");
      const topic = checked ? checked.value : "";
      const count = parseInt(countSelect.value, 10);
      const error = QuizLogic.validateChoice(topic, count);
      if (error) {
        message.textContent = error;
        return;
      }
      startQuiz(topic, count);
    });

    show([form]);
  }

  function renderQuiz() {
    if (state.questions.length === 0 || state.finished) {
      go("#/");
      return;
    }

    const question = state.questions[state.index];
    const total = state.questions.length;
    const percent = Math.round((state.index / total) * 100);
    let answered = false;

    const feedback = h("div", { class: "feedback", "aria-live": "polite" });
    const nextArea = h("div", { class: "actions" });
    const optionList = h("div", { class: "options" });
    const buttons = [];

    question.options.forEach((text, i) => {
      const button = h("button", { type: "button", class: "option" }, [
        h("span", { class: "letter", text: LETTERS[i] }),
        h("span", { text: text })
      ]);
      button.addEventListener("click", () => {
        if (answered) {
          return;
        }
        answered = true;
        state.answers[state.index] = i;
        buttons.forEach((b, k) => {
          if (k === question.answer) {
            b.classList.add("correct");
          } else if (k === i) {
            b.classList.add("wrong");
          }
          b.classList.add("locked");
        });
        const right = i === question.answer;
        feedback.className = "feedback " + (right ? "good" : "bad");
        feedback.textContent = "";
        feedback.appendChild(h("strong", { text: right ? "Right! " : "Not right. " }));
        feedback.appendChild(document.createTextNode(question.explanation));

        const last = state.index === total - 1;
        nextArea.appendChild(
          h("button", {
            type: "button",
            class: "button primary",
            id: "next",
            text: last ? "See result" : "Next question",
            onclick: () => {
              if (last) {
                state.finished = true;
                go("#/result");
              } else {
                state.index++;
                renderQuiz();
              }
            }
          })
        );
      });
      buttons.push(button);
      optionList.appendChild(button);
    });

    const bar = h("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(percent) }, [
      h("div", { class: "progress-bar", style: "width: " + percent + "%" })
    ]);

    show([
      h("section", { class: "card" }, [
        h("p", { class: "meta", text: TOPIC_NAMES[state.topic] + " | Question " + (state.index + 1) + " of " + total }),
        bar,
        h("h2", { text: question.question }),
        optionList,
        feedback,
        nextArea
      ])
    ]);
  }

  function renderResult() {
    if (!state.finished) {
      go("#/");
      return;
    }

    const score = QuizLogic.calculateScore(state.questions, state.answers);

    if (!state.saved) {
      state.saved = true;
      const storage = getStorage();
      const ok = storage
        ? QuizHistory.saveResult(storage, {
            topic: state.topic,
            correct: score.correct,
            total: score.total,
            percentage: score.percentage
          }, new Date())
        : false;
      state.saveFailed = !ok;
    }

    const nodes = [
      h("section", { class: "card" }, [
        h("h1", { text: "Your result" }),
        h("p", { class: "score", text: score.correct + " / " + score.total + " (" + score.percentage + "%)" }),
        h("p", { text: QuizLogic.resultMessage(score.percentage) }),
        state.saveFailed
          ? h("p", { class: "message", text: "The result could not be saved in this browser." })
          : h("p", { class: "meta", text: "The result is saved in your history." }),
        h("div", { class: "actions" }, [
          h("button", { type: "button", class: "button primary", id: "again", text: "Try again", onclick: () => startQuiz(state.topic, state.count) }),
          h("a", { class: "button", href: "#/", text: "Home" })
        ])
      ])
    ];

    if (score.wrong.length > 0) {
      const list = h("section", { class: "card" }, [h("h2", { text: "Questions to review" })]);
      score.wrong.forEach((item) => {
        const q = item.question;
        const chosen = item.chosen === null || item.chosen === undefined ? "No answer" : q.options[item.chosen];
        list.appendChild(
          h("div", { class: "review" }, [
            h("p", { class: "review-question", text: q.question }),
            h("p", { text: "Your answer: " + chosen }),
            h("p", { text: "Right answer: " + q.options[q.answer] }),
            h("p", { class: "meta", text: q.explanation })
          ])
        );
      });
      nodes.push(list);
    } else {
      nodes.push(h("section", { class: "card" }, [h("p", { text: "No wrong answers. Nothing to review." })]));
    }

    show(nodes);
  }

  function formatDate(text) {
    const date = new Date(text);
    return isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString();
  }

  function renderHistory() {
    const storage = getStorage();
    const list = storage ? QuizHistory.loadHistory(storage) : [];

    const card = h("section", { class: "card" }, [h("h1", { text: "History" })]);

    if (!storage) {
      card.appendChild(h("p", { class: "message", text: "History is not available in this browser." }));
    } else if (list.length === 0) {
      card.appendChild(h("p", { id: "empty", text: "No attempts yet. Take a quiz and the result will appear here." }));
    } else {
      const body = h("tbody");
      list.forEach((entry) => {
        body.appendChild(
          h("tr", {}, [
            h("td", { text: formatDate(entry.date) }),
            h("td", { text: TOPIC_NAMES[entry.topic] || entry.topic }),
            h("td", { text: entry.correct + " / " + entry.total }),
            h("td", { text: entry.percentage + "%" })
          ])
        );
      });
      const head = h("thead", {}, [
        h("tr", {}, [
          h("th", { text: "Date" }),
          h("th", { text: "Topic" }),
          h("th", { text: "Score" }),
          h("th", { text: "Percent" })
        ])
      ]);
      card.appendChild(h("div", { class: "table-wrap" }, [h("table", {}, [head, body])]));
      card.appendChild(
        h("button", {
          type: "button",
          class: "button danger",
          id: "clear",
          text: "Clear history",
          onclick: () => {
            if (window.confirm("Delete all saved results?")) {
              QuizHistory.clearHistory(storage);
              renderHistory();
            }
          }
        })
      );
    }

    show([card]);
  }

  function route() {
    const hash = location.hash || "#/";
    if (hash === "#/quiz") {
      renderQuiz();
    } else if (hash === "#/result") {
      renderResult();
    } else if (hash === "#/history") {
      renderHistory();
    } else {
      renderHome();
    }
    document.querySelectorAll(".site-header nav a").forEach((link) => {
      if (link.getAttribute("href") === hash) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();
})();
