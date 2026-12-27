# PetRio

PetRio is the classic snake game with math questions. Eat apples to grow, and every five apples, solve a problem by steering the snake to the right answer.

It runs in the browser on computers, tablets and phones. It's plain HTML, CSS and JavaScript, with [p5.js](https://p5js.org) for drawing the board. There is nothing to install or build.

## How to play

1. Eat 5 apples. Each one fills a block of the snake at the top of the screen.
2. A question appears on that snake, like `7 × 8 = ?`, and two numbered apples appear on the board. The game waits until you steer, so there's time to think.
3. Eat the right answer. A wrong one costs a life, and the game shows you the correct answer.

The game ends when you hit the edge, hit your own body, or lose all 3 lives.

| Action | Score and length |
| --- | --- |
| Eat an apple | +1 |
| Right answer | +2 |
| Wrong answer | −2 and one life |

### Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Steer | Arrow keys or WASD | Swipe, or tap the arrows |
| Pause or keep playing | Space or Esc | Pause button |
| Sound on or off | M | Sound button |
| Start over (when paused or after a game) | R | Button on the screen |

## Features

- **Five levels.** Questions get harder and the snake gets faster as you score:

  | Level | Score | Numbers in + and − | Moves per second |
  | --- | --- | --- | --- |
  | 1 | 0–9 | up to 10 | 10 |
  | 2 | 10–14 | up to 20 | 10.5 |
  | 3 | 15–19 | up to 30 | 11 |
  | 4 | 20–24 | up to 40 | 11.5 |
  | 5 | 25 and up | up to 50 | 12 |

  Division starts at level 2. × and ÷ stay within the 12 times table (10 at level 1).
- **A snake that shows your progress.** The first 5 blocks are blue, and each block after that is a new shade.
- **Fits any screen.** The board scales to the window, and portrait screens get a taller board.
- **Best score and sound setting** are saved in the browser.
- **Reduced motion.** Shaking and flying crumbs are turned off for players who ask their device for less motion.

## Run it locally

You need Python 3:

```bash
python3 serve.py
```

Then open http://localhost:8000. To use another port, add it at the end, like `python3 serve.py 8080`.

Opening `index.html` directly won't work, because browsers block the game from loading its files that way.

## Run the tests

The tests cover the question and snake rules. They need Node.js 18 or newer, and no packages:

```bash
node --test test/
```

## How the code is organized

| File | What it does |
| --- | --- |
| `index.html` | The page: top bar, board, touch arrows and screens |
| `style.css` | Colors, layout and animations |
| `init.js` | Shared game state, and loading the apple images |
| `quiz.js` | Questions, levels and speed |
| `snake.js` | Moving, growing and collisions |
| `sketch.js` | The game flow, and drawing the board and snake |
| `ui.js` | Updates the top bar, messages and screens |
| `input.js` | Keyboard, swipe and touch arrows |
| `sound.js` | Music and sound effects |
| `serve.py` | Local server for development only |
| `test/` | Tests for `quiz.js` and `snake.js` |

`quiz.js` and `snake.js` don't use p5.js or the page, which is why they can be tested on their own.

The scripts share global variables, so their order in `index.html` matters.

`prop/js`, `prop/css`, `backup/` and `sprite.js` are from earlier versions, and the game doesn't use them.

### Common changes

| To change | Edit |
| --- | --- |
| Apples per question, points, or number of levels | The values at the top of `quiz.js` |
| How fast the snake moves | `gameSpeed` in `quiz.js` |
| How big the numbers get | `numberRange` in `quiz.js` |
| Number of lives | `MAX_LIVES` in `init.js` |
| Snake colors | `SNAKE_COLORS` in `sketch.js` |

If you change the number of apples per question, also change the number of blocks in `index.html`. Lives work the same way: there is one apple icon per life.
