
"use strict";

/* =========================================
   SKILLSET — CAREER DISCOVERY
   Frontend only: HTML, CSS and JavaScript
   Persistent data: name + suggested careers
========================================= */

const STORAGE_KEY = "skillset_profile_v6";

const GOOGLE_SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwL3peEWv6qe_l-rMGdabCou2h6rsVv-hl1Ze0bPfxVyy7eZk7krxY7Mc8Qr3IzCWl4/exec";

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

let careerScores = [];
let savedSuggestions = [];
let activeCareer = null;
let toastTimer = null;

/* =========================================
   QUESTIONS
========================================= */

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

/* =========================================
   CAREER DOMAINS — 45 ROLES
========================================= */

const careers = [
  {
    id: "software",
    title: "Software Engineering",
    icon: "💻",
    description: "Build applications and software systems.",
    roles: [
      { title: "Software Developer", desc: "Create and maintain software applications." },
      { title: "Backend Developer", desc: "Build the logic and services behind applications." },
      { title: "Full-Stack Developer", desc: "Work across frontend and backend development." }
    ]
  },
  {
    id: "web",
    title: "Web Development",
    icon: "🌐",
    description: "Create websites and browser-based products.",
    roles: [
      { title: "Frontend Developer", desc: "Build the interfaces people interact with." },
      { title: "Web Developer", desc: "Develop complete web experiences." },
      { title: "Web Application Developer", desc: "Build interactive browser-based tools." }
    ]
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    icon: "📱",
    description: "Create applications for mobile devices.",
    roles: [
      { title: "Android Developer", desc: "Build applications for Android devices." },
      { title: "iOS Developer", desc: "Create applications for Apple devices." },
      { title: "Cross-Platform Developer", desc: "Build apps for multiple mobile platforms." }
    ]
  },
  {
    id: "ai",
    title: "Artificial Intelligence",
    icon: "🤖",
    description: "Explore intelligent systems and machine learning.",
    roles: [
      { title: "AI Developer", desc: "Build applications that use AI technologies." },
      { title: "Machine Learning Engineer", desc: "Develop and evaluate machine learning systems." },
      { title: "AI Research Assistant", desc: "Explore and test AI methods and ideas." }
    ]
  },
  {
    id: "data",
    title: "Data Science & Analytics",
    icon: "📊",
    description: "Turn information into useful insights.",
    roles: [
      { title: "Data Analyst", desc: "Study data and communicate useful findings." },
      { title: "Data Scientist", desc: "Use statistics and computation to study data." },
      { title: "Business Intelligence Analyst", desc: "Create reports that support decisions." }
    ]
  },
  {
    id: "cyber",
    title: "Cybersecurity",
    icon: "🛡",
    description: "Help protect digital systems and information.",
    roles: [
      { title: "Security Analyst", desc: "Review alerts and help protect systems." },
      { title: "Security Engineer", desc: "Help design and improve security controls." },
      { title: "Application Security Analyst", desc: "Review software for security weaknesses." }
    ]
  },
  {
    id: "cloud",
    title: "Cloud Computing",
    icon: "☁",
    description: "Work with services and infrastructure online.",
    roles: [
      { title: "Cloud Engineer", desc: "Build and maintain cloud environments." },
      { title: "Cloud Support Associate", desc: "Help troubleshoot cloud services." },
      { title: "DevOps Engineer", desc: "Improve software delivery and operations." }
    ]
  },
  {
    id: "network",
    title: "Computer Networking",
    icon: "🔗",
    description: "Connect devices and keep networks working.",
    roles: [
      { title: "Network Engineer", desc: "Design and maintain computer networks." },
      { title: "Network Administrator", desc: "Manage everyday network operations." },
      { title: "Network Support Engineer", desc: "Troubleshoot connectivity and network issues." }
    ]
  },
  {
    id: "database",
    title: "Database Management",
    icon: "💾",
    description: "Organise, store and manage information.",
    roles: [
      { title: "Database Developer", desc: "Build and maintain database structures." },
      { title: "Database Administrator", desc: "Maintain database reliability and access." },
      { title: "SQL Developer", desc: "Write queries and database logic." }
    ]
  },
  {
    id: "design",
    title: "UI/UX & Product Design",
    icon: "🎨",
    description: "Design useful and clear digital experiences.",
    roles: [
      { title: "UI Designer", desc: "Design the visual interface of products." },
      { title: "UX Designer", desc: "Improve how people use digital products." },
      { title: "Product Designer", desc: "Connect user needs, design and product goals." }
    ]
  },
  {
    id: "game",
    title: "Game Development",
    icon: "🎮",
    description: "Create interactive games and experiences.",
    roles: [
      { title: "Game Developer", desc: "Build game mechanics and features." },
      { title: "Gameplay Programmer", desc: "Program how a game behaves and responds." },
      { title: "Game UI Designer", desc: "Design menus and interfaces for games." }
    ]
  },
  {
    id: "qa",
    title: "Software Testing & QA",
    icon: "🧪",
    description: "Check software quality and reliability.",
    roles: [
      { title: "QA Engineer", desc: "Plan and perform software testing." },
      { title: "Automation Tester", desc: "Create automated software tests." },
      { title: "Software Test Analyst", desc: "Analyse requirements and test results." }
    ]
  },
  {
    id: "iot",
    title: "Internet of Things",
    icon: "📡",
    description: "Connect physical devices to digital systems.",
    roles: [
      { title: "IoT Developer", desc: "Build connected-device applications." },
      { title: "IoT Solutions Engineer", desc: "Connect devices, services and data." },
      { title: "IoT Systems Tester", desc: "Test connected-device systems." }
    ]
  },
  {
    id: "embedded",
    title: "Embedded Systems",
    icon: "⚙",
    description: "Develop software for electronic devices.",
    roles: [
      { title: "Embedded Software Engineer", desc: "Write software for dedicated devices." },
      { title: "Firmware Developer", desc: "Develop low-level device software." },
      { title: "Embedded Test Engineer", desc: "Test embedded products and behaviour." }
    ]
  },
  {
    id: "systems",
    title: "IT Systems & Administration",
    icon: "🖥",
    description: "Maintain the systems people and teams rely on.",
    roles: [
      { title: "System Administrator", desc: "Maintain computers, servers and services." },
      { title: "IT Support Specialist", desc: "Help users solve technical problems." },
      { title: "Systems Engineer", desc: "Support and improve technical infrastructure." }
    ]
  }
];

/* =========================================
   ROLE-SPECIFIC ROADMAP BLUEPRINTS
========================================= */

const roadmapBlueprints = {
  "Software Developer": [
    "Python or Java fundamentals, variables, functions, OOP, data structures and algorithms.",
    "Git and GitHub, debugging, clean code, object-oriented design, unit testing and APIs.",
    "Build command-line utilities, practise algorithms, use files and connect an application to a database.",
    "Create a Student Management System with authentication, CRUD operations, validation, tests and documentation."
  ],
  "Backend Developer": [
    "Python or Java, HTTP, JSON, client-server architecture, SQL and basic data structures.",
    "Flask or Spring Boot, REST APIs, authentication concepts, PostgreSQL, Git and API testing.",
    "Build REST endpoints, validate requests, handle errors and connect services to a relational database.",
    "Create a REST API for a task-management platform with user accounts, role-based permissions and API documentation."
  ],
  "Full-Stack Developer": [
    "HTML, CSS, JavaScript, programming fundamentals, HTTP, JSON and SQL basics.",
    "React, Node.js or Python Flask, REST APIs, database design, Git and responsive layouts.",
    "Connect frontend forms to backend APIs, manage application state and implement secure input validation.",
    "Build a full-stack learning platform with registration, dashboards, searchable content and persistent database records."
  ],

  "Frontend Developer": [
    "HTML5 semantics, CSS layout, responsive design, JavaScript fundamentals and browser basics.",
    "JavaScript ES6+, React, component design, DOM, accessibility, Git and browser developer tools.",
    "Build reusable interfaces, consume REST APIs, manage state and test responsive behaviour.",
    "Create a responsive analytics dashboard with reusable components, filters, charts and accessible navigation."
  ],
  "Web Developer": [
    "HTML, CSS, JavaScript, HTTP, browsers, responsive layouts and basic programming logic.",
    "Choose a backend language such as Python or JavaScript, learn SQL, REST APIs and Git.",
    "Build multi-page websites, connect forms to APIs and manage content using a database.",
    "Create a complete service-booking website with responsive pages, user accounts and booking management."
  ],
  "Web Application Developer": [
    "JavaScript, HTML, CSS, browser storage, HTTP, JSON and programming fundamentals.",
    "React or Vue, backend APIs, authentication, SQL, application state and Git workflows.",
    "Build interactive forms, dashboards, data tables and API-connected browser tools.",
    "Create a project-management web application with task boards, search, filters and user-specific workspaces."
  ],

  "Android Developer": [
    "Kotlin fundamentals, object-oriented programming, Android concepts and basic UI principles.",
    "Android Studio, Jetpack Compose, activities, navigation, Room database and lifecycle management.",
    "Build screens, store local data, handle permissions and test different screen sizes.",
    "Create an Android habit tracker using Kotlin, Compose, Room and notification reminders."
  ],
  "iOS Developer": [
    "Swift fundamentals, variables, functions, structures, optionals and object-oriented concepts.",
    "SwiftUI, Xcode, navigation, state management, SwiftData and Apple design guidelines.",
    "Build reusable views, persist local information and test app behaviour in the simulator.",
    "Create an iOS personal finance organiser with SwiftUI, categories, charts and local persistence."
  ],
  "Cross-Platform Developer": [
    "JavaScript or Dart fundamentals, UI concepts, APIs and responsive design principles.",
    "React Native or Flutter, navigation, reusable widgets, state management and local storage.",
    "Build multi-screen applications, connect APIs and test Android and iOS layouts.",
    "Create a cross-platform event planner with user profiles, event listings and saved favourites."
  ],

  "AI Developer": [
    "Python, functions, data structures, linear algebra basics, probability and data handling.",
    "NumPy, Pandas, model APIs, prompt design, embeddings, evaluation and responsible AI principles.",
    "Build a document-question answering prototype and compare model outputs using a test dataset.",
    "Create an AI study assistant that organises notes, answers questions from supplied material and cites its sources."
  ],
  "Machine Learning Engineer": [
    "Python, algebra, calculus basics, probability, statistics and data structures.",
    "NumPy, Pandas, scikit-learn, feature engineering, model evaluation and version control.",
    "Train baseline models, compare metrics, prevent data leakage and package a model for inference.",
    "Build a supervised prediction project with a reproducible training pipeline, evaluation report and simple API."
  ],
  "AI Research Assistant": [
    "Python, linear algebra, probability, statistics, algorithms and scientific reading skills.",
    "NumPy, PyTorch basics, research methodology, experiment tracking and academic paper analysis.",
    "Reproduce a small published experiment using a public dataset and document the results.",
    "Create a research replication report comparing two approaches, experiment settings and measured outcomes."
  ],

  "Data Analyst": [
    "Statistics, spreadsheets, data types, descriptive analysis and basic business mathematics.",
    "SQL, Excel, Python with Pandas, data cleaning and Power BI or Tableau.",
    "Clean a public dataset, write analytical queries and create charts that answer clear questions.",
    "Build an interactive sales analysis dashboard with KPIs, SQL queries and written insights."
  ],
  "Data Scientist": [
    "Python, statistics, probability, linear algebra and data interpretation.",
    "Pandas, NumPy, scikit-learn, visualisation, feature engineering and model evaluation.",
    "Explore a public dataset, develop a baseline model and compare it with an improved approach.",
    "Create an end-to-end data science case study with data preparation, prediction, evaluation and conclusions."
  ],
  "Business Intelligence Analyst": [
    "Business mathematics, spreadsheets, data modelling and basic statistics.",
    "SQL, Power BI or Tableau, DAX basics, dashboard design and data warehousing concepts.",
    "Transform sample business data into a star schema and build decision-focused reports.",
    "Create an executive performance dashboard with sales, customer and operational indicators."
  ],

  "Security Analyst": [
    "Networking, operating systems, Linux commands, security fundamentals and basic Python.",
    "Security monitoring concepts, log analysis, SIEM fundamentals, incident documentation and risk awareness.",
    "Analyse sample security logs in a controlled lab and write a defensive incident report.",
    "Build a defensive log-monitoring portfolio with sample alerts, severity labels and investigation notes."
  ],
  "Security Engineer": [
    "Computer networks, Linux, Windows administration, Python and security principles.",
    "Access control, system hardening, encryption concepts, firewalls and secure configuration.",
    "Harden a test environment, document configuration changes and review security settings.",
    "Create a secure lab architecture with documented access policies, backup strategy and security checklist."
  ],
  "Application Security Analyst": [
    "Programming fundamentals, HTTP, JavaScript or Python, databases and web architecture.",
    "Secure coding, input validation, authentication concepts, threat modelling and code review.",
    "Review intentionally vulnerable training applications in an authorised local lab and document defensive fixes.",
    "Create an application security review report with a threat model, findings and corrected example code."
  ],

  "Cloud Engineer": [
    "Linux, networking, Python or Bash basics, virtualisation and operating-system concepts.",
    "Choose AWS, Azure or Google Cloud; learn IAM, compute, storage, networking and monitoring.",
    "Deploy a sample application, configure access permissions and monitor its resource usage.",
    "Deploy a documented web application with a network diagram, access policy and monitoring overview."
  ],
  "Cloud Support Associate": [
    "Operating systems, networking, DNS, HTTP, Linux commands and customer communication.",
    "Cloud service fundamentals, IAM, virtual machines, storage, monitoring and troubleshooting.",
    "Diagnose simulated availability and configuration issues using cloud documentation and logs.",
    "Create a cloud support knowledge base with troubleshooting guides and example incident reports."
  ],
  "DevOps Engineer": [
    "Linux, Python or Bash, Git, networking, software development and command-line skills.",
    "Docker, CI/CD, GitHub Actions, cloud basics, infrastructure as code and monitoring.",
    "Containerise an application, automate tests and create a repeatable deployment workflow.",
    "Build a CI/CD pipeline that tests, packages and deploys a containerised sample application."
  ],

  "Network Engineer": [
    "Networking fundamentals, OSI and TCP/IP models, IP addressing and subnetting.",
    "Routing, switching, VLANs, DNS, DHCP, Wireshark and network documentation.",
    "Design a small simulated network and test connectivity using a network simulator.",
    "Create a documented multi-subnet network design with topology, addressing plan and test results."
  ],
  "Network Administrator": [
    "Operating systems, IP addressing, LAN concepts, DNS, DHCP and basic Linux commands.",
    "Switch and router configuration concepts, VLANs, network monitoring and access management.",
    "Manage a simulated office network, document devices and troubleshoot sample connectivity problems.",
    "Build an office network administration portfolio with inventory, diagrams and maintenance procedures."
  ],
  "Network Support Engineer": [
    "TCP/IP, DNS, DHCP, Wi-Fi, operating systems and command-line troubleshooting.",
    "Ping, traceroute, nslookup, Wireshark, ticket documentation and network support processes.",
    "Investigate simulated DNS, addressing and connectivity problems in a safe lab.",
    "Create a network troubleshooting handbook with diagnostic workflows and sample support tickets."
  ],

  "Database Developer": [
    "Relational database concepts, data types, tables, keys and SQL fundamentals.",
    "PostgreSQL or MySQL, joins, views, indexes, constraints, stored procedures and schema design.",
    "Design relational schemas, write complex queries and connect a sample application to a database.",
    "Create a library management database with normalised tables, reports, queries and ER diagrams."
  ],
  "Database Administrator": [
    "SQL, relational database concepts, operating systems and storage fundamentals.",
    "PostgreSQL or MySQL administration, users, permissions, backups, indexing and monitoring.",
    "Practise backup restoration in a test database and analyse query performance.",
    "Create a database administration lab report covering backup, recovery, access control and performance checks."
  ],
  "SQL Developer": [
    "Relational data, tables, primary keys, foreign keys and SQL syntax.",
    "Joins, subqueries, CTEs, window functions, views and query optimisation basics.",
    "Solve analytical SQL exercises and develop reusable queries on a public dataset.",
    "Build a reporting database with complex queries, views and a documented set of business questions."
  ],

  "UI Designer": [
    "Visual hierarchy, typography, colour theory, spacing, layout and design principles.",
    "Figma, auto layout, components, design systems, icons and responsive interface patterns.",
    "Recreate interface layouts, build reusable components and prepare interactive prototypes.",
    "Design a complete responsive dashboard with a mini design system and interactive prototype."
  ],
  "UX Designer": [
    "User-centred design, usability, accessibility, user needs and research fundamentals.",
    "User interviews, personas, journey maps, information architecture and wireframing in Figma.",
    "Conduct a small usability study with consent, identify friction and iterate on a prototype.",
    "Create a UX case study showing research questions, journey maps, wireframes and usability improvements."
  ],
  "Product Designer": [
    "Design fundamentals, user needs, product thinking, accessibility and visual communication.",
    "Figma, user research, prototyping, design systems, product metrics and collaboration.",
    "Translate a problem statement into user flows, prototypes and testable design decisions.",
    "Design a complete product experience with research notes, flows, high-fidelity screens and rationale."
  ],

  "Game Developer": [
    "Programming fundamentals, vectors, coordinates, game loops and basic mathematics.",
    "Unity with C# or Godot with GDScript, physics, scenes, assets and game-state management.",
    "Build a small playable prototype with movement, collisions, scoring and restart behaviour.",
    "Create a polished 2D game with multiple levels, scoring, menus and a project walkthrough."
  ],
  "Gameplay Programmer": [
    "C# or C++, algorithms, vectors, physics fundamentals and object-oriented programming.",
    "Game-engine scripting, input systems, state machines, collision handling and optimisation basics.",
    "Implement character movement, enemy behaviour and gameplay mechanics in a small prototype.",
    "Build a gameplay demo featuring a state-driven character controller and documented game mechanics."
  ],
  "Game UI Designer": [
    "Visual hierarchy, typography, colour, interface layout and interaction design.",
    "Figma, game HUD patterns, menu flows, icon design, Unity UI or Godot Control nodes.",
    "Prototype a game menu, heads-up display and settings flow at different screen sizes.",
    "Create a game interface portfolio with title screen, HUD, inventory and settings prototype."
  ],

  "QA Engineer": [
    "Software development lifecycle, requirements, test cases and basic programming concepts.",
    "Manual testing, test design techniques, bug reports, regression testing and API basics.",
    "Test a sample web application, document reproducible defects and verify fixes.",
    "Create a QA portfolio containing a test plan, test cases, bug reports and test summary."
  ],
  "Automation Tester": [
    "JavaScript or Python, programming fundamentals, HTML, DOM and testing concepts.",
    "Playwright or Selenium, assertions, test fixtures, selectors and CI basics.",
    "Automate reliable tests for login, forms and navigation on a local practice application.",
    "Build an automated browser test suite with reusable tests, reports and CI execution."
  ],
  "Software Test Analyst": [
    "Software requirements, SDLC, test levels, test conditions and analytical thinking.",
    "Test documentation, equivalence partitioning, boundary testing, defect life cycle and SQL basics.",
    "Convert sample requirements into traceable test cases and analyse execution results.",
    "Create a requirements traceability and test-analysis report for a sample software product."
  ],

  "IoT Developer": [
    "C or Python, electronics fundamentals, sensors, microcontrollers and basic networking.",
    "ESP32 or Arduino, GPIO, MQTT, serial communication and simple cloud integration.",
    "Read sensor data, transmit readings and build a dashboard using simulated or safe hardware data.",
    "Create a smart environment monitor with sensor readings, data logging and a web dashboard."
  ],
  "IoT Solutions Engineer": [
    "Networking, electronics, Python, device communication and system architecture.",
    "MQTT, REST APIs, device identity, cloud IoT concepts and data-flow design.",
    "Design a connected-device prototype and test communication between device and service.",
    "Build an IoT solution architecture with device flow, API integration and monitoring dashboard."
  ],
  "IoT Systems Tester": [
    "Electronics basics, Python, networking, sensors and testing fundamentals.",
    "Device test planning, MQTT inspection, serial logs, reliability testing and data validation.",
    "Test a simulated IoT system for connectivity, missing data and expected device behaviour.",
    "Create an IoT testing report with test cases, results, defect records and reliability observations."
  ],

  "Embedded Software Engineer": [
    "C programming, binary and hexadecimal, digital logic, electronics and computer architecture.",
    "Microcontroller architecture, GPIO, interrupts, timers, UART, SPI and I2C.",
    "Write and test small firmware modules using a simulator or development board.",
    "Build a microcontroller-based monitoring prototype with modular C code and technical documentation."
  ],
  "Firmware Developer": [
    "C, pointers, memory concepts, bitwise operations, digital electronics and processor basics.",
    "Embedded C, microcontroller peripherals, interrupts, communication protocols and debugging.",
    "Develop a simulated firmware driver and test peripheral interactions in a controlled environment.",
    "Create a firmware demonstration with documented modules, test results and hardware interface diagrams."
  ],
  "Embedded Test Engineer": [
    "C fundamentals, electronics, microcontrollers, digital logic and test principles.",
    "Hardware-software integration, test fixtures, serial debugging, boundary testing and Python.",
    "Write test cases for simulated sensor inputs, device states and communication behaviour.",
    "Build an embedded testing portfolio with test plans, Python test utilities and result reports."
  ],

  "System Administrator": [
    "Computer hardware, operating systems, Linux commands, networking and file systems.",
    "Linux administration, Windows Server concepts, users, permissions, services and backups.",
    "Set up a local virtual machine, manage accounts and practise routine maintenance tasks.",
    "Create a documented small-office server administration lab with users, permissions and backup procedures."
  ],
  "IT Support Specialist": [
    "Computer hardware, Windows and Linux basics, networking and troubleshooting principles.",
    "Operating-system tools, ticketing workflows, device setup, account support and documentation.",
    "Diagnose simulated software, printer, account and connectivity support cases.",
    "Build an IT support portfolio with a troubleshooting knowledge base and example support tickets."
  ],
  "Systems Engineer": [
    "Operating systems, networking, computer architecture, Linux and scripting fundamentals.",
    "Virtualisation, infrastructure design, automation with Python or Bash and monitoring.",
    "Build a small virtual lab, document dependencies and monitor system resources.",
    "Create a documented infrastructure lab with architecture diagram, automation scripts and monitoring notes."
  ]
};

/* =========================================
   SIMPLE PROJECT SUGGESTIONS — 45 ROLES
========================================= */

const simpleProjects = {
  "Software Developer": {
    title: "Contact Book Application",
    description: "Create a small application to add, view, search, edit and delete contact details. Practise programming logic, functions and basic data storage."
  },
  "Backend Developer": {
    title: "To-Do List REST API",
    description: "Build a simple REST API that lets users create, view, update and delete tasks. Practise routes, HTTP methods, JSON and database operations."
  },
  "Full-Stack Developer": {
    title: "Personal Notes Website",
    description: "Build a website where users can create, view, edit and delete personal notes. Connect a simple frontend to a backend and database."
  },

  "Frontend Developer": {
    title: "Personal Portfolio Website",
    description: "Create a responsive portfolio with an introduction, skills, project cards and contact section using HTML, CSS and JavaScript."
  },
  "Web Developer": {
    title: "Small Business Website",
    description: "Create a responsive website for a fictional local business with Home, About, Services and Contact pages."
  },
  "Web Application Developer": {
    title: "Expense Tracker",
    description: "Build a browser-based expense tracker where users can add expenses, choose categories and view a simple spending summary."
  },

  "Android Developer": {
    title: "Daily Notes App",
    description: "Create a basic Android app to add, edit, delete and view daily notes. Store notes locally on the device."
  },
  "iOS Developer": {
    title: "Simple To-Do App",
    description: "Build an iOS application that lets users add tasks, mark them complete and remove finished tasks."
  },
  "Cross-Platform Developer": {
    title: "Habit Tracker App",
    description: "Create a simple mobile app where users can add daily habits and mark whether they completed each one."
  },

  "AI Developer": {
    title: "Simple AI Chatbot",
    description: "Build a basic chatbot that accepts a question and displays an AI-generated response using an available AI API."
  },
  "Machine Learning Engineer": {
    title: "Iris Flower Classifier",
    description: "Use a beginner-friendly dataset to train a model that predicts an iris flower category from its measurements."
  },
  "AI Research Assistant": {
    title: "Research Paper Summariser",
    description: "Create a small tool that accepts text from a research paper and produces a short summary for easier reading."
  },

  "Data Analyst": {
    title: "Student Marks Analysis",
    description: "Analyse a sample student marks dataset. Calculate averages, identify subject-wise performance and present the findings with charts."
  },
  "Data Scientist": {
    title: "House Price Prediction",
    description: "Use a beginner-friendly dataset to train a simple model that estimates house prices from selected features."
  },
  "Business Intelligence Analyst": {
    title: "Sales Dashboard",
    description: "Create a simple dashboard showing total sales, top-selling products and monthly sales trends using sample data."
  },

  "Security Analyst": {
    title: "Password Strength Checker",
    description: "Create a defensive tool that checks password length and common strength indicators, then gives users suggestions for stronger passwords."
  },
  "Security Engineer": {
    title: "Secure Login Demo",
    description: "Build a small login demonstration that applies password hashing, input validation and basic account protection practices."
  },
  "Application Security Analyst": {
    title: "Input Validation Checker",
    description: "Create a small form that validates user input and displays clear messages when required fields or formats are incorrect."
  },

  "Cloud Engineer": {
    title: "Static Website Deployment",
    description: "Deploy a simple static portfolio website to a cloud hosting platform and document the deployment steps."
  },
  "Cloud Support Associate": {
    title: "Cloud Troubleshooting Guide",
    description: "Create a beginner-friendly guide explaining common cloud hosting issues and their basic troubleshooting steps."
  },
  "DevOps Engineer": {
    title: "Basic CI Pipeline",
    description: "Create a simple GitHub Actions workflow that runs automatically when code is pushed and checks the project files."
  },

  "Network Engineer": {
    title: "Network Topology Diagram",
    description: "Design a small office network diagram showing computers, a router, a switch and the connections between them."
  },
  "Network Administrator": {
    title: "Network Device Inventory",
    description: "Create a simple inventory that records network device names, types, locations and basic configuration details."
  },
  "Network Support Engineer": {
    title: "Network Troubleshooting Guide",
    description: "Prepare a practical guide explaining basic connectivity checks and common DNS, IP address and Wi-Fi issues."
  },

  "Database Developer": {
    title: "Library Database",
    description: "Create a small relational database for books and members. Practise tables, primary keys, foreign keys and basic SQL queries."
  },
  "Database Administrator": {
    title: "Database Backup Demo",
    description: "Create a small database and demonstrate how to back it up and restore it in a test environment."
  },
  "SQL Developer": {
    title: "Student Database Reports",
    description: "Create a student database and write SQL queries to display marks, averages, rankings and subject-wise reports."
  },

  "UI Designer": {
    title: "Login Page Design",
    description: "Design a clean mobile and desktop login page in Figma, focusing on typography, spacing, colours and visual hierarchy."
  },
  "UX Designer": {
    title: "App Usability Case Study",
    description: "Choose a simple app flow, identify possible usability problems and present improved wireframes with a short explanation."
  },
  "Product Designer": {
    title: "Student Task App Prototype",
    description: "Design a simple student task-management app with task lists, task details and a basic interactive prototype."
  },

  "Game Developer": {
    title: "Number Guessing Game",
    description: "Create a small game where the player guesses a randomly generated number and receives higher-or-lower hints."
  },
  "Gameplay Programmer": {
    title: "2D Character Movement Demo",
    description: "Create a small game scene where a character can move in different directions and respond to basic input."
  },
  "Game UI Designer": {
    title: "Game Menu Design",
    description: "Design a game start screen with Play, Settings and Exit options, along with a simple in-game HUD."
  },

  "QA Engineer": {
    title: "Website Testing Report",
    description: "Test a sample website manually and prepare test cases, expected results, actual results and a short testing summary."
  },
  "Automation Tester": {
    title: "Login Page Automation",
    description: "Write a basic browser automation test that opens a sample login page, enters test data and checks the result."
  },
  "Software Test Analyst": {
    title: "Test Case Document",
    description: "Choose a simple application feature and prepare test scenarios, test cases, expected results and a requirement checklist."
  },

  "IoT Developer": {
    title: "Temperature Monitor Simulation",
    description: "Create a simple simulated temperature monitor that displays sample readings and updates them on a dashboard."
  },
  "IoT Solutions Engineer": {
    title: "Smart Home System Diagram",
    description: "Design a basic smart-home architecture showing sensors, connected devices, a communication layer and a dashboard."
  },
  "IoT Systems Tester": {
    title: "Sensor Data Checker",
    description: "Create a small program that checks sample sensor readings and identifies missing, invalid or out-of-range values."
  },

  "Embedded Software Engineer": {
    title: "LED Blinking Program",
    description: "Write a basic embedded C program that controls an LED using a microcontroller simulator or suitable development board."
  },
  "Firmware Developer": {
    title: "Button Counter",
    description: "Create a simple firmware demonstration that detects button presses and updates a counter."
  },
  "Embedded Test Engineer": {
    title: "Sensor Testing Report",
    description: "Prepare test cases for sample sensor readings, check expected values and document the test results."
  },

  "System Administrator": {
    title: "Linux User Management Lab",
    description: "Use a local Linux practice environment to demonstrate user creation, groups, permissions and basic system administration."
  },
  "IT Support Specialist": {
    title: "IT Help Desk Knowledge Base",
    description: "Create a small knowledge base containing clear solutions for common computer, software and connectivity issues."
  },
  "Systems Engineer": {
    title: "System Resource Monitor",
    description: "Create a simple script or dashboard that displays CPU, memory and disk usage on your own computer."
  }
};

/* =========================================
   ROADMAP STAGES
========================================= */

const roadmapStages = [
  { title: "Foundations", subtitle: "Build the base", icon: "📖", color: "red" },
  { title: "Core skills", subtitle: "Learn the essentials", icon: "🛠", color: "blue" },
  { title: "Applied learning", subtitle: "Put knowledge to work", icon: "👨‍💻", color: "yellow" },
  { title: "Portfolio project", subtitle: "Show what you can do", icon: "🏆", color: "purple" }
];

/* =========================================
   ROADMAP BUILDER
========================================= */

function buildRoadmap(roleTitle) {
  const blueprint = roadmapBlueprints[roleTitle];

  if (!blueprint) return [];

  const project = simpleProjects[roleTitle];

  return roadmapStages.map((stage, index) => {
    const focus = blueprint[index];

    const tasks = [
      [
        `Learn: ${focus.split(",").slice(0, 3).join(", ")}`,
        `Study this part of the ${roleTitle} learning path. Make short notes and understand the concepts before moving forward.`
      ],
      [
        index === 3 ? "Document and present your work" : "Practise and demonstrate your knowledge",
        index === 3
          ? `Organise your ${roleTitle} project, explain the technologies used, document the important decisions and prepare a clear demonstration.`
          : `Complete small exercises related to ${focus}. Keep your work organised and review what you have learned.`
      ]
    ];

    if (index === 2) {
      tasks[0][0] = "Complete a guided practical exercise";
      tasks[0][1] = `Apply ${focus} in a small practical exercise. Use a tutorial or official documentation as a reference.`;

      tasks[1][0] = "Build and review a mini implementation";
      tasks[1][1] = `Create a small independent implementation related to ${roleTitle}. Test it and record what you would improve.`;
    }

    if (index === 3) {
      tasks[0][0] = project
        ? `Project suggestion: ${project.title}`
        : "Choose a role-specific portfolio project";

      tasks[0][1] = project
        ? project.description
        : focus;

      tasks[1][0] = "Build, document and showcase your project";
      tasks[1][1] = `Complete your ${roleTitle} project. Add a README, explain the tools and technologies you used, include screenshots or a demonstration, and publish your work where appropriate.`;
    }

    return { ...stage, tasks };
  });
}

function getSelectedRoadmap() {
  return state.selectedRole ? buildRoadmap(state.selectedRole) : [];
}

/* =========================================
   GOOGLE SHEETS — VISITOR DATA
   DEBUGGING ENABLED
========================================= */

async function sendVisitorData() {
  console.log("SKILLSET: sendVisitorData() started");

  console.log("Assessment complete:", state.assessmentComplete);
  console.log("Visitor name:", state.name);
  console.log("Career scores:", careerScores.length);

  if (
    !state.assessmentComplete ||
    !state.name ||
    !careerScores.length
  ) {
    console.warn("SKILLSET: Visitor submission skipped.");
    return;
  }

  const suggestedDomains = careerScores.map(career => ({
    id: career.id,
    title: career.title,
    percentage: career.percentage
  }));

  const suggestedRoles = careerScores
    .slice(0, 3)
    .flatMap(career =>
      career.roles.map(role => role.title)
    );

  const visitorData = {
    name: state.name,
    suggestedDomains,
    suggestedRoles,
    selectedDomain: "",
    selectedRole: ""
  };

  console.log("SKILLSET: Visitor data prepared:", visitorData);
  console.log("SKILLSET: Sending request to Google Sheets...");

  try {
    await fetch(GOOGLE_SHEETS_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(visitorData)
    });

    console.log("SKILLSET: Visitor submission request sent.");

  } catch (error) {
    console.error(
      "SKILLSET: Visitor submission failed:",
      error
    );
  }
}

/* =========================================
   STORAGE
   ONLY NAME + SUGGESTED ROLES ARE SAVED.
========================================= */

function saveUserProfile() {
  try {
    const profile = {
      name: state.name,
      suggestedRoles: careerScores.map(career => ({
        id: career.id,
        percentage: Math.max(0, Math.min(100, career.percentage))
      }))
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn("Could not save profile:", error);
  }
}

function loadUserProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const profile = JSON.parse(saved);

    if (!profile || typeof profile !== "object") return;

    state.name = typeof profile.name === "string"
      ? profile.name
      : "";

    savedSuggestions = Array.isArray(profile.suggestedRoles)
      ? profile.suggestedRoles
          .filter(item =>
            item &&
            careers.some(career => career.id === item.id) &&
            Number.isFinite(item.percentage)
          )
          .map(item => ({
            id: item.id,
            percentage: Math.max(0, Math.min(100, item.percentage))
          }))
      : [];

  } catch (error) {
    console.warn("Could not restore profile:", error);
    savedSuggestions = [];
  }
}

/* =========================================
   NAVIGATION
========================================= */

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

/* =========================================
   TOAST
========================================= */

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

/* =========================================
   ASSESSMENT
========================================= */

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

  careerScores = [];

  saveUserProfile();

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
      <h3></h3>
      <p></p>
      <div class="option-grid"></div>
    </div>
  `;

  $("#questionArea").querySelector("h3").textContent = question.title;
  $("#questionArea").querySelector("p").textContent = question.hint;

  const optionGrid = $("#questionArea").querySelector(".option-grid");

  question.options.forEach((option, optionIndex) => {
    const selected = savedAnswer === optionIndex;

    const button = document.createElement("button");
    button.type = "button";
    button.className = `answer-option${selected ? " selected" : ""}`;

    const marker = document.createElement("span");
    marker.className = "option-marker";
    marker.textContent = selected ? "✓" : "";

    const label = document.createElement("span");
    label.textContent = option.text;

    button.append(marker, label);

    button.addEventListener("click", () => {
      state.answers[index] = optionIndex;

      optionGrid.querySelectorAll(".answer-option").forEach(item => {
        item.classList.remove("selected");
        item.querySelector(".option-marker").textContent = "";
      });

      button.classList.add("selected");
      marker.textContent = "✓";
    });

    optionGrid.appendChild(button);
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
  renderQuestion();
}

function finishAssessment() {
  state.assessmentComplete = true;

  $("#assessmentSection").classList.add("hidden");
  $("#analysisScreen").classList.remove("hidden");

  $("#analysisName").textContent = state.name || "there";

  calculateCareerMatches();
  saveUserProfile();
  renderCareers();

  // Submit completed assessment results to Google Sheets.
  sendVisitorData();

  showToast(`Welcome, ${state.name}! Your discovery is complete.`);
}

$("#startAssessment").addEventListener("click", startAssessment);

$("#userName").addEventListener("keydown", event => {
  if (event.key === "Enter") startAssessment();
});

$("#previousQuestion").addEventListener("click", () => moveQuestion(-1));
$("#nextQuestion").addEventListener("click", () => moveQuestion(1));

$("#viewCareers").addEventListener("click", () => showPage("careers"));

/* =========================================
   CAREER MATCHING
========================================= */

function calculateCareerMatches() {
  const scores = Object.fromEntries(
    careers.map(career => [career.id, 0])
  );

  let answeredCount = 0;

  Object.entries(state.answers).forEach(([questionIndex, optionIndex]) => {
    const question = questions[Number(questionIndex)];
    const option = question?.options[optionIndex];

    if (!option) return;

    answeredCount++;

    option.tags.forEach(tag => {
      if (Object.prototype.hasOwnProperty.call(scores, tag)) {
        scores[tag]++;
      }
    });
  });

  if (!answeredCount && savedSuggestions.length) {
    const savedMap = new Map(
      savedSuggestions.map(item => [item.id, item.percentage])
    );

    careerScores = careers.map(career => ({
      ...career,
      percentage: Math.max(0, Math.min(100, savedMap.get(career.id) ?? 0)),
      score: 0
    })).sort((a, b) => {
      if (b.percentage !== a.percentage) {
        return b.percentage - a.percentage;
      }
      return a.title.localeCompare(b.title);
    });
  } else {
    careerScores = careers.map(career => {
      const rawScore = scores[career.id] || 0;

      const percentage = answeredCount
        ? Math.min(100, Math.round((rawScore / answeredCount) * 100))
        : 0;

      return {
        ...career,
        score: rawScore,
        percentage
      };
    }).sort((a, b) => {
      if (b.percentage !== a.percentage) {
        return b.percentage - a.percentage;
      }
      return a.title.localeCompare(b.title);
    });
  }

  const hasAnswers = answeredCount > 0;
  const hasSavedSuggestions = savedSuggestions.length > 0;

  $("#insightTitle").textContent = hasAnswers
    ? `Welcome, ${state.name || "there"}! Here are your career matches.`
    : hasSavedSuggestions
      ? `Welcome back, ${state.name || "there"}!`
      : "Explore the possibilities";

  $("#insightDescription").textContent = hasAnswers
    ? "Your domains are ranked by how closely they align with the interests you selected."
    : hasSavedSuggestions
      ? "Your previously suggested career domains are available to explore."
      : "Complete the questionnaire to see how each domain connects with your answers.";

  $("#domainCount").textContent = careers.length;
}

function renderCareers() {
  const sorted = careerScores.length ? careerScores : careers;

  const container = $("#careerResults");
  container.innerHTML = "";

  sorted.forEach((career, index) => {
    const card = document.createElement("article");

    card.className = "career-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Explore ${career.title}`);

    const top = document.createElement("div");
    top.className = "career-card-top";

    const symbol = document.createElement("div");
    symbol.className = "career-symbol";
    symbol.textContent = career.icon;

    const number = document.createElement("span");
    number.className = "career-index";
    number.textContent = String(index + 1).padStart(2, "0");

    top.append(symbol, number);

    const title = document.createElement("h3");
    title.textContent = career.title;

    const description = document.createElement("p");
    description.textContent = career.description;

    const match = document.createElement("div");
    match.className = "career-match";

    const matchLine = document.createElement("div");
    matchLine.className = "match-line";

    const matchLabel = document.createElement("span");
    matchLabel.textContent = "INTEREST ALIGNMENT";

    const percentage = document.createElement("strong");
    const matchPercentage = Math.max(
      0,
      Math.min(100, Number(career.percentage) || 0)
    );

    percentage.textContent = `${matchPercentage}%`;

    matchLine.append(matchLabel, percentage);

    const track = document.createElement("div");
    track.className = "match-track";

    const fill = document.createElement("div");
    fill.className = "match-fill";
    fill.style.width = `${matchPercentage}%`;

    track.appendChild(fill);
    match.append(matchLine, track);

    const bottom = document.createElement("div");
    bottom.className = "career-card-bottom";

    const roleCount = document.createElement("span");
    roleCount.textContent = `${career.roles.length} roles to explore`;

    const explore = document.createElement("strong");
    explore.textContent = "Explore →";

    bottom.append(roleCount, explore);

    card.append(top, title, description, match, bottom);

    const open = () => openRoleModal(career.id);

    card.addEventListener("click", open);

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });

    container.appendChild(card);
  });

  addCareerDisclaimer();
}

function addCareerDisclaimer() {
  let disclaimer = $("#careerDisclaimer");

  if (!disclaimer) {
    disclaimer = document.createElement("p");
    disclaimer.id = "careerDisclaimer";
    disclaimer.className = "career-disclaimer";

    $("#careerResults").insertAdjacentElement("afterend", disclaimer);
  }

  disclaimer.textContent =
    "These suggestions are based on your responses and are intended for guidance only, not a final career decision. Explore your interests and make your own informed choice.";
}

/* =========================================
   ROLE PICKER
========================================= */

function openRoleModal(careerId) {
  activeCareer = careers.find(career => career.id === careerId);

  if (!activeCareer) return;

  $("#modalTitle").textContent = activeCareer.title;

  $("#modalDescription").textContent =
    "Choose the role you want to work towards. Your learning map will be created specifically for this role.";

  const list = $("#modalRoleList");
  list.innerHTML = "";

  activeCareer.roles.forEach(role => {
    const button = document.createElement("button");

    button.className = "modal-role";
    button.type = "button";

    const content = document.createElement("span");

    const title = document.createElement("strong");
    title.textContent = role.title;

    const description = document.createElement("small");
    description.textContent = role.desc;

    content.append(title, description);

    const arrow = document.createElement("span");
    arrow.textContent = "→";

    button.append(content, arrow);

    button.addEventListener("click", () => {
      selectRole(activeCareer, role);
    });

    list.appendChild(button);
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

  closeRoleModal();
  renderRoadmap();
  showPage("roadmap");

  showToast("Your role-specific learning map is ready.");
}

/* =========================================
   ROADMAP
========================================= */

function renderRoadmap() {
  const hasRole = Boolean(state.selectedRole && state.selectedDomain);

  $("#emptyRoadmap").classList.toggle("hidden", hasRole);
  $("#roadmapContent").classList.toggle("hidden", !hasRole);

  if (!hasRole) return;

  const roadmap = getSelectedRoadmap();

  $("#roadmapRole").textContent = state.selectedRole;
  $("#roadmapDomain").textContent = state.selectedDomain;
  $("#mindmapRole").textContent = state.selectedRole;

  const totalTasks = roadmap.reduce(
    (sum, branch) => sum + branch.tasks.length,
    0
  );

  const completed = state.completedTasks.length;
  const percent = totalTasks
    ? Math.round((completed / totalTasks) * 100)
    : 0;

  $("#roadmapPercent").textContent = `${percent}%`;
  $("#roadmapTaskCount").textContent = `${completed} / ${totalTasks} completed`;

  $("#progressRing").style.background =
    `conic-gradient(var(--blue) ${percent * 3.6}deg, #1b2939 0deg)`;

  $("#roadmapBranches").innerHTML = roadmap.map((branch, branchIndex) => {
    const taskIds = branch.tasks.map(
      (_, taskIndex) => `${branchIndex}-${taskIndex}`
    );

    const branchDone = taskIds.filter(
      id => state.completedTasks.includes(id)
    ).length;

    const branchPercent = Math.round(
      (branchDone / branch.tasks.length) * 100
    );

    return `
      <section class="roadmap-branch ${branch.color}">
        <div class="branch-head">
          <div class="branch-shape">${branch.icon}</div>

          <div class="branch-heading">
            <span>${branch.subtitle}</span>
            <h3>${branch.title}</h3>
          </div>

          <span class="branch-progress">
            ${branchDone}/${branch.tasks.length}
          </span>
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
                <button
                  class="task-check"
                  type="button"
                  data-task="${taskId}"
                  aria-label="${done ? "Mark incomplete" : "Mark complete"}"
                >${done ? "✓" : ""}</button>

                <div class="task-copy">
                  <strong>${escapeHTML(task[0])}</strong>
                  <small>${escapeHTML(task[1])}</small>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }).join("");

  document.querySelectorAll(".task-check").forEach(button => {
    button.addEventListener("click", () => {
      toggleTask(button.dataset.task);
    });
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function toggleTask(taskId) {
  if (state.completedTasks.includes(taskId)) {
    state.completedTasks = state.completedTasks.filter(
      id => id !== taskId
    );
  } else {
    state.completedTasks.push(taskId);
  }

  renderRoadmap();
}

/* =========================================
   PAGE ACTIONS / RESET
========================================= */

$("#goToCareers").addEventListener("click", () => showPage("careers"));

function resetDiscovery() {
  state.name = "";
  state.answers = {};
  state.questionIndex = 0;
  state.assessmentComplete = false;
  state.selectedRole = null;
  state.selectedDomain = null;
  state.completedTasks = [];

  careerScores = [];
  savedSuggestions = [];

  localStorage.removeItem(STORAGE_KEY);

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
  if (!confirm("Start a new discovery? Your current answers and roadmap will be cleared.")) {
    return;
  }

  resetDiscovery();
  showToast("A new discovery is ready.");
});

$("#resetData").addEventListener("click", () => {
  if (!confirm("Reset the saved name and suggested career matches in this browser?")) {
    return;
  }

  resetDiscovery();
  showToast("Saved profile reset.");
});

/* =========================================
   PNG EXPORT — DYNAMIC HEIGHT
========================================= */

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

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach(word => {
    const test = line ? `${line} ${word}` : word;

    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });

  if (line) lines.push(line);

  return lines;
}

function exportRoadmapPNG() {
  if (!state.selectedRole) {
    showToast("Choose a role before exporting.");
    return;
  }

  const roadmap = getSelectedRoadmap();

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    showToast("PNG export is not supported in this browser.");
    return;
  }

  const width = 1500;
  const branchWidth = 650;
  const gap = 35;
  const left = 82;
  const top = 285;

  const cardHeight = 500;
  const rowGap = 25;
  const rows = Math.ceil(roadmap.length / 2);
  const height = top + rows * cardHeight + (rows - 1) * rowGap + 100;

  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = "#080f19";
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width / 2, 100, 20,
    width / 2, 100, 650
  );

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

  const totalTasks = roadmap.reduce(
    (sum, branch) => sum + branch.tasks.length,
    0
  );

  const percent = totalTasks
    ? Math.round(state.completedTasks.length / totalTasks * 100)
    : 0;

  roundedRect(ctx, 82, 190, 1336, 62, 14);
  ctx.fillStyle = "#111e2d";
  ctx.fill();

  ctx.fillStyle = "#edf3fc";
  ctx.font = "600 19px Arial";
  ctx.fillText(`Progress: ${percent}%`, 108, 228);

  const colors = ["#ff5360", "#45c8ff", "#f7c948", "#b49aff"];

  roadmap.forEach((branch, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);

    const x = left + col * (branchWidth + gap);
    const y = top + row * (cardHeight + rowGap);
    const color = colors[index];

    roundedRect(ctx, x, y, branchWidth, cardHeight, 18);

    ctx.fillStyle = "#101c2b";
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = .65;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = color;
    ctx.font = "700 13px Arial";
    ctx.fillText(`STAGE 0${index + 1}`, x + 25, y + 32);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px Arial";
    ctx.fillText(branch.title, x + 25, y + 68);

    branch.tasks.forEach((task, taskIndex) => {
      const taskId = `${index}-${taskIndex}`;
      const done = state.completedTasks.includes(taskId);
      const itemY = y + 95 + taskIndex * 185;
      const itemHeight = 170;

      roundedRect(ctx, x + 20, itemY, branchWidth - 40, itemHeight, 10);

      ctx.fillStyle = done ? "#182b35" : "#0b1420";
      ctx.fill();

      ctx.fillStyle = done ? color : "#718096";
      ctx.font = "700 17px Arial";
      ctx.fillText(done ? "✓" : "○", x + 36, itemY + 28);

      ctx.fillStyle = done ? "#9ba9bb" : "#edf3fc";
      ctx.font = "600 15px Arial";

      const textWidth = branchWidth - 115;
      const titleLines = wrapCanvasText(ctx, task[0], textWidth);

      titleLines.slice(0, 3).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 70, itemY + 27 + lineIndex * 19);
      });

      ctx.fillStyle = "#8997aa";
      ctx.font = "12px Arial";

      const descriptionLines = wrapCanvasText(ctx, task[1], textWidth);

      descriptionLines.slice(0, 6).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 70, itemY + 88 + lineIndex * 15);
      });
    });
  });

  ctx.fillStyle = "#8292a6";
  ctx.font = "13px Arial";
  ctx.fillText("Discover. Choose. Master.", 82, height - 25);

  const link = document.createElement("a");

  link.download =
    `SKILLSET-${state.selectedRole.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-roadmap.png`;

  try {
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("PNG roadmap exported.");
  } catch (error) {
    console.error("PNG export failed:", error);
    showToast("Could not export the PNG.");
  }
}

$("#exportPng").addEventListener("click", exportRoadmapPNG);

/* =========================================
   PDF EXPORT
========================================= */

$("#exportPdf").addEventListener("click", () => {
  if (!state.selectedRole) {
    showToast("Choose a role before exporting.");
    return;
  }

  showPage("roadmap");

  setTimeout(() => {
    window.print();
  }, 300);
});

/* =========================================
   INITIALISE
========================================= */

function initialise() {
  loadUserProfile();

  $("#userName").value = state.name || "";

  calculateCareerMatches();
  renderCareers();
  renderRoadmap();

  // Assessment answers and selected roadmap are intentionally
  // not restored because they are session-only.

  $("#welcomeSection").classList.remove("hidden");
  $("#featureStrip").classList.remove("hidden");
  $("#assessmentSection").classList.add("hidden");
  $("#analysisScreen").classList.add("hidden");

  if (savedSuggestions.length) {
    $("#analysisName").textContent = state.name || "there";
  }

  showPage("discover");
}

initialise();
