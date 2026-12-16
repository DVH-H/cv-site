// Content for the three tabs. Edit here; the page renders it.
// Items marked "check" in the hand-off notes still need to be confirmed by the owner.
const profileLinks = [
  { label: "GitHub", url: "https://github.com/DVH-H" }
];

// Parent tags and the tags under them. Picking a parent shows every card that has the parent or any child tag.
const tagTree = {
  "Languages": ["C#", "Java", "Python", "Scala", "JavaScript", "Programming"],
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
        lead: { title: "P1: A program that solves a problem", text: "First group project, with problem analysis and formulation.", tags: ["Teamwork"] },
        items: [
          { title: "Imperative Programming", text: "First semester programming foundations.", tags: ["Programming"] },
          { title: "The Theoretical Foundations of Computer Science", text: "Core theory of computation and discrete structures.", tags: ["Theory"] }
        ]
      },
      {
        title: "Semester 2",
        lead: { title: "P2: A larger program developed by a group", text: "Group software project.", tags: ["Teamwork"] },
        items: [
          { title: "Algorithms and Data Structures", text: "Core algorithms, data structures and analysis.", tags: ["Algorithms"] },
          { title: "Internetworking and Web-Programming", text: "Networking and web development.", tags: ["Web"] },
          { title: "Probability Theory and Linear Algebra", text: "Mathematical foundations.", tags: ["Theory"] }
        ]
      },
      {
        title: "Semester 3",
        lead: { title: "P3: The Aalborg Cable Park System", text: "A booking and member management system built as a well-structured application.", tags: ["Architecture", "Teamwork", "DevOps"] },
        items: [
          { title: "Object-Oriented Programming", text: "OO design and programming.", tags: ["Programming"] },
          { title: "Systems Development", text: "Methods for developing software systems.", tags: ["Architecture"] },
          { title: "Design and Evaluation of User Interfaces", text: "Designing and testing usable interfaces.", tags: ["UX"] }
        ]
      },
      {
        title: "Semester 4",
        lead: { title: "P4: Cagala, a card game language", text: "Designed and implemented a small programming language for card games.", tags: ["Language theory", "Games"] },
        items: [
          { title: "Syntax and Semantics", text: "Formal language definition and meaning.", tags: ["Language theory"] },
          { title: "Computer Architecture and Operating Systems", text: "How hardware, memory and the OS fit together.", tags: ["Systems"] },
          { title: "Languages and Compilers", text: "Parsing, analysis and code generation.", tags: ["Language theory"] }
        ]
      },
      {
        title: "Semester 5",
        lead: { title: "P5: Deep neural networks for image generation of cars", text: "Experimental data analysis and modelling, comparing generator and discriminator network sizes.", tags: ["Machine learning"] },
        items: [
          { title: "Agile Software Engineering", text: "Agile process, teamwork and quality.", tags: ["Agile", "Architecture"] },
          { title: "Machine Intelligence", text: "Foundations of machine learning and AI.", tags: ["Machine learning"] },
          { title: "Database Systems", text: "Relational modelling, SQL and transactions.", tags: ["SQL", "Databases"] }
        ]
      },
      {
        title: "Semester 6",
        lead: { title: "P6: Rotational invariance in image classification networks", text: "Bachelor project on theory, tools and application.", tags: ["Machine learning"] },
        items: [
          { title: "Algorithms and Satisfiability", text: "Graph algorithms, dynamic programming and satisfiability.", tags: ["Algorithms"] },
          { title: "Modeling and Verification", text: "Formal models of reactive systems and checking them.", tags: ["Formal methods"] },
          { title: "Computability and Complexity", text: "What can be computed, and how efficiently.", tags: ["Theory", "Algorithms"] }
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
          { title: "Advanced Programming", text: "Functional programming, types and program design.", tags: ["Language theory", "Algorithms", "Scala"] },
          { title: "Practical Concurrent and Parallel Programming", text: "Threads, locks, memory models and performance of parallel code.", tags: ["Concurrency", "Java"] },
          { title: "Introduction to Machine Learning", text: "Supervised and unsupervised learning in practice.", tags: ["Machine learning", "Python"] },
          { title: "Algorithm Design", text: "Design and analysis of efficient algorithms.", tags: ["Algorithms", "C#"] }
        ]
      },
      {
        title: "Semester 2",
        items: [
          { title: "DevOps, Software Evolution and Software Maintenance", text: "CI/CD, containers, infrastructure as code and running a service in production.", tags: ["Docker", "CI/CD", "Terraform"] },
          { title: "How to Make (Almost) Everything", text: "Hands-on digital fabrication and prototyping.", tags: ["Hardware", "Arduino", "Autodesk Fusion", "PrusaSlicer"] },
          { title: "Internet of Things", text: "Embedded devices, low-power radio and sensor data.", tags: ["IoT", "Embedded", "Arduino"] },
          { title: "Software Architecture", text: "Architectural styles, trade-offs and documenting designs.", tags: ["Architecture"] }
        ]
      },
      {
        title: "Semester 3",
        lead: { title: "Research project", text: "Semester research project.", tags: ["Research"] },
        items: [
          { title: "Making Games", text: "Designed and built a game in a team and wrote a personal report.", tags: ["Games", "Teamwork", "Godot"] },
          { title: "Data in the Wild: Wrangling and Visualising Data", text: "Collecting, cleaning and visualising real-world datasets.", tags: ["Data", "Python"] },
          { title: "Teaching assistant: Practical Concurrent and Parallel Programming", text: "Led exercise sessions, supervised 6 groups (18 students), assessed mandatory assignments and gave structured oral feedback.", tags: ["Teaching", "Concurrency"] }
        ]
      },
      {
        title: "Semester 4",
        lead: { title: "Master's thesis: thread safety in C# (with a fellow student)", text: "A Roslyn-based static analyzer that checks three class-level properties (encapsulation, safe publication and correct synchronization) against the C# memory model. Evaluated on .NET's concurrent collections and ten classes from open-source projects, reaching about 83% precision on the open-source set with under 10 seconds of analysis time.", tags: ["Concurrency", "Research", "Static analysis"] },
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
const filterBar = document.getElementById("filterBar");
const activeTagLabel = document.getElementById("activeTag");
const clearFilterButton = document.getElementById("clearFilter");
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
  const selectedParent = activeTag === null ? null : parentOfTag(activeTag);

  const parentRow = document.createElement("div");
  parentRow.className = "tag-row";
  const parentLabel = document.createElement("span");
  parentLabel.className = "tag-row-label";
  parentLabel.textContent = "Filter by:";
  parentRow.appendChild(parentLabel);
  for (const parentName of Object.keys(tagTree)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tag" + (parentName === selectedParent ? " on" : "");
    button.textContent = parentName;
    button.addEventListener("click", function () {
      setFilter(parentName === activeTag ? null : parentName);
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
      button.addEventListener("click", function () {
        setFilter(childTag === activeTag ? selectedParent : childTag);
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
  button.addEventListener("click", function () {
    setFilter(tagName === activeTag ? null : tagName);
  });
  return button;
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "card";

  const heading = document.createElement("h3");
  heading.textContent = item.title;
  card.appendChild(heading);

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

// Flattens the groups of a tab into one list of cards, applying the tag filter.
function buildDeck(tabContent) {
  const deck = [];
  for (const group of tabContent.groups) {
    for (const item of group.items) {
      if (tagsMatchFilter(item.tags, activeTag)) {
        deck.push({ kind: "item", groupTitle: group.title, title: item.title, item: item });
      }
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
function itemMatchesFilter(item) {
  return tagsMatchFilter(item.tags, activeTag);
}

function renderSemesters(tabContent) {
  let shownGroups = 0;
  for (const group of tabContent.groups) {
    const matchingItems = [];
    for (const item of group.items) {
      if (itemMatchesFilter(item)) {
        matchingItems.push(item);
      }
    }
    const leadMatches = group.lead !== undefined && itemMatchesFilter(group.lead);
    if (matchingItems.length === 0 && !leadMatches) {
      continue;
    }
    shownGroups++;

    const details = document.createElement("details");
    details.className = "semester";
    details.open = activeTag !== null || group.open === true;
    const summary = document.createElement("summary");
    const summaryTitle = document.createElement("span");
    summaryTitle.className = "semester-name";
    summaryTitle.textContent = group.title;
    summary.appendChild(summaryTitle);
    if (group.lead !== undefined) {
      const summaryProject = document.createElement("span");
      summaryProject.className = "semester-project";
      summaryProject.textContent = group.lead.title;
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

function render() {
  panel.innerHTML = "";
  goToCard = null;
  const tabContent = content[currentTab];
  const deck = buildDeck(tabContent);
  renderVisuals(tabContent);

  const intro = document.createElement("p");
  intro.className = "intro";
  intro.textContent = tabContent.intro;
  panel.appendChild(intro);
  panel.appendChild(createTagBrowser());

  for (const button of tabButtons) {
    const isSelected = button.dataset.tab === currentTab;
    button.setAttribute("aria-selected", isSelected ? "true" : "false");
    button.tabIndex = isSelected ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", "tab-" + currentTab);
  filterBar.hidden = activeTag === null;
  activeTagLabel.textContent = activeTag === null ? "" : activeTag;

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
  activeTag = null;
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

function setFilter(tagName) {
  activeTag = tagName;
  currentIndex = 0;
  render();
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
clearFilterButton.addEventListener("click", function () {
  setFilter(null);
});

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
