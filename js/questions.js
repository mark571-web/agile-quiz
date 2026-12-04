(function (root) {
  const QUESTIONS = [
    {
      id: "scrum-1",
      topic: "scrum",
      question: "What is the maximum length of a Sprint?",
      options: ["One week", "Two weeks", "One month", "Three months"],
      answer: 2,
      explanation: "A Sprint has a fixed length of one month or less."
    },
    {
      id: "scrum-2",
      topic: "scrum",
      question: "Who is accountable for maximizing the value of the product?",
      options: ["The Scrum Master", "The Product Owner", "The Developers", "The stakeholders"],
      answer: 1,
      explanation: "The Product Owner is accountable for maximizing the value of the product and for managing the Product Backlog."
    },
    {
      id: "scrum-3",
      topic: "scrum",
      question: "Who creates the plan for the work of a Sprint, the Sprint Backlog?",
      options: ["The Product Owner", "The Scrum Master", "The Developers", "The stakeholders"],
      answer: 2,
      explanation: "The Sprint Backlog is a plan by and for the Developers. They decide how to do the work."
    },
    {
      id: "scrum-4",
      topic: "scrum",
      question: "How long is the Daily Scrum?",
      options: ["5 minutes", "15 minutes", "30 minutes", "60 minutes"],
      answer: 1,
      explanation: "The Daily Scrum is a 15-minute event for the Developers, held every working day of the Sprint."
    },
    {
      id: "scrum-5",
      topic: "scrum",
      question: "What is the purpose of the Sprint Retrospective?",
      options: [
        "To show the Increment to the stakeholders",
        "To plan how to improve the way of working",
        "To estimate the items of the Product Backlog",
        "To decide what the Developers build next"
      ],
      answer: 1,
      explanation: "In the Retrospective the Scrum Team looks at how the last Sprint went and plans improvements. Showing the Increment is the job of the Sprint Review."
    },
    {
      id: "scrum-6",
      topic: "scrum",
      question: "Which list shows the three artifacts of Scrum?",
      options: [
        "Product Backlog, Sprint Backlog, Increment",
        "Product Backlog, Sprint Goal, Burndown chart",
        "Roadmap, Product Backlog, Release plan",
        "Vision, Product Backlog, Velocity"
      ],
      answer: 0,
      explanation: "The artifacts are the Product Backlog, the Sprint Backlog and the Increment."
    },
    {
      id: "scrum-7",
      topic: "scrum",
      question: "Which commitment belongs to the Increment?",
      options: ["The Product Goal", "The Sprint Goal", "The Definition of Done", "The velocity"],
      answer: 2,
      explanation: "Each artifact has a commitment. Product Backlog: Product Goal. Sprint Backlog: Sprint Goal. Increment: Definition of Done."
    },
    {
      id: "scrum-8",
      topic: "scrum",
      question: "Who has the authority to cancel a Sprint?",
      options: ["The Scrum Master", "The Developers", "The stakeholders", "The Product Owner"],
      answer: 3,
      explanation: "Only the Product Owner can cancel a Sprint, for example when the Sprint Goal becomes obsolete."
    },
    {
      id: "scrum-9",
      topic: "scrum",
      question: "Which one is a Scrum value?",
      options: ["Speed", "Planning", "Courage", "Perfection"],
      answer: 2,
      explanation: "The five Scrum values are commitment, focus, openness, respect and courage."
    },
    {
      id: "scrum-10",
      topic: "scrum",
      question: "On which three things does empiricism in Scrum rely?",
      options: [
        "Planning, doing, checking and acting",
        "Speed, quality, cost and scope",
        "Roles, events, artifacts and rules",
        "Transparency, inspection and adaptation"
      ],
      answer: 3,
      explanation: "Scrum is founded on empiricism. Empiricism works through transparency, inspection and adaptation."
    },
    {
      id: "kanban-1",
      topic: "kanban",
      question: "Which production system inspired Kanban?",
      options: ["The Toyota Production System", "The Ford assembly line", "Taylor's scientific management", "Six Sigma"],
      answer: 0,
      explanation: "Kanban comes from the Toyota Production System, where cards showed that a part was needed."
    },
    {
      id: "kanban-2",
      topic: "kanban",
      question: "What does WIP stand for?",
      options: ["Weekly iteration plan", "Work in planning", "Workflow integration process", "Work in progress"],
      answer: 3,
      explanation: "WIP means work in progress, the items that were started but are not finished yet."
    },
    {
      id: "kanban-3",
      topic: "kanban",
      question: "Why does a Kanban team set a WIP limit?",
      options: [
        "To make every person work faster than before",
        "To give every task its own deadline date",
        "To finish work first and to show bottlenecks",
        "To reduce the number of people in the team"
      ],
      answer: 2,
      explanation: "A WIP limit stops the team from starting too much at once. Work flows better and bottlenecks become visible."
    },
    {
      id: "kanban-4",
      topic: "kanban",
      question: "What does lead time measure?",
      options: [
        "The length of one Sprint in Scrum",
        "The time a developer actively works on an item",
        "The time that passes between two team meetings",
        "The time from the request until the delivery"
      ],
      answer: 3,
      explanation: "Lead time starts when a work item is requested and ends when it is delivered. In the Kanban Guide the similar measure is cycle time, from start to finish."
    },
    {
      id: "kanban-5",
      topic: "kanban",
      question: "Which of these is a core practice of Kanban?",
      options: ["Visualize the workflow", "Pair programming", "Planning poker", "Fixed-length Sprints"],
      answer: 0,
      explanation: "Visualizing the workflow is the first Kanban practice. Many teams do it with a board of columns and cards."
    },
    {
      id: "kanban-6",
      topic: "kanban",
      question: "Which statement about Kanban is true?",
      options: [
        "Work must be planned in fixed Sprints",
        "It needs a Product Owner and a Scrum Master",
        "All work is given to people at the start of the week",
        "It does not prescribe fixed iterations or roles"
      ],
      answer: 3,
      explanation: "Kanban does not prescribe fixed-length iterations or roles. A team starts with the roles it already has."
    },
    {
      id: "kanban-7",
      topic: "kanban",
      question: "What does a cumulative flow diagram show?",
      options: [
        "How many hours each person worked each week",
        "How many items are in each stage over time",
        "The size of the whole backlog in story points",
        "Which developer fixed the most bugs this month"
      ],
      answer: 1,
      explanation: "The diagram shows the number of items in each workflow stage over time. A band that grows wider shows where work piles up."
    },
    {
      id: "kanban-8",
      topic: "kanban",
      question: "What does it mean that Kanban is a pull system?",
      options: [
        "A manager pushes new tasks to the team every day",
        "Team members take work from each other",
        "The team takes a new item only when it has capacity",
        "All items are taken from the board at the end of the month"
      ],
      answer: 2,
      explanation: "Work is not assigned to the team. The team pulls the next item when it has free capacity, a free place under the WIP limit."
    },
    {
      id: "kanban-9",
      topic: "kanban",
      question: "What is throughput?",
      options: [
        "The number of items finished in a period of time",
        "The number of items waiting in the To Do column",
        "The number of people who work in the team",
        "The time that one item waits in the backlog"
      ],
      answer: 0,
      explanation: "Throughput is the number of work items finished per period of time, for example per week."
    },
    {
      id: "kanban-10",
      topic: "kanban",
      question: "A team wants to start using Kanban. What should it do first?",
      options: [
        "Replace the current process with a new Kanban process",
        "Start from the current process and improve it in small steps",
        "Change all roles and job titles before the first card",
        "Write a detailed plan for the whole year before starting"
      ],
      answer: 1,
      explanation: "One Kanban principle is to start with what you do now and to change it in gradual steps, with respect for the current roles."
    },
    {
      id: "xp-1",
      topic: "xp",
      question: "Who is the main author of Extreme Programming?",
      options: ["Ken Schwaber", "Jeff Sutherland", "David J. Anderson", "Kent Beck"],
      answer: 3,
      explanation: "Kent Beck developed XP in the 1990s, mainly on the Chrysler C3 payroll project, and described it in his 1999 book Extreme Programming Explained."
    },
    {
      id: "xp-2",
      topic: "xp",
      question: "In pair programming, how many developers work together on one computer?",
      options: ["One", "Two", "Three", "The whole team"],
      answer: 1,
      explanation: "Two developers share one computer. One writes the code and the other reviews it at the same time."
    },
    {
      id: "xp-3",
      topic: "xp",
      question: "What does test-driven development mean?",
      options: [
        "The tests are written after the program is released",
        "Only the customer is allowed to write any tests",
        "A tester checks the whole program once at the end",
        "A test is written first, then the code that passes it"
      ],
      answer: 3,
      explanation: "The developer writes a failing test first, then the simplest code that makes it pass. XP also calls this test-first programming."
    },
    {
      id: "xp-4",
      topic: "xp",
      question: "What is continuous integration?",
      options: [
        "Merging and testing the code many times a day",
        "Joining two small teams into one big team",
        "Releasing the whole product only once a year",
        "Writing the documentation at the end"
      ],
      answer: 0,
      explanation: "With continuous integration the team merges its code often and builds and tests it every time, so problems show up early."
    },
    {
      id: "xp-5",
      topic: "xp",
      question: "What is refactoring?",
      options: [
        "Adding new features to the program and its tests",
        "Cleaning up the code without changing what it does",
        "Deleting the old tests that take too long to run",
        "Moving the code to another programming language"
      ],
      answer: 1,
      explanation: "Refactoring improves the design of the code and keeps its behavior the same. The tests show that nothing broke."
    },
    {
      id: "xp-6",
      topic: "xp",
      question: "Which one is a value of Extreme Programming?",
      options: ["Hierarchy", "Heavy documentation", "Simplicity", "Speed at any cost"],
      answer: 2,
      explanation: "XP values are communication, simplicity, feedback and courage. Respect was added as a fifth value in the second edition of the book."
    },
    {
      id: "xp-7",
      topic: "xp",
      question: "In the XP planning game, who chooses which user stories go into the next iteration?",
      options: ["The customer", "The coach", "The tester", "The project manager"],
      answer: 0,
      explanation: "The customer decides which stories are most valuable. The developers give the estimates."
    },
    {
      id: "xp-8",
      topic: "xp",
      question: "What does sustainable pace mean in XP?",
      options: [
        "The team works as fast as possible until the release",
        "The team works only a few days before the release",
        "The team stops all work when one bug is found",
        "The team keeps a steady speed without regular overtime"
      ],
      answer: 3,
      explanation: "Tired people make mistakes. XP wants a steady pace that the team can keep for a long time."
    },
    {
      id: "xp-9",
      topic: "xp",
      question: "Which practice means that any developer may change any part of the code?",
      options: ["Pair programming", "Small releases", "Collective code ownership", "Simple design"],
      answer: 2,
      explanation: "With collective code ownership the whole team owns the code, so anybody can fix or improve any part of it."
    },
    {
      id: "xp-10",
      topic: "xp",
      question: "How long is a typical XP iteration?",
      options: ["One or two weeks", "One day", "About six months", "One year"],
      answer: 0,
      explanation: "XP uses short iterations, typically one or two weeks. The second edition of Beck's book plans work in a one-week cycle."
    }
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = QUESTIONS;
  } else {
    root.QUESTIONS = QUESTIONS;
  }
})(typeof window !== "undefined" ? window : globalThis);
