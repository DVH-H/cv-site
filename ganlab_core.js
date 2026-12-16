// Core of the GAN demo: two tiny networks written from scratch. No DOM here, so it can be tested in Node.
// Pixel values are kept between 0 and 1 inside the networks and shown as 0 to 255 for the reader.

const ganNoiseSize = 4;
const ganHiddenSize = 14;
const ganImageWidth = 8;
const ganImageValueCount = ganImageWidth * ganImageWidth * 3;

const ganPalette = {
  ".": [135, 190, 235], Y: [250, 215, 40], O: [245, 160, 30], G: [60, 160, 70], D: [25, 105, 45],
  B: [120, 75, 40], R: [210, 45, 45], K: [30, 30, 30], W: [240, 240, 240], S: [115, 115, 120]
};

const ganPictures = [
  { name: "Sun", rows: ["........", "...YY...", "..YYYY..", "..YYYY..", "...YY...", "........", "GGGGGGGG", "GGGGGGGG"] },
  { name: "Tree", rows: ["...DD...", "..DDDD..", ".DDDDDD.", "..DDDD..", ".DDDDDD.", "...BB...", "...BB...", "GGGGGGGG"] },
  { name: "Car", rows: ["........", "........", "..RRRR..", ".RWWRWWR", "RRRRRRRR", "RKKRRKKR", ".KK..KK.", "SSSSSSSS"] }
];

// Returns the picture as three matrices [red, green, blue], each 8 rows of 8 numbers (0 to 255).
function ganPictureToChannels(picture) {
  const channels = [[], [], []];
  for (let row = 0; row < ganImageWidth; row++) {
    for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
      channels[channelIndex].push([]);
    }
    for (let column = 0; column < ganImageWidth; column++) {
      const color = ganPalette[picture.rows[row][column]];
      for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
        channels[channelIndex][row].push(color[channelIndex]);
      }
    }
  }
  return channels;
}

// Flat list of 192 numbers between 0 and 1: pixel by pixel, red then green then blue.
function ganPictureToVector(picture) {
  const channels = ganPictureToChannels(picture);
  const vector = [];
  for (let row = 0; row < ganImageWidth; row++) {
    for (let column = 0; column < ganImageWidth; column++) {
      for (let channelIndex = 0; channelIndex < 3; channelIndex++) {
        vector.push(channels[channelIndex][row][column] / 255);
      }
    }
  }
  return vector;
}

function ganSigmoid(value) {
  return 1 / (1 + Math.exp(-value));
}

function ganCreateLayer(inputSize, outputSize, random) {
  const weights = [];
  for (let outputIndex = 0; outputIndex < outputSize; outputIndex++) {
    const row = [];
    for (let inputIndex = 0; inputIndex < inputSize; inputIndex++) {
      row.push((random() - 0.5) * 0.5);
    }
    weights.push(row);
  }
  return { weights: weights, bias: new Array(outputSize).fill(0) };
}

function ganCreateNetwork(inputSize, outputSize, random) {
  return {
    first: ganCreateLayer(inputSize, ganHiddenSize, random),
    second: ganCreateLayer(ganHiddenSize, outputSize, random)
  };
}

// Forward pass: tanh in the hidden layer, sigmoid at the output (so results stay between 0 and 1).
function ganForward(network, input) {
  const hidden = [];
  for (let hiddenIndex = 0; hiddenIndex < ganHiddenSize; hiddenIndex++) {
    let sum = network.first.bias[hiddenIndex];
    for (let inputIndex = 0; inputIndex < input.length; inputIndex++) {
      sum += network.first.weights[hiddenIndex][inputIndex] * input[inputIndex];
    }
    hidden.push(Math.tanh(sum));
  }
  const output = [];
  for (let outputIndex = 0; outputIndex < network.second.bias.length; outputIndex++) {
    let sum = network.second.bias[outputIndex];
    for (let hiddenIndex = 0; hiddenIndex < ganHiddenSize; hiddenIndex++) {
      sum += network.second.weights[outputIndex][hiddenIndex] * hidden[hiddenIndex];
    }
    output.push(ganSigmoid(sum));
  }
  return { input: input, hidden: hidden, output: output };
}

// Backpropagation. outputError is the gradient of the loss with respect to each sigmoid output.
// With shouldUpdate the weights change; the returned list is the gradient with respect to the input.
function ganBackward(network, pass, outputError, learningRate, shouldUpdate) {
  const outputCount = pass.output.length;
  const preActivationError = [];
  for (let outputIndex = 0; outputIndex < outputCount; outputIndex++) {
    preActivationError.push(outputError[outputIndex] * pass.output[outputIndex] * (1 - pass.output[outputIndex]));
  }
  const hiddenError = [];
  for (let hiddenIndex = 0; hiddenIndex < ganHiddenSize; hiddenIndex++) {
    let backSum = 0;
    for (let outputIndex = 0; outputIndex < outputCount; outputIndex++) {
      backSum += network.second.weights[outputIndex][hiddenIndex] * preActivationError[outputIndex];
    }
    hiddenError.push(backSum * (1 - pass.hidden[hiddenIndex] * pass.hidden[hiddenIndex]));
  }
  const inputError = new Array(pass.input.length).fill(0);
  for (let hiddenIndex = 0; hiddenIndex < ganHiddenSize; hiddenIndex++) {
    for (let inputIndex = 0; inputIndex < pass.input.length; inputIndex++) {
      inputError[inputIndex] += network.first.weights[hiddenIndex][inputIndex] * hiddenError[hiddenIndex];
    }
  }
  if (shouldUpdate) {
    for (let outputIndex = 0; outputIndex < outputCount; outputIndex++) {
      for (let hiddenIndex = 0; hiddenIndex < ganHiddenSize; hiddenIndex++) {
        network.second.weights[outputIndex][hiddenIndex] -= learningRate * preActivationError[outputIndex] * pass.hidden[hiddenIndex];
      }
      network.second.bias[outputIndex] -= learningRate * preActivationError[outputIndex];
    }
    for (let hiddenIndex = 0; hiddenIndex < ganHiddenSize; hiddenIndex++) {
      for (let inputIndex = 0; inputIndex < pass.input.length; inputIndex++) {
        network.first.weights[hiddenIndex][inputIndex] -= learningRate * hiddenError[hiddenIndex] * pass.input[inputIndex];
      }
      network.first.bias[hiddenIndex] -= learningRate * hiddenError[hiddenIndex];
    }
  }
  return inputError;
}

function ganRandomNoise(random) {
  const noise = [];
  for (let index = 0; index < ganNoiseSize; index++) {
    noise.push(random() * 2 - 1);
  }
  return noise;
}

// The real examples are the chosen picture with a little brightness jitter, so the generator has something to learn from.
function ganRealExample(picture, random) {
  const base = ganPictureToVector(picture);
  const jitter = (random() - 0.5) * 0.12;
  const example = [];
  for (const value of base) {
    example.push(Math.min(1, Math.max(0, value + jitter + (random() - 0.5) * 0.04)));
  }
  return example;
}

function ganCreateState(seed) {
  const random = createSeededRandom(seed);
  return {
    generator: ganCreateNetwork(ganNoiseSize, ganImageValueCount, random),
    discriminator: ganCreateNetwork(ganImageValueCount, 1, random),
    random: random,
    steps: 0,
    lastRealScore: 0.5,
    lastFakeScore: 0.5
  };
}

// One round of the game: the discriminator learns to tell real from fake, then the generator learns to fool it.
function ganTrainStep(state, picture, learningRate) {
  const real = ganRealExample(picture, state.random);
  const noise = ganRandomNoise(state.random);
  const fake = ganForward(state.generator, noise).output;

  const realPass = ganForward(state.discriminator, real);
  ganBackward(state.discriminator, realPass, [-1 / Math.max(realPass.output[0], 1e-6)], learningRate, true);
  const fakePass = ganForward(state.discriminator, fake);
  ganBackward(state.discriminator, fakePass, [1 / Math.max(1 - fakePass.output[0], 1e-6)], learningRate, true);

  const generatorPass = ganForward(state.generator, noise);
  const judgedPass = ganForward(state.discriminator, generatorPass.output);
  const imageError = ganBackward(state.discriminator, judgedPass, [-1 / Math.max(judgedPass.output[0], 1e-6)], learningRate, false);
  ganBackward(state.generator, generatorPass, imageError, learningRate, true);

  state.steps++;
  state.lastRealScore = realPass.output[0];
  state.lastFakeScore = fakePass.output[0];
}

// How far the generator's pictures are from the chosen one: mean absolute difference, 0 to 100.
function ganDifference(state, picture) {
  const target = ganPictureToVector(picture);
  const random = createSeededRandom(321);
  let total = 0;
  const sampleCount = 12;
  for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex++) {
    const generated = ganForward(state.generator, ganRandomNoise(random)).output;
    for (let valueIndex = 0; valueIndex < target.length; valueIndex++) {
      total += Math.abs(generated[valueIndex] - target[valueIndex]);
    }
  }
  return Math.round((total / (sampleCount * target.length)) * 100);
}
