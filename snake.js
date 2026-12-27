// Snake state and rules. No p5 calls here, so this file can be tested with Node.

function Snake(boardW, boardH, scl) {
  this.score = 0;
  this.total = 3; // Body segments, not counting the head

  // Start on the left, facing right, with the body behind the head
  this.x = 4 * scl;
  this.y = Math.floor(boardH / scl / 2) * scl;
  this.xspeed = 1;
  this.yspeed = 0;

  this.tail = []; // Oldest segment first
  for (var i = this.total; i > 0; i--) {
    this.tail.push({ x: this.x - i * scl, y: this.y });
  }

  this.before = null; // Cells before the last move, so drawing can slide between them

  // Turns wait here so two quick key presses can't fold the snake onto itself
  this.turns = [];

  this.direction = function (x, y) {
    var last = this.turns[this.turns.length - 1] || {
      x: this.xspeed,
      y: this.yspeed,
    };
    var sameAxis = (x !== 0) === (last.x !== 0);
    if (sameAxis || this.turns.length >= 2) return;
    this.turns.push({ x: x, y: y });
  };

  // Moves one cell. Returns false, without moving, if that would hit a wall or the body.
  this.move = function () {
    var turn = this.turns.shift();
    if (turn) {
      this.xspeed = turn.x;
      this.yspeed = turn.y;
    }

    var nextX = this.x + this.xspeed * scl;
    var nextY = this.y + this.yspeed * scl;

    if (nextX < 0 || nextY < 0 || nextX >= boardW || nextY >= boardH) {
      return false;
    }

    var before = this.cells();
    var body = before.slice();
    while (body.length > this.total) {
      body.shift();
    }
    for (var i = 0; i < body.length; i++) {
      if (body[i].x === nextX && body[i].y === nextY) return false;
    }

    this.before = before;
    this.tail = body;
    this.x = nextX;
    this.y = nextY;
    return true;
  };

  this.isAt = function (pos) {
    return this.x === pos.x && this.y === pos.y;
  };

  this.covers = function (pos) {
    return (
      this.isAt(pos) ||
      this.tail.some(function (part) {
        return part.x === pos.x && part.y === pos.y;
      })
    );
  };

  // Every cell from the tail to the head
  this.cells = function () {
    return this.tail.concat({ x: this.x, y: this.y });
  };

  this.grow = function (amount) {
    this.total += amount;
    this.score += amount;
  };

  this.shrink = function (amount) {
    this.total = Math.max(3, this.total - amount);
    this.score = Math.max(0, this.score - amount);
    this.tail = this.tail.slice(-this.total);
  };
}

if (typeof module !== "undefined") {
  module.exports = Snake;
}
