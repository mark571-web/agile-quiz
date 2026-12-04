# Agile Quiz: idea, users, features and MVP

## Product idea

Agile Quiz is a small single page web app where a student can practice questions about Scrum, Kanban and Extreme Programming (XP). Many students only learn the agile terms right before a test and have no quick way to check themselves. The app asks short multiple choice questions, shows the right answer with a short explanation, and keeps the results so the student can see the progress.

## Target users

- Students of agile and project management courses who prepare for tests, for example the Scrum.org open assessments.
- Beginners in a software team who want to learn the basic words (Sprint, WIP limit, pair programming and so on).

They use it in short sessions on a phone or a laptop, so it needs no registration and no installation.

## Core features

1. Choose a topic (Scrum, Kanban, XP or all three) and the number of questions (5 or 10).
2. The questions come in random order and the answer options are shuffled.
3. One question at a time, with a progress bar.
4. After each answer the app shows if it was right, with a short explanation.
5. A result screen with the score, the percentage and the list of questions answered wrong.
6. A history of the earlier attempts (date, topic, score), saved in the browser, with a button to clear it.
7. The layout works on a phone and on a desktop screen.

## MVP (first working version)

Features 1 to 6 with at least 30 questions (10 for each topic), every function tested, and a layout that works on a phone screen. There are no accounts and no server. The data stays in the browser (localStorage).

## Not in the MVP

Timer, difficulty levels, dark mode, more topics, sharing the result.
