# Test plan

Every function of the app is tested in two ways: automatic tests (`npm test`) and this manual checklist in a real browser. Fill the columns while testing: write OK or the problem you saw.

The automatic tests cover the question bank, the logic (shuffle, pick, score, history) and every screen (45 tests). The manual checklist checks what only a person can see: the look, the phone layout and the real browser.

| No | What to test | Steps | Expected result | Desktop | Phone | 2nd browser |
|---|---|---|---|---|---|---|
| T1 | Home screen | Open index.html | Title, 4 topics, a number of questions choice, Start button | | | |
| T2 | Start without a topic | Press Start quiz without choosing a topic | Red message "Please choose a topic.", the page stays | | | |
| T3 | Start a quiz | Choose Scrum, 5 questions, press Start quiz | Question 1 of 5 with 4 options and an empty progress bar | | | |
| T4 | Right answer | Click the right option | The option turns green, "Right!" and the explanation appear, a Next question button appears | | | |
| T5 | Wrong answer | Click a wrong option | The clicked option turns red, the right one turns green, "Not right." and the explanation appear | | | |
| T6 | No second answer | After answering click another option | Nothing changes | | | |
| T7 | Next question | Press Next question | Question 2 of 5, the progress bar is longer, the feedback is empty | | | |
| T8 | Last question | Answer 4 questions and look at the 5th | The button says See result | | | |
| T9 | Result | Press See result | Score like 3 / 5 (60%), a message, the list of wrong questions with your answer, the right answer and the explanation | | | |
| T10 | Result with no mistakes | Answer all questions right | 5 / 5 (100%), "Excellent!", "No wrong answers" | | | |
| T11 | Try again and Home | Press Try again, then finish and press Home | Try again starts a new quiz with the same topic and count, Home opens the home screen | | | |
| T12 | History | Open History after a quiz | One row with date, topic, score and percent; newest on top after two quizzes | | | |
| T13 | Clear history | Press Clear history, choose Cancel, then press it again and choose OK | Cancel keeps the rows, OK removes them and shows "No attempts yet." | | | |
| T14 | All topics, 10 questions | Choose All topics and 10 questions | Question 1 of 10, questions from different topics | | | |
| T15 | Reload during a quiz | Press reload in the middle of a quiz | The home screen opens, no error | | | |
| T16 | Phone layout | Open the app on a phone (portrait) | No sideways scrolling, text is readable, buttons are easy to tap | | | |
| T17 | Keyboard | Use Tab, Enter and Space only | All buttons can be reached and used, the focus is visible | | | |
