// Bachelor visual: how a computer reads text (words become ids, ids become numbers) and how a tiny model predicts the next word.
// Needs textlab_core.js (the model) and createSeededRandom from timeseries.js.

const tlTopPredictionCount = 5;
const tlLearningRate = 0.1;
const tlMaxGeneratedWords = 8;

function createTextLab() {
  const figure = document.createElement("figure");
  figure.className = "diagram textlab";

  const vocabulary = textBuildVocabulary();
  const trainingPairs = textBuildTrainingPairs(vocabulary);
  let model = textCreateModel(vocabulary.words.length, 5);
  const generateRandom = createSeededRandom(404);
  let typedText = "the cat sat on the mat";
  let generatedText = "";
  let pairCursor = 0;
  let pairsLearned = 0;
  let lastLesson = null;
  let message = "Untrained: the numbers are random, so every next word is about equally likely. Press train.";

  const inputPanel = document.createElement("div");
  inputPanel.className = "nn-panel tx-panel";
  const numbersPanel = document.createElement("div");
  numbersPanel.className = "nn-panel tx-panel";
  const learnPanel = document.createElement("div");
  learnPanel.className = "nn-panel tx-panel";
  const predictPanel = document.createElement("div");
  predictPanel.className = "nn-panel tx-panel";
  const caption = document.createElement("figcaption");
  caption.textContent = "This is a language model in miniature. Real ones (the kind behind chatbots) work on the same idea: split text into tokens, give each token an id, turn each id into a long list of learned numbers, and predict the next token. The differences are scale (billions of numbers instead of a few hundred), longer context (they read the whole text so far, not only the last word, using an attention mechanism) and tokens that are often pieces of words.";

  // ---- Panel 1: type a sentence and see the tokens and their ids ----
  const inputHeading = document.createElement("h4");
  inputHeading.textContent = "1. Type a sentence: words become ids";
  const inputField = document.createElement("input");
  inputField.type = "text";
  inputField.className = "tx-input";
  inputField.value = typedText;
  inputField.maxLength = 80;
  inputField.setAttribute("aria-label", "Sentence to split into tokens");
  const tokensHost = document.createElement("div");
  tokensHost.className = "tx-tokens";
  const tokensNote = document.createElement("p");
  tokensNote.className = "tl-note";
  inputPanel.appendChild(inputHeading);
  inputPanel.appendChild(inputField);
  inputPanel.appendChild(tokensHost);
  inputPanel.appendChild(tokensNote);

  function typedIds() {
    const ids = [];
    for (const word of textTokenize(typedText)) {
      ids.push(textWordToId(vocabulary, word));
    }
    return ids;
  }

  function renderTokens() {
    tokensHost.textContent = "";
    const words = textTokenize(typedText);
    let unknownCount = 0;
    for (const word of words) {
      const id = textWordToId(vocabulary, word);
      const chip = document.createElement("span");
      chip.className = "tx-chip" + (id === 0 ? " tx-unknown" : "");
      const wordLine = document.createElement("span");
      wordLine.className = "tx-chip-word";
      wordLine.textContent = id === 0 ? word + "?" : word;
      const idLine = document.createElement("span");
      idLine.className = "tx-chip-id";
      idLine.textContent = String(id);
      chip.appendChild(wordLine);
      chip.appendChild(idLine);
      tokensHost.appendChild(chip);
      if (id === 0) {
        unknownCount++;
      }
    }
    if (words.length === 0) {
      tokensNote.textContent = "Type something above. Only letters and full stops are kept.";
      return;
    }
    tokensNote.textContent = "The model only knows " + (vocabulary.words.length - 1) + " words from its small training text, so other words become id 0 (unknown). " +
      (unknownCount > 0 ? unknownCount + " of yours " + (unknownCount === 1 ? "is" : "are") + " unknown here. " : "") +
      "Try: the dog ate the cheese . Real systems use a vocabulary of tens of thousands of tokens.";
  }

  // ---- Panel 2: ids become numbers (a small map of the learned numbers) ----
  function renderNumbersPanel() {
    numbersPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "2. Each id gets two learned numbers (its position on this map)";
    numbersPanel.appendChild(heading);

    const mapWidth = 360;
    const mapHeight = 230;
    const padding = 26;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let wordIndex = 1; wordIndex < vocabulary.words.length; wordIndex++) {
      const embedding = model.embeddings[wordIndex];
      minX = Math.min(minX, embedding[0]);
      maxX = Math.max(maxX, embedding[0]);
      minY = Math.min(minY, embedding[1]);
      maxY = Math.max(maxY, embedding[1]);
    }
    const spanX = Math.max(maxX - minX, 0.001);
    const spanY = Math.max(maxY - minY, 0.001);

    const typedWordSet = new Set(textTokenize(typedText));
    let svg = '<svg viewBox="0 0 ' + mapWidth + " " + mapHeight + '" role="img" aria-label="Map of word embeddings">';
    for (let wordIndex = 1; wordIndex < vocabulary.words.length; wordIndex++) {
      const word = vocabulary.words[wordIndex];
      const embedding = model.embeddings[wordIndex];
      const x = padding + (embedding[0] - minX) / spanX * (mapWidth - 2 * padding);
      const y = mapHeight - padding - (embedding[1] - minY) / spanY * (mapHeight - 2 * padding);
      const isTyped = typedWordSet.has(word);
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (isTyped ? 5 : 3.5) + '" class="' + (isTyped ? "tx-dot tx-dot-on" : "tx-dot") + '"/>';
      svg += '<text x="' + (x + 7).toFixed(1) + '" y="' + (y + 3.5).toFixed(1) + '" class="' + (isTyped ? "tx-label tx-label-on" : "tx-label") + '">' + word + "</text>";
    }
    svg += "</svg>";
    const mapHost = document.createElement("div");
    mapHost.className = "tx-map";
    mapHost.innerHTML = svg;
    numbersPanel.appendChild(mapHost);

    const table = document.createElement("table");
    table.className = "tx-table";
    let tableHtml = "<thead><tr><th>Token</th><th>Id</th><th>Its two numbers</th></tr></thead><tbody>";
    const seenWords = new Set();
    for (const word of textTokenize(typedText)) {
      if (seenWords.has(word)) {
        continue;
      }
      seenWords.add(word);
      const id = textWordToId(vocabulary, word);
      const embedding = model.embeddings[id];
      tableHtml += "<tr><td>" + (id === 0 ? word + " (unknown)" : word) + "</td><td>" + id + "</td><td>(" + embedding[0].toFixed(2) + ", " + embedding[1].toFixed(2) + ")</td></tr>";
    }
    tableHtml += "</tbody>";
    table.innerHTML = tableHtml;
    numbersPanel.appendChild(table);

    const note = document.createElement("p");
    note.className = "tl-note";
    note.textContent = "Nobody chose these numbers: training moves them. Words that are followed by similar words (for example the foods and places, or the verbs) end up close together, and words that land on the same spot behave identically to the model, so their labels overlap. Real models use hundreds or thousands of numbers per token, and the principle is the same as the three colour channels of a pixel: a token is a list of numbers.";
    numbersPanel.appendChild(note);
  }

  // ---- Panel 3: how it learns, one word pair at a time ----
  function topWordsText(probabilities, wordCount) {
    const ranked = [];
    for (let wordIndex = 1; wordIndex < probabilities.length; wordIndex++) {
      ranked.push({ word: vocabulary.words[wordIndex], probability: probabilities[wordIndex] });
    }
    ranked.sort(function (first, second) {
      return second.probability - first.probability;
    });
    const parts = [];
    for (let rank = 0; rank < wordCount; rank++) {
      parts.push(ranked[rank].word + " " + Math.round(ranked[rank].probability * 100) + "%");
    }
    return parts.join(", ");
  }

  function learnFromNextPair() {
    const pair = trainingPairs[pairCursor];
    const probabilitiesBefore = textPredict(model, pair.previousId);
    textTrainPair(model, pair, tlLearningRate);
    const probabilitiesAfter = textPredict(model, pair.previousId);
    lastLesson = {
      pairNumber: pairCursor + 1,
      previousWord: vocabulary.words[pair.previousId],
      nextWord: vocabulary.words[pair.nextId],
      realBefore: probabilitiesBefore[pair.nextId],
      realAfter: probabilitiesAfter[pair.nextId],
      topBefore: topWordsText(probabilitiesBefore, 3),
      topAfter: topWordsText(probabilitiesAfter, 3)
    };
    pairsLearned++;
    pairCursor = (pairCursor + 1) % trainingPairs.length;
    message = "Training so far: " + pairsLearned + " single pairs. Compare with the bars below.";
  }

  function renderLearnPanel() {
    learnPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "3. How it learns: one word pair at a time";
    learnPanel.appendChild(heading);

    const explain = document.createElement("p");
    explain.className = "tl-note";
    explain.textContent = "The model has no grammar rules. It is only shown these " + textTrainingSentences.length + " sentences, cut into " + trainingPairs.length + " pairs of neighbouring words (a full stop also marks the start of a sentence). For each pair it is asked: given the first word, how likely is the second? If it gave the real second word a low probability, its numbers (the two per word, the weights and the biases) are nudged so that word becomes a bit more likely next time. Press the button to teach it one pair and see the effect.";
    learnPanel.appendChild(explain);

    const sentenceList = document.createElement("p");
    sentenceList.className = "tx-sentences";
    sentenceList.textContent = textTrainingSentences.join("   ");
    learnPanel.appendChild(sentenceList);

    const buttonBar = document.createElement("div");
    buttonBar.className = "ts-bar";
    const learnButton = document.createElement("button");
    learnButton.type = "button";
    learnButton.className = "nav";
    learnButton.textContent = "Learn from the next pair";
    learnButton.addEventListener("click", function () {
      learnFromNextPair();
      renderLearnPanel();
      renderNumbersPanel();
      renderPredictPanel();
    });
    buttonBar.appendChild(learnButton);
    learnPanel.appendChild(buttonBar);

    const pairRow = document.createElement("div");
    pairRow.className = "tx-pairs";
    for (let pairIndex = 0; pairIndex < trainingPairs.length; pairIndex++) {
      const pair = trainingPairs[pairIndex];
      const chip = document.createElement("span");
      let chipClass = "tx-pair";
      if (pairIndex === pairCursor) {
        chipClass += " tx-pair-next";
      }
      if (lastLesson !== null && pairIndex === lastLesson.pairNumber - 1) {
        chipClass += " tx-pair-done";
      }
      chip.className = chipClass;
      chip.textContent = vocabulary.words[pair.previousId] + " \u2192 " + vocabulary.words[pair.nextId];
      pairRow.appendChild(chip);
    }
    learnPanel.appendChild(pairRow);

    if (lastLesson === null) {
      const hint = document.createElement("p");
      hint.className = "tl-note";
      hint.textContent = "Outlined pair = the next one to be taught. Nothing taught yet.";
      learnPanel.appendChild(hint);
      return;
    }
    const lesson = document.createElement("p");
    lesson.className = "tl-note il-step-note";
    lesson.setAttribute("aria-live", "polite");
    lesson.innerHTML = "Pair " + lastLesson.pairNumber + " of " + trainingPairs.length + ": after the word \u201c<strong>" + lastLesson.previousWord + "</strong>\u201d, the real next word is \u201c<strong>" + lastLesson.nextWord + "</strong>\u201d.<br>" +
      "Probability the model gave it: <strong>" + (lastLesson.realBefore * 100).toFixed(1) + "%</strong> before, <strong>" + (lastLesson.realAfter * 100).toFixed(1) + "%</strong> after this one nudge.<br>" +
      "Its top guesses before: " + lastLesson.topBefore + ".<br>After: " + lastLesson.topAfter + ".<br>" +
      "One pair barely moves things, and a word like \"the\" is followed by many different words, so it settles on spreading the probability between them. \"Train 200 rounds\" below does this for all pairs, 200 times.";
    learnPanel.appendChild(lesson);
  }

  // ---- Panel 4: predict the next word ----
  function lastTypedId() {
    // The last word the model knows; unknown words are skipped, and an empty sentence starts a new one.
    const ids = typedIds();
    for (let index = ids.length - 1; index >= 0; index--) {
      if (ids[index] !== 0) {
        return ids[index];
      }
    }
    return vocabulary.idByWord[textEndWord];
  }

  function trainEpochs(epochCount) {
    for (let epoch = 0; epoch < epochCount; epoch++) {
      textTrainEpoch(model, trainingPairs, tlLearningRate);
    }
    const loss = textMeanLoss(model, trainingPairs);
    if (loss > 1.6) {
      message = "Still guessing: the probabilities are close to equal.";
    } else if (loss > 1.1) {
      message = "Learning: some words are already clearly more likely than others.";
    } else {
      message = "Trained. It cannot get much lower, because a word like the can be followed by many different words, and this model only looks at one word back.";
    }
  }

  function generateSentence() {
    const words = textTokenize(typedText);
    let currentId = lastTypedId();
    const continuation = [];
    for (let count = 0; count < tlMaxGeneratedWords; count++) {
      const probabilities = textPredict(model, currentId);
      const nextId = textSampleNext(probabilities, generateRandom);
      continuation.push(vocabulary.words[nextId]);
      currentId = nextId;
      if (nextId === vocabulary.idByWord[textEndWord]) {
        break;
      }
    }
    generatedText = words.join(" ") + " | " + continuation.join(" ");
  }

  function renderPredictPanel() {
    predictPanel.textContent = "";
    const heading = document.createElement("h4");
    heading.textContent = "4. Predict the next word";
    predictPanel.appendChild(heading);

    const explain = document.createElement("p");
    explain.className = "tl-note";
    explain.innerHTML = "The model reads the numbers of the <strong>last</strong> word you typed and gives every word in its vocabulary a probability of coming next. It trains on " +
      textTrainingSentences.length + " short sentences (" + trainingPairs.length + " word pairs).";
    predictPanel.appendChild(explain);

    const buttonBar = document.createElement("div");
    buttonBar.className = "ts-bar";
    function addButton(label, onClick) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav";
      button.textContent = label;
      button.addEventListener("click", onClick);
      buttonBar.appendChild(button);
    }
    addButton("Train 20 rounds", function () {
      trainEpochs(20);
      renderNumbersPanel();
      renderPredictPanel();
    });
    addButton("Train 200 rounds", function () {
      trainEpochs(200);
      renderNumbersPanel();
      renderPredictPanel();
    });
    addButton("Reset", function () {
      model = textCreateModel(vocabulary.words.length, 5);
      generatedText = "";
      pairCursor = 0;
      pairsLearned = 0;
      lastLesson = null;
      message = "Untrained: the numbers are random, so every next word is about equally likely. Press train.";
      renderNumbersPanel();
      renderLearnPanel();
      renderPredictPanel();
    });
    addButton("Write on from my sentence", function () {
      generateSentence();
      renderPredictPanel();
    });
    predictPanel.appendChild(buttonBar);

    const previousId = lastTypedId();
    const probabilities = textPredict(model, previousId);
    const ranked = [];
    for (let wordIndex = 1; wordIndex < probabilities.length; wordIndex++) {
      ranked.push({ word: vocabulary.words[wordIndex], probability: probabilities[wordIndex] });
    }
    ranked.sort(function (first, second) {
      return second.probability - first.probability;
    });

    const barsTitle = document.createElement("div");
    barsTitle.className = "il-chname";
    barsTitle.textContent = "After \"" + vocabulary.words[previousId] + "\", the most likely next words:";
    predictPanel.appendChild(barsTitle);
    const bars = document.createElement("div");
    bars.className = "tx-bars";
    for (let rank = 0; rank < tlTopPredictionCount; rank++) {
      const entry = ranked[rank];
      const row = document.createElement("div");
      row.className = "tx-bar-row";
      const percent = Math.round(entry.probability * 100);
      row.innerHTML = '<span class="tx-bar-word">' + entry.word + '</span><span class="tx-bar-track"><span class="tx-bar-fill" style="width:' + percent + '%"></span></span><span class="tx-bar-value">' + percent + "%</span>";
      bars.appendChild(row);
    }
    predictPanel.appendChild(bars);

    const scores = document.createElement("div");
    scores.className = "nn-accuracy";
    scores.innerHTML = "Training rounds: <strong>" + model.steps + "</strong><br>Average surprise (loss): <strong>" + textMeanLoss(model, trainingPairs).toFixed(2) + "</strong> (random guessing is about " + Math.log(vocabulary.words.length).toFixed(2) + ")";
    predictPanel.appendChild(scores);

    if (generatedText !== "") {
      const generated = document.createElement("p");
      generated.className = "tx-generated";
      generated.textContent = generatedText;
      predictPanel.appendChild(generated);
    }

    const status = document.createElement("p");
    status.className = "tl-note";
    status.setAttribute("aria-live", "polite");
    status.textContent = message;
    predictPanel.appendChild(status);
  }

  inputField.addEventListener("input", function () {
    typedText = inputField.value;
    generatedText = "";
    renderTokens();
    renderNumbersPanel();
    renderPredictPanel();
  });

  renderTokens();
  renderNumbersPanel();
  renderLearnPanel();
  renderPredictPanel();
  figure.appendChild(inputPanel);
  figure.appendChild(numbersPanel);
  figure.appendChild(learnPanel);
  figure.appendChild(predictPanel);
  figure.appendChild(caption);
  return figure;
}
