# Occam's Razor

A 3D barber game in plain HTML and three.js. Open `index.html` in a browser: no build step, no server.

- A customer walks in, asks for a haircut and shows you a photo. The photo stays in the corner and turns with the chair.
- Copy it with clippers, scissors, comb and gel (plus dye and regrow tonic once you buy them).
- They make small talk while you work. Two answers are normal, one is unhinged. Pick the unhinged one for tips.
- At the end they ask how you're so good (or why it's so bad). Same rule.
- Good cuts earn coins, bad cuts lose them. Spend coins on tools, decor, walls, floors, chairs and the sign.

Works upright on a phone and on wide screens; the layout switches by itself.

**Controls:** drag on hair to cut, drag beside the head or use the arrow keys to turn the chair, 1 / 2 / 3 to answer.

| File | What's in it |
| --- | --- |
| `js/dialogue.js` | Shared small talk, end-of-cut questions and reactions |
| `js/customers.js` | Customers, haircuts, beards, dye colours |
| `js/people.js` | Head shape, hair (shader), faces, bodies, hats |
| `js/room.js` | The shop, and everything for sale with prices |
| `js/sound.js` | Sound effects and jukebox music |
| `js/game.js` | Game loop, cutting, scoring, coins, shop screen |

Progress saves in the browser. `lib/three.min.js` is three.js r159 (MIT).
