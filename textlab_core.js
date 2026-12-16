// Text lab core (no DOM): a tiny word model that learns which word tends to follow which.
// Needs createSeededRandom from timeseries.js.
// Each word has an id and a short list of numbers (its "embedding"). The model reads the embedding of the
// previous word and outputs a probability for every word in the vocabulary being next. Trained with plain
// gradient descent, written out by hand like the other labs.

const textEndWord = ".";
const textUnknownWord = "<unk>";
const textEmbeddingSize = 2;
const textTrainingSentences = [
  "the cat sat on the mat .",
  "the dog sat on the rug .",
  "the cat chased the mouse .",
  "the dog chased the cat .",
  "a cat drank the milk .",
  "a dog ate the bone .",
  "the mouse ate the cheese .",
  "the dog slept on the mat .",
  "the cat slept on the rug ."
];

// Splits text into lowercase words and the full stop. Anything else is thrown away.
function textTokenize(text) {
  const matches = text.toLowerCase().match(/[a-zæøå]+|\./g);
  if (matches === null) {
    return [];
  }
  return matches;
}

// The vocabulary: id 0 is the unknown word, then every word in the training sentences in order of first use.
function textBuildVocabulary() {
  const words = [textUnknownWord];
  const idByWord = {};
  idByWord[textUnknownWord] = 0;
  for (const sentence of textTrainingSentences) {
    for (const word of textTokenize(sentence)) {
      if (idByWord[word] === undefined) {
        idByWord[word] = words.length;
        words.push(word);
      }
    }
  }
  return { words: words, idByWord: idByWord };
}

function textWordToId(vocabulary, word) {
  const id = vocabulary.idByWord[word];
  if (id === undefined) {
    return 0;
  }
  return id;
}

// Every neighbouring pair in the training sentences: (previous word id, next word id).
function textBuildTrainingPairs(vocabulary) {
  const pairs = [];
  for (const sentence of textTrainingSentences) {
    // The full stop also marks the start of a sentence, so the model learns which words begin one.
    const ids = [textWordToId(vocabulary, textEndWord)];
    for (const word of textTokenize(sentence)) {
      ids.push(textWordToId(vocabulary, word));
    }
    for (let index = 0; index + 1 < ids.length; index++) {
      pairs.push({ previousId: ids[index], nextId: ids[index + 1] });
    }
  }
  return pairs;
}

function textCreateModel(vocabularyLength, seed) {
  const random = createSeededRandom(seed);
  const embeddings = [];
  for (let wordIndex = 0; wordIndex < vocabularyLength; wordIndex++) {
    const embedding = [];
    for (let dimension = 0; dimension < textEmbeddingSize; dimension++) {
      embedding.push((random() - 0.5) * 0.2);
    }
    embeddings.push(embedding);
  }
  const weights = [];
  for (let dimension = 0; dimension < textEmbeddingSize; dimension++) {
    const row = [];
    for (let wordIndex = 0; wordIndex < vocabularyLength; wordIndex++) {
      row.push((random() - 0.5) * 0.2);
    }
    weights.push(row);
  }
  const biases = [];
  for (let wordIndex = 0; wordIndex < vocabularyLength; wordIndex++) {
    biases.push(0);
  }
  return { embeddings: embeddings, weights: weights, biases: biases, random: random, steps: 0 };
}

// The probability of every word being the next one, after the word with this id.
function textPredict(model, previousId) {
  const embedding = model.embeddings[previousId];
  const logits = [];
  let highestLogit = -Infinity;
  for (let wordIndex = 0; wordIndex < model.biases.length; wordIndex++) {
    let logit = model.biases[wordIndex];
    for (let dimension = 0; dimension < textEmbeddingSize; dimension++) {
      logit += embedding[dimension] * model.weights[dimension][wordIndex];
    }
    logits.push(logit);
    if (logit > highestLogit) {
      highestLogit = logit;
    }
  }
  const probabilities = [];
  let total = 0;
  for (const logit of logits) {
    const exponent = Math.exp(logit - highestLogit);
    probabilities.push(exponent);
    total += exponent;
  }
  for (let wordIndex = 0; wordIndex < probabilities.length; wordIndex++) {
    probabilities[wordIndex] = probabilities[wordIndex] / total;
  }
  return probabilities;
}

// One learning step on one pair: nudge the numbers so the real next word becomes more likely.
function textTrainPair(model, pair, learningRate) {
  const embedding = model.embeddings[pair.previousId];
  const probabilities = textPredict(model, pair.previousId);
  const errors = [];
  for (let wordIndex = 0; wordIndex < probabilities.length; wordIndex++) {
    const wanted = wordIndex === pair.nextId ? 1 : 0;
    errors.push(probabilities[wordIndex] - wanted);
  }
  for (let dimension = 0; dimension < textEmbeddingSize; dimension++) {
    let embeddingChange = 0;
    for (let wordIndex = 0; wordIndex < errors.length; wordIndex++) {
      embeddingChange += model.weights[dimension][wordIndex] * errors[wordIndex];
      model.weights[dimension][wordIndex] -= learningRate * embedding[dimension] * errors[wordIndex];
    }
    embedding[dimension] -= learningRate * embeddingChange;
  }
  for (let wordIndex = 0; wordIndex < errors.length; wordIndex++) {
    model.biases[wordIndex] -= learningRate * errors[wordIndex];
  }
}

// One pass over all pairs, in a shuffled order.
function textTrainEpoch(model, pairs, learningRate) {
  const order = [];
  for (let index = 0; index < pairs.length; index++) {
    order.push(index);
  }
  for (let index = order.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(model.random() * (index + 1));
    const held = order[index];
    order[index] = order[swapIndex];
    order[swapIndex] = held;
  }
  for (const pairIndex of order) {
    textTrainPair(model, pairs[pairIndex], learningRate);
  }
  model.steps++;
}

// Average "surprise" (cross-entropy, in nats) over the training pairs. Lower is better.
function textMeanLoss(model, pairs) {
  let total = 0;
  for (const pair of pairs) {
    const probabilities = textPredict(model, pair.previousId);
    total += -Math.log(Math.max(probabilities[pair.nextId], 1e-9));
  }
  return total / pairs.length;
}

// Picks a word by chance, weighted by the probabilities (never the unknown word).
function textSampleNext(probabilities, random) {
  let total = 0;
  for (let wordIndex = 1; wordIndex < probabilities.length; wordIndex++) {
    total += probabilities[wordIndex];
  }
  let target = random() * total;
  for (let wordIndex = 1; wordIndex < probabilities.length; wordIndex++) {
    target -= probabilities[wordIndex];
    if (target <= 0) {
      return wordIndex;
    }
  }
  return probabilities.length - 1;
}
