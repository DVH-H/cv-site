// Example ERD: an illustrative, made-up schema in the style of the data I have worked with.
// It is not a real schema. Click, hover or focus a table to see its role and an example query.

const erdRowHeight = 22;
const erdHeaderHeight = 28;
const erdTableWidth = 220;

const erdTables = [
  { id: "site", x: 30, y: 30, title: "site",
    columns: [["site_id", "PK"], ["name", ""], ["country", ""]],
    info: "A physical location that groups assets.",
    sql: "SELECT s.name, COUNT(*) AS asset_count\nFROM site s\nJOIN asset a ON a.site_id = s.site_id\nGROUP BY s.name;" },
  { id: "asset", x: 340, y: 30, title: "asset",
    columns: [["asset_id", "PK"], ["site_id", "FK"], ["name", ""], ["asset_type", ""]],
    info: "Something that produces or stores energy. The centre of the model.",
    sql: "SELECT a.name, a.asset_type, s.name AS site\nFROM asset a\nJOIN site s ON s.site_id = a.site_id\nWHERE a.asset_type = 'wind';" },
  { id: "asset_health", x: 650, y: 30, title: "asset_health",
    columns: [["asset_id", "PK"], ["last_data_at", ""], ["status", ""]],
    info: "Derived state per asset, kept in sync with an upsert (MERGE) as data arrives.",
    sql: "SELECT a.name, h.status\nFROM asset_health h\nJOIN asset a ON a.asset_id = h.asset_id\nWHERE h.last_data_at < now() - interval '15 minutes';" },
  { id: "notification_rule", x: 30, y: 215, title: "notification_rule",
    columns: [["rule_id", "PK"], ["asset_id", "FK"], ["condition", ""], ["channel", ""]],
    info: "Rules that decide who is told when an asset's health changes.",
    sql: "SELECT r.channel, a.name\nFROM notification_rule r\nJOIN asset a ON a.asset_id = r.asset_id\nWHERE r.condition = 'no_data';" },
  { id: "measuring_point", x: 340, y: 215, title: "measuring_point",
    columns: [["point_id", "PK"], ["asset_id", "FK"], ["signal_type", ""], ["unit", ""]],
    info: "One signal on an asset, for example active power or wind speed.",
    sql: "SELECT a.name, p.signal_type, p.unit\nFROM measuring_point p\nJOIN asset a ON a.asset_id = p.asset_id;" },
  { id: "reading", x: 650, y: 215, title: "reading",
    columns: [["point_id", "FK"], ["ts", ""], ["value", ""], ["quality", ""]],
    badge: "time-partitioned",
    info: "High-volume time series, stored in UTC and partitioned by time. Loaded in bulk with an upsert so re-delivered data overwrites instead of duplicating.",
    sql: "SELECT time_bucket('1 hour', ts) AS hour,\n       AVG(value) AS avg_value\nFROM reading\nWHERE point_id = 42\n  AND ts >= now() - interval '1 day'\nGROUP BY hour\nORDER BY hour;" },
  { id: "market_area", x: 340, y: 400, title: "market_area",
    columns: [["area_id", "PK"], ["code", ""], ["name", ""]],
    info: "A price zone in the electricity market.",
    sql: "SELECT code, name FROM market_area ORDER BY code;" },
  { id: "price", x: 650, y: 400, title: "price",
    columns: [["area_id", "FK"], ["ts", ""], ["price", ""]],
    badge: "time-partitioned",
    info: "Hourly market prices per area. Ingestion looks up the latest stored timestamp per area so each run only fetches the gap.",
    sql: "SELECT area_id, MAX(ts) AS latest_ts\nFROM price\nGROUP BY area_id;" }
];

// Each relationship: parent (one) to child (many), with a hand-drawn path.
const erdRelations = [
  { parent: "site", child: "asset", path: "M250 69 H300 V91 H340", oneX: 256, oneY: 63, manyX: 318, manyY: 85 },
  { parent: "asset", child: "asset_health", path: "M560 69 H650", oneX: 566, oneY: 63, manyX: 632, manyY: 63 },
  { parent: "asset", child: "notification_rule", path: "M340 135 H280 V276 H250", oneX: 322, oneY: 129, manyX: 256, manyY: 270 },
  { parent: "asset", child: "measuring_point", path: "M450 154 V215", oneX: 456, oneY: 170, manyX: 456, manyY: 209 },
  { parent: "measuring_point", child: "reading", path: "M560 254 H650", oneX: 566, oneY: 248, manyX: 632, manyY: 248 },
  { parent: "market_area", child: "price", path: "M560 439 H650", oneX: 566, oneY: 433, manyX: 632, manyY: 433 }
];

function erdTableHeight(table) {
  return erdHeaderHeight + table.columns.length * erdRowHeight + 8;
}

function erdTableSvg(table) {
  const height = erdTableHeight(table);
  let svg = '<g class="e-table" tabindex="0" role="button" data-id="' + table.id + '" aria-label="Table ' + table.title + '">';
  svg += '<rect class="e-box" x="' + table.x + '" y="' + table.y + '" width="' + erdTableWidth + '" height="' + height + '" rx="6"/>';
  svg += '<rect class="e-header" x="' + table.x + '" y="' + table.y + '" width="' + erdTableWidth + '" height="' + erdHeaderHeight + '" rx="6"/>';
  svg += '<text class="e-title" x="' + (table.x + 10) + '" y="' + (table.y + 19) + '">' + table.title + '</text>';
  if (table.badge) {
    svg += '<text class="e-badge" x="' + (table.x + erdTableWidth - 10) + '" y="' + (table.y + 19) + '" text-anchor="end">' + table.badge + '</text>';
  }
  for (let rowIndex = 0; rowIndex < table.columns.length; rowIndex++) {
    const columnName = table.columns[rowIndex][0];
    const columnKind = table.columns[rowIndex][1];
    const rowY = table.y + erdHeaderHeight + rowIndex * erdRowHeight + 16;
    svg += '<text class="e-col" x="' + (table.x + 10) + '" y="' + rowY + '">' + columnName + '</text>';
    if (columnKind !== "") {
      svg += '<text class="e-key" x="' + (table.x + erdTableWidth - 10) + '" y="' + rowY + '" text-anchor="end">' + columnKind + '</text>';
    }
  }
  svg += '</g>';
  return svg;
}

function createErdDiagram() {
  const figure = document.createElement("figure");
  figure.className = "diagram erd";

  let svg = '<svg viewBox="0 0 900 530" role="img" aria-label="Example entity relationship diagram">';
  for (const relation of erdRelations) {
    svg += '<path class="e-line" d="' + relation.path + '"/>';
    svg += '<text class="e-card" x="' + relation.oneX + '" y="' + relation.oneY + '">1</text>';
    svg += '<text class="e-card" x="' + relation.manyX + '" y="' + relation.manyY + '">N</text>';
  }
  svg += '<text class="e-legend" x="30" y="420">PK = primary key</text>';
  svg += '<text class="e-legend" x="30" y="440">FK = foreign key</text>';
  svg += '<text class="e-legend" x="30" y="460">1 to N = one parent, many children</text>';
  svg += '<text class="e-legend" x="30" y="490">Illustrative schema, not a real one.</text>';
  for (const table of erdTables) {
    svg += erdTableSvg(table);
  }
  svg += '</svg>';
  figure.innerHTML = svg + '<figcaption id="erdCaption" aria-live="polite">Click a table to see its role and an example query.</figcaption>';

  const captionElement = figure.querySelector("#erdCaption");
  const tableElements = figure.querySelectorAll(".e-table");

  function findTable(tableId) {
    for (const table of erdTables) {
      if (table.id === tableId) {
        return table;
      }
    }
    return null;
  }

  function relatedIds(tableId) {
    const related = new Set();
    related.add(tableId);
    for (const relation of erdRelations) {
      if (relation.parent === tableId) {
        related.add(relation.child);
      }
      if (relation.child === tableId) {
        related.add(relation.parent);
      }
    }
    return related;
  }

  function select(tableId) {
    const table = findTable(tableId);
    const related = relatedIds(tableId);
    for (const tableElement of tableElements) {
      const elementId = tableElement.getAttribute("data-id");
      tableElement.classList.toggle("e-active", elementId === tableId);
      tableElement.classList.toggle("e-dim", !related.has(elementId));
    }
    captionElement.textContent = "";
    const heading = document.createElement("strong");
    heading.textContent = table.title + ": ";
    captionElement.appendChild(heading);
    captionElement.appendChild(document.createTextNode(table.info));
    const queryBlock = document.createElement("pre");
    queryBlock.className = "sql";
    queryBlock.textContent = table.sql;
    captionElement.appendChild(queryBlock);
  }

  for (const tableElement of tableElements) {
    const tableId = tableElement.getAttribute("data-id");
    tableElement.addEventListener("click", function () {
      select(tableId);
    });
    tableElement.addEventListener("focus", function () {
      select(tableId);
    });
    tableElement.addEventListener("mouseenter", function () {
      select(tableId);
    });
  }
  return figure;
}
