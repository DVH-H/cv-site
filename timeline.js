// Career timeline: study, work and teaching on one time axis, so overlaps are visible.
// Dates come from the CV. Study is given by season: Autumn starts 1 Sep, Spring ends 30 Jun.

const timelineStart = new Date(2019, 8, 1);
const timelineLanes = [
  { name: "Study", row: 0 },
  { name: "Work", row: 1 },
  { name: "Teaching", row: 2 }
];

const timelineBars = [
  { lane: "Study", from: new Date(2019, 8, 1), to: new Date(2022, 5, 30), tab: "bachelor", card: null, label: "BSc Computer Science, AAU", shortLabel: "BSc, AAU", color: "study",
    info: "BSc in Computer Science at Aalborg University, Autumn 2019 to Spring 2022." },
  { lane: "Study", from: new Date(2024, 8, 1), to: new Date(2027, 0, 31), tab: "master", card: null, label: "MSc Computer Science, ITU", shortLabel: "MSc, ITU", color: "study",
    info: "MSc in Computer Science at the IT University of Copenhagen, Autumn 2024 to January 2027. Thesis completed June 2026; some courses were taken over the summer or spread out." },

  { lane: "Work", from: new Date(2021, 10, 25), to: new Date(2022, 7, 1), tab: "work", card: 0, label: "Student asst.", shortLabel: "Student asst.", color: "work",
    info: "Nov 2021 to Aug 2022: student assistant developer next to the BSc." },
  { lane: "Work", from: new Date(2022, 7, 1), to: new Date(2024, 0, 1), tab: "work", card: 1, label: "Full-time developer", shortLabel: "Full-time", color: "work",
    info: "Aug 2022 to Jan 2024: full-time developer." },
  { lane: "Work", from: new Date(2024, 0, 1), to: new Date(2024, 8, 1), tab: "work", card: 2, label: "Product owner + developer", shortLabel: "PO + dev", color: "owner",
    info: "Jan to Sep 2024: product owner while still developing, so the role was split between ownership and development." },
  { lane: "Work", from: new Date(2024, 8, 1), to: new Date(2025, 7, 1), tab: "work", card: 3, label: "Part-time developer", shortLabel: "Part-time", color: "work",
    info: "Sep 2024 to Aug 2025: part-time developer next to the MSc." },
  { lane: "Work", from: new Date(2025, 7, 1), to: null, tab: "work", card: 4, label: "Student asst.", shortLabel: "Student asst.", color: "work",
    info: "Aug 2025 to present: student assistant developer." },

  { lane: "Teaching", from: new Date(2025, 7, 1), to: new Date(2025, 11, 31), tab: "master", card: null, semester: "Semester 3", label: "TA, PCPP", shortLabel: "TA", color: "teach",
    info: "Aug to Dec 2025: teaching assistant in Practical Concurrent and Parallel Programming at ITU. Supervised 6 groups (about 18 students)." },
  { lane: "Teaching", from: new Date(2026, 4, 29), to: new Date(2026, 7, 22), activeFrom: new Date(2026, 7, 20), tab: "master", card: null, semester: "Semester 4", label: "Tutor", shortLabel: "", outsideLabel: "Tutor", color: "teach", dotted: true,
    info: "Tutor at ITU study start. The dotted part (29 May to 20 Aug 2026) is low-intensity preparation, starting with the first meeting. The solid block (20 to 21 Aug 2026) is the active tutor days." }
];

function createTimeline() {
  const now = new Date();
  const axisEnd = new Date(Math.max(now.getFullYear() + 1, 2027), 3, 1);
  const width = 1050;
  const labelColumnWidth = 90;
  const plotLeft = labelColumnWidth;
  const plotRight = width - 16;
  const axisTop = 30;
  const rowHeight = 56;
  const barHeight = 32;
  const height = axisTop + rowHeight * timelineLanes.length + 16;
  const totalMilliseconds = axisEnd.getTime() - timelineStart.getTime();

  function xFor(date) {
    const fraction = (date.getTime() - timelineStart.getTime()) / totalMilliseconds;
    return plotLeft + fraction * (plotRight - plotLeft);
  }

  let svg = '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Career timeline">';

  // Year grid
  for (let year = 2020; year <= axisEnd.getFullYear(); year++) {
    const x = xFor(new Date(year, 0, 1));
    svg += '<line class="tm-grid" x1="' + x + '" y1="' + axisTop + '" x2="' + x + '" y2="' + (height - 8) + '"/>';
    svg += '<text class="tm-year" x="' + (x + 4) + '" y="' + (axisTop - 10) + '">' + year + "</text>";
  }

  // Lane labels and separators
  for (const lane of timelineLanes) {
    const rowTop = axisTop + lane.row * rowHeight;
    svg += '<line class="tm-lane" x1="0" y1="' + rowTop + '" x2="' + width + '" y2="' + rowTop + '"/>';
    svg += '<text class="tm-lanelabel" x="12" y="' + (rowTop + rowHeight / 2 + 4) + '">' + lane.name + "</text>";
  }

  // Bars
  for (let index = 0; index < timelineBars.length; index++) {
    const bar = timelineBars[index];
    let laneRow = 0;
    for (const lane of timelineLanes) {
      if (lane.name === bar.lane) {
        laneRow = lane.row;
      }
    }
    const endDate = bar.to === null ? now : bar.to;
    const x = xFor(bar.from);
    const barWidth = Math.max(xFor(endDate) - x, 6);
    const y = axisTop + laneRow * rowHeight + (rowHeight - barHeight) / 2;
    const approximateLabelWidth = bar.label.length * 5.7 + 10;
    let shownLabel = "";
    if (approximateLabelWidth <= barWidth) {
      shownLabel = bar.label;
    } else if (bar.shortLabel !== "" && bar.shortLabel.length * 5.7 + 10 <= barWidth) {
      shownLabel = bar.shortLabel;
    }

    svg += '<g class="tm-bar" tabindex="0" role="button" data-index="' + index + '" aria-label="' + bar.label + '">';
    svg += '<rect class="tm-rect tm-' + bar.color + (bar.dotted ? " tm-dotted" : "") + '" x="' + x + '" y="' + y +
      '" width="' + barWidth + '" height="' + barHeight + '" rx="6"/>';
    if (bar.activeFrom) {
      const activeX = xFor(bar.activeFrom);
      svg += '<rect class="tm-rect tm-' + bar.color + '" x="' + activeX + '" y="' + y + '" width="' + Math.max(x + barWidth - activeX, 6) + '" height="' + barHeight + '" rx="4"/>';
    }
    if (shownLabel !== "") {
      svg += '<text class="tm-barlabel' + (bar.dotted ? " tm-barlabel-dark" : "") + '" x="' + (x + 6) + '" y="' + (y + barHeight / 2 + 4) + '">' + shownLabel + "</text>";
    }
    if (shownLabel === "" && bar.outsideLabel) {
      svg += '<text class="tm-barlabel tm-barlabel-dark" text-anchor="end" x="' + (x - 6) + '" y="' + (y + barHeight / 2 + 4) + '">' + bar.outsideLabel + "</text>";
    }
    svg += "</g>";
  }

  // Today marker
  const todayX = xFor(now);
  svg += '<line class="tm-today" x1="' + todayX + '" y1="' + axisTop + '" x2="' + todayX + '" y2="' + (height - 8) + '"/>';
  svg += '<text class="tm-todaylabel" x="' + (todayX - 6) + '" y="' + (axisTop - 10) + '" text-anchor="end">today</text>';
  svg += "</svg>";

  const millisecondsPerYear = 365.25 * 24 * 60 * 60 * 1000;
  const yearsInIt = Math.floor(((now.getTime() - timelineStart.getTime()) / millisecondsPerYear) * 10) / 10;

  const figure = document.createElement("figure");
  figure.className = "diagram timeline";
  figure.innerHTML = '<p class="tm-summary"><strong>' + yearsInIt.toFixed(1) +
    ' years in IT</strong>, since Autumn 2019. Study, work and teaching overlap for most of that time.</p>' +
    svg +
    '<figcaption id="timelineCaption" aria-live="polite">Hover for details, click a bar to jump to it. The dotted bar is low-intensity preparation, not full-time work.</figcaption>';

  const captionElement = figure.querySelector("#timelineCaption");
  const barElements = figure.querySelectorAll(".tm-bar");
  for (const barElement of barElements) {
    const barData = timelineBars[Number(barElement.getAttribute("data-index"))];
    const showInfo = function () {
      captionElement.textContent = barData.info;
    };
    barElement.addEventListener("mouseenter", showInfo);
    barElement.addEventListener("focus", showInfo);
    barElement.addEventListener("click", function () {
      showInfo();
      openFromTimeline(barData.tab, barData.card, barData.semester);
    });
    barElement.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showInfo();
        openFromTimeline(barData.tab, barData.card, barData.semester);
      }
    });
  }
  return figure;
}
