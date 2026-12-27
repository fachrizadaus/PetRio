// Keyboard and touch steering

var KEYS = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};

var SWIPE_DISTANCE = 24;

window.addEventListener("keydown", function (event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  var inGame = state === "ready" || state === "playing";

  if (KEYS[event.code] && inGame) {
    event.preventDefault();
    if (!event.repeat) steer(KEYS[event.code][0], KEYS[event.code][1]);
  } else if (event.code === "KeyM" && !event.repeat) {
    toggleSound();
  } else if (event.code === "KeyR" && (state === "paused" || state === "over")) {
    // Not during play, so a slip of the finger can't end a good run
    startGame();
  } else if (state === "paused" && (event.code === "Escape" || event.code === "Space")) {
    // Space on a focused button should press that button
    if (event.code === "Space" && event.target.closest("button")) return;
    event.preventDefault();
    resumeGame();
  } else if ((event.code === "Escape" || event.code === "Space") && inGame) {
    if (event.code === "Space" && event.target.closest("button")) return;
    event.preventDefault();
    pauseGame();
  }
});

if (window.matchMedia("(pointer: coarse)").matches) {
  document.body.classList.add("touch");
}

// A finger can keep sliding: every SWIPE_DISTANCE pixels counts as a new swipe
(function () {
  var from = null;
  var app = document.getElementById("app");

  app.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" || event.target.closest("button")) return;
    document.body.classList.add("touch");
    from = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  app.addEventListener("pointermove", function (event) {
    if (!from || event.pointerId !== from.id) return;
    var dx = event.clientX - from.x;
    var dy = event.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) return;

    if (Math.abs(dx) > Math.abs(dy)) steer(Math.sign(dx), 0);
    else steer(0, Math.sign(dy));
    from.x = event.clientX;
    from.y = event.clientY;
  });

  // pointerdown reacts faster than click; click still covers keyboards and screen readers
  document.querySelectorAll("#pad button").forEach(function (button) {
    function press() {
      steer(Number(button.dataset.x), Number(button.dataset.y));
    }
    button.addEventListener("pointerdown", press);
    button.addEventListener("click", function (event) {
      if (event.detail === 0) press();
    });
  });

  ["pointerup", "pointercancel"].forEach(function (type) {
    app.addEventListener(type, function () {
      from = null;
    });
  });
})();

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pauseGame();
});
