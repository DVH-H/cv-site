// Thesis visual: a small thread-safety lab.
// Left: pick a C# class and see which class-level properties an analyzer would flag.
// Right: two threads run the increment. Step them by hand, run a random schedule,
// or explore every possible schedule to see which outcomes are reachable.

const threadLabVariants = [
  {
    id: "unsafe",
    name: "Public field, no lock",
    lines: [
      "public class Counter",
      "{",
      "    public int Count;",
      "",
      "    public void Increment()",
      "    {",
      "        Count++;",
      "    }",
      "}"
    ],
    fieldName: "Count",
    hasLock: false,
    canSimulate: true,
    rules: [
      { name: "Encapsulation", status: "fail", lines: [3], message: "A public mutable field lets any thread change the state directly." },
      { name: "Safe publication", status: "pass", lines: [], message: "Why it passes: nothing is handed to other threads through a plain shared field." },
      { name: "Correct synchronization", status: "fail", lines: [7], message: "Read-modify-write on shared state without a lock." }
    ]
  },
  {
    id: "locked",
    name: "Locked counter",
    lines: [
      "public class Counter",
      "{",
      "    private int _count;",
      "    private readonly object _gate = new();",
      "",
      "    public void Increment()",
      "    {",
      "        lock (_gate) { _count++; }",
      "    }",
      "",
      "    public int Read()",
      "    {",
      "        lock (_gate) { return _count; }",
      "    }",
      "}"
    ],
    fieldName: "_count",
    hasLock: true,
    canSimulate: true,
    rules: [
      { name: "Encapsulation", status: "pass", lines: [3, 4], message: "Why it passes: the state is private, so other threads can only reach it through the methods." },
      { name: "Safe publication", status: "pass", lines: [], message: "Why it passes: nothing is handed to other threads through a plain shared field." },
      { name: "Correct synchronization", status: "pass", lines: [8, 13], message: "Why it passes: every read and write of the field happens inside the same lock, so only one thread touches it at a time." }
    ]
  },
  {
    id: "readoutside",
    name: "Read outside the lock",
    lines: [
      "public class Counter",
      "{",
      "    private int _count;",
      "    private readonly object _gate = new();",
      "",
      "    public void Increment()",
      "    {",
      "        lock (_gate) { _count++; }",
      "    }",
      "",
      "    public int Read() => _count;",
      "}"
    ],
    fieldName: "_count",
    hasLock: true,
    canSimulate: true,
    rules: [
      { name: "Encapsulation", status: "pass", lines: [3, 4], message: "Why it passes: the state is private, so other threads can only reach it through the methods." },
      { name: "Safe publication", status: "pass", lines: [], message: "Why it passes: nothing is handed to other threads through a plain shared field." },
      { name: "Correct synchronization", status: "benign", lines: [11], message: "Written under a lock but read without it. For an int this is a benign data race in practice, yet the rule still flags it. The thesis discusses this kind of finding." }
    ]
  },
  {
    id: "publication",
    name: "Published without a barrier",
    lines: [
      "public class Settings",
      "{",
      "    public int Limit { get; }",
      "    public Settings(int limit) { Limit = limit; }",
      "}",
      "",
      "public static class Config",
      "{",
      "    public static Settings Current;",
      "",
      "    public static void Load() { Current = new Settings(5); }",
      "}"
    ],
    fieldName: "",
    hasLock: false,
    canSimulate: false,
    rules: [
      { name: "Encapsulation", status: "fail", lines: [9], message: "A public mutable static field can be replaced by any thread." },
      { name: "Safe publication", status: "fail", lines: [11], message: "The object is handed over through a plain field. On weakly ordered hardware a reader can see the reference before the constructor's writes. Use volatile, a lock or Lazy<T>." },
      { name: "Correct synchronization", status: "pass", lines: [], message: "Why it passes: there is no lock-protected state in this example to get wrong." }
    ]
  }
];

function threadLabEscape(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// The instructions one thread runs for a single Increment call.
function buildProgram(variant) {
  const program = [];
  if (variant.hasLock) {
    program.push({ kind: "lock", text: "lock (_gate)" });
  }
  program.push({ kind: "load", text: "temp = " + variant.fieldName });
  program.push({ kind: "add", text: "temp = temp + 1" });
  program.push({ kind: "store", text: variant.fieldName + " = temp" });
  if (variant.hasLock) {
    program.push({ kind: "unlock", text: "release lock" });
  }
  return program;
}

function createInitialState() {
  return { programCounters: [0, 0], registers: [null, null], shared: 0, lockOwner: null };
}

function copyState(state) {
  return {
    programCounters: state.programCounters.slice(),
    registers: state.registers.slice(),
    shared: state.shared,
    lockOwner: state.lockOwner
  };
}

function isFinished(state, program) {
  return state.programCounters[0] >= program.length && state.programCounters[1] >= program.length;
}

function canStep(state, program, threadIndex) {
  const counter = state.programCounters[threadIndex];
  if (counter >= program.length) {
    return false;
  }
  const instruction = program[counter];
  if (instruction.kind === "lock" && state.lockOwner !== null) {
    return false;
  }
  return true;
}

function stepThread(state, program, threadIndex) {
  const instruction = program[state.programCounters[threadIndex]];
  if (instruction.kind === "lock") {
    state.lockOwner = threadIndex;
  } else if (instruction.kind === "load") {
    state.registers[threadIndex] = state.shared;
  } else if (instruction.kind === "add") {
    state.registers[threadIndex] = state.registers[threadIndex] + 1;
  } else if (instruction.kind === "store") {
    state.shared = state.registers[threadIndex];
  } else if (instruction.kind === "unlock") {
    state.lockOwner = null;
  }
  state.programCounters[threadIndex] = state.programCounters[threadIndex] + 1;
}

// Tries every possible schedule and counts how often each final value occurs.
function exploreAllSchedules(program) {
  const outcomeCounts = new Map();
  let scheduleCount = 0;

  function explore(state) {
    if (isFinished(state, program)) {
      scheduleCount++;
      outcomeCounts.set(state.shared, (outcomeCounts.get(state.shared) || 0) + 1);
      return;
    }
    for (let threadIndex = 0; threadIndex < 2; threadIndex++) {
      if (canStep(state, program, threadIndex)) {
        const nextState = copyState(state);
        stepThread(nextState, program, threadIndex);
        explore(nextState);
      }
    }
  }

  explore(createInitialState());
  return { outcomeCounts: outcomeCounts, scheduleCount: scheduleCount };
}

function createThreadLab() {
  const figure = document.createElement("figure");
  figure.className = "diagram threadlab";

  let selectedVariantIndex = 0;
  let state = createInitialState();
  let message = "";
  let exploration = null;
  let trace = [];

  const variantBar = document.createElement("div");
  variantBar.className = "ts-bar";
  const grid = document.createElement("div");
  grid.className = "tl-grid";
  const analyzerPanel = document.createElement("div");
  analyzerPanel.className = "tl-panel";
  const schedulerPanel = document.createElement("div");
  schedulerPanel.className = "tl-panel";
  const caption = document.createElement("figcaption");
  caption.textContent = "Mirrors the thesis idea: class-level properties such as encapsulation, safe publication and correct synchronization are checked by static analysis, while the scheduler shows why a violation matters.";

  function currentVariant() {
    return threadLabVariants[selectedVariantIndex];
  }

  // Runs one instruction and records what happened and what every variable holds afterwards.
  function performStep(program, threadIndex) {
    const variant = currentVariant();
    const instruction = program[state.programCounters[threadIndex]];
    const name = threadIndex === 0 ? "A" : "B";
    const otherName = threadIndex === 0 ? "B" : "A";
    const field = variant.fieldName;
    const register = state.registers[threadIndex];
    let text = "";
    let isLost = false;
    if (instruction.kind === "lock") {
      text = name + " takes the lock.";
    } else if (instruction.kind === "load") {
      text = name + " reads " + field + " (" + state.shared + ") into its own temp.";
    } else if (instruction.kind === "add") {
      text = name + " adds 1 to its own temp: " + register + " + 1 = " + (register + 1) + ".";
    } else if (instruction.kind === "store") {
      if (state.shared !== register - 1) {
        isLost = true;
        text = name + " writes temp (" + register + ") to " + field + " and overwrites " + otherName + "'s update. One increment is lost.";
      } else {
        text = name + " writes temp (" + register + ") to " + field + ".";
      }
    } else {
      text = name + " releases the lock.";
    }
    stepThread(state, program, threadIndex);
    trace.push({ thread: name, text: text, shared: state.shared, registers: state.registers.slice(), lockOwner: state.lockOwner, isLost: isLost });
  }

  function renderVariantBar() {
    variantBar.textContent = "";
    for (let index = 0; index < threadLabVariants.length; index++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav" + (index === selectedVariantIndex ? " ts-on" : "");
      button.textContent = threadLabVariants[index].name;
      button.setAttribute("aria-pressed", index === selectedVariantIndex ? "true" : "false");
      button.addEventListener("click", function () {
        selectedVariantIndex = index;
        state = createInitialState();
        trace = [];
        message = "";
        exploration = null;
        render();
      });
      variantBar.appendChild(button);
    }
  }

  function renderAnalyzer() {
    const variant = currentVariant();
    const statusRank = { pass: 1, benign: 2, fail: 3 };
    const lineStatuses = new Map();
    for (const rule of variant.rules) {
      for (const lineNumber of rule.lines) {
        const existing = lineStatuses.get(lineNumber);
        if (existing === undefined || statusRank[rule.status] > statusRank[existing]) {
          lineStatuses.set(lineNumber, rule.status);
        }
      }
    }

    let html = '<h4>Analyzer view</h4><pre class="tl-code">';
    for (let index = 0; index < variant.lines.length; index++) {
      const lineNumber = index + 1;
      let lineClass = "tl-line";
      const lineStatus = lineStatuses.get(lineNumber);
      if (lineStatus === "fail") {
        lineClass += " tl-bad";
      } else if (lineStatus === "benign") {
        lineClass += " tl-warn";
      } else if (lineStatus === "pass") {
        lineClass += " tl-good";
      }
      html += '<span class="' + lineClass + '"><span class="tl-num">' + lineNumber + "</span>" + threadLabEscape(variant.lines[index]) + "</span>";
    }
    html += "</pre><p class=\"tl-legend\"><span class=\"tl-key tl-good\"></span> correct, and why <span class=\"tl-key tl-warn\"></span> flagged but benign <span class=\"tl-key tl-bad\"></span> flagged</p><ul class=\"tl-rules\">";
    for (const rule of variant.rules) {
      let badge = "pass";
      let badgeText = "passed";
      if (rule.status === "fail") {
        badge = "bad";
        badgeText = "flagged";
      } else if (rule.status === "benign") {
        badge = "warn";
        badgeText = "flagged (benign)";
      }
      let lineReference = "";
      if (rule.lines.length > 0) {
        lineReference = " <em>(" + (rule.lines.length === 1 ? "line " : "lines ") + rule.lines.join(", ") + ")</em>";
      }
      html += '<li class="tl-rule-' + badge + '"><span class="tl-badge tl-' + badge + '">' + badgeText + "</span> <strong>" + rule.name + ":</strong> " + threadLabEscape(rule.message) + lineReference + "</li>";
    }
    html += "</ul>";
    analyzerPanel.innerHTML = html;
  }

  function renderScheduler() {
    const variant = currentVariant();
    schedulerPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "Scheduler view: two threads call counter.Increment()";
    schedulerPanel.appendChild(heading);

    if (!variant.canSimulate) {
      const note = document.createElement("p");
      note.className = "tl-note";
      note.textContent = "This class has no counter to race on. The problem here is memory ordering: a reader on weakly ordered hardware (for example ARM) may see the reference before the constructor's writes become visible. Pick one of the counter classes to play with scheduling.";
      schedulerPanel.appendChild(note);
      return;
    }

    const program = buildProgram(variant);

    const expansion = document.createElement("p");
    expansion.className = "tl-note";
    let expansionText = "Both threads call Increment() on the same Counter object. The line " + variant.fieldName + "++ looks like one step, but it is really three: read " + variant.fieldName + ", add 1, write it back. Another thread can run in between.";
    if (variant.id === "readoutside") {
      expansionText += " Only Increment() is simulated here; the unlocked Read() on line 11 is what the analyzer flags.";
    }
    expansion.textContent = expansionText;
    schedulerPanel.appendChild(expansion);

    const threadsRow = document.createElement("div");
    threadsRow.className = "tl-threads";
    for (let threadIndex = 0; threadIndex < 2; threadIndex++) {
      const column = document.createElement("div");
      column.className = "tl-thread";
      const title = document.createElement("div");
      title.className = "tl-thread-title";
      title.textContent = "Thread " + (threadIndex === 0 ? "A" : "B");
      column.appendChild(title);
      for (let instructionIndex = 0; instructionIndex < program.length; instructionIndex++) {
        const row = document.createElement("div");
        let rowClass = "tl-instr";
        const counter = state.programCounters[threadIndex];
        let marker = "  ";
        if (instructionIndex < counter) {
          rowClass += " tl-done";
          marker = "✓ ";
        } else if (instructionIndex === counter) {
          rowClass += " tl-next";
          marker = "▶ ";
        }
        row.className = rowClass;
        row.textContent = marker + program[instructionIndex].text;
        column.appendChild(row);
      }
      const register = document.createElement("div");
      register.className = "tl-register";
      register.textContent = "temp = " + (state.registers[threadIndex] === null ? "?" : state.registers[threadIndex]);
      column.appendChild(register);
      threadsRow.appendChild(column);
    }
    schedulerPanel.appendChild(threadsRow);

    const sharedBox = document.createElement("div");
    sharedBox.className = "tl-shared";
    let sharedText = variant.fieldName + " = " + state.shared;
    if (variant.hasLock) {
      sharedText += "    lock held by: " + (state.lockOwner === null ? "nobody" : (state.lockOwner === 0 ? "A" : "B"));
    }
    sharedBox.textContent = sharedText;
    schedulerPanel.appendChild(sharedBox);

    const controls = document.createElement("div");
    controls.className = "ts-bar";
    function addButton(label, enabled, onClick) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav";
      button.textContent = label;
      button.disabled = !enabled;
      button.addEventListener("click", onClick);
      controls.appendChild(button);
    }
    addButton("Step A", canStep(state, program, 0), function () {
      performStep(program, 0);
      afterStep(program);
    });
    addButton("Step B", canStep(state, program, 1), function () {
      performStep(program, 1);
      afterStep(program);
    });
    addButton("Random run", true, function () {
      state = createInitialState();
      trace = [];
      while (!isFinished(state, program)) {
        const runnable = [];
        for (let threadIndex = 0; threadIndex < 2; threadIndex++) {
          if (canStep(state, program, threadIndex)) {
            runnable.push(threadIndex);
          }
        }
        const chosen = runnable[Math.floor(Math.random() * runnable.length)];
        performStep(program, chosen);
      }
      afterStep(program);
    });
    addButton("Reset", true, function () {
      state = createInitialState();
      trace = [];
      exploration = null;
      message = "";
      render();
    });
    addButton("Explore all schedules", true, function () {
      exploration = exploreAllSchedules(program);
      render();
    });
    schedulerPanel.appendChild(controls);

    const blockedNote = document.createElement("p");
    blockedNote.className = "tl-note";
    if (variant.hasLock && state.lockOwner !== null && !canStep(state, program, state.lockOwner === 0 ? 1 : 0) && state.programCounters[state.lockOwner === 0 ? 1 : 0] < program.length) {
      blockedNote.textContent = "The other thread is blocked on the lock until it is released.";
    } else if (message !== "") {
      blockedNote.textContent = message;
    } else {
      blockedNote.textContent = "Two threads should end with " + variant.fieldName + " = 2. Step them in different orders and see if they do.";
    }
    schedulerPanel.appendChild(blockedNote);

    const timelineTitle = document.createElement("h4");
    timelineTitle.textContent = "What happened, step by step";
    schedulerPanel.appendChild(timelineTitle);
    const variableNote = document.createElement("p");
    variableNote.className = "tl-note";
    variableNote.textContent = variant.fieldName + " is shared: both threads work on the same Counter object. temp is each thread's own private copy while it works.";
    schedulerPanel.appendChild(variableNote);
    if (trace.length === 0) {
      const emptyNote = document.createElement("p");
      emptyNote.className = "tl-note";
      emptyNote.textContent = "No steps yet. Press Step A or Step B, or Random run.";
      schedulerPanel.appendChild(emptyNote);
    } else {
      const table = document.createElement("table");
      table.className = "tl-trace";
      const headerRow = document.createElement("tr");
      const headings = ["#", "What happens", variant.fieldName, "temp in A", "temp in B"];
      if (variant.hasLock) {
        headings.push("lock");
      }
      for (const heading of headings) {
        const cell = document.createElement("th");
        cell.textContent = heading;
        headerRow.appendChild(cell);
      }
      table.appendChild(headerRow);
      for (let stepIndex = 0; stepIndex < trace.length; stepIndex++) {
        const entry = trace[stepIndex];
        const row = document.createElement("tr");
        if (entry.isLost) {
          row.className = "tl-lost";
        }
        const cells = [String(stepIndex + 1), entry.text, String(entry.shared),
          entry.registers[0] === null ? "?" : String(entry.registers[0]),
          entry.registers[1] === null ? "?" : String(entry.registers[1])];
        if (variant.hasLock) {
          cells.push(entry.lockOwner === null ? "free" : (entry.lockOwner === 0 ? "A" : "B"));
        }
        for (const cellText of cells) {
          const cell = document.createElement("td");
          cell.textContent = cellText;
          row.appendChild(cell);
        }
        table.appendChild(row);
      }
      schedulerPanel.appendChild(table);
    }

    if (exploration !== null) {
      const result = document.createElement("div");
      result.className = "tl-explore";
      const resultTitle = document.createElement("div");
      resultTitle.textContent = exploration.scheduleCount + " possible schedules:";
      result.appendChild(resultTitle);
      const outcomes = Array.from(exploration.outcomeCounts.keys()).sort();
      for (const outcome of outcomes) {
        const count = exploration.outcomeCounts.get(outcome);
        const row = document.createElement("div");
        row.className = "tl-bar-row";
        const label = document.createElement("span");
        label.textContent = variant.fieldName + " = " + outcome + (outcome === 2 ? " (correct)" : " (lost update)");
        const bar = document.createElement("span");
        bar.className = "tl-bar" + (outcome === 2 ? "" : " tl-bar-bad");
        bar.style.width = Math.round((count / exploration.scheduleCount) * 100) + "%";
        bar.textContent = count;
        row.appendChild(label);
        row.appendChild(bar);
        result.appendChild(row);
      }
      schedulerPanel.appendChild(result);
    }
  }

  function afterStep(program) {
    if (isFinished(state, program)) {
      const variant = currentVariant();
      if (state.shared === 2) {
        message = "Finished: " + variant.fieldName + " = 2. Correct this time.";
      } else {
        message = "Finished: " + variant.fieldName + " = " + state.shared + ". One increment was lost, because both threads read before either wrote.";
      }
    } else {
      message = "";
    }
    render();
  }

  function render() {
    renderVariantBar();
    renderAnalyzer();
    renderScheduler();
  }

  grid.appendChild(analyzerPanel);
  grid.appendChild(schedulerPanel);
  figure.appendChild(variantBar);
  figure.appendChild(grid);
  figure.appendChild(caption);
  render();
  return figure;
}
