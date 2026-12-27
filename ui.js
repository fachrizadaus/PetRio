// Everything drawn with HTML: HUD, question strip and screens

function el(id) {
  return document.getElementById(id);
}

function isTouch() {
  return document.body.classList.contains("touch");
}

function goHint() {
  return isTouch() ? "Swipe or tap an arrow to go." : "Press an arrow key to go.";
}

function setStatus(message) {
  el("status").textContent = message;
}

function showHud() {
  if (el("score").textContent !== String(snake.score)) {
    el("score").textContent = snake.score;
    animate("score", "pop");
  }
  el("level").textContent = levelFor(snake.score);

  el("lives").setAttribute("aria-label", lives + (lives === 1 ? " life left" : " lives left"));
  Array.from(el("lives").children).forEach(function (img, i) {
    img.classList.toggle("lost", i >= lives);
  });

  showQuestion();
}

// The five segments show "7 × 8 = ?" during a question, and eaten apples otherwise
function showQuestion() {
  var q = question || solved;
  var parts = q ? [q.a, q.symbol, q.b, "=", question ? "?" : q.answer] : [];
  var segments = el("question").querySelectorAll(".seg:not(.tail, .head)");

  segments.forEach(function (seg, i) {
    var value = q ? String(parts[i]) : "";
    seg.textContent = value;
    seg.classList.toggle("on", !!q || i < apples);
    seg.classList.toggle("long", value.length > 2);
  });

  el("question").setAttribute(
    "aria-label",
    q ? parts.join(" ") : apples + " of " + APPLES_PER_QUESTION + " apples until the next question"
  );
}

// Restarts a CSS animation by removing its class and adding it back
function animate(id, name) {
  var target = el(id);
  target.classList.remove("pop", "right", "wrong");
  void target.offsetWidth;
  target.classList.add(name);
}

var levelUpTimer;

function showLevelUp(level) {
  el("level-up").textContent = levelMessage(level);
  el("level-up").classList.add("show");
  animate("level", "pop");
  clearTimeout(levelUpTimer);
  levelUpTimer = setTimeout(hideLevelUp, 2500);
}

function hideLevelUp() {
  el("level-up").classList.remove("show");
}

function showBest() {
  el("start-best").hidden = best === 0;
  el("start-best").textContent = "Best score: " + best;
}

function showSound() {
  el("mute").setAttribute("aria-pressed", soundOn);
}

// Shows one screen on top of the game, or none
function showScreen(name) {
  ["start", "pause", "over"].forEach(function (id) {
    el("screen-" + id).hidden = id !== name;
  });
  el("app").inert = !!name;
  if (name) el("screen-" + name).querySelector(".main").focus();
}

function showGameOver(reason, isBest) {
  el("over-reason").textContent = reason;
  el("final-score").textContent = snake.score;
  el("final-best").textContent = isBest ? "New best score!" : "Best score: " + best;
  showScreen("over");
}

el("play").addEventListener("click", startGame);
el("again").addEventListener("click", startGame);
el("restart").addEventListener("click", startGame);
el("resume").addEventListener("click", resumeGame);
el("pause").addEventListener("click", pauseGame);
el("mute").addEventListener("click", function () {
  toggleSound();
  this.blur(); // So Space pauses instead of pressing this again
});
showSound();
showBest();
