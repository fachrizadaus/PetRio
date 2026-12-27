// Quiz rules. No p5 calls here, so this file can be tested with Node.

var APPLES_PER_QUESTION = 5;
var ANSWER_POINTS = 2; // Won for a right answer, lost for a wrong one
var MAX_LEVEL = 5;
var MAX_FACTOR = 12; // Keeps × and ÷ at times-table size

function randInt(min, max) {
  // Both ends included
  return min + Math.floor(Math.random() * (max - min + 1));
}

function levelFor(score) {
  return Math.min(MAX_LEVEL, Math.max(1, Math.floor(score / 5)));
}

// Largest number used in + and - questions: 10 at level 1, up to 50 at level 5
function numberRange(score) {
  return levelFor(score) * 10;
}

// Moves per second: 10 at level 1, up to 12 at level 5. It stops there, because a longer
// snake already makes the game harder.
function gameSpeed(score) {
  return 10 + (levelFor(score) - 1) * 0.5;
}

function levelMessage(level) {
  return "Level " + level + ": " + (level === 2 ? "division" : "bigger numbers") + ", faster!";
}

function makeProblem(symbol, score) {
  var range = numberRange(score);
  var factor = Math.min(MAX_FACTOR, range);
  var a, b;

  if (symbol === "+") {
    a = randInt(0, range);
    b = randInt(0, range);
    return { a: a, b: b, answer: a + b };
  }
  if (symbol === "−") {
    a = randInt(0, range);
    b = randInt(0, a);
    return { a: a, b: b, answer: a - b };
  }
  if (symbol === "×") {
    a = randInt(0, factor);
    b = randInt(0, factor);
    return { a: a, b: b, answer: a * b };
  }
  // ÷ is built backwards so the answer is always a whole number
  b = randInt(1, factor);
  var answer = randInt(1, factor);
  return { a: b * answer, b: b, answer: answer };
}

function makeQuestion(score) {
  var symbols = levelFor(score) >= 2 ? ["+", "−", "×", "÷"] : ["+", "−", "×"];
  var symbol = symbols[randInt(0, symbols.length - 1)];
  var problem = makeProblem(symbol, score);

  // The wrong answer comes from another problem of the same kind
  var wrong = makeProblem(symbol, score).answer;
  if (wrong === problem.answer) {
    wrong += randInt(1, 3);
  }

  return {
    text: problem.a + " " + symbol + " " + problem.b,
    a: problem.a,
    b: problem.b,
    symbol: symbol,
    answer: problem.answer,
    wrong: wrong,
  };
}

if (typeof module !== "undefined") {
  module.exports = { levelFor, numberRange, gameSpeed, levelMessage, makeQuestion };
}
