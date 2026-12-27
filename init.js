var canvas;
var scl = 40;

// Board size in game pixels. Portrait screens get a taller board (see chooseBoard).
var boardW = 1200;
var boardH = 600;

// Same as --body in style.css
var NUMBER_FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Arial Rounded MT Bold", Verdana, sans-serif';

var MAX_LIVES = 3;

// start -> ready -> playing -> over. "ready" waits for the player to steer:
// at the beginning, when a question appears, after a wrong answer and after a pause.
var state = "start";

var snake;
var food;
var poison; // The wrong answer, null while eating normal apples
var lives = MAX_LIVES;
var best = Number(readSaved("petrio-best")) || 0;
var topLevel = 1; // Highest level this game, so dropping back and up again stays quiet
var apples = 0; // Eaten since the last question
var question = null;
var solved = null; // Last question, shown with its answer until the next apple

let appleSprite, appleData;
let appleFrames = [];

function preload() {
  appleData = loadJSON("json/apple.json");

  appleSprite = loadImage("assets/img/apples.png");
}
