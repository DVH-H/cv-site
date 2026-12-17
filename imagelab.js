// Bachelor visual: how a computer sees a colour picture (three matrices) and how a tiny GAN learns to draw one.
// Needs ganlab_core.js (the networks) and createSeededRandom from timeseries.js.

const ilSampleCount = 6;
const ilLearningRate = 0.05;

function ilChannelsFromVector(vector) {
  const channels = [[], [], []];
  for (let row = 0; row < ganImageWidth; row++) {
    for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
      channels[channelIndex].push([]);
    }
    for (let column = 0; column < ganImageWidth; column++) {
      for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
        const value = vector[(row * ganImageWidth + column) * 3 + channelIndex];
        channels[channelIndex][row].push(Math.round(value * 255));
      }
    }
  }
  return channels;
}

// A small picture drawn as a grid of coloured squares.
function ilPictureHtml(channels, cssClass) {
  let html = '<div class="' + cssClass + '">';
  for (let row = 0; row < ganImageWidth; row++) {
    for (let column = 0; column < ganImageWidth; column++) {
      html += '<span style="background:rgb(' + channels[0][row][column] + "," + channels[1][row][column] + "," + channels[2][row][column] + ')"></span>';
    }
  }
  return html + "</div>";
}

function createImageLab() {
  const figure = document.createElement("figure");
  figure.className = "diagram imglab";

  const channelNames = ["Red", "Green", "Blue"];
  const channelColors = [[230, 70, 70], [60, 190, 90], [70, 130, 240]];

  let pictureIndex = 0;
  let ganState = ganCreateState(11);
  const noiseRandom = createSeededRandom(77);
  const sampleNoises = [];
  for (let sampleIndex = 0; sampleIndex < ilSampleCount; sampleIndex++) {
    sampleNoises.push(ganRandomNoise(noiseRandom));
  }
  let selectedRow = 3;
  let selectedColumn = 3;
  let inspected = { label: "", channels: ganPictureToChannels(ganPictures[0]), isGenerated: false };
  inspected.label = ganPictures[0].name;
  let message = "Untrained: the pictures are just noise. Press Train 1000 steps.";

  const topRow = document.createElement("div");
  topRow.className = "il-top";
  const pickPanel = document.createElement("div");
  pickPanel.className = "nn-panel";
  const matrixPanel = document.createElement("div");
  matrixPanel.className = "nn-panel il-matrices";
  const moreDetails = document.createElement("details");
  moreDetails.className = "il-more";
  const moreSummary = document.createElement("summary");
  moreSummary.textContent = "How does this work? (optional)";
  moreDetails.appendChild(moreSummary);
  const stepHost = document.createElement("div");
  const windowPanel = document.createElement("div");
  windowPanel.className = "nn-panel tx-panel il-window-panel";
  const ganPanel = document.createElement("div");
  ganPanel.className = "nn-panel";
  let windowIndex = 0;
  let windowTimer = null;
  let lastStepText = "";
  const caption = document.createElement("p");
  caption.className = "tl-note";
  caption.textContent = "A GAN has two networks that play against each other. The generator turns a few random numbers into the three matrices of a picture. The discriminator looks at three matrices and says how real they look. Each is trained to beat the other, and when the discriminator can only guess 50/50, the generator's pictures are good enough to fool it. Real image GANs work the same way, only with far bigger matrices (for example 64 by 64 pixels, 12,288 numbers) and many more layers. One difference: the sliding window from step 3 is how a CNN reads a picture, and real image GANs build both networks from such windows (convolutions). To stay small, this demo GAN uses plain dense layers instead, where every neuron sees all 192 numbers at once.";

  function resetGan() {
    ganState = ganCreateState(11);
    lastStepText = "";
    message = "Untrained: the pictures are just noise. Press Train 1000 steps.";
  }

  function trainSteps(stepCount) {
    for (let step = 0; step < stepCount; step++) {
      ganTrainStep(ganState, ganPictures[pictureIndex], ilLearningRate);
    }
    const difference = ganDifference(ganState, ganPictures[pictureIndex]);
    if (difference > 15) {
      message = "Still rough. Keep training.";
    } else if (difference > 8) {
      message = "Getting there: the shape appears, the colours are not exact yet.";
    } else {
      message = "It now draws the picture.";
    }
  }

  function renderPickPanel() {
    pickPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "Pixels: click one to see its numbers";
    pickPanel.appendChild(heading);


    const label = document.createElement("p");
    label.className = "tl-note";
    label.textContent = "Showing: " + inspected.label + ".";
    pickPanel.appendChild(label);

    const grid = document.createElement("div");
    grid.className = "il-grid";
    for (let row = 0; row < ganImageWidth; row++) {
      for (let column = 0; column < ganImageWidth; column++) {
        const pixel = document.createElement("button");
        pixel.type = "button";
        pixel.className = "il-px" + (row === selectedRow && column === selectedColumn ? " il-sel" : "");
        pixel.setAttribute("aria-label", "Pixel row " + (row + 1) + " column " + (column + 1));
        pixel.style.background = "rgb(" + inspected.channels[0][row][column] + "," + inspected.channels[1][row][column] + "," + inspected.channels[2][row][column] + ")";
        pixel.addEventListener("click", function () {
          selectedRow = row;
          selectedColumn = column;
          render();
        });
        grid.appendChild(pixel);
      }
    }
    pickPanel.appendChild(grid);
  }

  function renderMatrixPanel() {
    matrixPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "To the computer it is three matrices of numbers";
    matrixPanel.appendChild(heading);

    const tables = document.createElement("div");
    tables.className = "il-tables";
    for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
      const block = document.createElement("div");
      let html = '<div class="il-chname">' + channelNames[channelIndex] + " matrix</div><table class=\"il-matrix\"><tbody>";
      const color = channelColors[channelIndex];
      for (let row = 0; row < ganImageWidth; row++) {
        html += "<tr>";
        for (let column = 0; column < ganImageWidth; column++) {
          const value = inspected.channels[channelIndex][row][column];
          const selectedClass = row === selectedRow && column === selectedColumn ? ' class="il-sel"' : "";
          html += "<td" + selectedClass + ' style="background:rgba(' + color[0] + "," + color[1] + "," + color[2] + "," + (value / 255 * 0.8).toFixed(2) + ')">' + value + "</td>";
        }
        html += "</tr>";
      }
      html += "</tbody></table>";
      block.innerHTML = html;
      tables.appendChild(block);
    }
    matrixPanel.appendChild(tables);

    const pixelRed = inspected.channels[0][selectedRow][selectedColumn];
    const pixelGreen = inspected.channels[1][selectedRow][selectedColumn];
    const pixelBlue = inspected.channels[2][selectedRow][selectedColumn];
    const info = document.createElement("p");
    info.className = "tl-note";
    info.innerHTML = "Pixel in row " + (selectedRow + 1) + ", column " + (selectedColumn + 1) + " = (<strong>" + pixelRed + "</strong>, <strong>" + pixelGreen + "</strong>, <strong>" + pixelBlue + "</strong>) = red, green, blue, each 0 to 255. " +
      "The picture is 8 &times; 8 &times; 3 = <strong>192 numbers</strong>. A 64 &times; 64 photo is 12,288.";
    matrixPanel.appendChild(info);
  }

  // ---- Step 3: a 3x3 window slides over the three matrices (how a CNN reads a picture) ----
  const windowFilter = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
  const windowSize = 3;
  const windowPositionsPerRow = ganImageWidth - windowSize + 1;
  const windowPositionCount = windowPositionsPerRow * windowPositionsPerRow;

  function windowValueAt(positionIndex) {
    const topRowIndex = Math.floor(positionIndex / windowPositionsPerRow);
    const leftColumnIndex = positionIndex % windowPositionsPerRow;
    let total = 0;
    for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
      for (let rowOffset = 0; rowOffset < windowSize; rowOffset++) {
        for (let columnOffset = 0; columnOffset < windowSize; columnOffset++) {
          total += windowFilter[rowOffset][columnOffset] * inspected.channels[channelIndex][topRowIndex + rowOffset][leftColumnIndex + columnOffset];
        }
      }
    }
    return total;
  }

  function stopWindowPlay() {
    if (windowTimer !== null) {
      clearInterval(windowTimer);
      windowTimer = null;
    }
  }

  function moveWindow(stepCount) {
    windowIndex = (windowIndex + stepCount + windowPositionCount) % windowPositionCount;
    renderWindowPanel();
  }

  function renderWindowPanel() {
    windowPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "How a CNN reads a picture: a small window slides over the matrices";
    windowPanel.appendChild(heading);

    const explain = document.createElement("p");
    explain.className = "tl-note";
    explain.textContent = "Instead of looking at all 192 numbers at once, a convolutional network moves a 3 by 3 window over the picture. At each position it multiplies the 27 numbers under the window (3 by 3 in each of red, green and blue) with 27 filter weights and adds them up. The same weights are reused at every position, so the pattern is found wherever it sits. This filter reacts to a dark-to-bright change from left to right (a vertical edge). A CNN learns its filter weights during training; here they are fixed.";
    windowPanel.appendChild(explain);

    const buttonBar = document.createElement("div");
    buttonBar.className = "ts-bar";
    function addWindowButton(label, onClick) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav";
      button.textContent = label;
      button.addEventListener("click", onClick);
      buttonBar.appendChild(button);
    }
    addWindowButton("Move window 1 step", function () {
      stopWindowPlay();
      moveWindow(1);
    });
    addWindowButton(windowTimer === null ? "Play" : "Pause", function () {
      if (windowTimer !== null) {
        stopWindowPlay();
        renderWindowPanel();
        return;
      }
      windowTimer = setInterval(function () {
        if (!figure.isConnected) {
          stopWindowPlay();
          return;
        }
        moveWindow(1);
      }, 350);
      renderWindowPanel();
    });
    addWindowButton("Restart", function () {
      stopWindowPlay();
      windowIndex = 0;
      renderWindowPanel();
    });
    windowPanel.appendChild(buttonBar);

    const topRowIndex = Math.floor(windowIndex / windowPositionsPerRow);
    const leftColumnIndex = windowIndex % windowPositionsPerRow;

    const layout = document.createElement("div");
    layout.className = "il-win-layout";

    // The picture with the window drawn on it
    const pictureBlock = document.createElement("div");
    let pictureHtml = '<div class="il-chname">Picture and window</div><div class="il-win-picture">';
    for (let row = 0; row < ganImageWidth; row++) {
      for (let column = 0; column < ganImageWidth; column++) {
        const insideWindow = row >= topRowIndex && row < topRowIndex + windowSize && column >= leftColumnIndex && column < leftColumnIndex + windowSize;
        pictureHtml += '<span class="' + (insideWindow ? "il-inwin" : "") + '" style="background:rgb(' + inspected.channels[0][row][column] + "," + inspected.channels[1][row][column] + "," + inspected.channels[2][row][column] + ')"></span>';
      }
    }
    pictureHtml += "</div>";
    pictureBlock.innerHTML = pictureHtml;
    layout.appendChild(pictureBlock);

    // The numbers under the window, one small table per channel, and the filter
    const numbersBlock = document.createElement("div");
    let numbersHtml = '<div class="il-chname">Numbers under the window</div><div class="il-tables">';
    for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
      numbersHtml += '<table class="il-matrix"><caption class="il-chname">' + channelNames[channelIndex] + "</caption><tbody>";
      const color = channelColors[channelIndex];
      for (let rowOffset = 0; rowOffset < windowSize; rowOffset++) {
        numbersHtml += "<tr>";
        for (let columnOffset = 0; columnOffset < windowSize; columnOffset++) {
          const value = inspected.channels[channelIndex][topRowIndex + rowOffset][leftColumnIndex + columnOffset];
          numbersHtml += '<td style="background:rgba(' + color[0] + "," + color[1] + "," + color[2] + "," + (value / 255 * 0.8).toFixed(2) + ')">' + value + "</td>";
        }
        numbersHtml += "</tr>";
      }
      numbersHtml += "</tbody></table>";
    }
    numbersHtml += '<table class="il-matrix"><caption class="il-chname">Filter (same for each colour)</caption><tbody>';
    for (let rowOffset = 0; rowOffset < windowSize; rowOffset++) {
      numbersHtml += "<tr>";
      for (let columnOffset = 0; columnOffset < windowSize; columnOffset++) {
        numbersHtml += "<td>" + windowFilter[rowOffset][columnOffset] + "</td>";
      }
      numbersHtml += "</tr>";
    }
    numbersHtml += "</tbody></table></div>";
    numbersBlock.innerHTML = numbersHtml;
    layout.appendChild(numbersBlock);

    // The result so far: one number per window position
    const resultBlock = document.createElement("div");
    let resultHtml = '<div class="il-chname">Result map (one number per position)</div><div class="il-win-result">';
    for (let positionIndex = 0; positionIndex < windowPositionCount; positionIndex++) {
      if (positionIndex > windowIndex) {
        resultHtml += '<span class="il-empty"></span>';
        continue;
      }
      const value = windowValueAt(positionIndex);
      const strength = Math.min(Math.abs(value) / 600, 1);
      const shade = value >= 0 ? "70,130,240" : "230,130,60";
      resultHtml += '<span class="' + (positionIndex === windowIndex ? "il-inwin" : "") + '" style="background:rgba(' + shade + "," + strength.toFixed(2) + ')" title="' + value + '"></span>';
    }
    resultHtml += "</div>";
    resultBlock.innerHTML = resultHtml;
    layout.appendChild(resultBlock);
    windowPanel.appendChild(layout);

    const currentValue = windowValueAt(windowIndex);
    const readout = document.createElement("p");
    readout.className = "tl-note";
    readout.setAttribute("aria-live", "polite");
    readout.innerHTML = "Position " + (windowIndex + 1) + " of " + windowPositionCount + " (row " + (topRowIndex + 1) + ", column " + (leftColumnIndex + 1) + "). Sum of 27 products = <strong>" + currentValue + "</strong>. " +
      "Blue means a dark-to-bright edge here, orange the opposite, faint means no edge. After all " + windowPositionCount + " positions the 8 by 8 picture has become a 6 by 6 map of where the pattern was found. Hover a square to see its number.";
    windowPanel.appendChild(readout);
  }

  function renderGanPanel() {
    ganPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "Teach a tiny AI to draw";
    ganPanel.appendChild(heading);

    const intro = document.createElement("p");
    intro.className = "tl-note";
    intro.textContent = "1. Pick a picture. 2. Press a Train button. 3. Watch the six generated pictures slowly turn into the real one.";
    ganPanel.appendChild(intro);

    const choiceBar = document.createElement("div");
    choiceBar.className = "ts-bar";
    for (let index = 0; index < ganPictures.length; index++) {
      const choiceButton = document.createElement("button");
      choiceButton.type = "button";
      choiceButton.className = "nav" + (index === pictureIndex ? " ts-on" : "");
      choiceButton.textContent = ganPictures[index].name;
      choiceButton.addEventListener("click", function () {
        pictureIndex = index;
        inspected = { label: ganPictures[index].name, channels: ganPictureToChannels(ganPictures[index]), isGenerated: false };
        resetGan();
        render();
      });
      choiceBar.appendChild(choiceButton);
    }
    ganPanel.appendChild(choiceBar);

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
    addButton("Train 1 step", function () {
      const differenceBefore = ganDifference(ganState, ganPictures[pictureIndex]);
      ganTrainStep(ganState, ganPictures[pictureIndex], ilLearningRate);
      const differenceAfter = ganDifference(ganState, ganPictures[pictureIndex]);
      lastStepText = "Step " + ganState.steps + ": (1) the generator turned 4 fresh random numbers into a picture. " +
        "(2) The discriminator scored the real picture " + Math.round(ganState.lastRealScore * 100) + "% real and the generated one " + Math.round(ganState.lastFakeScore * 100) + "% real, and was nudged to score real higher and fake lower. " +
        "(3) The generator was nudged in the direction that would have made the discriminator score its picture higher. " +
        "Average difference from the real picture: " + differenceBefore + "% before, " + differenceAfter + "% after. One step is a tiny nudge; it takes hundreds of them.";
      message = "One step done. It takes hundreds of steps to see a clear change.";
      render();
    });
    addButton("Train 100 steps", function () {
      trainSteps(100);
      render();
    });
    addButton("Train 1000 steps", function () {
      trainSteps(1000);
      render();
    }, true);
    addButton("Reset GAN", function () {
      resetGan();
      render();
    });
    ganPanel.appendChild(buttonBar);

    const samples = document.createElement("div");
    samples.className = "il-samples";
    const targetChannels = ganPictureToChannels(ganPictures[pictureIndex]);
    let samplesHtml = '<div class="il-sample-block"><div class="il-chname">Real</div>' + ilPictureHtml(targetChannels, "il-mini") + "</div>";
    samples.innerHTML = samplesHtml;
    for (let sampleIndex = 0; sampleIndex < ilSampleCount; sampleIndex++) {
      const generatedVector = ganForward(ganState.generator, sampleNoises[sampleIndex]).output;
      const generatedChannels = ilChannelsFromVector(generatedVector);
      const block = document.createElement("button");
      block.type = "button";
      block.className = "il-sample-block il-clickable";
      block.setAttribute("aria-label", "Inspect generated picture " + (sampleIndex + 1));
      block.title = "Click to see this picture's numbers (under How does this work?)";
      block.innerHTML = '<div class="il-chname">Generated ' + (sampleIndex + 1) + "</div>" + ilPictureHtml(generatedChannels, "il-mini");
      block.addEventListener("click", function () {
        inspected = { label: "generated picture " + (sampleIndex + 1) + " after " + ganState.steps + " steps", channels: generatedChannels, isGenerated: true };
        moreDetails.open = true;
        render();
        moreDetails.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      samples.appendChild(block);
    }
    ganPanel.appendChild(samples);

    const difference = ganDifference(ganState, ganPictures[pictureIndex]);
    const scores = document.createElement("div");
    scores.className = "nn-accuracy";
    scores.innerHTML = "Training steps: <strong>" + ganState.steps + "</strong> &middot; Difference from the real picture: <strong>" + difference + "%</strong> (lower is better)";
    ganPanel.appendChild(scores);

    const status = document.createElement("p");
    status.className = "tl-note";
    status.setAttribute("aria-live", "polite");
    status.textContent = message;
    ganPanel.appendChild(status);
    stepHost.textContent = "";
    if (lastStepText !== "") {
      const stepNote = document.createElement("p");
      stepNote.className = "tl-note il-step-note";
      stepNote.textContent = lastStepText;
      stepHost.appendChild(stepNote);
    }
  }

  function render() {
    renderPickPanel();
    renderMatrixPanel();
    renderWindowPanel();
    renderGanPanel();
  }

  topRow.appendChild(pickPanel);
  topRow.appendChild(matrixPanel);
  moreDetails.appendChild(topRow);
  moreDetails.appendChild(windowPanel);
  moreDetails.appendChild(stepHost);
  moreDetails.appendChild(caption);
  figure.appendChild(ganPanel);
  figure.appendChild(moreDetails);
  render();
  return figure;
}
