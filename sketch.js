var stepClock = 0; // Milliseconds since the last move
var slide = 1; // How far the snake has slid into its new cells, 0 to 1
var lastFrame = 0;
var effects = []; // Crumbs and "+1" labels flying off the board

// Blocks 1 to 5 use the first color. From block 6, each block is a step closer to the next one.
// After gold the colors run back to blue. No red or green: those are apples and grass.
var SNAKE_COLORS = ["#4d7cf7", "#8b5cf6", "#e05bc4", "#f58a2c", "#f7c325", "#f58a2c", "#e05bc4", "#8b5cf6"];
var BLOCKS_PER_COLOR = 5;

var calm = window.matchMedia("(prefers-reduced-motion: reduce)");

function setup() {
  chooseBoard();
  canvas = createCanvas(boardW, boardH);
  canvas.parent("board");

  appleFrames = appleData.frames.map(function (frame) {
    return cutFrame(appleSprite, frame, 80);
  });

  snake = new Snake(boardW, boardH, scl);
  placeFood();
  showHud();

  new ResizeObserver(fitCanvas).observe(el("stage"));

  el("play").disabled = false;
  el("play").textContent = "Play";
  if (state === "start") el("play").focus();
}

// Halving in steps keeps the big artwork smooth when it's drawn small
function cutFrame(sheet, frame, size) {
  var pos = frame.position;
  var img = sheet.get(pos.x, pos.y, pos.w, pos.h);
  while (img.width > size * 2) {
    img.resize(floor(img.width / 2), floor(img.height / 2));
  }
  img.resize(size, size);
  return img;
}

/** Board */
function chooseBoard() {
  var portrait = windowHeight > windowWidth;
  boardW = portrait ? 600 : 1200;
  boardH = portrait ? 800 : 600;
}

// Scales the canvas to the space under the HUD. Game coordinates don't change.
function fitCanvas() {
  var edge = 12; // Room for the hedge around the board
  var spaceW = el("stage").clientWidth - edge;
  var spaceH = el("stage").clientHeight - edge;
  var ratio = max(0.1, min(1.5, spaceW / boardW, spaceH / boardH));

  // Not canvas.style(): p5 would also change its own width and height, breaking background()
  canvas.elt.style.width = boardW * ratio + "px";
  canvas.elt.style.height = boardH * ratio + "px";
}
/** End Board */

/** Game Flow */
function startGame() {
  // The board shape only changes here, so rotating a phone can't break a running game
  chooseBoard();
  if (width !== boardW || height !== boardH) {
    resizeCanvas(boardW, boardH);
  }
  fitCanvas();

  snake = new Snake(boardW, boardH, scl);
  lives = MAX_LIVES;
  topLevel = 1;
  hideLevelUp();
  apples = 0;
  question = null;
  solved = null;
  slide = 1;
  effects = [];
  placeFood();

  showScreen(null);
  waitForPlayer("");
}

function waitForPlayer(message) {
  state = "ready";
  snake.turns = [];
  setStatus((message + " " + goHint()).trim());
  showHud();
  updateMusic();
}

function steer(dx, dy) {
  if (state !== "ready" && state !== "playing") return;
  snake.direction(dx, dy);

  if (state === "ready") {
    state = "playing";
    stepClock = 0;
    setStatus(question ? "Eat the right answer." : "");
    updateMusic();
  }
}

function pauseGame() {
  if (state !== "ready" && state !== "playing") return;
  state = "paused";
  updateMusic();
  showScreen("pause");
}

function resumeGame() {
  showScreen(null);
  waitForPlayer(question ? "Eat the right answer." : "");
}

function gameOver(reason) {
  state = "over";
  setStatus("");
  showHud();
  updateMusic();

  var isBest = snake.score > best;
  if (isBest) {
    best = snake.score;
    writeSaved("petrio-best", best);
  }
  playEffect(isBest ? "best" : "over");
  showGameOver(reason, isBest);
}

function askQuestion() {
  question = makeQuestion(snake.score);
  solved = null;
  apples = 0;
  placeFood();
  playEffect("question");
  waitForPlayer("Eat the right answer.");
}

function step() {
  if (!snake.move()) {
    animate("board", "wrong");
    gameOver("You bumped into something.");
    return;
  }
  slide = 0;

  if (snake.isAt(food)) {
    if (question) rightAnswer();
    else eatApple();
  } else if (poison && snake.isAt(poison)) {
    wrongAnswer();
  }
}

function eatApple() {
  snake.grow(1);
  addEffect(food, "+1");
  apples += 1;
  solved = null;
  var leveledUp = checkLevel();

  if (apples >= APPLES_PER_QUESTION) {
    askQuestion();
  } else {
    playEffect(leveledUp ? "level" : "eat");
    placeFood();
    showHud();
  }
}

function checkLevel() {
  var level = levelFor(snake.score);
  if (level <= topLevel) return false;
  topLevel = level;
  showLevelUp(level);
  return true;
}

function rightAnswer() {
  snake.grow(ANSWER_POINTS);
  addEffect(food, "+" + ANSWER_POINTS);
  playEffect(checkLevel() ? "level" : "right");
  finishQuestion();
  setStatus("Right!");
  showHud();
  animate("question", "right");
}

function wrongAnswer() {
  var picked = question.wrong;
  addEffect(poison, "−" + ANSWER_POINTS);
  playEffect("wrong");
  snake.shrink(ANSWER_POINTS);
  lives -= 1;
  finishQuestion();

  var correction = solved.text + " is " + solved.answer + ", not " + picked + ".";
  if (lives === 0) gameOver("Out of lives. " + correction);
  else waitForPlayer(correction);
  animate("question", "wrong");
}

function finishQuestion() {
  solved = question;
  question = null;
  placeFood();
}
/** End Game Flow */

/** Food */
// Answers stay off the edge and apart from each other, so they are fair to reach
function freeCell(isAnswer, other) {
  var cells = [];
  var margin = isAnswer ? scl : 0;
  for (var cx = margin; cx < boardW - margin; cx += scl) {
    for (var cy = margin; cy < boardH - margin; cy += scl) {
      var cell = { x: cx, y: cy };
      if (gap(cell, snake) <= 3 * scl) continue;
      if (other && gap(cell, other) <= 3 * scl) continue;
      if (!snake.covers(cell)) cells.push(cell);
    }
  }
  return random(cells);
}

function gap(a, b) {
  return abs(a.x - b.x) + abs(a.y - b.y);
}

function placeFood() {
  food = freeCell(!!question);
  poison = question ? freeCell(true, food) : null;
}
/** End Food */

/** Drawing */
function draw() {
  var elapsed = min(millis() - lastFrame, 100);
  lastFrame = millis();

  var stepTime = 1000 / gameSpeed(snake.score);
  slide = min(1, slide + elapsed / stepTime);

  if (state === "playing") {
    stepClock += elapsed;
    if (stepClock >= stepTime) {
      stepClock -= stepTime;
      step();
    }
  }

  drawGame();
}

function drawGame() {
  drawBoard();

  if (question) {
    drawAnswer(question.answer, food);
    drawAnswer(question.wrong, poison);
  } else {
    var frame = floor(millis() / 80) % appleFrames.length;
    image(appleFrames[frame], food.x + 2, food.y + 2, scl - 4, scl - 4);
  }

  drawSnake();
  drawEffects();
}

function drawBoard() {
  push();
  noStroke();
  background("#6fd43f");
  fill("#67c73a");
  for (var row = 0; row < boardH / scl; row++) {
    for (var col = row % 2; col < boardW / scl; col += 2) {
      rect(col * scl, row * scl, scl, scl);
    }
  }
  pop();
}

// Fits inside one cell. Both answers look the same, so only the math tells them apart
function drawAnswer(value, pos) {
  var sizes = { 1: 23, 2: 20, 3: 15 };
  push();
  translate(pos.x + scl / 2, pos.y + scl / 2);
  noStroke();
  fill("#00702d");
  push();
  translate(4, -13);
  rotate(-0.5);
  ellipse(0, 0, 11, 5);
  pop();
  fill("#a30000");
  ellipse(0, 2, 32, 30);
  fill("#d00000");
  ellipse(0, 1.5, 29, 27);
  drawNumber(value, 0, 3, sizes[String(value).length], "#fff");
  pop();
}

// The body is one long shape along a path, so it bends around corners instead of breaking there
function drawSnake() {
  var cells = snake.cells();
  var last = cells.length - 1;
  var before = snake.before || cells;
  var tail = slideFrom(before[before.length - cells.length], cells[0]);
  var head = slideFrom(cells[last - 1], cells[last]);

  push();
  translate(scl / 2, scl / 2);
  var path = bodyPath(cells, tail, head);
  var blocks = splitBlocks(path, cells.length);

  // The head turns during the first half of the move
  var turn = min(1, slide * 2);
  var from = direction(cells[last - 2], cells[last - 1]);
  var to = direction(cells[last - 1], cells[last]);
  var facing = from + atan2(sin(to - from), cos(to - from)) * turn;

  function atHead(drawPart) {
    push();
    translate(head.x, head.y);
    rotate(facing);
    drawPart(facing);
    pop();
  }

  // All outlines go under all fills, so none shows where the head meets the body
  atHead(drawTongue);
  drawBlocks(blocks, edgeColor, 0);
  atHead(function () {
    drawHeadShape(edgeColor(1), 2);
  });
  drawBlocks(blocks, blockColor, 2);
  drawBlockLines(blocks);
  atHead(function () {
    drawHeadShape(blockColor(1), 0);
  });
  atHead(drawFace);
  pop();
}

// Block 1 is the head
function blockColor(block) {
  var steps = max(0, block - 5) / BLOCKS_PER_COLOR;
  var from = floor(steps) % SNAKE_COLORS.length;
  var to = (from + 1) % SNAKE_COLORS.length;
  return lerpColor(color(SNAKE_COLORS[from]), color(SNAKE_COLORS[to]), steps % 1);
}

function edgeColor(block) {
  return lerpColor(blockColor(block), color("#000"), 0.16);
}

// The head parts are drawn facing right, around the middle of the head's cell
function drawTongue() {
  // A quick flick every few seconds
  var flick = calm.matches ? 0 : sin(constrain((millis() % 3200) / 400, 0, 1) * PI);
  if (flick < 0.05) return;
  var tip = 18 + 11 * flick;
  noFill();
  stroke("#d00000");
  strokeWeight(2.5);
  line(16, 0, tip, 0);
  line(tip, 0, tip + 4 * flick, -4 * flick);
  line(tip, 0, tip + 4 * flick, 4 * flick);
}

function drawHeadShape(shade, outline) {
  noStroke();
  if (outline) {
    stroke(shade);
    strokeWeight(outline * 2);
  }
  fill(shade);
  beginShape();
  vertex(-13, -17);
  bezierVertex(2, -20, 19, -13, 19, 0);
  bezierVertex(19, 13, 2, 20, -13, 17);
  endShape(CLOSE);
}

function drawFace(facing) {
  var edge = edgeColor(1);

  noStroke();
  fill(edge);
  ellipse(16, -3.5, 2.5, 2.5);
  ellipse(16, 3.5, 2.5, 2.5);

  // Eyes follow the apple, but look straight ahead during a question so they don't give it away
  var look = 0;
  if (!question) look = atan2(food.y - snake.y, food.x - snake.x) - facing;
  var blink = millis() % 4300 < 130;

  [-9, 9].forEach(function (side) {
    push();
    translate(2, side);
    if (blink) {
      noFill();
      stroke(edge);
      strokeWeight(2.5);
      line(0, -5, 0, 5);
    } else {
      stroke(edge);
      strokeWeight(1.5);
      fill("#fff");
      ellipse(0, 0, 14, 14);
      noStroke();
      fill("#16202e");
      ellipse(cos(look) * 2.6, sin(look) * 2.6, 7.5, 7.5);
    }
    pop();
  });
}

function slideFrom(old, cell) {
  if (!old) return cell; // The tail stays put while the snake grows
  return { x: lerp(old.x, cell.x, slide), y: lerp(old.y, cell.y, slide) };
}

function direction(a, b) {
  return atan2(b.y - a.y, b.x - a.x);
}

// Points along the middle of the body, tail first, each with its distance from the tail.
// Corners next to a moving end round off gradually, so nothing jumps when a move starts.
function bodyPath(cells, tail, head) {
  var points = [];
  var last = cells.length - 1;

  function add(x, y) {
    var prev = points[points.length - 1];
    var step = prev ? dist(prev.x, prev.y, x, y) : 0;
    if (prev && step < 0.01) return;
    points.push({ x: x, y: y, at: prev ? prev.at + step : 0 });
  }

  function addLine(to) {
    var from = points[points.length - 1];
    var steps = ceil(dist(from.x, from.y, to.x, to.y) / 3);
    for (var i = 1; i <= steps; i++) {
      add(lerp(from.x, to.x, i / steps), lerp(from.y, to.y, i / steps));
    }
  }

  add(tail.x, tail.y);
  for (var i = 0; i < last; i++) {
    var corner = cells[i];
    var prev = i === 0 ? tail : cells[i - 1];
    var next = i === last - 1 ? head : cells[i + 1];
    var into = dist(prev.x, prev.y, corner.x, corner.y);
    var out = dist(corner.x, corner.y, next.x, next.y);
    var radius = min(into, out) / 2;
    var bends = radius > 0 && prev.x !== next.x && prev.y !== next.y;

    if (!bends) {
      addLine(corner);
      continue;
    }

    var start = { x: lerp(corner.x, prev.x, radius / into), y: lerp(corner.y, prev.y, radius / into) };
    var end = { x: lerp(corner.x, next.x, radius / out), y: lerp(corner.y, next.y, radius / out) };
    var center = { x: start.x + end.x - corner.x, y: start.y + end.y - corner.y };
    addLine(start);
    for (var k = 1; k <= 10; k++) {
      var angle = (k / 10) * HALF_PI;
      add(
        center.x + (start.x - center.x) * cos(angle) + (end.x - center.x) * sin(angle),
        center.y + (start.y - center.y) * cos(angle) + (end.y - center.y) * sin(angle)
      );
    }
  }
  addLine(head);
  return addBlockEdges(points, cells.length);
}

// Adds a point exactly where each block ends, so the colors change right on the line
function addBlockEdges(points, count) {
  var total = points[points.length - 1].at;
  var size = blockLength(total, count);
  var result = [];
  points.forEach(function (point, i) {
    var prev = points[i - 1];
    if (prev) {
      var blocksBack = ceil((total - point.at - scl / 2) / size);
      var edge = total - scl / 2 - blocksBack * size;
      if (edge > prev.at + 0.01 && edge < point.at - 0.01) {
        var part = (edge - prev.at) / (point.at - prev.at);
        result.push({ x: lerp(prev.x, point.x, part), y: lerp(prev.y, point.y, part), at: edge });
      }
    }
    result.push(point);
  });
  return result;
}

function drawBlocks(blocks, shadeOf, inset) {
  push();
  noStroke();
  blocks.forEach(function (block) {
    fill(shadeOf(block.number));
    drawStrip(block.points, inset);
  });
  pop();
}

// A thin line where one block meets the next
function drawBlockLines(blocks) {
  push();
  strokeWeight(2);
  strokeCap(SQUARE);
  blocks.slice(1).forEach(function (block) {
    var start = block.points[0];
    var half = bodyWidth(start.at) - 1;
    var x = cos(start.angle + HALF_PI) * half;
    var y = sin(start.angle + HALF_PI) * half;
    stroke(edgeColor(block.number));
    line(start.x - x, start.y - y, start.x + x, start.y + y);
  });
  pop();
}

// How far behind the head each block ends. The tail tip stops mid-cell, so all blocks
// after the head share that missing half and stay the same size.
function blockLength(total, count) {
  return (total - scl / 2) / (count - 1);
}

// Cuts the path into one piece per block, tail first. Blocks are measured back from the head.
function splitBlocks(path, count) {
  var total = path[path.length - 1].at;
  var size = blockLength(total, count);
  var blocks = [];

  function numberAt(at) {
    return constrain(floor((total - at - scl / 2) / size) + 2, 2, count);
  }

  path.forEach(function (point, i) {
    var a = path[max(0, i - 1)];
    var b = path[min(path.length - 1, i + 1)];
    point.angle = direction(a, b);
  });

  for (var i = 0; i < path.length - 1; i++) {
    var a = path[i];
    var b = path[i + 1];
    var number = numberAt((a.at + b.at) / 2);
    var current = blocks[blocks.length - 1];

    if (!current || current.number !== number) {
      // Pieces overlap by one point, so no gap shows between them
      if (current) current.points.push(b);
      current = { number: number, points: [a] };
      blocks.push(current);
    }
    current.points.push(b);
  }
  return blocks;
}

// Half the body's thickness: 0 at the tip of the tail, full size from one cell in
function bodyWidth(at) {
  var left = constrain(1 - at / scl, 0, 1);
  return sqrt(1 - left * left) * (scl / 2 - 1);
}

function drawStrip(points, inset) {
  function side(point, sign) {
    var reach = max(0, bodyWidth(point.at - inset) - inset) * sign;
    vertex(point.x + cos(point.angle + HALF_PI) * reach, point.y + sin(point.angle + HALF_PI) * reach);
  }

  beginShape();
  points.forEach(function (point) {
    side(point, 1);
  });
  points.slice().reverse().forEach(function (point) {
    side(point, -1);
  });
  endShape(CLOSE);
}

function addEffect(pos, label) {
  var crumbs = [];
  for (var i = 0; i < (calm.matches ? 0 : 10); i++) {
    crumbs.push({ angle: random(TWO_PI), reach: random(30, 70), size: random(5, 11) });
  }
  effects.push({ x: pos.x + scl / 2, y: pos.y + scl / 2, label: label, crumbs: crumbs, born: millis() });
}

function drawEffects() {
  effects = effects.filter(function (effect) {
    return millis() - effect.born < 700;
  });

  effects.forEach(function (effect) {
    var age = (millis() - effect.born) / 700;
    var out = 1 - pow(1 - age, 3); // Fast at first, then slowing down
    push();
    translate(effect.x, effect.y);
    noStroke();
    fill("#d00000");
    effect.crumbs.forEach(function (crumb) {
      var size = crumb.size * (1 - age);
      ellipse(cos(crumb.angle) * crumb.reach * out, sin(crumb.angle) * crumb.reach * out, size, size);
    });

    // Labels near the top edge drift down instead of leaving the board
    var rise = (effect.y < 90 ? 1 : -1) * (30 + (calm.matches ? 0 : 30 * out));
    drawNumber(effect.label, 0, rise, 32, "#0c3d24");
    pop();
  });
}

// p5's textFont() takes a single font name, so this sets the whole font list itself
function drawNumber(value, x, y, size, shade) {
  drawingContext.font = "800 " + size + "px " + NUMBER_FONT;
  drawingContext.textAlign = "center";
  drawingContext.textBaseline = "middle";
  drawingContext.fillStyle = shade;
  drawingContext.fillText(value, x, y);
}
/** End Drawing */
