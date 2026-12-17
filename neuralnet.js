// Bachelor visual: a tiny neural network that classifies 5x5 pixel shapes.
// Draw a shape, watch the forward pass, then train it and see the weights change.
// Everything runs in the browser; the network and its training are written from scratch.
// Uses createSeededRandom from timeseries.js so the demo looks the same on every visit.

const nnGridSize = 5;
const nnPixelCount = nnGridSize * nnGridSize;
const nnHiddenCount = 10;
const nnLabels = ["line", "L", "plus"];
const nnLearningRate = 0.1;
const nnExamplesPerClassPerEpoch = 30;
const nnNoiseChance = 0.03;
const nnSmallSetPerClass = 4;
const nnSmallSetExtraNoise = 0.12;

function nnEmptyGrid() {
  return new Array(nnPixelCount).fill(0);
}

function nnSetPixel(grid, row, column) {
  if (row >= 0 && row < nnGridSize && column >= 0 && column < nnGridSize) {
    grid[row * nnGridSize + column] = 1;
  }
}

// Shapes are given by a few parameters, so the same class can sit in different places.
function nnDrawShape(labelIndex, shiftA, shiftB) {
  const grid = nnEmptyGrid();
  if (labelIndex === 0) {
    // line: a vertical bar in column shiftA (1..3)
    for (let row = 0; row < nnGridSize; row++) {
      nnSetPixel(grid, row, shiftA);
    }
  } else if (labelIndex === 1) {
    // L: a vertical bar in column shiftA (0..2) starting at row shiftB (0..1), with a foot to the right
    for (let offset = 0; offset < 4; offset++) {
      nnSetPixel(grid, shiftB + offset, shiftA);
    }
    for (let offset = 0; offset < 3; offset++) {
      nnSetPixel(grid, shiftB + 3, shiftA + offset);
    }
  } else {
    // plus: centred at row shiftB and column shiftA (both 1..3)
    nnSetPixel(grid, shiftB, shiftA);
    nnSetPixel(grid, shiftB - 1, shiftA);
    nnSetPixel(grid, shiftB + 1, shiftA);
    nnSetPixel(grid, shiftB, shiftA - 1);
    nnSetPixel(grid, shiftB, shiftA + 1);
  }
  return grid;
}

function nnPresetShape(labelIndex) {
  if (labelIndex === 0) {
    return nnDrawShape(0, 2, 0);
  }
  if (labelIndex === 1) {
    return nnDrawShape(1, 1, 0);
  }
  return nnDrawShape(2, 2, 2);
}

function nnRandomShape(labelIndex, random) {
  let shiftA = 0;
  let shiftB = 0;
  if (labelIndex === 0) {
    shiftA = 1 + Math.floor(random() * 3);
  } else if (labelIndex === 1) {
    shiftA = Math.floor(random() * 3);
    shiftB = Math.floor(random() * 2);
  } else {
    shiftA = 1 + Math.floor(random() * 3);
    shiftB = 1 + Math.floor(random() * 3);
  }
  const grid = nnDrawShape(labelIndex, shiftA, shiftB);
  for (let index = 0; index < nnPixelCount; index++) {
    if (random() < nnNoiseChance) {
      grid[index] = 1 - grid[index];
    }
  }
  return grid;
}

// Rotates the picture 90 degrees clockwise.
function nnRotate(grid) {
  const rotated = nnEmptyGrid();
  for (let row = 0; row < nnGridSize; row++) {
    for (let column = 0; column < nnGridSize; column++) {
      rotated[row * nnGridSize + column] = grid[(nnGridSize - 1 - column) * nnGridSize + row];
    }
  }
  return rotated;
}

function nnRotateTimes(grid, quarterTurns) {
  let result = grid;
  for (let turn = 0; turn < quarterTurns; turn++) {
    result = nnRotate(result);
  }
  return result;
}

function nnCreateNetwork(seed) {
  const random = createSeededRandom(seed);
  const network = { inputToHidden: [], hiddenBias: [], hiddenToOutput: [], outputBias: [] };
  for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
    const weights = [];
    for (let pixelIndex = 0; pixelIndex < nnPixelCount; pixelIndex++) {
      weights.push((random() - 0.5) * 0.6);
    }
    network.inputToHidden.push(weights);
    network.hiddenBias.push(0);
  }
  for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
    const weights = [];
    for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
      weights.push((random() - 0.5) * 0.6);
    }
    network.hiddenToOutput.push(weights);
    network.outputBias.push(0);
  }
  return network;
}

// Forward pass: weighted sums, a tanh activation in the hidden layer, softmax at the end.
function nnForward(network, input) {
  const hidden = [];
  for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
    let sum = network.hiddenBias[hiddenIndex];
    for (let pixelIndex = 0; pixelIndex < nnPixelCount; pixelIndex++) {
      sum += network.inputToHidden[hiddenIndex][pixelIndex] * input[pixelIndex];
    }
    hidden.push(Math.tanh(sum));
  }
  const scores = [];
  let largestScore = -Infinity;
  for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
    let sum = network.outputBias[outputIndex];
    for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
      sum += network.hiddenToOutput[outputIndex][hiddenIndex] * hidden[hiddenIndex];
    }
    scores.push(sum);
    if (sum > largestScore) {
      largestScore = sum;
    }
  }
  let total = 0;
  const probabilities = [];
  for (const score of scores) {
    const exponent = Math.exp(score - largestScore);
    probabilities.push(exponent);
    total += exponent;
  }
  for (let outputIndex = 0; outputIndex < probabilities.length; outputIndex++) {
    probabilities[outputIndex] = probabilities[outputIndex] / total;
  }
  return { hidden: hidden, probabilities: probabilities };
}

// One training step: forward pass, loss, backpropagation, then nudge every weight.
function nnTrainStep(network, input, labelIndex) {
  const result = nnForward(network, input);
  const loss = -Math.log(Math.max(result.probabilities[labelIndex], 1e-9));

  const outputError = [];
  for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
    const target = outputIndex === labelIndex ? 1 : 0;
    outputError.push(result.probabilities[outputIndex] - target);
  }

  const hiddenError = [];
  for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
    let backSum = 0;
    for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
      backSum += network.hiddenToOutput[outputIndex][hiddenIndex] * outputError[outputIndex];
    }
    const activation = result.hidden[hiddenIndex];
    hiddenError.push(backSum * (1 - activation * activation));
  }

  for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
    for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
      network.hiddenToOutput[outputIndex][hiddenIndex] -= nnLearningRate * outputError[outputIndex] * result.hidden[hiddenIndex];
    }
    network.outputBias[outputIndex] -= nnLearningRate * outputError[outputIndex];
  }
  for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
    for (let pixelIndex = 0; pixelIndex < nnPixelCount; pixelIndex++) {
      network.inputToHidden[hiddenIndex][pixelIndex] -= nnLearningRate * hiddenError[hiddenIndex] * input[pixelIndex];
    }
    network.hiddenBias[hiddenIndex] -= nnLearningRate * hiddenError[hiddenIndex];
  }
  return loss;
}

function nnPredictedLabel(probabilities) {
  let bestIndex = 0;
  for (let index = 1; index < probabilities.length; index++) {
    if (probabilities[index] > probabilities[bestIndex]) {
      bestIndex = index;
    }
  }
  return bestIndex;
}

function nnCreateTestSets() {
  const random = createSeededRandom(99);
  const upright = [];
  const rotated = [];
  for (let labelIndex = 0; labelIndex < nnLabels.length; labelIndex++) {
    for (let count = 0; count < 20; count++) {
      const grid = nnRandomShape(labelIndex, random);
      upright.push({ input: grid, label: labelIndex });
      const quarterTurns = 1 + Math.floor(random() * 3);
      rotated.push({ input: nnRotateTimes(grid, quarterTurns), label: labelIndex });
    }
  }
  return { upright: upright, rotated: rotated };
}

function nnAccuracy(network, examples) {
  let correct = 0;
  for (const example of examples) {
    const result = nnForward(network, example.input);
    if (nnPredictedLabel(result.probabilities) === example.label) {
      correct++;
    }
  }
  return Math.round((correct / examples.length) * 100);
}

// Average cross-entropy loss over a list of labelled examples.
function nnMeanLoss(network, examples) {
  let lossTotal = 0;
  for (const example of examples) {
    const result = nnForward(network, example.input);
    lossTotal += -Math.log(Math.max(result.probabilities[example.label], 1e-9));
  }
  return lossTotal / examples.length;
}

// The overfitting demo trains on only a handful of noisy shapes, and one label is wrong on purpose.
function nnCreateSmallTrainSet() {
  const random = createSeededRandom(5);
  const examples = [];
  for (let labelIndex = 0; labelIndex < nnLabels.length; labelIndex++) {
    for (let count = 0; count < nnSmallSetPerClass; count++) {
      const grid = nnRandomShape(labelIndex, random);
      for (let pixelIndex = 0; pixelIndex < nnPixelCount; pixelIndex++) {
        if (random() < nnSmallSetExtraNoise) {
          grid[pixelIndex] = 1 - grid[pixelIndex];
        }
      }
      examples.push({ input: grid, label: labelIndex });
    }
  }
  // Give one example a wrong label, the way real data sometimes has mistakes
  examples[1].label = (examples[1].label + 1) % nnLabels.length;
  return examples;
}

function createNeuralNetLab() {
  const figure = document.createElement("figure");
  figure.className = "diagram nnlab";

  const testSets = nnCreateTestSets();
  let network = nnCreateNetwork(7);
  let trainRandom = createSeededRandom(42);
  let input = nnPresetShape(1);
  let teachLabel = 1;
  let includeRotations = false;
  let lossHistory = [];
  let validationLossHistory = [];
  let memoriseMode = false;
  const smallTrainSet = nnCreateSmallTrainSet();
  let message = "Untrained: the weights are random, so every answer is a guess.";

  const topRow = document.createElement("div");
  topRow.className = "nn-top";
  const inputPanel = document.createElement("div");
  inputPanel.className = "nn-panel";
  const networkPanel = document.createElement("div");
  networkPanel.className = "nn-panel nn-network";
  const trainPanel = document.createElement("div");
  trainPanel.className = "nn-panel nn-train";
  const caption = document.createElement("p");
  caption.className = "tl-note";
  const moreDetails = document.createElement("details");
  moreDetails.className = "il-more";
  const moreSummary = document.createElement("summary");
  moreSummary.textContent = "How does this work, and more experiments? (optional)";
  moreDetails.appendChild(moreSummary);
  const readNote = document.createElement("p");
  readNote.className = "tl-note";
  readNote.textContent = "How to read it: each pixel becomes a 0 or a 1, so 25 numbers go in. Weights turn them into 10 hidden neurons and then into a probability per label. Line thickness is the weight (blue positive, red negative). One epoch is one pass over all the training shapes. Train 1 epoch goes one pass at a time, and Reset weights starts over.";
  moreDetails.appendChild(readNote);
  const moreHost = document.createElement("div");
  moreDetails.appendChild(moreHost);

  function runEpoch() {
    const examples = [];
    if (memoriseMode) {
      for (const smallExample of smallTrainSet) {
        examples.push(smallExample);
      }
    }
    for (let labelIndex = 0; labelIndex < nnLabels.length && !memoriseMode; labelIndex++) {
      for (let count = 0; count < nnExamplesPerClassPerEpoch; count++) {
        let grid = nnRandomShape(labelIndex, trainRandom);
        if (includeRotations) {
          grid = nnRotateTimes(grid, Math.floor(trainRandom() * 4));
        }
        examples.push({ input: grid, label: labelIndex });
      }
    }
    for (let index = examples.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(trainRandom() * (index + 1));
      const held = examples[index];
      examples[index] = examples[swapIndex];
      examples[swapIndex] = held;
    }
    let lossTotal = 0;
    for (const example of examples) {
      lossTotal += nnTrainStep(network, example.input, example.label);
    }
    lossHistory.push(lossTotal / examples.length);
    validationLossHistory.push(nnMeanLoss(network, testSets.upright));
  }

  // Compares how the loss on the training shapes and on unseen shapes has moved.
  function describeOverfitting() {
    const trainAccuracy = nnAccuracy(network, smallTrainSet);
    let bestEpochIndex = 0;
    for (let epochIndex = 1; epochIndex < validationLossHistory.length; epochIndex++) {
      if (validationLossHistory[epochIndex] < validationLossHistory[bestEpochIndex]) {
        bestEpochIndex = epochIndex;
      }
    }
    const latestValidationLoss = validationLossHistory[validationLossHistory.length - 1];
    const bestValidationLoss = validationLossHistory[bestEpochIndex];
    if (trainAccuracy === 100 && latestValidationLoss > bestValidationLoss + 0.3) {
      return "Overfitting: it has memorised the 12 training shapes (100% right on them, even the one with a wrong label) but does worse on shapes it has never seen. The loss on unseen shapes was lowest after epoch " + (bestEpochIndex + 1) + " and has risen since.";
    }
    return "Training on only 12 shapes. Keep training and compare the two curves: the loss on the training shapes keeps falling, but what matters is the loss on shapes it has not seen.";
  }

  function trainEpochs(epochCount) {
    for (let count = 0; count < epochCount; count++) {
      runEpoch();
    }
    const uprightAccuracy = nnAccuracy(network, testSets.upright);
    const rotatedAccuracy = nnAccuracy(network, testSets.rotated);
    if (memoriseMode) {
      message = describeOverfitting();
    } else if (!includeRotations && uprightAccuracy - rotatedAccuracy > 15) {
      message = "It handles upright shapes well but fumbles rotated ones: it has only ever seen them upright.";
    } else if (includeRotations && rotatedAccuracy >= 85) {
      message = "With rotated copies in the training data, it copes with rotated shapes almost as well as upright ones.";
    } else {
      message = "Training: the loss falls as the weights are nudged after every example.";
    }
  }

  function resetNetwork() {
    network = nnCreateNetwork(7);
    trainRandom = createSeededRandom(42);
    lossHistory = [];
    validationLossHistory = [];
    message = "Untrained: the weights are random, so every answer is a guess.";
  }

  function renderInputPanel() {
    inputPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "Draw a shape";
    inputPanel.appendChild(heading);
    const hint = document.createElement("p");
    hint.className = "tl-note";
    hint.textContent = "Click pixels to draw, or press a preset. The network guesses what it is.";
    inputPanel.appendChild(hint);

    const gridElement = document.createElement("div");
    gridElement.className = "nn-grid";
    for (let index = 0; index < nnPixelCount; index++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "nn-cell" + (input[index] === 1 ? " nn-on" : "");
      cell.setAttribute("aria-label", "Pixel " + (index + 1) + (input[index] === 1 ? " on" : " off"));
      cell.setAttribute("aria-pressed", input[index] === 1 ? "true" : "false");
      cell.addEventListener("click", function () {
        input[index] = 1 - input[index];
        render();
      });
      gridElement.appendChild(cell);
    }
    inputPanel.appendChild(gridElement);

    const presetBar = document.createElement("div");
    presetBar.className = "ts-bar";
    for (let labelIndex = 0; labelIndex < nnLabels.length; labelIndex++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav";
      button.textContent = nnLabels[labelIndex];
      button.addEventListener("click", function () {
        input = nnPresetShape(labelIndex);
        render();
      });
      presetBar.appendChild(button);
    }
    const rotateButton = document.createElement("button");
    rotateButton.type = "button";
    rotateButton.className = "nav";
    rotateButton.textContent = "Rotate 90°";
    rotateButton.addEventListener("click", function () {
      input = nnRotate(input);
      render();
    });
    presetBar.appendChild(rotateButton);
    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.className = "nav";
    clearButton.textContent = "Clear";
    clearButton.addEventListener("click", function () {
      input = nnEmptyGrid();
      render();
    });
    presetBar.appendChild(clearButton);
    inputPanel.appendChild(presetBar);
  }

  function renderNetworkPanel() {
    const result = nnForward(network, input);
    const width = 600;
    const height = 350;
    const inputX = 40;
    const hiddenX = 300;
    const outputX = 540;

    function inputY(index) {
      return 18 + index * 13;
    }
    function hiddenY(index) {
      return 32 + index * 32;
    }
    function outputY(index) {
      return 95 + index * 80;
    }

    let svg = '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Neural network with the current input, hidden activations and output probabilities">';

    for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
      for (let pixelIndex = 0; pixelIndex < nnPixelCount; pixelIndex++) {
        const weight = network.inputToHidden[hiddenIndex][pixelIndex];
        if (Math.abs(weight) < 0.3) {
          continue;
        }
        const strength = Math.min(0.5, Math.abs(weight) * 0.25);
        const edgeClass = weight > 0 ? "nn-edge-pos" : "nn-edge-neg";
        svg += '<line class="' + edgeClass + '" style="opacity:' + strength.toFixed(2) + '" x1="' + inputX + '" y1="' + inputY(pixelIndex) + '" x2="' + hiddenX + '" y2="' + hiddenY(hiddenIndex) + '"/>';
      }
    }
    for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
      for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
        const weight = network.hiddenToOutput[outputIndex][hiddenIndex];
        const thickness = Math.min(4, 0.4 + Math.abs(weight) * 1.6);
        const edgeClass = weight > 0 ? "nn-edge-pos" : "nn-edge-neg";
        svg += '<line class="' + edgeClass + '" style="opacity:0.7" stroke-width="' + thickness.toFixed(2) + '" x1="' + hiddenX + '" y1="' + hiddenY(hiddenIndex) + '" x2="' + outputX + '" y2="' + outputY(outputIndex) + '"/>';
      }
    }

    for (let pixelIndex = 0; pixelIndex < nnPixelCount; pixelIndex++) {
      const nodeClass = input[pixelIndex] === 1 ? "nn-node nn-node-on" : "nn-node";
      svg += '<circle class="' + nodeClass + '" cx="' + inputX + '" cy="' + inputY(pixelIndex) + '" r="5"/>';
    }
    for (let hiddenIndex = 0; hiddenIndex < nnHiddenCount; hiddenIndex++) {
      const activation = result.hidden[hiddenIndex];
      const fillClass = activation >= 0 ? "nn-fill-pos" : "nn-fill-neg";
      svg += '<circle class="nn-node" cx="' + hiddenX + '" cy="' + hiddenY(hiddenIndex) + '" r="11"/>';
      svg += '<circle class="' + fillClass + '" style="opacity:' + Math.abs(activation).toFixed(2) + '" cx="' + hiddenX + '" cy="' + hiddenY(hiddenIndex) + '" r="11"/>';
    }
    const predictedIndex = nnPredictedLabel(result.probabilities);
    for (let outputIndex = 0; outputIndex < nnLabels.length; outputIndex++) {
      const probability = result.probabilities[outputIndex];
      const winnerClass = outputIndex === predictedIndex ? " nn-winner" : "";
      svg += '<circle class="nn-node' + winnerClass + '" cx="' + outputX + '" cy="' + outputY(outputIndex) + '" r="20"/>';
      svg += '<circle class="nn-fill-pos" style="opacity:' + probability.toFixed(2) + '" cx="' + outputX + '" cy="' + outputY(outputIndex) + '" r="20"/>';
      svg += '<text class="nn-out-label" x="' + outputX + '" y="' + (outputY(outputIndex) + 4) + '" text-anchor="middle">' + Math.round(probability * 100) + '%</text>';
      svg += '<text class="nn-out-name" x="' + (outputX - 28) + '" y="' + (outputY(outputIndex) + 4) + '" text-anchor="end">' + nnLabels[outputIndex] + '</text>';
    }
    svg += '<text class="nn-col" x="' + inputX + '" y="' + (height - 4) + '" text-anchor="middle">input: 25 pixels</text>';
    svg += '<text class="nn-col" x="' + hiddenX + '" y="' + (height - 4) + '" text-anchor="middle">hidden: 10 neurons</text>';
    svg += '<text class="nn-col" x="' + outputX + '" y="' + (height - 4) + '" text-anchor="middle">output: label</text>';
    svg += "</svg>";

    networkPanel.innerHTML = "<h4>The network's guess</h4>" + svg +
      '<p class="tl-note">It guesses: <strong>' + nnLabels[predictedIndex] + "</strong></p>";
  }

  function renderTrainPanel() {
    trainPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "Train it";
    moreHost.textContent = "";
    trainPanel.appendChild(heading);

    const howTo = document.createElement("p");
    howTo.className = "nn-howto";
    howTo.innerHTML = "<strong>Press Train 20 epochs</strong> and watch the loss fall and the accuracy rise. Then draw a shape above and see if it guesses right.";
    trainPanel.appendChild(howTo);

    const buttonBar = document.createElement("div");
    buttonBar.className = "ts-bar";
    function addButton(label, onClick, isPrimary) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = isPrimary === true ? "nav nav-primary" : "nav";
      button.textContent = label;
      button.addEventListener("click", onClick);
      buttonBar.appendChild(button);
    }
    addButton("Train 1 epoch", function () {
      trainEpochs(1);
      render();
    });
    addButton("Train 20 epochs", function () {
      trainEpochs(20);
      render();
    }, true);
    addButton("Reset weights", function () {
      resetNetwork();
      render();
    });
    trainPanel.appendChild(buttonBar);

    const augmentLabel = document.createElement("label");
    augmentLabel.className = "nn-check";
    const augmentBox = document.createElement("input");
    augmentBox.type = "checkbox";
    augmentBox.checked = includeRotations;
    augmentBox.addEventListener("change", function () {
      includeRotations = augmentBox.checked;
      message = includeRotations ? "Training will now include rotated copies of every example. Reset and train to compare." : "Training uses upright shapes only.";
      render();
    });
    augmentLabel.appendChild(augmentBox);
    augmentLabel.appendChild(document.createTextNode(" Also train on rotated copies (data augmentation)"));
    moreHost.appendChild(augmentLabel);

    const memoriseLabel = document.createElement("label");
    memoriseLabel.className = "nn-check";
    const memoriseBox = document.createElement("input");
    memoriseBox.type = "checkbox";
    memoriseBox.checked = memoriseMode;
    memoriseBox.addEventListener("change", function () {
      memoriseMode = memoriseBox.checked;
      resetNetwork();
      message = memoriseMode ? "Overfitting demo: the network now trains on just 12 noisy shapes (one has a wrong label). Press Train 20 epochs a few times." : "Back to fresh training shapes every epoch.";
      render();
    });
    memoriseLabel.appendChild(memoriseBox);
    memoriseLabel.appendChild(document.createTextNode(" Overfitting demo: train on only 12 shapes"));
    moreHost.appendChild(memoriseLabel);

    const uprightAccuracy = nnAccuracy(network, testSets.upright);
    const rotatedAccuracy = nnAccuracy(network, testSets.rotated);
    const accuracy = document.createElement("div");
    accuracy.className = "nn-accuracy";
    if (memoriseMode) {
      accuracy.innerHTML = "Accuracy on its 12 training shapes: <strong>" + nnAccuracy(network, smallTrainSet) + "%</strong><br>Accuracy on unseen shapes: <strong>" + uprightAccuracy + "%</strong>";
    } else {
      accuracy.innerHTML = "Accuracy on upright test shapes: <strong>" + uprightAccuracy + "%</strong><br>Accuracy on rotated test shapes: <strong>" + rotatedAccuracy + "%</strong>";
    }
    trainPanel.appendChild(accuracy);

    // Loss curve
    const chartWidth = 260;
    const chartHeight = 70;
    let lossSvg = '<svg viewBox="0 0 ' + chartWidth + " " + chartHeight + '" role="img" aria-label="Training loss per epoch">';
    lossSvg += '<line class="t-grid" x1="0" y1="' + (chartHeight - 1) + '" x2="' + chartWidth + '" y2="' + (chartHeight - 1) + '"/>';
    if (lossHistory.length > 0) {
      let maxLoss = Math.max(1.2, lossHistory[0]);
      if (memoriseMode) {
        for (const validationLoss of validationLossHistory) {
          maxLoss = Math.max(maxLoss, validationLoss);
        }
      }
      function buildPath(history) {
        let pathData = "";
        for (let epochIndex = 0; epochIndex < history.length; epochIndex++) {
          const x = history.length === 1 ? 0 : (epochIndex / (history.length - 1)) * (chartWidth - 4) + 2;
          const y = chartHeight - 4 - (history[epochIndex] / maxLoss) * (chartHeight - 10);
          pathData += (epochIndex === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
        }
        return pathData;
      }
      lossSvg += '<path class="t-line" d="' + buildPath(lossHistory) + '"/>';
      if (memoriseMode) {
        lossSvg += '<path class="nn-val" d="' + buildPath(validationLossHistory) + '"/>';
      }
    }
    lossSvg += "</svg>";
    const lossBox = document.createElement("div");
    lossBox.className = "nn-loss";
    const lossText = lossHistory.length === 0 ? "no training yet" : "loss " + lossHistory[lossHistory.length - 1].toFixed(2) + " after " + lossHistory.length + " epochs";
    let legend = "";
    if (memoriseMode) {
      legend = '<div class="nn-legend"><span class="nn-key-train">solid: loss on training shapes</span> <span class="nn-key-val">dashed: loss on unseen shapes</span></div>';
    }
    lossBox.innerHTML = "<div>Loss per epoch: " + lossText + "</div>" + legend + lossSvg;
    trainPanel.appendChild(lossBox);

    // Teach the current drawing
    const teachRow = document.createElement("div");
    teachRow.className = "ts-bar";
    const teachText = document.createElement("span");
    teachText.className = "tl-note";
    teachText.textContent = "Teach the drawing as:";
    teachRow.appendChild(teachText);
    for (let labelIndex = 0; labelIndex < nnLabels.length; labelIndex++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav" + (labelIndex === teachLabel ? " ts-on" : "");
      button.textContent = nnLabels[labelIndex];
      button.addEventListener("click", function () {
        teachLabel = labelIndex;
        render();
      });
      teachRow.appendChild(button);
    }
    const teachButton = document.createElement("button");
    teachButton.type = "button";
    teachButton.className = "nav";
    teachButton.textContent = "Learn it (10 steps)";
    teachButton.addEventListener("click", function () {
      for (let step = 0; step < 10; step++) {
        nnTrainStep(network, input, teachLabel);
      }
      message = "Ten weight updates on this one drawing: its probability for '" + nnLabels[teachLabel] + "' went up.";
      render();
    });
    teachRow.appendChild(teachButton);
    moreHost.appendChild(teachRow);

    const status = document.createElement("p");
    status.className = "tl-note";
    status.setAttribute("aria-live", "polite");
    status.textContent = message;
    trainPanel.appendChild(status);
  }

  function render() {
    renderInputPanel();
    renderNetworkPanel();
    renderTrainPanel();
  }

  caption.textContent = "The answer is a probability per label. A CNN swaps these dense weights for small shared filters that slide over the image, so a pattern is found wherever it sits (you can watch that window move in the picture lab below). A GAN uses the same ingredients twice: a generator network makes images from noise, and a discriminator network (a classifier like this one) tries to tell real from fake, each trained against the other.";

  topRow.appendChild(inputPanel);
  topRow.appendChild(networkPanel);
  figure.appendChild(topRow);
  moreDetails.appendChild(caption);
  figure.appendChild(trainPanel);
  figure.appendChild(moreDetails);
  render();
  return figure;
}
