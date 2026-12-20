# 🎄 Christmas Quiz — Two Player Showdown

A festive browser quiz for two players, themed on **Traditional Christmas in England**.
No build tools, no dependencies — just open `index.html` in any browser.

## How to play

1. Open `index.html`.
2. Enter both players' names and (optionally) a real-life prize for the winner.
3. Players take turns answering 12 multiple-choice questions. One point per correct answer.
4. Most points wins the prize — confetti included. 🎉

## Editing questions

All questions live in `quiz.js` in the `QUESTIONS` array:

```js
{
  q: "Question text?",
  a: ["Option A", "Option B", "Option C", "Option D"],
  correct: 0, // index of the right answer
}
```

Add or remove as many as you like — turns always alternate and the scores adapt.
