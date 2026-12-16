// Anonymised system architecture diagram: technology stack only, no service names.
// Hover, focus or click a box to read what it stands for.

const architectureNodes = [
  { id: "terraform", x: 130, y: 12, w: 190, h: 58, label: "Terraform", sub: "Infrastructure as code",
    info: "The cluster, networking, databases and key vault are all defined as code, with separate dev and prod settings and remote state. The CI/CD pipeline is what runs it." },
  { id: "git", x: 425, y: 12, w: 240, h: 58, label: "Git + CI/CD", sub: "GitHub Actions: build, test, deploy",
    info: "Pull requests run build and tests. Reusable workflows build container images and deploy to the environment that matches the branch." },
  { id: "docker", x: 725, y: 12, w: 190, h: 58, label: "Docker", sub: "Multi-stage image per service",
    info: "Each service is built into a small container image with a multi-stage Dockerfile: the SDK image builds and publishes, a slim runtime image runs it. The same image goes through dev and prod." },
  { id: "public", x: 10, y: 150, w: 135, h: 54, label: "Public clients", sub: "OAuth2 / JWT",
    info: "External consumers call the public API surface with tokens issued by the identity provider." },
  { id: "internal", x: 10, y: 240, w: 135, h: 54, label: "Internal services", sub: "Call services directly",
    info: "Internal services call the microservice APIs directly, by in-cluster service name or internal route, and do not go through the gateway." },
  { id: "gateway", x: 330, y: 138, w: 300, h: 46, label: "API gateway (Ocelot)", sub: "Routing, auth, public and internal routes",
    info: "The entry point for external consumers. It routes public requests to the services behind it and handles authentication. Internal service-to-service calls do not pass through it." },
  { id: "api", x: 215, y: 246, w: 450, h: 36, label: "API", sub: "Controllers, versioning, OpenAPI",
    info: "Thin controllers with versioned routes and OpenAPI documentation. Validates input and hands over to the application layer." },
  { id: "application", x: 215, y: 300, w: 450, h: 36, label: "Application", sub: "Use cases and business logic",
    info: "The business rules live here, written against interfaces only." },
  { id: "domain", x: 215, y: 354, w: 450, h: 36, label: "Domain", sub: "Entities, helpers, repository interfaces",
    info: "The core model. It owns the interfaces that the outer layers implement, so it depends on nothing else." },
  { id: "infrastructure", x: 215, y: 408, w: 450, h: 36, label: "Infrastructure (repositories)", sub: "Dapper, clients, messaging",
    info: "Implements the domain interfaces: database access with explicit SQL, HTTP clients with retry policies, and message publishing." },
  { id: "workers", x: 725, y: 250, w: 150, h: 60, label: "Workers", sub: "Scheduled and event-driven",
    info: "Background jobs that ingest data and react to events, built on the same layers as the API." },
  { id: "agent", x: 725, y: 150, w: 150, h: 60, label: "Grafana Agent", sub: "Container, receives OTLP",
    info: "Every service pushes OpenTelemetry traces over OTLP to a Grafana Agent container running next to the services. Logs are written as structured JSON." },
  { id: "grafana", x: 915, y: 150, w: 120, h: 60, label: "Grafana", sub: "Dashboards and logs",
    info: "Telemetry from the agent is explored and monitored in Grafana." },
  { id: "keyvault", x: 725, y: 352, w: 150, h: 60, label: "Azure Key Vault", sub: "Secrets and keys",
    info: "Connection strings and credentials are fetched from the key vault at startup and never stored in the repository." },
  { id: "eventhub", x: 725, y: 440, w: 150, h: 56, label: "Event Hub", sub: "Live data out to clients",
    info: "Live time-series data is exposed to clients through an event hub: the service publishes, and subscribed clients read the stream." },
  { id: "subscribers", x: 915, y: 440, w: 120, h: 56, label: "Subscribing clients", sub: "Read the stream",
    info: "External and internal consumers that read live data from the event hub instead of polling the databases." },
  { id: "sql", x: 200, y: 520, w: 180, h: 60, label: "SQL Server", sub: "Operational data",
    info: "Relational data such as master data and state, with versioned migrations." },
  { id: "pg", x: 400, y: 520, w: 180, h: 60, label: "PostgreSQL", sub: "Time-partitioned tables",
    info: "Time-series workloads using hypertables for prices, rates and readings." },
  { id: "tsdb", x: 600, y: 520, w: 180, h: 60, label: "Time-series DB", sub: "InfluxDB, live signals",
    info: "A dedicated time-series database for high-volume live signals, provisioned as infrastructure. Live data is also exposed to clients through the event hub." }
];

function architectureNodeSvg(node) {
  const centerX = node.x + node.w / 2;
  const isDatabase = node.id === "sql" || node.id === "pg" || node.id === "tsdb";
  const shape = isDatabase
    ? '<rect class="d-box d-db" x="' + node.x + '" y="' + node.y + '" width="' + node.w + '" height="' + node.h + '" rx="26" ry="10"/>'
    : '<rect class="d-box" x="' + node.x + '" y="' + node.y + '" width="' + node.w + '" height="' + node.h + '" rx="8"/>';
  const labelY = node.y + node.h / 2 - 3;
  const subY = node.y + node.h / 2 + 14;
  return '<g class="d-node" tabindex="0" role="button" data-id="' + node.id + '" aria-label="' + node.label + '">' +
    shape +
    '<text class="d-label" x="' + centerX + '" y="' + labelY + '" text-anchor="middle">' + node.label + '</text>' +
    '<text class="d-sub" x="' + centerX + '" y="' + subY + '" text-anchor="middle">' + node.sub + '</text>' +
    '</g>';
}

function arrowSvg(x1, y1, x2, y2, label, dashed) {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const dashClass = dashed ? " d-dashed" : "";
  let svg = '<line class="d-arrow' + dashClass + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="url(#d-arrowhead)"/>';
  if (label) {
    const labelX = (y1 === y2) ? midX - 28 : midX + 6;
    const labelY = (y1 === y2) ? midY - 6 : midY + 4;
    svg += '<text class="d-arrowlabel" x="' + labelX + '" y="' + labelY + '">' + label + '</text>';
  }
  return svg;
}

function createArchitectureDiagram() {
  const figure = document.createElement("figure");
  figure.className = "diagram";

  let svg = '<svg viewBox="0 0 1050 610" role="img" aria-label="System architecture overview">';
  svg += '<defs><marker id="d-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
    '<path class="d-arrowhead" d="M0 0 L10 5 L0 10 z"/></marker></defs>';

  // Cloud boundary
  svg += '<rect class="d-cloud" x="160" y="108" width="730" height="490" rx="14"/>';
  svg += '<text class="d-cloudlabel" x="176" y="128">Day-to-day stack: microservices on a managed Kubernetes cluster</text>';

  // Service boundary
  svg += '<rect class="d-service d-stack" x="203" y="206" width="490" height="244" rx="10"/>';
  svg += '<rect class="d-service" x="195" y="214" width="490" height="244" rx="10"/>';
  svg += '<text class="d-servicelabel" x="209" y="234">.NET microservice (a Docker container), layered; one of many</text>';

  // Arrows first so boxes sit on top
  svg += arrowSvg(225, 70, 225, 108, "provisions", false);
  svg += arrowSvg(425, 41, 320, 41, "runs apply", false);
  svg += arrowSvg(665, 41, 725, 41, "builds", false);
  svg += arrowSvg(820, 70, 820, 108, "runs as containers", false);
  svg += arrowSvg(545, 70, 545, 108, "deploys", false);
  svg += arrowSvg(145, 177, 330, 161, "", false);
  svg += arrowSvg(145, 267, 213, 264, "", false);
  svg += arrowSvg(480, 184, 480, 246, "", false);
  svg += arrowSvg(440, 282, 440, 300, "", false);
  svg += arrowSvg(440, 336, 440, 354, "", false);
  svg += arrowSvg(540, 408, 540, 390, "implements", true);
  svg += arrowSvg(685, 232, 725, 192, "OTLP", false);
  svg += arrowSvg(875, 180, 915, 180, "", false);
  svg += arrowSvg(685, 300, 725, 285, "", false);
  svg += arrowSvg(685, 420, 725, 388, "", true);
  svg += arrowSvg(290, 460, 290, 520, "SQL", false);
  svg += arrowSvg(490, 460, 490, 520, "", false);
  svg += arrowSvg(640, 460, 690, 520, "", false);
  svg += arrowSvg(685, 440, 725, 462, "publishes", false);
  svg += arrowSvg(875, 468, 915, 468, "", false);

  for (const node of architectureNodes) {
    svg += architectureNodeSvg(node);
  }
  svg += "</svg>";

  const caption = '<figcaption id="diagramCaption" aria-live="polite">Hover or tap a box to see what it stands for.</figcaption>';
  figure.innerHTML = svg + caption;

  const captionElement = figure.querySelector("#diagramCaption");
  const nodeElements = figure.querySelectorAll(".d-node");
  for (const nodeElement of nodeElements) {
    const nodeId = nodeElement.getAttribute("data-id");
    let nodeData = null;
    for (const candidate of architectureNodes) {
      if (candidate.id === nodeId) {
        nodeData = candidate;
      }
    }
    const showInfo = function () {
      captionElement.textContent = nodeData.label + ": " + nodeData.info;
    };
    nodeElement.addEventListener("mouseenter", showInfo);
    nodeElement.addEventListener("focus", showInfo);
    nodeElement.addEventListener("click", showInfo);
  }
  return figure;
}
