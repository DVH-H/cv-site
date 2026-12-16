// A small Swagger-style API documentation demo.
// The "server" is a few lines of JavaScript with in-memory data: nothing is sent over the network.

const apiDemoSeedDevices = [
  { id: 1, name: "Turbine A", status: "online", powerKw: 2400 },
  { id: 2, name: "Turbine B", status: "offline", powerKw: 0 },
  { id: 3, name: "Solar park C", status: "online", powerKw: 1150 }
];

const apiDemoOperations = [
  {
    method: "GET", path: "/api/v1/devices", summary: "List devices",
    description: "Returns all devices. Use the optional status filter to narrow the list.",
    hasIdParameter: false, hasStatusFilter: true, bodyTemplate: null,
    responses: [{ code: 200, text: "List of devices" }]
  },
  {
    method: "GET", path: "/api/v1/devices/{id}", summary: "Get one device",
    description: "Returns a single device by its id.",
    hasIdParameter: true, hasStatusFilter: false, bodyTemplate: null,
    responses: [{ code: 200, text: "The device" }, { code: 404, text: "No device with that id" }]
  },
  {
    method: "POST", path: "/api/v1/devices", summary: "Create a device",
    description: "Creates a new device. The server assigns the id and returns the location of the new resource.",
    hasIdParameter: false, hasStatusFilter: false,
    bodyTemplate: { name: "Turbine D", status: "online", powerKw: 3000 },
    responses: [{ code: 201, text: "Created" }, { code: 400, text: "Invalid or missing fields" }]
  },
  {
    method: "PUT", path: "/api/v1/devices/{id}", summary: "Replace a device",
    description: "Replaces the whole device. Fields that are left out are reset to their defaults.",
    hasIdParameter: true, hasStatusFilter: false,
    bodyTemplate: { name: "Turbine A (renamed)", status: "online", powerKw: 2500 },
    responses: [{ code: 200, text: "Updated device" }, { code: 400, text: "Invalid or missing fields" }, { code: 404, text: "No device with that id" }]
  },
  {
    method: "DELETE", path: "/api/v1/devices/{id}", summary: "Delete a device",
    description: "Removes the device. Nothing is returned on success.",
    hasIdParameter: true, hasStatusFilter: false, bodyTemplate: null,
    responses: [{ code: 204, text: "Deleted, no content" }, { code: 404, text: "No device with that id" }]
  }
];

const apiDemoStatusText = {
  200: "OK", 201: "Created", 204: "No Content", 400: "Bad Request", 404: "Not Found"
};

function apiDemoEscape(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function createApiDemo() {
  let devices = [];
  let nextId = 4;

  function resetData() {
    devices = [];
    for (const seedDevice of apiDemoSeedDevices) {
      devices.push({ id: seedDevice.id, name: seedDevice.name, status: seedDevice.status, powerKw: seedDevice.powerKw });
    }
    nextId = 4;
  }
  resetData();

  function findDeviceIndex(deviceId) {
    for (let index = 0; index < devices.length; index++) {
      if (devices[index].id === deviceId) {
        return index;
      }
    }
    return -1;
  }

  // Reads the body text and checks the fields. Returns { error } or { device }.
  function readDeviceFromBody(bodyText) {
    let parsedBody = null;
    try {
      parsedBody = JSON.parse(bodyText);
    } catch (parseError) {
      return { error: "Request body is not valid JSON." };
    }
    if (parsedBody === null || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
      return { error: "Request body must be a JSON object." };
    }
    if (typeof parsedBody.name !== "string" || parsedBody.name.trim() === "") {
      return { error: "Field 'name' is required and must be text." };
    }
    let status = "offline";
    if (parsedBody.status !== undefined) {
      if (parsedBody.status !== "online" && parsedBody.status !== "offline") {
        return { error: "Field 'status' must be 'online' or 'offline'." };
      }
      status = parsedBody.status;
    }
    let powerKw = 0;
    if (parsedBody.powerKw !== undefined) {
      if (typeof parsedBody.powerKw !== "number" || parsedBody.powerKw < 0) {
        return { error: "Field 'powerKw' must be a number, zero or more." };
      }
      powerKw = parsedBody.powerKw;
    }
    return { device: { name: parsedBody.name.trim(), status: status, powerKw: powerKw } };
  }

  // The mock server: takes a request, returns { status, headers, body }.
  function handleRequest(operation, idText, statusFilter, bodyText) {
    const jsonHeaders = { "content-type": "application/json; charset=utf-8" };
    let deviceId = null;
    let deviceIndex = -1;
    if (operation.hasIdParameter) {
      deviceId = Number(idText);
      if (idText.trim() === "" || !Number.isInteger(deviceId)) {
        return { status: 400, headers: jsonHeaders, body: { error: "Path parameter 'id' must be a whole number." } };
      }
      deviceIndex = findDeviceIndex(deviceId);
    }

    if (operation.method === "GET" && !operation.hasIdParameter) {
      const matchingDevices = [];
      for (const device of devices) {
        if (statusFilter === "" || device.status === statusFilter) {
          matchingDevices.push(device);
        }
      }
      return { status: 200, headers: jsonHeaders, body: matchingDevices };
    }

    if (operation.method === "GET") {
      if (deviceIndex < 0) {
        return { status: 404, headers: jsonHeaders, body: { error: "Device " + deviceId + " not found." } };
      }
      return { status: 200, headers: jsonHeaders, body: devices[deviceIndex] };
    }

    if (operation.method === "POST") {
      const readResult = readDeviceFromBody(bodyText);
      if (readResult.error) {
        return { status: 400, headers: jsonHeaders, body: { error: readResult.error } };
      }
      const newDevice = { id: nextId, name: readResult.device.name, status: readResult.device.status, powerKw: readResult.device.powerKw };
      nextId++;
      devices.push(newDevice);
      const createdHeaders = { "content-type": jsonHeaders["content-type"], "location": "/api/v1/devices/" + newDevice.id };
      return { status: 201, headers: createdHeaders, body: newDevice };
    }

    if (operation.method === "PUT") {
      if (deviceIndex < 0) {
        return { status: 404, headers: jsonHeaders, body: { error: "Device " + deviceId + " not found." } };
      }
      const readResult = readDeviceFromBody(bodyText);
      if (readResult.error) {
        return { status: 400, headers: jsonHeaders, body: { error: readResult.error } };
      }
      const replacedDevice = { id: deviceId, name: readResult.device.name, status: readResult.device.status, powerKw: readResult.device.powerKw };
      devices[deviceIndex] = replacedDevice;
      return { status: 200, headers: jsonHeaders, body: replacedDevice };
    }

    // DELETE
    if (deviceIndex < 0) {
      return { status: 404, headers: jsonHeaders, body: { error: "Device " + deviceId + " not found." } };
    }
    devices.splice(deviceIndex, 1);
    return { status: 204, headers: {}, body: null };
  }

  function buildOperationHtml(operation, operationIndex) {
    const methodClass = "api-" + operation.method.toLowerCase();
    let html = '<details class="api-op ' + methodClass + '" data-index="' + operationIndex + '">';
    html += '<summary><span class="api-method">' + operation.method + "</span>" +
      "<code>" + apiDemoEscape(operation.path) + '</code><span class="api-summary">' + apiDemoEscape(operation.summary) + "</span></summary>";
    html += '<div class="api-body"><p>' + apiDemoEscape(operation.description) + "</p>";

    if (operation.hasIdParameter || operation.hasStatusFilter) {
      html += '<h4>Parameters</h4><div class="api-params">';
      if (operation.hasIdParameter) {
        html += '<label><span><strong>id</strong> <em>path, integer, required</em></span><input class="api-id" type="text" value="1"></label>';
      }
      if (operation.hasStatusFilter) {
        html += '<label><span><strong>status</strong> <em>query, optional</em></span><select class="api-status"><option value="">(any)</option><option>online</option><option>offline</option></select></label>';
      }
      html += "</div>";
    }
    if (operation.bodyTemplate !== null) {
      html += '<h4>Request body <em>application/json</em></h4>' +
        '<textarea class="api-request" rows="5" spellcheck="false">' + apiDemoEscape(JSON.stringify(operation.bodyTemplate, null, 2)) + "</textarea>";
    }
    html += '<div class="api-actions"><button type="button" class="api-execute">Execute</button></div>';
    html += '<div class="api-live" hidden></div>';

    html += "<h4>Documented responses</h4><table class=\"api-responses\"><tbody>";
    for (const response of operation.responses) {
      html += "<tr><td><code>" + response.code + "</code></td><td>" + apiDemoEscape(response.text) + "</td></tr>";
    }
    html += "</tbody></table></div></details>";
    return html;
  }

  function buildResponseHtml(response, requestLine) {
    const statusClass = response.status < 300 ? "api-ok" : "api-error";
    const statusName = apiDemoStatusText[response.status] || "";
    let html = "<h4>Server response</h4>";
    html += '<div class="api-curl"><code>' + apiDemoEscape(requestLine) + "</code></div>";
    html += '<div class="api-status-line"><span class="api-code ' + statusClass + '">' + response.status + "</span> " + statusName + "</div>";
    const headerLines = [];
    for (const headerName of Object.keys(response.headers)) {
      headerLines.push(headerName + ": " + response.headers[headerName]);
    }
    if (headerLines.length > 0) {
      html += '<pre class="api-headers">' + apiDemoEscape(headerLines.join("\n")) + "</pre>";
    }
    if (response.body === null) {
      html += '<pre class="api-json">(no content)</pre>';
    } else {
      html += '<pre class="api-json">' + apiDemoEscape(JSON.stringify(response.body, null, 2)) + "</pre>";
    }
    return html;
  }

  const figure = document.createElement("figure");
  figure.className = "diagram apidemo";

  let html = '<div class="api-head"><div><strong>Device API</strong> <span class="api-version">1.0</span> <span class="api-oas">OAS 3</span></div>' +
    '<div class="api-server">Server: https://api.example.com (mock, runs in your browser)</div></div>';
  html += '<div class="api-tag">devices <span>Read and manage devices</span></div>';
  for (let operationIndex = 0; operationIndex < apiDemoOperations.length; operationIndex++) {
    html += buildOperationHtml(apiDemoOperations[operationIndex], operationIndex);
  }
  html += '<div class="api-footer"><button type="button" class="api-reset">Reset demo data</button>' +
    '<span>Open an operation, adjust the input and press Execute. POST, PUT and DELETE change the data until you reset it.</span></div>';
  figure.innerHTML = html;

  const operationElements = figure.querySelectorAll(".api-op");
  for (const operationElement of operationElements) {
    const operation = apiDemoOperations[Number(operationElement.getAttribute("data-index"))];
    const executeButton = operationElement.querySelector(".api-execute");
    const liveElement = operationElement.querySelector(".api-live");
    executeButton.addEventListener("click", function () {
      const idInput = operationElement.querySelector(".api-id");
      const statusSelect = operationElement.querySelector(".api-status");
      const bodyInput = operationElement.querySelector(".api-request");
      const idText = idInput === null ? "" : idInput.value;
      const statusFilter = statusSelect === null ? "" : statusSelect.value;
      const bodyText = bodyInput === null ? "" : bodyInput.value;

      let requestPath = operation.path;
      if (operation.hasIdParameter) {
        requestPath = requestPath.replace("{id}", encodeURIComponent(idText.trim()));
      }
      if (statusFilter !== "") {
        requestPath += "?status=" + statusFilter;
      }
      const requestLine = operation.method + " " + requestPath;

      liveElement.hidden = false;
      liveElement.innerHTML = '<div class="api-wait">Executing...</div>';
      window.setTimeout(function () {
        const response = handleRequest(operation, idText, statusFilter, bodyText);
        liveElement.innerHTML = buildResponseHtml(response, requestLine);
      }, 180);
    });
  }

  figure.querySelector(".api-reset").addEventListener("click", function () {
    resetData();
    const liveElements = figure.querySelectorAll(".api-live");
    for (const liveElement of liveElements) {
      liveElement.hidden = true;
      liveElement.innerHTML = "";
    }
  });

  return figure;
}
