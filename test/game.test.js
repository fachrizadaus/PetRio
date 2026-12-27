// Run with: node --test test/
const test = require("node:test");
const assert = require("node:assert");
const { levelFor, numberRange, gameSpeed, makeQuestion } = require("../quiz.js");
const Snake = require("../snake.js");

test("every question is correct and has two different answers", () => {
  const solve = {
    "+": (a, b) => a + b,
    "−": (a, b) => a - b,
    "×": (a, b) => a * b,
    "÷": (a, b) => a / b,
  };
  for (const score of [5, 10, 15, 20, 25, 100]) {
    for (let i = 0; i < 5000; i++) {
      const q = makeQuestion(score);
      assert.strictEqual(q.answer, solve[q.symbol](q.a, q.b), q.text);
      assert.notStrictEqual(q.answer, q.wrong, q.text);
      assert.ok(q.answer >= 0 && q.wrong >= 0);
      assert.ok(String(q.answer).length <= 3 && String(q.wrong).length <= 3);
      if (score < 10) assert.notStrictEqual(q.symbol, "÷");
    }
  }
});

test("difficulty and speed rise with score", () => {
  assert.deepStrictEqual([5, 10, 15, 20, 25, 90].map(numberRange), [10, 20, 30, 40, 50, 50]);
  assert.deepStrictEqual([0, 9, 10, 15, 20, 25, 35, 500].map(gameSpeed), [10, 10, 10.5, 11, 11.5, 12, 12, 12]);
  assert.deepStrictEqual([0, 5, 10, 14, 25, 90].map(levelFor), [1, 1, 2, 2, 5, 5]);
});

test("walls end the game", () => {
  const snake = new Snake(400, 400, 40);
  let moves = 0;
  while (snake.move()) moves++;
  assert.strictEqual(moves, 5);
  assert.strictEqual(snake.x, 360);
});

test("running into the body ends the game", () => {
  const snake = new Snake(1200, 600, 40);
  snake.total = 6;
  for (let i = 0; i < 6; i++) assert.ok(snake.move());
  snake.direction(0, 1);
  assert.ok(snake.move());
  snake.direction(-1, 0);
  assert.ok(snake.move());
  snake.direction(0, -1);
  assert.strictEqual(snake.move(), false);
});

test("the head may enter the cell the tail is leaving", () => {
  const snake = new Snake(1200, 600, 40); // Head plus 3 segments fills a 2x2 loop
  for (const [x, y] of [[0, 1], [-1, 0], [0, -1], [1, 0], [0, 1]]) {
    snake.direction(x, y);
    assert.ok(snake.move());
  }
});

test("quick double turns are queued and reversing is ignored", () => {
  const snake = new Snake(1200, 600, 40);
  const { x, y } = snake;
  snake.direction(-1, 0);
  snake.direction(0, -1);
  snake.direction(-1, 0);
  assert.ok(snake.move());
  assert.deepStrictEqual([snake.x, snake.y], [x, y - 40]);
  assert.ok(snake.move());
  assert.deepStrictEqual([snake.x, snake.y], [x - 40, y - 40]);
});

test("growing and shrinking change score and length together", () => {
  const snake = new Snake(1200, 600, 40);
  for (let i = 0; i < 5; i++) {
    snake.grow(1);
    assert.ok(snake.move());
  }
  assert.deepStrictEqual([snake.score, snake.tail.length], [5, 8]);
  snake.shrink(2);
  assert.deepStrictEqual([snake.score, snake.tail.length], [3, 6]);
  snake.shrink(9);
  assert.deepStrictEqual([snake.score, snake.tail.length], [0, 3]);
});
