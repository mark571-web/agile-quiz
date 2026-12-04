(function (root) {
  function shuffle(list, random) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function shuffleOptions(question, random) {
    const order = shuffle(question.options.map((option, index) => index), random);
    return Object.assign({}, question, {
      options: order.map((index) => question.options[index]),
      answer: order.indexOf(question.answer)
    });
  }

  function pickQuestions(allQuestions, topic, count, random) {
    const pool = topic === "all" ? allQuestions : allQuestions.filter((q) => q.topic === topic);
    if (!Number.isInteger(count) || count < 1) {
      throw new Error("The number of questions must be a whole number, at least 1.");
    }
    if (count > pool.length) {
      throw new Error("There are only " + pool.length + " questions for this topic.");
    }
    return shuffle(pool, random).slice(0, count).map((q) => shuffleOptions(q, random));
  }

  function calculatePercentage(correct, total) {
    if (total === 0) {
      return 0;
    }
    return Math.round((correct / total) * 100);
  }

  function calculateScore(questions, answers) {
    let correct = 0;
    const wrong = [];
    questions.forEach((question, index) => {
      if (answers[index] === question.answer) {
        correct++;
      } else {
        wrong.push({ question: question, chosen: answers[index] });
      }
    });
    return {
      correct: correct,
      total: questions.length,
      percentage: calculatePercentage(correct, questions.length),
      wrong: wrong
    };
  }

  function resultMessage(percentage) {
    if (percentage >= 90) {
      return "Excellent!";
    }
    if (percentage >= 70) {
      return "Good job.";
    }
    if (percentage >= 50) {
      return "Not bad, keep practicing.";
    }
    return "Read the explanations and try again.";
  }

  const TOPICS = ["all", "scrum", "kanban", "xp"];
  const COUNTS = [5, 10];

  function validateChoice(topic, count) {
    if (!TOPICS.includes(topic)) {
      return "Please choose a topic.";
    }
    if (!COUNTS.includes(count)) {
      return "Please choose 5 or 10 questions.";
    }
    return "";
  }

  const api = {
    TOPICS: TOPICS,
    COUNTS: COUNTS,
    shuffle: shuffle,
    shuffleOptions: shuffleOptions,
    pickQuestions: pickQuestions,
    calculatePercentage: calculatePercentage,
    calculateScore: calculateScore,
    resultMessage: resultMessage,
    validateChoice: validateChoice
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.QuizLogic = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
