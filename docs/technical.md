# Technical documentation

## Overview

Agile Quiz is a single page application (SPA). There is one HTML page, `index.html`. The screens (home, quiz, result, history) are drawn by JavaScript into the element `<main id="app">`, and the part of the address after the `#` decides which screen is shown (hash routing). The app uses no framework and no build step, and it has no server. The only saved data is the history, which lives in the browser's localStorage.

Main idea of the code: the logic (questions, shuffling, score, history) is in separate files that do not touch the page, so it can be tested alone. `app.js` is the only file that works with the page.

## Files

| File | What it does |
|---|---|
| `index.html` | The one page: header with the Home and History links, the empty `<main id="app">`, and the four script files in the right order |
| `css/style.css` | All styles: colors, cards, buttons, answer colors, progress bar, table, and the phone layout (media query for narrow screens) |
| `js/questions.js` | The question bank (30 questions) |
| `js/logic.js` | Logic without the page: pick and shuffle questions, score, percentage, result message, check of the user's choice |
| `js/history.js` | Saving, loading and clearing the history in a storage object |
| `js/app.js` | The screens, the page switching and the user actions |
| `tests/` | Automatic tests (45): `questions.test.js` 4, `logic.test.js` 15, `history.test.js` 8, `ui.test.js` 18 |
| `docs/` | This file, `mvp.md` and `test-plan.md` |

The scripts are loaded in this order: questions, logic, history, app. Each of the first three puts one object on `window` (`QUESTIONS`, `QuizLogic`, `QuizHistory`), and `app.js` uses them.

The three logic files are written so that the same file works in the browser and in Node.js: at the end of the file it checks if `module.exports` exists (Node.js, used by the tests) and if not it puts the object on `window`. This way the app also opens directly from the disk with a double click, because plain script tags are used and not ES modules, which browsers block on `file://` addresses.

## Question format

Each question in `QUESTIONS` is an object:

| Field | Meaning |
|---|---|
| `id` | Unique text, for example `scrum-3` |
| `topic` | `scrum`, `kanban` or `xp` |
| `question` | The question text |
| `options` | Array of 4 answer texts |
| `answer` | Index (0 to 3) of the right option |
| `explanation` | Short text shown after the answer |

## Logic (`js/logic.js`, object `QuizLogic`)

| Function | What it does |
|---|---|
| `shuffle(list, random)` | Returns a shuffled copy of a list (Fisher-Yates). The original list is not changed. `random` is a function that gives a number from 0 to 1, so tests can use a fixed one |
| `shuffleOptions(question, random)` | Returns a copy of the question with the options in random order and the `answer` index updated to the new place of the right option |
| `pickQuestions(all, topic, count, random)` | Takes the questions of the topic (or all), shuffles them, takes `count` of them without repeats and shuffles their options. Throws an error if `count` is not a whole number of at least 1 or is bigger than the number of questions |
| `calculatePercentage(correct, total)` | Rounded percentage, 0 when `total` is 0 |
| `calculateScore(questions, answers)` | Returns `correct`, `total`, `percentage` and the list `wrong` (the question and the chosen option). An unanswered question counts as wrong |
| `resultMessage(percentage)` | Message for 90 and more, 70 and more, 50 and more, and below 50 |
| `validateChoice(topic, count)` | Returns an error text if the topic is missing or the count is not 5 or 10, otherwise an empty text |
| `TOPICS`, `COUNTS` | The allowed topics (`all`, `scrum`, `kanban`, `xp`) and counts (5, 10) |

## History (`js/history.js`, object `QuizHistory`)

The functions get the storage as a parameter (`localStorage` in the app, a fake object in the tests).

| Function | What it does |
|---|---|
| `loadHistory(storage)` | Returns the saved list. If nothing is saved, the text is broken or it is not a list, it returns an empty list |
| `saveResult(storage, result, date)` | Puts a new entry at the start of the list (newest first), keeps at most 50 entries, saves the list as JSON. Returns `true`, or `false` if the storage fails (for example it is full or blocked) |
| `clearHistory(storage)` | Removes the saved list. Returns `true` or `false` |

One entry looks like this: `date` (text from `toISOString()`), `topic`, `correct`, `total`, `percentage`. The key in localStorage is `agileQuizHistory`.

## Screens and flow (`js/app.js`)

The object `state` keeps the running quiz in memory: topic, count, questions, answers, current index, and the flags `finished`, `saved` and `saveFailed`.

| Address | Function | What the screen does |
|---|---|---|
| `#/` | `renderHome` | Topic choice (radio buttons), number of questions, Start button. On submit `validateChoice` is called. If there is an error the message is shown, otherwise `startQuiz` is called |
| `#/quiz` | `renderQuiz` | Shows one question with 4 option buttons and the progress bar. A click marks the right option green and a wrong choice red, shows the explanation and a Next question button (See result on the last question). A second click does nothing |
| `#/result` | `renderResult` | Calculates the score, saves it once into the history, shows score, percentage, message and the list of wrong questions with the right answers and explanations. Buttons: Try again, Home |
| `#/history` | `renderHistory` | Table of earlier results, or a message if there are none, and a Clear history button that asks for confirmation |

Other functions in `app.js`:
- `route()` reads the address after the `#`, draws the matching screen, marks the current link in the menu (`aria-current`) and scrolls to the top. It runs at the start and at every `hashchange` event.
- `go(hash)` changes the address, or draws the screen again if the address is already the same.
- `startQuiz(topic, count)` picks the questions with `pickQuestions`, resets the state and goes to `#/quiz`.
- `h(tag, props, children)` is a small helper that creates an element with attributes, text and children.
- `show(nodes)` replaces the content of `<main id="app">`.
- `getStorage()` returns `localStorage`, or `null` if the browser blocks it (the app then shows a message and still works).

The quiz is kept only in memory. If the page is reloaded during a quiz, the state is lost and the app opens the home screen. The `#/quiz` and `#/result` screens also go back home when there is no quiz.

## Security and safety

All texts are put into the page with `textContent` or text nodes, never with `innerHTML` (it is used only to clear the container), so no text can add HTML to the page.

## Tests

- `npm test` runs `node --test`. The tests of the screens use jsdom, a library that works like a browser without a window. It is a development dependency in `package.json`.
- The logic tests use a fixed random function, so their result is the same every time.
- The screen tests load `index.html` and the four scripts into jsdom, click through the app like a user (choose topic, answer, next, result, history, clear) and check the page.
- To check that the tests can really fail, the code was changed on purpose in several places (second answer allowed, result saved twice, right answer not marked, no message without a topic, clear without asking, wrong rounding, options shuffled without updating the answer). Each change made at least one test fail.
- What the automatic tests cannot see (the look, the phone layout, a real browser) is checked by hand with `docs/test-plan.md`.

## Browser support

The app was opened and tested by hand in Safari on a computer. A second browser and a phone are tested with `docs/test-plan.md` (T16 and the last column). The code uses `const`, arrow functions and `classList`, so very old browsers are not supported.

## Known limits

- The history exists only in the browser and on the device where it was saved.
- There are no accounts, and the question bank cannot be edited inside the app. New questions are added in `js/questions.js`.
