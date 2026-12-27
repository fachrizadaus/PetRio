var music = new Audio("assets/sound/snake.mp3");
music.loop = true;
music.volume = 0.2;

var soundOn = readSaved("petrio-sound") !== "off";

// Storage can be blocked, for example in private windows. The game still works without it.
function readSaved(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function writeSaved(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {}
}

function updateMusic() {
  if (soundOn && (state === "playing" || state === "ready")) {
    music.play().catch(function () {}); // Browsers may refuse before the first tap
  } else {
    music.pause();
  }
}

function toggleSound() {
  soundOn = !soundOn;
  writeSaved("petrio-sound", soundOn ? "on" : "off");
  updateMusic();
  showSound();
}

/** Sound effects, made in code so there are no files to load */
var audio = null;

// Each note is [frequency, start time, length] in Hz and seconds
var EFFECTS = {
  eat: { type: "triangle", notes: [[520, 0, 0.07], [780, 0.05, 0.09]] },
  question: { type: "triangle", notes: [[440, 0, 0.12], [660, 0.12, 0.2]] },
  right: { type: "triangle", notes: [[523, 0, 0.1], [659, 0.09, 0.1], [784, 0.18, 0.1], [1047, 0.27, 0.25]] },
  level: { type: "triangle", notes: [[659, 0, 0.09], [784, 0.08, 0.09], [988, 0.16, 0.09], [1319, 0.24, 0.3]] },
  wrong: { type: "sawtooth", notes: [[220, 0, 0.16], [165, 0.16, 0.28]] },
  over: { type: "triangle", notes: [[392, 0, 0.16], [330, 0.16, 0.16], [262, 0.32, 0.4]] },
  best: { type: "triangle", notes: [[523, 0, 0.12], [523, 0.14, 0.12], [784, 0.28, 0.16], [1047, 0.44, 0.45]] },
};

function playEffect(name) {
  var Context = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !Context) return;
  if (!audio) audio = new Context();
  if (audio.state === "suspended") audio.resume();

  var effect = EFFECTS[name];
  var volume = effect.type === "sawtooth" ? 0.08 : 0.2;
  effect.notes.forEach(function (note) {
    var start = audio.currentTime + note[1];
    var end = start + note[2];
    var tone = audio.createOscillator();
    var level = audio.createGain();
    tone.type = effect.type;
    tone.frequency.value = note[0];
    level.gain.setValueAtTime(volume, start);
    level.gain.exponentialRampToValueAtTime(0.001, end);
    tone.connect(level);
    level.connect(audio.destination);
    tone.start(start);
    tone.stop(end);
  });
}
