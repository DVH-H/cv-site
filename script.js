// Content for the three tabs. Edit here; the page renders it.
// Items marked "check" in the hand-off notes still need to be confirmed by the owner.
const profileLinks = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/dvh-h/" }
];

// Parent tags and the tags under them. Picking a parent shows every card that has the parent or any child tag.
const tagTree = {
  "Languages": ["C", "C#", "Java", "Python", "Scala", "JavaScript", "Programming"],
  "Backend": ["APIs", "SCADA", "GIS", "Security", "Architecture"],
  "Frontend": ["Blazor", "Syncfusion", "Web", "UX"],
  "Data": ["Databases", "SQL", "Time series", "InfluxDB", "TimescaleDB"],
  "DevOps": ["Docker", "Kubernetes", "CI/CD", "Terraform"],
  "AI and ML": ["Machine learning", "AI"],
  "Theory": ["Algorithms", "Formal methods", "Static analysis", "Concurrency", "Language theory", "Research", "Systems"],
  "Making": ["Hardware", "Arduino", "Autodesk Fusion", "PrusaSlicer", "Embedded", "IoT", "Games", "Godot"],
  "People": ["Leadership", "Teamwork", "Teaching", "Communication", "Learning", "Agile"],
  "Personal": ["Sport", "Outdoors", "Spoken languages"]
};

const content = {
  bachelor: {
    intro: "BSc in Computer Science, Aalborg University (AAU), graduated June 2022. Project-based learning: every semester combined courses with a group project.",
    layout: "semesters",
    groups: [
      {
        title: "Semester 1",
        lead: { title: "P1: A program that solves a problem", subtitle: "Administration in Associations", text: "A tool in C that helps an association organise and distribute practical tasks among its members. First group project, with problem analysis and formulation.", tags: ["Teamwork", "C"] },
        items: [
          { title: "Imperative Programming", text: "First semester programming foundations.", tags: ["Programming"] },
          { title: "The Theoretical Foundations of Computer Science", text: "Core theory of computation and discrete structures.", tags: ["Theory"] }
        ]
      },
      {
        title: "Semester 2",
        lead: { title: "P2: A larger program developed by a group", subtitle: "Data Scraping of Rental Properties", text: "A tool for students to find rental apartments in Aalborg and compare prices with the surrounding area. A web scraper collected listings from several property portals into MongoDB, an API documented with OpenAPI served the data and statistics, and a web front end showed the apartments on a map. Three separate Node.js projects, tested with Jest. The statistics used mean, median, standard deviation and confidence intervals. Requirements were prioritised with MoSCoW in a Scrum-style process.", tags: ["Teamwork", "JavaScript", "Databases", "APIs", "Web"] },
        items: [
          { title: "Algorithms and Data Structures", text: "Sorting (quicksort, merge sort, heapsort, insertion, counting and radix sort), heaps and priority queues, hash tables, stacks, queues, linked lists and trees, analysed with asymptotic complexity.", tags: ["Algorithms"] },
          { title: "Internetworking and Web-Programming", text: "Networking and web development.", tags: ["Web"] },
          { title: "Probability Theory and Linear Algebra", text: "Mathematical foundations.", tags: ["Theory"] }
        ]
      },
      {
        title: "Semester 3",
        lead: { title: "P3: A well-structured application", subtitle: "A Booking and Member Management System for Aalborg Cable Park", text: "A group of 7 built a booking and member system for a wakeboarding club that had no reservation system for its paddle boards and used many separate tools. Requirements came from three stakeholder interviews and were prioritised with MoSCoW. The design used event tables, class diagrams and use cases, with MVC and the Observer pattern, and Balsamiq wireframes for each user role. Built in C# with Blazor Server and MySQL, with the Gmail API handling event-request mail, over 12 sprints and a dev-branch GitHub workflow. Tested with think-aloud usability tests plus unit and integration tests (NUnit, xUnit, bUnit) at over 99% code coverage. All must-have requirements and 4 of 7 should-haves were delivered.", tags: ["Architecture", "Teamwork", "DevOps", "C#", "Blazor", "Databases", "UX"] },
        items: [
          { title: "Object-Oriented Programming", text: "OO design and programming.", tags: ["Programming"] },
          { title: "Systems Development", text: "Modelling a system before building it: event tables, state diagrams for behaviour, class diagrams, and architectural design with criteria, components and processes.", tags: ["Architecture"] },
          { title: "Design and Evaluation of User Interfaces", text: "Usability and how to test it, evaluation methods, envisionment and physical design, and how memory, attention and perception shape interface design.", tags: ["UX"] }
        ]
      },
      {
        title: "Semester 4",
        lead: { title: "P4: Design, Definition and Implementation of Programming Languages", subtitle: "Cagala, a card game language", text: "Designed and implemented Cagala, a domain-specific language for small turn-based card games. The question: how can a highly readable and writable language for easy card game development be designed and implemented? The compiler is written in Java with JFlex (scanner) and CUP (LALR(1) parser), builds an abstract syntax tree, checks scopes and types with the visitor pattern, and generates Java code. A game of War was written in Cagala to test it. 5 students, 16 sprints.", tags: ["Language theory", "Games", "Java", "Teamwork"] },
        items: [
          { title: "Syntax and Semantics", text: "Formal languages: finite automata (NFA to DFA), regular expressions, pumping lemmas, context-free grammars and Chomsky normal form, and small-step operational semantics.", tags: ["Language theory"] },
          { title: "Computer Architecture and Operating Systems", text: "How programs run on hardware: integer representation, the binary representation of programs, instruction-level parallelism and compiler optimisations.", tags: ["Systems"] },
          { title: "Languages and Compilers", text: "Building a compiler: lexical analysis, top-down and bottom-up parsing, context-free grammars, scopes and symbol tables, run-time organisation, heap allocation and garbage collection, and code generation.", tags: ["Language theory"] }
        ]
      },
      {
        title: "Semester 5",
        lead: { title: "P5: Experimental data analysis and machine learning", subtitle: "Synthetic data generation with GANs (car images)", text: "A six-student project on generating synthetic data with generative adversarial networks, using a public dataset of car pictures. Compared a plain GAN, a DCGAN, a conditional DCGAN and an Unrolled GAN, tested batch size and learning rate, and ran feature and colour experiments. Evaluated with FID, Inception Score and visual inspection. Implemented in Python with PyTorch. The feature experiment produced good images of under-represented labels.", tags: ["Machine learning", "Python", "Teamwork"] },
        items: [
          { title: "Agile Software Engineering", text: "Scrum and XP, risk management, requirements elicitation with user story mapping and personas, testing and review, configuration management and DevOps.", tags: ["Agile", "Architecture"] },
          { title: "Machine Intelligence", text: "Problem solving as search, Bayesian networks (variable elimination) and clustering.", tags: ["Machine learning"] },
          { title: "Database Systems", text: "ER modelling, normalisation (3NF, lossless decomposition), SQL, physical design and query optimisation, two-phase locking, ACID transactions and log-based recovery.", tags: ["SQL", "Databases"] }
        ]
      },
      {
        title: "Semester 6",
        lead: { title: "P6: Invariance in neural networks", text: "A four-student project on making image classifiers cope with rotated inputs. Tried polar-coordinate and cylinder representations, shuffling of feature maps, and sphere and Möbius-strip ideas, as custom layers on VGG-style networks in PyTorch, trained on MNIST and CIFAR. Written up as a short research article.", tags: ["Machine learning", "Python", "Research"] },
        items: [
          { title: "Algorithms and Satisfiability", text: "Greedy algorithms, all-pairs shortest paths with dynamic programming, external-memory and multithreaded algorithms, amortised analysis, and SAT solving (DPLL, clause learning, binary decision diagrams) with Z3 mini-projects.", tags: ["Algorithms"] },
          { title: "Modeling and Verification", text: "Modelling reactive systems with CCS and timed automata, comparing them with bisimulation, and checking properties with Hennessy-Milner logic. Mini-projects applied this to concrete models.", tags: ["Formal methods"] },
          { title: "Computability and Complexity", text: "What can and cannot be computed: deterministic and non-deterministic Turing machines, recognisable and decidable languages, reductions, and undecidable problems such as the halting problem.", tags: ["Theory", "Algorithms"] }
        ]
      }
    ],
    visualsHeading: "AI labs",
    visualTabs: true,
    visuals: [
      { title: "Neural network lab: from pixels to labels", kind: "neuralnet", size: "full" },
      { title: "Pictures as numbers, and a tiny GAN", kind: "imagelab", size: "full" },
      { title: "Text as numbers, and a tiny next-word model", kind: "textlab", size: "full" }
    ]
  },

  master: {
    layout: "semesters",
    intro: "MSc in Computer Science, IT University of Copenhagen (ITU), Autumn 2024 to January 2027. Thesis completed June 2026. Courses are grouped by semester for readability; in practice some were taken over the summer or spread out.",
    groups: [
      {
        title: "Semester 1",
        items: [
          { title: "Advanced Programming", about: "Functional programming in Scala.", text: "Functional programming in Scala: algebraic data types, Option, lazy lists, the state monad, property-based testing, parser combinators, monads and monoids, and probabilistic programming. Weekly exercise sets, and a mini-project implementing tabular Q-learning (reinforcement learning) purely functionally, with property-based tests and a Cliff Walking agent.", tags: ["Language theory", "Algorithms", "Scala", "Machine learning"] },
          { title: "Practical Concurrent and Parallel Programming", about: "Correct and efficient concurrent software, mainly in Java.", text: "Threads, locks and shared memory in Java: the Java Memory Model, atomicity, safety, liveness and deadlock, lock-free data structures with compare-and-swap, parallel streams and measuring performance. Weekly exercises, and exam programs such as a bounded buffer, a concurrent integer set and lock-free structures.", tags: ["Concurrency", "Java"] },
          { title: "Introduction to Machine Learning", about: "The mathematics behind regression, classification and clustering.", text: "Regression and overfitting, data preprocessing, PCA and clustering (K-means, mean-shift, agglomerative) in Python. Mandatory assignments: a regression model estimating gaze direction from images, and PCA for shape generation.", tags: ["Machine learning", "Python"] },
          { title: "Algorithm Design", about: "Solving hard problems with greedy, dynamic programming and flow techniques.", text: "Designing efficient algorithms: divide and conquer, dynamic programming and greedy interval scheduling, solved as C# programs for weekly problem sets (for example closest points, knapsack and interval scheduling).", tags: ["Algorithms", "Theory", "C#"] }
        ]
      },
      {
        title: "Semester 2",
        items: [
          { title: "DevOps, Software Evolution and Software Maintenance", about: "Taking over and maintaining a live system.", text: "Group project ITU-MiniTwit: a microblogging app in Ruby with PostgreSQL, run like a real service. Infrastructure as code with Terraform on a cloud provider, Docker Compose and Docker Swarm with rolling updates, GitHub Actions CI/CD with linting, dependency audits and static analysis (SonarQube, CodeQL), and monitoring with Prometheus, Grafana and Loki, with alerts.", tags: ["Docker", "CI/CD", "Terraform", "Security"] },
          { title: "How to Make (Almost) Everything", about: "Designing and building physical prototypes.", text: "Hands-on digital fabrication: circuits in Fritzing (voltage divider, H-bridge), 3D models in Autodesk Fusion, 3D printing prepared in PrusaSlicer, and a final remote-controlled ESP32 car with a Bluetooth gamepad, a DC motor on an H-bridge, a steering servo and a buzzer melody.", tags: ["Hardware", "Arduino", "Autodesk Fusion", "PrusaSlicer"] },
          { title: "Internet of Things", about: "Designing end-to-end IoT systems.", text: "Embedded devices, LoRa and low-power networks, sensors, energy, security and data analytics. Arduino sketches in the exercises, and an individual exam report designing a wildlife and vehicle tracking platform: an ESP32 node with GPS and sensors sending over LoRaWAN, with AES-128 encryption and low-power operation.", tags: ["IoT", "Embedded", "Arduino"] },
          { title: "Software Architecture", about: "Designing and recovering software architecture.", text: "Group prototype of a SmartFridge system in C# using the MVC and publish/subscribe styles, with tactics for reliability and maintainability. Individual report reconstructing the architecture of an existing project with nDepend and Structurizr dependency graphs and context diagrams.", tags: ["Architecture", "C#"] }
        ]
      },
      {
        title: "Semester 3",
        lead: { title: "Research project: Formalizing Thread Safety in C#", subtitle: "A Comparative Adaptation of the Java Memory Model", text: "Written with a fellow student. Java has a formal memory model for reasoning about thread safety, while .NET specifies its model only through low-level rules in the ECMA-335 standard. The paper maps the Java Memory Model's ordering and visibility relations (program order, happens-before, data races) onto C# synchronisation primitives such as lock, volatile, Interlocked and memory barriers. It identifies a difference in how volatile works in Java and C#, introduces a \u201csynthetic volatile read\u201d using a full memory fence to close it, and proposes a definition of thread safety in C# that allows Java-style reasoning.", link: { label: "Read the report (PDF)", url: "reports/research-project-formalizing-thread-safety.pdf" }, tags: ["Research", "Concurrency", "Formal methods", "C#"] },
        items: [
          { title: "Making Games", about: "Making a game in an interdisciplinary team.", text: "Semester team project: a 2D side-scrolling platformer in Godot where a revolver cylinder holds different bullet types, with double jump, momentum movement and several enemy types. Role: programmer. Wrote the revolver loadout, firing and reload system with cooldowns and a reload display, and set up GitHub branching and GitHub Actions CI/CD. Also wrote a personal technical report.", tags: ["Games", "Teamwork", "Godot", "CI/CD"] },
          { title: "Data in the Wild: Wrangling and Visualising Data", about: "Collecting, cleaning and visualising real-world data.", text: "Group report asking whether Netflix and Amazon Prime Video in the US show 'enshittification' patterns in prices, content availability and value for consumers, 2022 to 2026. Combined scraped price data, IMDb ratings and Google Play reviews. Reviews were annotated by topic and sentiment with a codebook and LLMs, validated against human labels, and everything was cleaned and analysed in Python.", tags: ["Data", "Python", "AI"] },
          { title: "Teaching assistant: Practical Concurrent and Parallel Programming", text: "Ran weekly exercise sessions for six student groups (18 students), gave structured oral feedback on the weekly assignments, and assessed the bi-weekly mandatory assignments with written feedback explaining concurrency concepts such as data races and locks.", tags: ["Teaching", "Concurrency"] }
        ]
      },
      {
        title: "Semester 4",
        lead: { title: "Master's thesis: Thread Safety in C#", subtitle: "An Analysis of Class Level Thread Safety", text: "Written with a fellow student. C# has no clear, checkable guidance for designing thread-safe classes. The thesis adapts three class-level properties (encapsulation, safe publication and correct synchronization) to the C# memory model and turns them into rules in a Roslyn-based static analyzer. On eight classes from .NET's concurrent collections it reached about 51% precision, with false positives mostly from non-lexical locking and path-insensitive analysis. On ten classes from six open-source projects it reached about 83% precision, with perfect precision on six of the ten classes and real race conditions found. Analysis added less than 10 seconds, so it fits CI and IDE feedback. Low-level lock-free code needs data-flow and path-sensitive analysis.", link: { label: "Read the thesis (PDF)", url: "reports/master-thesis-thread-safety-csharp.pdf" }, tags: ["Concurrency", "Research", "Static analysis"] },
        items: [
          { title: "Tutor at ITU study start (Autumn 2026)", text: "Trained as a tutor and buddy to welcome new students: inclusive communities, planning activities and hosting events.", tags: ["Teaching", "Leadership"] }
        ]
      },
      {
        title: "Personal projects",
        items: [
          {
            title: "Santa Catcher",
            text: "A small Christmas party mobile game in JavaScript and HTML.",
            tags: ["Games", "JavaScript"],
            link: { label: "Code on GitHub", url: "https://github.com/DVH-H/santa-catcher" },
            live: { label: "Play it live", url: "https://dvh-h.github.io/santa-catcher/" }
          },
          {
            title: "Shortest Path Shopping",
            text: "Pick a saved map list of shops and get the shortest walking route through all of them. No backend: exact Held-Karp dynamic programming for up to 13 stops, nearest-neighbour with 2-opt above that, walking times from OSRM, shown on a Leaflet map.",
            tags: ["Algorithms", "JavaScript", "Python"],
            link: { label: "Code on GitHub", url: "https://github.com/DVH-H/ShortestPathShopping" },
            live: { label: "Live site", url: "https://dvh-h.github.io/ShortestPathShopping/" }
          }
        ]
      }
    ],
    visuals: [
      { title: "Thesis lab: thread safety and scheduling", kind: "threadlab", size: "full" }
    ]
  },

  personal: {
    intro: "Beyond the code: volunteer work, earlier jobs, languages and interests.",
    layout: "semesters",
    groups: [
      {
        title: "Before software",
        open: true,
        items: [
          { title: "Warehouse worker, AB Catering", text: "Several years in a catering warehouse alongside school, before starting in IT.", tags: ["Teamwork"] },
          { title: "Pedagogical assistant and caretaker", text: "Half a year at a daycare.", tags: ["Teamwork"] },
          { title: "Summer camp leader, 2012 to 2019", text: "Led and mentored groups of 6 to 8 children and teenagers across various camps. Planned activities, entertainment programs and events, and helped with camp logistics, coordination and group management.", tags: ["Leadership", "Teamwork"] }
        ]
      },
      {
        title: "How I work",
        open: true,
        items: [
          { title: "Curious and fast learner", text: "Enjoys acquiring new knowledge and deepening technical understanding.", tags: ["Learning"] },
          { title: "Open-minded problem-solver", text: "Approaches challenges with flexibility and analytical thinking.", tags: ["Learning"] },
          { title: "Responsible and proactive", text: "Naturally takes initiative and ownership when needed.", tags: ["Leadership"] },
          { title: "Team-oriented", text: "Comfortable stepping into leadership roles or supporting others as needed.", tags: ["Teamwork", "Leadership"] }
        ]
      },
      {
        title: "Languages",
        open: true,
        items: [
          { title: "Spoken languages", text: "Danish: native. English: professional proficiency, spoken and written.", tags: ["Spoken languages"] },
          { title: "Strongest: C# and the work tech stack", text: "C# and .NET are where I am deepest, together with the tools around them at work: SQL, time-series databases, Docker, Kubernetes and CI/CD.", tags: ["C#", "Programming"] },
          { title: "Others from studies and hobbies", text: "Java, Python, JavaScript, HTML/CSS, Bootstrap, PHP, C and Godot/GDScript. Met through courses, group projects and personal projects, so I know them, but I am less deep in them than in C#.", tags: ["Java", "Python", "JavaScript", "Scala", "Godot", "Programming"] },
          { title: "Working with AI", text: "AI tools let me be productive in languages and frameworks I have not studied. For example, I built a game in Godot and the JavaScript and Python pages on the Master tab with AI as a partner. I still read, test and own the result.", tags: ["AI", "Programming", "Godot", "JavaScript", "Python"] }
        ]
      },
      {
        title: "Interests",
        open: true,
        items: [
          { title: "Weightlifting", text: "Strength training.", tags: ["Sport"] },
          { title: "Climbing", text: "Climbing.", tags: ["Sport"] },
          { title: "Skiing", text: "Skiing.", tags: ["Sport", "Outdoors"] },
          { title: "Camping", text: "Camping.", tags: ["Outdoors"] },
          { title: "Gaming", text: "Gaming, and building small games, such as Santa Catcher on the Master tab.", tags: ["Games"] }
        ]
      },
      {
        title: "Say hello",
        open: true,
        items: [
          { title: "Coffee?", text: "I am better in person than on paper. If I sound interesting, invite me for a coffee.", link: { label: "Message me on LinkedIn", url: "https://www.linkedin.com/in/dvh-h/" }, tags: [] }
        ]
      }
    ]
  },

  work: {
    intro: "Software developer in the energy sector, 2021 to present. Described in general terms; no employer-internal details.",
    groups: [
      {
        title: "Roles",
        items: [
          { title: "Nov 2021 to Jul 2022: Student assistant", text: "Joined the team part-time alongside the bachelor's degree and started building backend services.", tags: ["Backend"] },
          { title: "Aug 2022 to Dec 2023: Full-time developer", text: "Full-time after graduating. Lead developer on several microservices, central in building and refining the service platform and backend infrastructure, and active in architectural decisions, including challenging legacy structures. Worked across integrations with SCADA systems, GIS, a workflow platform over SOAP, GraphQL and OpenAPI services, SQL and time-series databases and Grafana.", tags: ["Backend", "Architecture", "SCADA", "APIs", "C#"] },
          { title: "Jan to Aug 2024: Product owner and developer", text: "Owned the backlog, priorities and stakeholder questions while still writing code, so the role was split between product ownership and a full load of development tasks.", tags: ["Agile", "Leadership", "Backend"] },
          { title: "Sep 2024 to Jul 2025: Part-time developer", text: "Continued as a developer alongside the MSc.", tags: ["Backend", "Leadership"] },
          { title: "Aug 2025 to present: Student assistant developer", text: "Reduced hours to try out being a teaching assistant, while continuing as a developer.", tags: ["Backend"] }
        ]
      },
      {
        title: "Beyond the code",
        items: [
          { title: "Company representative at IT Days (Aalborg and Aarhus)", text: "Represented the company at career events, talking with new graduates and presenting the firm and what we do.", tags: ["Communication", "Leadership"] }
        ]
      },
      {
        title: "Skills in practice",
        items: [
          { title: "SQL and relational databases", visual: { kind: "erd", title: "Data model (example)" }, text: "Data-access layers in C# with explicit queries, bulk loading with staging tables, upserts and versioned schema migrations tested against a real database.", tags: ["SQL", "Databases"] },
          { title: "Time-series data", visual: { kind: "timeseries", title: "Time-series demo" }, text: "Ingestion of prices and metering readings into time-partitioned tables, idempotent upserts, UTC handling and data-freshness monitoring. Started with InfluxDB (Flux) and Grafana for live signal data, and later moved to TimescaleDB on PostgreSQL.", tags: ["Time series", "Databases", "InfluxDB", "TimescaleDB"] },
          { title: "Kubernetes", text: "Deployments, scheduled jobs, ingress, Helm, certificates, resource limits and secrets from a key vault, on a managed cloud cluster and on-premises.", tags: ["Kubernetes"] },
          { title: "Docker", text: "Multi-stage builds for .NET services and Compose for local development.", tags: ["Docker"] },
          { title: "CI/CD and cloud", text: "Infrastructure as code with Terraform, reusable GitHub Actions workflows and environment promotion.", tags: ["CI/CD", "Terraform", "Docker"] },
          { title: "APIs", visual: { kind: "apidemo", title: "API documentation demo" }, text: "Versioned REST APIs with OpenAPI documentation, a gateway in front of services and resilient outbound calls. Also integrations with other systems, including a GIS platform and GraphQL services.", tags: ["APIs", "GIS"] },
          { title: "Authentication and authorisation", text: "OAuth2 with JWT bearer tokens, role checks and a shared permission package used across services.", tags: ["APIs", "Security"] },
          { title: "Architecture", visual: { kind: "architecture", title: "System architecture" }, text: "Layered API and worker services, dependency injection, shared internal packages and architecture diagrams.", tags: ["Architecture"] },
          { title: "Frontend with Blazor and Syncfusion", text: "Some frontend work next to the backend: user interfaces in Blazor built with Syncfusion components.", tags: ["Frontend", "Blazor", "Syncfusion", "C#"] },
          { title: "SCADA integration", text: "Collected live operational data from SCADA systems through vendor interfaces into one common model, and carried control commands the other way with permission checks.", tags: ["SCADA", "Time series", "APIs"] }
        ]
      }
    ]
  }
};

const panel = document.getElementById("panel");
const tabButtons = document.querySelectorAll(".tabs button");
const visualsHost = document.getElementById("visuals");

const visualBuilders = {
  apidemo: createApiDemo,
  architecture: createArchitectureDiagram,
  erd: createErdDiagram,
  timeseries: createTimeSeriesDemo,
  threadlab: createThreadLab,
  neuralnet: createNeuralNetLab,
  imagelab: createImageLab,
  textlab: createTextLab
};
let goToCard = null;

let currentTab = "work";
let currentVisualIndex = 0;
let activeTag = null;
let previousTab = "work";
const tabLabels = { work: "Work", master: "Master", bachelor: "Bachelor", personal: "Personal" };
let currentIndex = 0;

const swipeDistanceInPixels = 50;

function renderLinks() {
  const container = document.getElementById("links");
  for (const profileLink of profileLinks) {
    const anchor = document.createElement("a");
    anchor.href = profileLink.url;
    anchor.textContent = profileLink.label;
    container.appendChild(anchor);
  }
}

function tagIsParent(tagName) {
  return tagTree[tagName] !== undefined;
}

// The parent group a tag belongs to (a parent tag is its own group), or null.
function parentOfTag(tagName) {
  if (tagIsParent(tagName)) {
    return tagName;
  }
  for (const parentName of Object.keys(tagTree)) {
    if (tagTree[parentName].includes(tagName)) {
      return parentName;
    }
  }
  return null;
}

// Does a card with these tags match the chosen filter (a child tag, or a parent with any of its children)?
function tagsMatchFilter(cardTags, filterTag) {
  if (filterTag === null) {
    return true;
  }
  if (cardTags.includes(filterTag)) {
    return true;
  }
  if (tagIsParent(filterTag)) {
    for (const childTag of tagTree[filterTag]) {
      if (cardTags.includes(childTag)) {
        return true;
      }
    }
  }
  return false;
}

// Rows of tag buttons: the parent groups, and under the chosen group its child tags.
function createTagBrowser() {
  const browser = document.createElement("div");
  browser.className = "tag-browser";
  const selectedParent = currentTab === "tag" && activeTag !== null ? parentOfTag(activeTag) : null;

  const parentRow = document.createElement("div");
  parentRow.className = "tag-row";
  const parentLabel = document.createElement("span");
  parentLabel.className = "tag-row-label";
  parentLabel.textContent = "Find everything about:";
  parentRow.appendChild(parentLabel);
  for (const parentName of Object.keys(tagTree)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tag" + (parentName === selectedParent ? " on" : "");
    button.textContent = parentName;
    button.title = "Collect every card about " + parentName + " in a new tab";
    button.addEventListener("click", function () {
      openTagView(parentName);
    });
    parentRow.appendChild(button);
  }
  browser.appendChild(parentRow);

  if (selectedParent !== null) {
    const childRow = document.createElement("div");
    childRow.className = "tag-row";
    const childLabel = document.createElement("span");
    childLabel.className = "tag-row-label";
    childLabel.textContent = selectedParent + ":";
    childRow.appendChild(childLabel);
    for (const childTag of tagTree[selectedParent]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tag" + (childTag === activeTag ? " on" : "");
      button.textContent = childTag;
      button.title = "Collect every card tagged " + childTag + " in a new tab";
      button.addEventListener("click", function () {
        openTagView(childTag === activeTag ? selectedParent : childTag);
      });
      childRow.appendChild(button);
    }
    browser.appendChild(childRow);
  }
  return browser;
}

function createTagButton(tagName) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "tag" + (tagName === activeTag ? " on" : "");
  button.textContent = tagName;
  button.title = "Collect every card tagged " + tagName + " in a new tab";
  button.addEventListener("click", function () {
    openTagView(tagName);
  });
  return button;
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "card";

  const heading = document.createElement("h3");
  heading.textContent = item.title;
  card.appendChild(heading);

  if (item.subtitle) {
    const subtitle = document.createElement("p");
    subtitle.className = "card-subtitle";
    subtitle.textContent = item.subtitle;
    card.appendChild(subtitle);
  }

  if (item.about) {
    const about = document.createElement("p");
    about.className = "card-about";
    about.textContent = item.about;
    card.appendChild(about);
  }

  const paragraph = document.createElement("p");
  paragraph.textContent = item.text;
  card.appendChild(paragraph);

  const linkList = [item.link, item.live];
  for (const linkInfo of linkList) {
    if (!linkInfo) {
      continue;
    }
    const anchor = document.createElement("a");
    anchor.href = linkInfo.url;
    anchor.textContent = linkInfo.label;
    anchor.rel = "noopener";
    anchor.style.marginRight = "14px";
    paragraph.appendChild(document.createElement("br"));
    paragraph.appendChild(anchor);
  }

  const tagRow = document.createElement("div");
  tagRow.className = "tags";
  for (const tagName of item.tags) {
    tagRow.appendChild(createTagButton(tagName));
  }
  card.appendChild(tagRow);
  return card;
}

// Flattens the groups of a tab into one list of cards.
function buildDeck(tabContent) {
  const deck = [];
  for (const group of tabContent.groups) {
    for (const item of group.items) {
      deck.push({ kind: "item", groupTitle: group.title, title: item.title, item: item });
    }
  }
  return deck;
}

// Labs shown one at a time, chosen with a row of pill buttons, under their own heading.
function renderTabbedVisuals(tabContent) {
  const section = document.createElement("section");
  section.className = "visual visual-full";
  const heading = document.createElement("h2");
  heading.className = "group";
  heading.textContent = tabContent.visualsHeading;
  section.appendChild(heading);

  const bar = document.createElement("div");
  bar.className = "subtabs";
  for (let visualIndex = 0; visualIndex < tabContent.visuals.length; visualIndex++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = tabContent.visuals[visualIndex].title;
    button.setAttribute("aria-pressed", visualIndex === currentVisualIndex ? "true" : "false");
    button.addEventListener("click", function () {
      currentVisualIndex = visualIndex;
      renderVisuals(tabContent);
    });
    bar.appendChild(button);
  }
  section.appendChild(bar);
  section.appendChild(visualBuilders[tabContent.visuals[currentVisualIndex].kind]());
  visualsHost.appendChild(section);
}

// Diagrams and demos sit below the cards, on the Work tab only. Half-width ones share a row.
function renderVisuals(tabContent) {
  visualsHost.innerHTML = "";
  if (!tabContent.visuals) {
    return;
  }
  if (tabContent.visualTabs === true) {
    renderTabbedVisuals(tabContent);
    return;
  }
  let halfGrid = null;
  for (const visual of tabContent.visuals) {
    const section = document.createElement("section");
    section.className = "visual";
    const heading = document.createElement("h2");
    heading.className = "group";
    heading.textContent = visual.title;
    section.appendChild(heading);
    section.appendChild(visualBuilders[visual.kind]());
    if (visual.size === "half") {
      if (halfGrid === null) {
        halfGrid = document.createElement("div");
        halfGrid.className = "visual-grid";
        visualsHost.appendChild(halfGrid);
      }
      halfGrid.appendChild(section);
    } else {
      section.classList.add("visual-full");
      visualsHost.appendChild(section);
    }
  }
}

// Semester layout: one dropdown per semester, project card first, then the course cards.
function renderSemesters(tabContent) {
  let shownGroups = 0;
  for (const group of tabContent.groups) {
    const matchingItems = group.items;
    const leadMatches = group.lead !== undefined;
    if (matchingItems.length === 0 && !leadMatches) {
      continue;
    }
    shownGroups++;

    const details = document.createElement("details");
    details.className = "semester";
    details.open = group.open === true;
    const summary = document.createElement("summary");
    const summaryTitle = document.createElement("span");
    summaryTitle.className = "semester-name";
    summaryTitle.textContent = group.title;
    summary.appendChild(summaryTitle);
    if (group.lead !== undefined) {
      const summaryProject = document.createElement("span");
      summaryProject.className = "semester-project";
      summaryProject.textContent = group.lead.subtitle ? group.lead.title + " \u2013 " + group.lead.subtitle : group.lead.title;
      summary.appendChild(summaryProject);
    }
    details.appendChild(summary);

    if (leadMatches) {
      const leadCard = createCard(group.lead);
      leadCard.classList.add("semester-lead");
      details.appendChild(leadCard);
    }
    const courseGrid = document.createElement("div");
    courseGrid.className = "semester-grid";
    for (const item of matchingItems) {
      courseGrid.appendChild(createCard(item));
    }
    details.appendChild(courseGrid);
    panel.appendChild(details);
  }
  if (shownGroups === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Nothing here matches that tag.";
    panel.appendChild(emptyMessage);
  }
}

// Marks the selected tab and shows the Tag tab only while a tag is chosen.
function updateTabButtons() {
  for (const button of tabButtons) {
    if (button.dataset.tab === "tag") {
      button.hidden = activeTag === null;
      button.textContent = activeTag === null ? "" : "Tag: " + activeTag;
    }
    const isSelected = button.dataset.tab === currentTab;
    button.setAttribute("aria-selected", isSelected ? "true" : "false");
    button.tabIndex = isSelected ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", "tab-" + currentTab);
}

// The Tag tab: every card from every tab that carries the chosen tag (or, for a group, any tag in it).
function renderTagView() {
  visualsHost.innerHTML = "";
  const matchesByTab = [];
  let totalCount = 0;
  for (const tabName of Object.keys(tabLabels)) {
    const matches = [];
    for (const group of content[tabName].groups) {
      const cards = [];
      if (group.lead !== undefined) {
        cards.push(group.lead);
      }
      for (const item of group.items) {
        cards.push(item);
      }
      for (const card of cards) {
        if (tagsMatchFilter(card.tags, activeTag)) {
          matches.push({ groupTitle: group.title, item: card });
        }
      }
    }
    totalCount += matches.length;
    matchesByTab.push({ tabName: tabName, matches: matches });
  }

  const intro = document.createElement("p");
  intro.className = "intro";
  intro.textContent = "Everything on this page about \u201c" + activeTag + "\u201d, collected from all tabs (" + totalCount + (totalCount === 1 ? " card" : " cards") + ").";
  panel.appendChild(intro);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "nav";
  closeButton.textContent = "Close this tag tab";
  closeButton.addEventListener("click", closeTagView);
  panel.appendChild(closeButton);
  panel.appendChild(createTagBrowser());

  if (totalCount === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Nothing is tagged with that yet.";
    panel.appendChild(emptyMessage);
    return;
  }
  for (const entry of matchesByTab) {
    if (entry.matches.length === 0) {
      continue;
    }
    const heading = document.createElement("h2");
    heading.className = "group";
    heading.textContent = tabLabels[entry.tabName] + " (" + entry.matches.length + ")";
    panel.appendChild(heading);
    for (const match of entry.matches) {
      const origin = document.createElement("div");
      origin.className = "card-origin";
      origin.textContent = tabLabels[entry.tabName] + " \u00b7 " + match.groupTitle;
      panel.appendChild(origin);
      panel.appendChild(createCard(match.item));
    }
  }
}

function openTagView(tagName) {
  if (currentTab !== "tag") {
    previousTab = currentTab;
  }
  activeTag = tagName;
  setTab("tag");
  document.querySelector(".tabs").scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeTagView() {
  activeTag = null;
  setTab(previousTab);
}

function render() {
  panel.innerHTML = "";
  goToCard = null;
  updateTabButtons();
  if (currentTab === "tag") {
    renderTagView();
    return;
  }
  const tabContent = content[currentTab];
  const deck = buildDeck(tabContent);
  renderVisuals(tabContent);

  const intro = document.createElement("p");
  intro.className = "intro";
  intro.textContent = tabContent.intro;
  panel.appendChild(intro);
  panel.appendChild(createTagBrowser());

  if (tabContent.layout === "semesters") {
    renderSemesters(tabContent);
    return;
  }

  if (deck.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Nothing here matches that tag.";
    panel.appendChild(emptyMessage);
    return;
  }
  if (currentIndex > deck.length - 1) {
    currentIndex = deck.length - 1;
  }

  // Index of all cards, grouped, for quick jumping
  const indexDetails = document.createElement("details");
  indexDetails.className = "toc";
  indexDetails.open = true;
  const indexSummary = document.createElement("summary");
  indexSummary.textContent = "All " + deck.length + " cards";
  indexDetails.appendChild(indexSummary);

  const indexButtons = [];
  let lastGroupTitle = null;
  for (let position = 0; position < deck.length; position++) {
    const entry = deck[position];
    if (entry.groupTitle !== lastGroupTitle) {
      const groupLabel = document.createElement("div");
      groupLabel.className = "toc-group";
      groupLabel.textContent = entry.groupTitle;
      indexDetails.appendChild(groupLabel);
      lastGroupTitle = entry.groupTitle;
    }
    const indexButton = document.createElement("button");
    indexButton.type = "button";
    indexButton.className = "toc-item";
    indexButton.textContent = (position + 1) + ". " + entry.title;
    indexButton.addEventListener("click", function () {
      showCard(position);
    });
    indexDetails.appendChild(indexButton);
    indexButtons.push(indexButton);
  }
  const deckLayout = document.createElement("div");
  deckLayout.className = "deck-layout";
  const cardColumn = document.createElement("div");
  cardColumn.className = "card-column";
  deckLayout.appendChild(indexDetails);
  deckLayout.appendChild(cardColumn);
  panel.appendChild(deckLayout);
  const cardVisualHost = document.createElement("div");
  cardVisualHost.className = "card-visual";

  // Deck controls: previous, count, next
  const deckBar = document.createElement("div");
  deckBar.className = "deck-bar";
  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "nav";
  previousButton.textContent = "\u2039 Previous";
  const countLabel = document.createElement("span");
  countLabel.className = "count";
  countLabel.setAttribute("aria-live", "polite");
  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "nav";
  nextButton.textContent = "Next \u203A";
  deckBar.appendChild(previousButton);
  deckBar.appendChild(countLabel);
  deckBar.appendChild(nextButton);
  cardColumn.appendChild(deckBar);

  const cardArea = document.createElement("div");
  cardArea.className = "card-area";
  cardArea.setAttribute("aria-label", "Cards");
  cardColumn.appendChild(cardArea);
  cardColumn.appendChild(cardVisualHost);

  function showCard(position) {
    if (position < 0 || position > deck.length - 1) {
      return;
    }
    currentIndex = position;
    const entry = deck[position];

    cardArea.innerHTML = "";
    const groupBadge = document.createElement("div");
    groupBadge.className = "group-badge";
    groupBadge.textContent = entry.groupTitle;
    cardArea.appendChild(groupBadge);

    const cardElement = createCard(entry.item);
    cardElement.classList.add("card-enter");
    cardArea.appendChild(cardElement);

    cardVisualHost.innerHTML = "";
    if (entry.item.visual) {
      const visualHeading = document.createElement("h2");
      visualHeading.className = "group";
      visualHeading.textContent = entry.item.visual.title;
      cardVisualHost.appendChild(visualHeading);
      cardVisualHost.appendChild(visualBuilders[entry.item.visual.kind]());
    }

    countLabel.textContent = (position + 1) + " / " + deck.length;
    previousButton.disabled = position === 0;
    nextButton.disabled = position === deck.length - 1;
    for (let buttonPosition = 0; buttonPosition < indexButtons.length; buttonPosition++) {
      const isCurrent = buttonPosition === position;
      indexButtons[buttonPosition].classList.toggle("current", isCurrent);
      if (isCurrent) {
        indexButtons[buttonPosition].setAttribute("aria-current", "true");
      } else {
        indexButtons[buttonPosition].removeAttribute("aria-current");
      }
    }
  }

  previousButton.addEventListener("click", function () {
    showCard(currentIndex - 1);
  });
  nextButton.addEventListener("click", function () {
    showCard(currentIndex + 1);
  });

  goToCard = showCard;

  let swipeStartX = 0;
  let swipeStartY = 0;
  cardArea.addEventListener("pointerdown", function (event) {
    swipeStartX = event.clientX;
    swipeStartY = event.clientY;
  });
  cardArea.addEventListener("pointerup", function (event) {
    const deltaX = event.clientX - swipeStartX;
    const deltaY = event.clientY - swipeStartY;
    const isHorizontalSwipe = Math.abs(deltaX) > swipeDistanceInPixels && Math.abs(deltaX) > Math.abs(deltaY) * 1.5;
    if (!isHorizontalSwipe) {
      return;
    }
    if (deltaX < 0) {
      showCard(currentIndex + 1);
    } else {
      showCard(currentIndex - 1);
    }
  });

  showCard(currentIndex);
}

// Clicking a bar in the timeline opens the matching tab (and card), then scrolls down to it.
function openFromTimeline(tabName, cardIndex, semesterTitle) {
  setTab(tabName);
  if (semesterTitle !== undefined) {
    const semesterBoxes = document.querySelectorAll("details.semester");
    for (const semesterBox of semesterBoxes) {
      const nameLabel = semesterBox.querySelector(".semester-name");
      if (nameLabel !== null && nameLabel.textContent === semesterTitle) {
        semesterBox.open = true;
        semesterBox.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
  }
  if (cardIndex !== null && goToCard !== null) {
    goToCard(cardIndex);
  }
  const tabBar = document.querySelector(".tabs");
  tabBar.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setTab(tabName) {
  currentTab = tabName;
  currentVisualIndex = 0;
  currentIndex = 0;
  history.replaceState(null, "", "#" + tabName);
  render();
}

for (const button of tabButtons) {
  button.addEventListener("click", function () {
    setTab(button.dataset.tab);
  });
}

// Left and right arrow keys move through the cards from anywhere on the page.
document.addEventListener("keydown", function (event) {
  if (goToCard === null || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return;
  }
  const targetTag = event.target.tagName;
  if (targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT") {
    return;
  }
  if (event.key === "ArrowLeft") {
    goToCard(currentIndex - 1);
    event.preventDefault();
  } else if (event.key === "ArrowRight") {
    goToCard(currentIndex + 1);
    event.preventDefault();
  }
});

const startTab = location.hash.replace("#", "");
if (content[startTab]) {
  currentTab = startTab;
}
renderLinks();
document.getElementById("timelineHost").appendChild(createTimeline());
render();
