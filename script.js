
"use strict";

const STORAGE_KEY = "skillset_workspace_v5";

const $ = selector => document.querySelector(selector);

const state = {
  name: "",
  answers: {},
  questionIndex: 0,
  assessmentComplete: false,
  selectedRole: null,
  selectedDomain: null,
  completedTasks: []
};

const questions = [
  {
    title: "Which kind of activity sounds most interesting to you?",
    hint: "Choose the one you would enjoy exploring first.",
    options: [
      { text: "Building websites, apps or software", tags: ["software", "web", "mobile"] },
      { text: "Understanding data and finding patterns", tags: ["data", "ai", "database"] },
      { text: "Protecting systems and solving security problems", tags: ["cyber", "network", "systems"] },
      { text: "Designing digital experiences and visuals", tags: ["design", "game", "web"] }
    ]
  },
  {
    title: "What would you enjoy creating?",
    hint: "Think about a project you would like to make.",
    options: [
      { text: "A useful website or mobile application", tags: ["web", "mobile", "software"] },
      { text: "A smart system that can learn from information", tags: ["ai", "data"] },
      { text: "A secure and reliable computer system", tags: ["cyber", "systems", "network"] },
      { text: "A game or an interactive visual experience", tags: ["game", "design"] }
    ]
  },
  {
    title: "Which type of problem would you like to solve?",
    hint: "Pick the problem that catches your attention.",
    options: [
      { text: "Finding and fixing errors in code", tags: ["software", "qa", "web"] },
      { text: "Finding meaning in large amounts of data", tags: ["data", "ai", "database"] },
      { text: "Finding weaknesses and improving security", tags: ["cyber", "network"] },
      { text: "Making technology easier and nicer to use", tags: ["design", "mobile", "web"] }
    ]
  },
  {
    title: "Which subject area interests you most?",
    hint: "You do not need to be an expert in any of these.",
    options: [
      { text: "Programming and logical thinking", tags: ["software", "web", "mobile", "qa"] },
      { text: "Mathematics, patterns and analysis", tags: ["data", "ai"] },
      { text: "Computer hardware and networks", tags: ["embedded", "iot", "network", "systems"] },
      { text: "Creativity, design and visual thinking", tags: ["design", "game"] }
    ]
  },
  {
    title: "What kind of work environment appeals to you?",
    hint: "Imagine the kind of tasks you would enjoy doing.",
    options: [
      { text: "Writing code and building products", tags: ["software", "web", "mobile"] },
      { text: "Researching, testing and experimenting", tags: ["ai", "data", "qa"] },
      { text: "Monitoring, protecting and maintaining systems", tags: ["cyber", "network", "systems", "cloud"] },
      { text: "Planning interfaces and interactive experiences", tags: ["design", "game"] }
    ]
  },
  {
    title: "How do you feel about learning programming?",
    hint: "Be honest. You can learn step by step.",
    options: [
      { text: "I would love to write code regularly", tags: ["software", "web", "mobile", "game"] },
      { text: "I am interested in code mixed with mathematics", tags: ["ai", "data"] },
      { text: "I prefer systems, devices and technical configuration", tags: ["network", "embedded", "iot", "systems"] },
      { text: "I like visual work with some coding", tags: ["design", "web", "game"] }
    ]
  },
  {
    title: "Which result would make you feel most satisfied?",
    hint: "Think about the outcome, not how difficult it is.",
    options: [
      { text: "A working app that people can use", tags: ["mobile", "web", "software"] },
      { text: "A useful prediction or data insight", tags: ["ai", "data"] },
      { text: "A system that is safe and dependable", tags: ["cyber", "network", "cloud", "systems"] },
      { text: "An attractive and enjoyable digital product", tags: ["design", "game"] }
    ]
  },
  {
    title: "Which technology topic would you explore first?",
    hint: "Choose the one you are curious about right now.",
    options: [
      { text: "Websites, applications and software tools", tags: ["web", "mobile", "software"] },
      { text: "Artificial intelligence and data", tags: ["ai", "data", "database"] },
      { text: "Cloud, networking and cybersecurity", tags: ["cloud", "network", "cyber", "systems"] },
      { text: "Robotics, electronics and connected devices", tags: ["iot", "embedded"] }
    ]
  },
  {
    title: "What is your current experience with technology?",
    hint: "Your current level does not limit your future options.",
    options: [
      { text: "I am just starting out", tags: ["software", "web", "design", "qa"] },
      { text: "I know some programming basics", tags: ["software", "mobile", "web", "game"] },
      { text: "I have tried technical projects or tools", tags: ["cloud", "network", "cyber", "systems"] },
      { text: "I have explored data, AI or electronics", tags: ["ai", "data", "iot", "embedded"] }
    ]
  },
  {
    title: "What would you like to improve most?",
    hint: "Choose the skill you want to develop.",
    options: [
      { text: "Logical thinking and problem solving", tags: ["software", "qa", "data"] },
      { text: "Creativity and product design", tags: ["design", "web", "game"] },
      { text: "Technical knowledge and system thinking", tags: ["network", "cloud", "systems", "cyber"] },
      { text: "Research, experimentation and innovation", tags: ["ai", "iot", "embedded", "data"] }
    ]
  }
];

const careers = [
  {
    id: "software", title: "Software Engineering", icon: "⌘",
    description: "Build applications and software systems.",
    roles: [
      { title: "Software Developer", desc: "Create and maintain software applications." },
      { title: "Backend Developer", desc: "Build the logic and services behind applications." },
      { title: "Full-Stack Developer", desc: "Work across frontend and backend development." }
    ]
  },
  {
    id: "web", title: "Web Development", icon: "⌁",
    description: "Create websites and browser-based products.",
    roles: [
      { title: "Frontend Developer", desc: "Build the interfaces people interact with." },
      { title: "Web Developer", desc: "Develop complete web experiences." },
      { title: "Web Application Developer", desc: "Build interactive browser-based tools." }
    ]
  },
  {
    id: "mobile", title: "Mobile App Development", icon: "▣",
    description: "Create applications for mobile devices.",
    roles: [
      { title: "Android Developer", desc: "Build applications for Android devices." },
      { title: "iOS Developer", desc: "Create applications for Apple devices." },
      { title: "Cross-Platform Developer", desc: "Build apps for multiple mobile platforms." }
    ]
  },
  {
    id: "ai", title: "Artificial Intelligence", icon: "◉",
    description: "Explore intelligent systems and machine learning.",
    roles: [
      { title: "AI Developer", desc: "Build applications that use AI technologies." },
      { title: "Machine Learning Engineer", desc: "Develop and evaluate machine learning systems." },
      { title: "AI Research Assistant", desc: "Explore and test AI methods and ideas." }
    ]
  },
  {
    id: "data", title: "Data Science & Analytics", icon: "▥",
    description: "Turn information into useful insights.",
    roles: [
      { title: "Data Analyst", desc: "Study data and communicate useful findings." },
      { title: "Data Scientist", desc: "Use statistics and computation to study data." },
      { title: "Business Intelligence Analyst", desc: "Create reports that support decisions." }
    ]
  },
  {
    id: "cyber", title: "Cybersecurity", icon: "⬡",
    description: "Help protect digital systems and information.",
    roles: [
      { title: "Security Analyst", desc: "Review alerts and help protect systems." },
      { title: "Security Engineer", desc: "Help design and improve security controls." },
      { title: "Application Security Analyst", desc: "Review software for security weaknesses." }
    ]
  },
  {
    id: "cloud", title: "Cloud Computing", icon: "☁",
    description: "Work with services and infrastructure online.",
    roles: [
      { title: "Cloud Engineer", desc: "Build and maintain cloud environments." },
      { title: "Cloud Support Associate", desc: "Help troubleshoot cloud services." },
      { title: "DevOps Engineer", desc: "Improve software delivery and operations." }
    ]
  },
  {
    id: "network", title: "Computer Networking", icon: "⌘",
    description: "Connect devices and keep networks working.",
    roles: [
      { title: "Network Engineer", desc: "Design and maintain computer networks." },
      { title: "Network Administrator", desc: "Manage everyday network operations." },
      { title: "Network Support Engineer", desc: "Troubleshoot connectivity and network issues." }
    ]
  },
  {
    id: "database", title: "Database Management", icon: "▤",
    description: "Organise, store and manage information.",
    roles: [
      { title: "Database Developer", desc: "Build and maintain database structures." },
      { title: "Database Administrator", desc: "Maintain database reliability and access." },
      { title: "SQL Developer", desc: "Write queries and database logic." }
    ]
  },
  {
    id: "design", title: "UI/UX & Product Design", icon: "◇",
    description: "Design useful and clear digital experiences.",
    roles: [
      { title: "UI Designer", desc: "Design the visual interface of products." },
      { title: "UX Designer", desc: "Improve how people use digital products." },
      { title: "Product Designer", desc: "Connect user needs, design and product goals." }
    ]
  },
  {
    id: "game", title: "Game Development", icon: "▣",
    description: "Create interactive games and experiences.",
    roles: [
      { title: "Game Developer", desc: "Build game mechanics and features." },
      { title: "Gameplay Programmer", desc: "Program how a game behaves and responds." },
      { title: "Game UI Designer", desc: "Design menus and interfaces for games." }
    ]
  },
  {
    id: "qa", title: "Software Testing & QA", icon: "✓",
    description: "Check software quality and reliability.",
    roles: [
      { title: "QA Engineer", desc: "Plan and perform software testing." },
      { title: "Automation Tester", desc: "Create automated software tests." },
      { title: "Software Test Analyst", desc: "Analyse requirements and test results." }
    ]
  },
  {
    id: "iot", title: "Internet of Things", icon: "⌁",
    description: "Connect physical devices to digital systems.",
    roles: [
      { title: "IoT Developer", desc: "Build connected-device applications." },
      { title: "IoT Solutions Engineer", desc: "Connect devices, services and data." },
      { title: "IoT Systems Tester", desc: "Test connected-device systems." }
    ]
  },
  {
    id: "embedded", title: "Embedded Systems", icon: "▦",
    description: "Develop software for electronic devices.",
    roles: [
      { title: "Embedded Software Engineer", desc: "Write software for dedicated devices." },
      { title: "Firmware Developer", desc: "Develop low-level device software." },
      { title: "Embedded Test Engineer", desc: "Test embedded products and behaviour." }
    ]
  },
  {
    id: "systems", title: "IT Systems & Administration", icon: "▧",
    description: "Maintain the systems people and teams rely on.",
    roles: [
      { title: "System Administrator", desc: "Maintain computers, servers and services." },
      { title: "IT Support Specialist", desc: "Help users solve technical problems." },
      { title: "Systems Engineer", desc: "Support and improve technical infrastructure." }
    ]
  }
];

const roadmapTemplates = [
  {
    title: "Foundations",
    subtitle: "Build the base",
    icon: "◇",
    color: "red",
    tasks: [
      ["Understand the role", "Learn what this role does and where it is used."],
      ["Learn the fundamentals", "Study the basic concepts and terminology."],
      ["Set up your workspace", "Install the tools and prepare a learning environment."]
    ]
  },
  {
    title: "Core skills",
    subtitle: "Learn the essentials",
    icon: "⌘",
    color: "blue",
    tasks: [
      ["Learn the main tools", "Explore the tools commonly used in this field."],
      ["Practise essential skills", "Work through small exercises and guided examples."],
      ["Build problem-solving habits", "Practise breaking larger problems into smaller steps."]
    ]
  },
  {
    title: "Applied learning",
    subtitle: "Put knowledge to work",
    icon: "▦",
    color: "yellow",
    tasks: [
      ["Follow a practical tutorial", "Build something small while following a reliable guide."],
      ["Create a mini project", "Apply your skills to a simple independent project."],
      ["Review and improve", "Test your work, find gaps and make improvements."]
    ]
  },
  {
    title: "Portfolio project",
    subtitle: "Show what you can do",
    icon: "⬡",
    color: "purple",
    tasks: [
      ["Plan a complete project", "Choose a problem and define what your project should do."],
      ["Build and document it", "Create the project and explain your decisions."],
      ["Publish your work", "Prepare a demonstration and organise your portfolio."]
    ]
  }
];

let careerScores = [];
let activeCareer = null;
let toastTimer = null;

/* STORAGE */

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not save workspace:", error);
  }
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);

    if (!state.answers || typeof state.answers !== "object") state.answers = {};
    if (!Array.isArray(state.completedTasks)) state.completedTasks = [];
  } catch (error) {
    console.warn("Could not restore workspace:", error);
  }
}

/* NAVIGATION */

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === `${page}Page`);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const names = {
    discover: "Discover",
    careers: "Career paths",
    roadmap: "My roadmap"
  };

  $("#pageName").textContent = names[page] || "Discover";
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

$("#menuButton").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

/* TOAST */

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

/* ASSESSMENT */

function startAssessment() {
  const name = $("#userName").value.trim();

  if (!name) {
    $("#userName").focus();
    showToast("Please enter your name first.");
    return;
  }

  state.name = name;
  state.answers = {};
  state.questionIndex = 0;
  state.assessmentComplete = false;
  state.selectedRole = null;
  state.selectedDomain = null;
  state.completedTasks = [];

  saveState();

  $("#welcomeSection").classList.add("hidden");
  $("#featureStrip").classList.add("hidden");
  $("#analysisScreen").classList.add("hidden");
  $("#assessmentSection").classList.remove("hidden");

  renderQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderQuestion() {
  const index = state.questionIndex;
  const question = questions[index];
  const savedAnswer = state.answers[index];

  $("#questionNumber").textContent = String(index + 1).padStart(2, "0");

  const progress = Math.round((index / questions.length) * 100);
  $("#progressNumber").textContent = `${progress}%`;
  $("#progressFill").style.width = `${progress}%`;

  $("#questionArea").innerHTML = `
    <div class="question-block">
      <h3>${question.title}</h3>
      <p>${question.hint}</p>
      <div class="option-grid">
        ${question.options.map((option, optionIndex) => `
          <button class="answer-option ${savedAnswer === optionIndex ? "selected" : ""}"
            data-option="${optionIndex}" type="button">
            <span class="option-marker">${savedAnswer === optionIndex ? "✓" : ""}</span>
            <span>${option.text}</span>
          </button>
        `).join("")}
      </div>
    </div>
  `;

  document.querySelectorAll(".answer-option").forEach(button => {
    button.addEventListener("click", () => {
      state.answers[index] = Number(button.dataset.option);
      saveState();

      document.querySelectorAll(".answer-option").forEach(option => {
        const selected = option === button;
        option.classList.toggle("selected", selected);
        option.querySelector(".option-marker").textContent = selected ? "✓" : "";
      });
    });
  });

  $("#previousQuestion").disabled = index === 0;
  $("#nextQuestion").textContent =
    index === questions.length - 1 ? "Finish ✓" : "Continue →";
}

function moveQuestion(direction) {
  if (state.answers[state.questionIndex] === undefined) {
    showToast("Choose an answer to continue.");
    return;
  }

  if (direction > 0 && state.questionIndex === questions.length - 1) {
    finishAssessment();
    return;
  }

  state.questionIndex += direction;
  saveState();
  renderQuestion();
}

function finishAssessment() {
  state.assessmentComplete = true;
  saveState();

  $("#assessmentSection").classList.add("hidden");
  $("#analysisScreen").classList.remove("hidden");
  $("#analysisName").textContent = state.name || "there";

  calculateCareerMatches();
  renderCareers();

  showToast(`Welcome, ${state.name}! Your discovery is complete.`);
}

$("#startAssessment").addEventListener("click", startAssessment);

$("#userName").addEventListener("keydown", event => {
  if (event.key === "Enter") startAssessment();
});

$("#previousQuestion").addEventListener("click", () => moveQuestion(-1));
$("#nextQuestion").addEventListener("click", () => moveQuestion(1));

$("#viewCareers").addEventListener("click", () => showPage("careers"));

/* CAREER MATCHING */

function calculateCareerMatches() {
  const scores = {};

  careers.forEach(career => {
    scores[career.id] = 0;
  });

  let answeredCount = 0;

  Object.entries(state.answers).forEach(([questionIndex, optionIndex]) => {
    const question = questions[Number(questionIndex)];
    const option = question?.options[optionIndex];

    if (!option) return;

    answeredCount++;

    option.tags.forEach(tag => {
      scores[tag] = (scores[tag] || 0) + 1;
    });
  });

  careerScores = careers.map(career => {
    const rawScore = scores[career.id] || 0;

    // Percentage is the share of answered questions that selected this domain.
    const percentage = answeredCount
      ? Math.round((rawScore / answeredCount) * 100)
      : 0;

    return {
      ...career,
      score: rawScore,
      percentage
    };
  }).sort((a, b) => {
    if (b.percentage !== a.percentage) return b.percentage - a.percentage;
    return a.title.localeCompare(b.title);
  });

  const hasAnswers = answeredCount > 0;

  $("#insightTitle").textContent = hasAnswers
    ? `Welcome, ${state.name || "there"}! Here are your career matches.`
    : "Explore the possibilities";

  $("#insightDescription").textContent = hasAnswers
    ? "Your domains are ranked by how closely they align with the interests you selected."
    : "Complete the questionnaire to see how each domain connects with your answers.";

  $("#domainCount").textContent = careers.length;
}

function renderCareers() {
  const sorted = careerScores.length ? careerScores : careers;

  $("#careerResults").innerHTML = sorted.map((career, index) => `
    <article class="career-card" tabindex="0" role="button" aria-label="Explore ${career.title}">
      <div class="career-card-top">
        <div class="career-symbol">${career.icon}</div>
        <span class="career-index">${String(index + 1).padStart(2, "0")}</span>
      </div>

      <h3>${career.title}</h3>
      <p>${career.description}</p>

      <div class="career-match">
        <div class="match-line">
          <span>INTEREST ALIGNMENT</span>
          <strong>${career.percentage || 0}%</strong>
        </div>
        <div class="match-track">
          <div class="match-fill" style="width:${career.percentage || 0}%"></div>
        </div>
      </div>

      <div class="career-card-bottom">
        <span>${career.roles.length} roles to explore</span>
        <strong>Explore ↗</strong>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".career-card").forEach((card, index) => {
    const open = () => openRoleModal(sorted[index].id);

    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

/* ROLE PICKER */

function openRoleModal(careerId) {
  activeCareer = careers.find(career => career.id === careerId);
  if (!activeCareer) return;

  $("#modalTitle").textContent = activeCareer.title;
  $("#modalDescription").textContent =
    "Choose the role you want to work towards. Your learning map will be created for this role.";

  $("#modalRoleList").innerHTML = activeCareer.roles.map((role, index) => `
    <button class="modal-role" data-role="${index}" type="button">
      <span>
        <strong>${role.title}</strong>
        <small>${role.desc}</small>
      </span>
      <span>↗</span>
    </button>
  `).join("");

  document.querySelectorAll(".modal-role").forEach(button => {
    button.addEventListener("click", () => {
      const role = activeCareer.roles[Number(button.dataset.role)];
      selectRole(activeCareer, role);
    });
  });

  $("#roleModal").classList.remove("hidden");
}

function closeRoleModal() {
  $("#roleModal").classList.add("hidden");
}

$("#closeRoleModal").addEventListener("click", closeRoleModal);

$("#roleModal").addEventListener("click", event => {
  if (event.target === $("#roleModal")) closeRoleModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeRoleModal();
});

function selectRole(career, role) {
  state.selectedDomain = career.title;
  state.selectedRole = role.title;
  state.completedTasks = [];

  saveState();
  closeRoleModal();
  renderRoadmap();
  showPage("roadmap");
  showToast("Your learning map is ready.");
}

/* ROADMAP */

function renderRoadmap() {
  const hasRole = Boolean(state.selectedRole && state.selectedDomain);

  $("#emptyRoadmap").classList.toggle("hidden", hasRole);
  $("#roadmapContent").classList.toggle("hidden", !hasRole);

  if (!hasRole) return;

  $("#roadmapRole").textContent = state.selectedRole;
  $("#roadmapDomain").textContent = state.selectedDomain;
  $("#mindmapRole").textContent = state.selectedRole;

  const totalTasks = roadmapTemplates.reduce((sum, branch) => sum + branch.tasks.length, 0);
  const completed = state.completedTasks.length;
  const percent = Math.round((completed / totalTasks) * 100);

  $("#roadmapPercent").textContent = `${percent}%`;
  $("#roadmapTaskCount").textContent = `${completed} / ${totalTasks} completed`;
  $("#progressRing").style.background =
    `conic-gradient(var(--blue) ${percent * 3.6}deg, #1b2939 0deg)`;

  $("#roadmapBranches").innerHTML = roadmapTemplates.map((branch, branchIndex) => {
    const taskIds = branch.tasks.map((_, taskIndex) => `${branchIndex}-${taskIndex}`);
    const branchDone = taskIds.filter(id => state.completedTasks.includes(id)).length;
    const branchPercent = Math.round((branchDone / branch.tasks.length) * 100);

    return `
      <section class="roadmap-branch ${branch.color}">
        <div class="branch-head">
          <div class="branch-shape">${branch.icon}</div>
          <div class="branch-heading">
            <span>${branch.subtitle}</span>
            <h3>${branch.title}</h3>
          </div>
          <span class="branch-progress">${branchDone}/${branch.tasks.length}</span>
        </div>

        <div class="branch-track">
          <span style="width:${branchPercent}%"></span>
        </div>

        <div class="branch-nodes">
          ${branch.tasks.map((task, taskIndex) => {
            const taskId = `${branchIndex}-${taskIndex}`;
            const done = state.completedTasks.includes(taskId);

            return `
              <div class="roadmap-task ${done ? "completed" : ""}">
                <button class="task-check" type="button"
                  data-task="${taskId}"
                  aria-label="${done ? "Mark incomplete" : "Mark complete"}">
                  ${done ? "✓" : ""}
                </button>
                <div class="task-copy">
                  <strong>${task[0]}</strong>
                  <small>${task[1]}</small>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }).join("");

  document.querySelectorAll(".task-check").forEach(button => {
    button.addEventListener("click", () => toggleTask(button.dataset.task));
  });
}

function toggleTask(taskId) {
  if (state.completedTasks.includes(taskId)) {
    state.completedTasks = state.completedTasks.filter(id => id !== taskId);
  } else {
    state.completedTasks.push(taskId);
  }

  saveState();
  renderRoadmap();
}

/* PAGE ACTIONS */

$("#goToCareers").addEventListener("click", () => showPage("careers"));

function resetDiscovery() {
  state.name = "";
  state.answers = {};
  state.questionIndex = 0;
  state.assessmentComplete = false;
  state.selectedRole = null;
  state.selectedDomain = null;
  state.completedTasks = [];

  saveState();

  $("#userName").value = "";
  $("#welcomeSection").classList.remove("hidden");
  $("#featureStrip").classList.remove("hidden");
  $("#assessmentSection").classList.add("hidden");
  $("#analysisScreen").classList.add("hidden");

  calculateCareerMatches();
  renderCareers();
  renderRoadmap();
  showPage("discover");
}

$("#newDiscovery").addEventListener("click", () => {
  if (!confirm("Start a new discovery? Your current answers and roadmap will be cleared.")) return;
  resetDiscovery();
});

$("#resetData").addEventListener("click", () => {
  if (!confirm("Reset all SKILLSET data saved in this browser?")) return;
  localStorage.removeItem(STORAGE_KEY);
  resetDiscovery();
  showToast("Workspace reset.");
});

/* PNG EXPORT */

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function exportRoadmapPNG() {
  if (!state.selectedRole) {
    showToast("Choose a role before exporting.");
    return;
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const width = 1500;
  const branchWidth = 650;
  const gap = 35;
  const left = 82;
  const top = 285;
  const cardHeight = 370;
  const height = 1100;

  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = "#080f19";
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width / 2, 100, 20, width / 2, 100, 650);
  glow.addColorStop(0, "rgba(69,200,255,.16)");
  glow.addColorStop(1, "rgba(8,15,25,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#45c8ff";
  ctx.font = "700 19px Arial";
  ctx.fillText("SKILLSET / LEARNING MAP", 82, 65);

  ctx.fillStyle = "#edf3fc";
  ctx.font = "700 39px Arial";
  ctx.fillText(state.selectedRole, 82, 125);

  ctx.fillStyle = "#8997aa";
  ctx.font = "17px Arial";
  ctx.fillText(state.selectedDomain, 82, 160);

  const totalTasks = roadmapTemplates.reduce((sum, branch) => sum + branch.tasks.length, 0);
  const percent = Math.round(state.completedTasks.length / totalTasks * 100);

  roundedRect(ctx, 82, 190, 1336, 62, 14);
  ctx.fillStyle = "#111e2d";
  ctx.fill();

  ctx.fillStyle = "#edf3fc";
  ctx.font = "600 19px Arial";
  ctx.fillText(`Progress: ${percent}%`, 108, 228);

  const hubX = width / 2 - 180;
  roundedRect(ctx, hubX, top - 95, 360, 72, 17);
  ctx.fillStyle = "#14283b";
  ctx.fill();
  ctx.strokeStyle = "#45c8ff";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#45c8ff";
  ctx.font = "700 12px Arial";
  ctx.fillText("YOUR TARGET ROLE", width / 2, top - 65);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 21px Arial";
  ctx.fillText(state.selectedRole, width / 2, top - 37);
  ctx.textAlign = "left";

  const colors = ["#ff5360", "#45c8ff", "#f7c948", "#b49aff"];

  roadmapTemplates.forEach((branch, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = left + col * (branchWidth + gap);
    const y = top + row * (cardHeight + 25);
    const color = colors[index];

    roundedRect(ctx, x, y, branchWidth, cardHeight, 18);
    ctx.fillStyle = "#101c2b";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.globalAlpha = .65;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = color;
    ctx.font = "700 13px Arial";
    ctx.fillText(`BRANCH 0${index + 1}`, x + 25, y + 32);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px Arial";
    ctx.fillText(branch.title, x + 25, y + 68);

    branch.tasks.forEach((task, taskIndex) => {
      const taskId = `${index}-${taskIndex}`;
      const done = state.completedTasks.includes(taskId);
      const itemY = y + 100 + taskIndex * 82;

      roundedRect(ctx, x + 20, itemY, branchWidth - 40, 65, 10);
      ctx.fillStyle = done ? "#182b35" : "#0b1420";
      ctx.fill();

      ctx.fillStyle = done ? color : "#718096";
      ctx.font = "700 16px Arial";
      ctx.fillText(done ? "✓" : "○", x + 36, itemY + 27);

      ctx.fillStyle = done ? "#9ba9bb" : "#edf3fc";
      ctx.font = "600 15px Arial";
      ctx.fillText(task[0], x + 70, itemY + 25);

      ctx.fillStyle = "#8997aa";
      ctx.font = "12px Arial";
      ctx.fillText(task[1], x + 70, itemY + 46);
    });
  });

  ctx.fillStyle = "#8292a6";
  ctx.font = "13px Arial";
  ctx.fillText("Discover. Choose. Master.", 82, height - 25);

  const link = document.createElement("a");
  link.download = `SKILLSET-${state.selectedRole.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-roadmap.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();

  showToast("PNG roadmap exported.");
}

$("#exportPng").addEventListener("click", exportRoadmapPNG);

/* PDF EXPORT */

$("#exportPdf").addEventListener("click", () => {
  if (!state.selectedRole) {
    showToast("Choose a role before exporting.");
    return;
  }

  showPage("roadmap");
  setTimeout(() => window.print(), 300);
});

/* INITIALISE */

function initialise() {
  loadState();

  $("#userName").value = state.name || "";

  calculateCareerMatches();
  renderCareers();
  renderRoadmap();

  if (state.assessmentComplete) {
    $("#welcomeSection").classList.add("hidden");
    $("#featureStrip").classList.add("hidden");
    $("#assessmentSection").classList.add("hidden");
    $("#analysisScreen").classList.remove("hidden");
    $("#analysisName").textContent = state.name || "there";
  } else if (Object.keys(state.answers).length > 0) {
    $("#welcomeSection").classList.add("hidden");
    $("#featureStrip").classList.add("hidden");
    $("#assessmentSection").classList.remove("hidden");
    $("#analysisScreen").classList.add("hidden");
    renderQuestion();
  }

  if (state.selectedRole) {
    showPage("roadmap");
  } else if (state.assessmentComplete) {
    showPage("careers");
  } else {
    showPage("discover");
  }
}

initialise();
