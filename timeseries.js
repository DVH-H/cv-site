// Time-series demo: mock readings generated in the browser, with a few example queries
// run over them. Nothing here comes from real systems.

const tsStartMs = Date.UTC(2026, 2, 10, 0, 0, 0);
const tsStepMs = 10 * 60 * 1000;
const tsHourMs = 60 * 60 * 1000;
const tsTotalSteps = 48 * 6;
const tsEndMs = tsStartMs + tsTotalSteps * tsStepMs;
const tsLastDayStartMs = tsStartMs + 24 * tsHourMs;

const tsGapStartMs = Date.UTC(2026, 2, 11, 14, 0, 0);
const tsGapEndMs = Date.UTC(2026, 2, 11, 16, 10, 0);
const tsSpikeMs = Date.UTC(2026, 2, 11, 8, 30, 0);
const tsSpikeValue = 4200;

const tsPoints = {
  active_power: { unit: "kW", label: "active_power (kW)" },
  wind_speed: { unit: "m/s", label: "wind_speed (m/s)" }
};

const tsQueryNames = [
  { id: "raw", label: "Raw readings" },
  { id: "hourly", label: "Hourly average" },
  { id: "gaps", label: "Find gaps" },
  { id: "latest", label: "Latest per point" },
  { id: "upsert", label: "Upsert a correction" }
];

// Small seeded random generator so the demo looks the same on every visit.
function createSeededRandom(seed) {
  let state = seed;
  return function () {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateTimeSeriesData() {
  const random = createSeededRandom(2026);
  const rowsByPoint = { active_power: [], wind_speed: [] };
  for (let step = 0; step < tsTotalSteps; step++) {
    const timestampMs = tsStartMs + step * tsStepMs;
    const hours = step / 6;
    let windSpeed = 7.5 + 3.2 * Math.sin(((hours - 6) / 24) * 2 * Math.PI) + 1.2 * Math.sin(hours / 5.3) + (random() - 0.5) * 1.6;
    if (windSpeed < 1) {
      windSpeed = 1;
    }
    let power = Math.min(2000, 4.6 * windSpeed * windSpeed * windSpeed) * (0.96 + random() * 0.08);

    const isInGap = timestampMs >= tsGapStartMs && timestampMs < tsGapEndMs;
    if (isInGap) {
      continue;
    }
    if (timestampMs === tsSpikeMs) {
      power = tsSpikeValue;
    }
    rowsByPoint.active_power.push({ ts: timestampMs, value: Math.round(power) });
    rowsByPoint.wind_speed.push({ ts: timestampMs, value: Math.round(windSpeed * 10) / 10 });
  }
  return rowsByPoint;
}

function formatUtc(timestampMs) {
  const date = new Date(timestampMs);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hour = String(date.getUTCHours()).padStart(2, "0");
  const minute = String(date.getUTCMinutes()).padStart(2, "0");
  return date.getUTCFullYear() + "-" + month + "-" + day + " " + hour + ":" + minute;
}

// Builds the SVG for a line chart. Breaks the line wherever data is missing.
function buildTimeSeriesChart(chart) {
  const width = 900;
  const height = 270;
  const left = 54;
  const right = 16;
  const top = 14;
  const bottom = 30;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  let maxValue = 1;
  for (const point of chart.points) {
    if (point.value > maxValue) {
      maxValue = point.value;
    }
  }
  maxValue = maxValue * 1.1;

  function xOf(timestampMs) {
    return left + ((timestampMs - chart.startMs) / (chart.endMs - chart.startMs)) * plotWidth;
  }
  function yOf(value) {
    return top + plotHeight - (value / maxValue) * plotHeight;
  }

  let svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Time-series chart">';

  for (let gridLine = 0; gridLine <= 4; gridLine++) {
    const gridValue = (maxValue / 4) * gridLine;
    const gridY = yOf(gridValue);
    svg += '<line class="t-grid" x1="' + left + '" y1="' + gridY + '" x2="' + (width - right) + '" y2="' + gridY + '"/>';
    svg += '<text class="t-axis" x="' + (left - 6) + '" y="' + (gridY + 4) + '" text-anchor="end">' + Math.round(gridValue) + '</text>';
  }

  const spanMs = chart.endMs - chart.startMs;
  const labelEveryMs = spanMs > 30 * tsHourMs ? 12 * tsHourMs : 4 * tsHourMs;
  for (let labelMs = chart.startMs; labelMs < chart.endMs; labelMs += labelEveryMs) {
    const labelX = xOf(labelMs);
    svg += '<text class="t-axis" x="' + labelX + '" y="' + (height - 8) + '" text-anchor="middle">' + formatUtc(labelMs).slice(5) + '</text>';
  }

  if (chart.gaps) {
    for (const gap of chart.gaps) {
      const gapLeft = xOf(gap.startMs);
      const gapWidth = Math.max(2, xOf(gap.endMs) - gapLeft);
      svg += '<rect class="t-gap" x="' + gapLeft + '" y="' + top + '" width="' + gapWidth + '" height="' + plotHeight + '"/>';
    }
  }

  let pathData = "";
  let previousMs = null;
  for (const point of chart.points) {
    const startsNewSegment = previousMs === null || point.ts - previousMs > chart.breakAfterMs;
    pathData += (startsNewSegment ? "M" : "L") + xOf(point.ts).toFixed(1) + " " + yOf(point.value).toFixed(1) + " ";
    previousMs = point.ts;
  }
  svg += '<path class="t-line" d="' + pathData + '"/>';

  if (chart.markerMs !== undefined && chart.markerMs !== null) {
    svg += '<line class="t-marker" x1="' + xOf(chart.markerMs) + '" y1="' + top + '" x2="' + xOf(chart.markerMs) + '" y2="' + (top + plotHeight) + '"/>';
  }
  svg += '<text class="t-axis" x="' + left + '" y="10">' + chart.unit + '</text>';
  svg += '</svg>';
  return svg;
}

function createTimeSeriesDemo() {
  const figure = document.createElement("figure");
  figure.className = "diagram tsdemo";

  let rowsByPoint = generateTimeSeriesData();
  let selectedPoint = "active_power";
  let selectedQuery = "raw";
  let correctionMessage = "";

  const queryBar = document.createElement("div");
  queryBar.className = "ts-bar";
  const pointBar = document.createElement("div");
  pointBar.className = "ts-bar ts-points";
  const sqlBlock = document.createElement("pre");
  sqlBlock.className = "sql";
  const chartHost = document.createElement("div");
  chartHost.className = "ts-chart";
  const resultHost = document.createElement("div");
  resultHost.className = "ts-result";
  const noteElement = document.createElement("figcaption");
  noteElement.setAttribute("aria-live", "polite");

  function rowsInRange(pointName, startMs, endMs) {
    const result = [];
    for (const row of rowsByPoint[pointName]) {
      if (row.ts >= startMs && row.ts < endMs) {
        result.push(row);
      }
    }
    return result;
  }

  function runQuery() {
    const pointName = selectedPoint;
    const unit = tsPoints[pointName].unit;

    if (selectedQuery === "raw") {
      const rows = rowsInRange(pointName, tsLastDayStartMs, tsEndMs);
      const tableRows = [];
      for (const row of rows) {
        tableRows.push([formatUtc(row.ts), String(row.value)]);
      }
      return {
        sql: "SELECT ts, value\nFROM reading\nWHERE point = '" + pointName + "'\n  AND ts >= '2026-03-11 00:00+00'\nORDER BY ts;",
        columns: ["ts (UTC)", "value"],
        rows: tableRows,
        chart: { points: rows, startMs: tsLastDayStartMs, endMs: tsEndMs, breakAfterMs: 25 * 60 * 1000, unit: unit,
                 gaps: [{ startMs: tsGapStartMs, endMs: tsGapEndMs }] },
        note: "The last 24 hours, one row every 10 minutes. The shaded band is a feed outage, and the spike around 08:30 is a bad value (4200 kW) that the last tab corrects."
      };
    }

    if (selectedQuery === "hourly") {
      const sums = new Map();
      const counts = new Map();
      for (const row of rowsByPoint[pointName]) {
        const hourStartMs = Math.floor(row.ts / tsHourMs) * tsHourMs;
        sums.set(hourStartMs, (sums.get(hourStartMs) || 0) + row.value);
        counts.set(hourStartMs, (counts.get(hourStartMs) || 0) + 1);
      }
      const hourlyPoints = [];
      const tableRows = [];
      for (const hourStartMs of Array.from(sums.keys()).sort(function (first, second) { return first - second; })) {
        const average = Math.round((sums.get(hourStartMs) / counts.get(hourStartMs)) * 10) / 10;
        hourlyPoints.push({ ts: hourStartMs, value: average });
        tableRows.push([formatUtc(hourStartMs), String(average), String(counts.get(hourStartMs))]);
      }
      return {
        sql: "SELECT time_bucket('1 hour', ts) AS hour,\n       AVG(value) AS avg_value,\n       COUNT(*) AS samples\nFROM reading\nWHERE point = '" + pointName + "'\nGROUP BY hour\nORDER BY hour;",
        columns: ["hour (UTC)", "avg_value", "samples"],
        rows: tableRows,
        chart: { points: hourlyPoints, startMs: tsStartMs, endMs: tsEndMs, breakAfterMs: 90 * 60 * 1000, unit: unit },
        note: "Two days bucketed per hour. The hours inside the outage have no rows at all, and the hour around it has fewer samples. That is why a sample count is worth keeping next to an average."
      };
    }

    if (selectedQuery === "gaps") {
      const rows = rowsByPoint[pointName];
      const gaps = [];
      const tableRows = [];
      for (let index = 0; index < rows.length - 1; index++) {
        const current = rows[index];
        const next = rows[index + 1];
        if (next.ts - current.ts > 20 * 60 * 1000) {
          gaps.push({ startMs: current.ts, endMs: next.ts });
          tableRows.push([formatUtc(current.ts), formatUtc(next.ts), String((next.ts - current.ts) / 60000)]);
        }
      }
      return {
        sql: "SELECT ts AS gap_start, next_ts AS gap_end,\n       next_ts - ts AS gap_length\nFROM (\n  SELECT ts, LEAD(ts) OVER (ORDER BY ts) AS next_ts\n  FROM reading\n  WHERE point = '" + pointName + "'\n) t\nWHERE next_ts - ts > interval '20 minutes';",
        columns: ["gap_start (UTC)", "gap_end (UTC)", "minutes"],
        rows: tableRows,
        chart: { points: rows, startMs: tsStartMs, endMs: tsEndMs, breakAfterMs: 25 * 60 * 1000, unit: unit, gaps: gaps },
        note: "A window function compares each timestamp with the next one. This is the idea behind data-freshness monitoring: silent gaps are the expensive failures."
      };
    }

    if (selectedQuery === "latest") {
      const tableRows = [];
      let latestForSelected = null;
      for (const name of Object.keys(tsPoints)) {
        const rows = rowsByPoint[name];
        const lastRow = rows[rows.length - 1];
        tableRows.push([name, formatUtc(lastRow.ts), String(lastRow.value)]);
        if (name === pointName) {
          latestForSelected = lastRow.ts;
        }
      }
      return {
        sql: "SELECT DISTINCT ON (point) point, ts, value\nFROM reading\nORDER BY point, ts DESC;",
        columns: ["point", "latest ts (UTC)", "value"],
        rows: tableRows,
        chart: { points: rowsByPoint[pointName], startMs: tsStartMs, endMs: tsEndMs, breakAfterMs: 25 * 60 * 1000, unit: unit,
                 gaps: [{ startMs: tsGapStartMs, endMs: tsGapEndMs }], markerMs: latestForSelected },
        note: "The latest value per point. Ingestion jobs use the same idea to find the last stored timestamp per source, so each run only fetches what is missing."
      };
    }

    // upsert
    const powerRows = rowsByPoint.active_power;
    let spikeValue = null;
    let correctedValue = 0;
    for (let index = 0; index < powerRows.length; index++) {
      if (powerRows[index].ts === tsSpikeMs) {
        spikeValue = powerRows[index].value;
        correctedValue = Math.round((powerRows[index - 1].value + powerRows[index + 1].value) / 2);
      }
    }
    return {
      sql: "INSERT INTO reading (point, ts, value)\nVALUES ('active_power', '2026-03-11 08:30+00', " + correctedValue + ")\nON CONFLICT (point, ts)\nDO UPDATE SET value = EXCLUDED.value;",
      columns: ["point", "ts (UTC)", "value now"],
      rows: [["active_power", formatUtc(tsSpikeMs), String(spikeValue)]],
      chart: { points: rowsInRange("active_power", tsLastDayStartMs, tsEndMs), startMs: tsLastDayStartMs, endMs: tsEndMs, breakAfterMs: 25 * 60 * 1000, unit: "kW",
               gaps: [{ startMs: tsGapStartMs, endMs: tsGapEndMs }], markerMs: tsSpikeMs },
      note: correctionMessage !== "" ? correctionMessage : "Re-delivered or corrected data should overwrite, not duplicate. Press the button to apply the correction and watch the row count stay the same.",
      isUpsert: true
    };
  }

  function applyCorrection() {
    const rows = rowsByPoint.active_power;
    const rowCountBefore = rows.length;
    let spikeIndex = -1;
    for (let index = 0; index < rows.length; index++) {
      if (rows[index].ts === tsSpikeMs) {
        spikeIndex = index;
      }
    }
    if (spikeIndex === -1 || rows[spikeIndex].value !== tsSpikeValue) {
      correctionMessage = "The correction has already been applied. Press Reset data to start again.";
      render();
      return;
    }
    const before = rows[spikeIndex].value;
    const corrected = Math.round((rows[spikeIndex - 1].value + rows[spikeIndex + 1].value) / 2);
    rows[spikeIndex].value = corrected;
    correctionMessage = "Rows before: " + rowCountBefore + ", after: " + rows.length + ". The value at 08:30 changed from " + before + " to " + corrected + " kW. No duplicate row was created.";
    render();
  }

  function resetData() {
    rowsByPoint = generateTimeSeriesData();
    correctionMessage = "";
    render();
  }

  function render() {
    queryBar.textContent = "";
    for (const query of tsQueryNames) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav" + (query.id === selectedQuery ? " ts-on" : "");
      button.textContent = query.label;
      button.setAttribute("aria-pressed", query.id === selectedQuery ? "true" : "false");
      button.addEventListener("click", function () {
        selectedQuery = query.id;
        render();
      });
      queryBar.appendChild(button);
    }

    pointBar.textContent = "";
    const pointLabel = document.createElement("span");
    pointLabel.textContent = "Point: ";
    pointBar.appendChild(pointLabel);
    for (const pointName of Object.keys(tsPoints)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav" + (pointName === selectedPoint ? " ts-on" : "");
      button.textContent = tsPoints[pointName].label;
      button.setAttribute("aria-pressed", pointName === selectedPoint ? "true" : "false");
      button.addEventListener("click", function () {
        selectedPoint = pointName;
        render();
      });
      pointBar.appendChild(button);
    }

    const result = runQuery();
    sqlBlock.textContent = result.sql;
    chartHost.innerHTML = buildTimeSeriesChart(result.chart);

    resultHost.textContent = "";
    if (result.isUpsert) {
      const applyButton = document.createElement("button");
      applyButton.type = "button";
      applyButton.className = "nav";
      applyButton.textContent = "Run the upsert";
      applyButton.addEventListener("click", applyCorrection);
      const resetButton = document.createElement("button");
      resetButton.type = "button";
      resetButton.className = "nav";
      resetButton.textContent = "Reset data";
      resetButton.addEventListener("click", resetData);
      const buttonRow = document.createElement("div");
      buttonRow.className = "ts-bar";
      buttonRow.appendChild(applyButton);
      buttonRow.appendChild(resetButton);
      resultHost.appendChild(buttonRow);
    }

    const table = document.createElement("table");
    const headerRow = document.createElement("tr");
    for (const columnName of result.columns) {
      const headerCell = document.createElement("th");
      headerCell.textContent = columnName;
      headerRow.appendChild(headerCell);
    }
    table.appendChild(headerRow);
    const visibleRowCount = Math.min(result.rows.length, 6);
    for (let rowIndex = 0; rowIndex < visibleRowCount; rowIndex++) {
      const tableRow = document.createElement("tr");
      for (const cellText of result.rows[rowIndex]) {
        const cell = document.createElement("td");
        cell.textContent = cellText;
        tableRow.appendChild(cell);
      }
      table.appendChild(tableRow);
    }
    resultHost.appendChild(table);
    const rowCountLabel = document.createElement("p");
    rowCountLabel.className = "ts-rowcount";
    rowCountLabel.textContent = result.rows.length + (result.rows.length === 1 ? " row" : " rows") + (result.rows.length > visibleRowCount ? ", first " + visibleRowCount + " shown" : "");
    resultHost.appendChild(rowCountLabel);

    noteElement.textContent = result.note + " In the real system, live values are also published to an event hub so subscribing clients receive them as a stream.";
  }

  figure.appendChild(queryBar);
  figure.appendChild(pointBar);
  figure.appendChild(sqlBlock);
  figure.appendChild(chartHost);
  figure.appendChild(resultHost);
  figure.appendChild(noteElement);
  render();
  return figure;
}
