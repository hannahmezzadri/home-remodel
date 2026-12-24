# Home remodel

A 3D walkthrough of the remodel plan. It is a plain web page with no build step: `index.html` loads everything else in this folder.

To look at it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

- `layout.js` holds the rooms, doors, windows, yard, paint colors and tour text, in feet.
- `house.js`, `furniture.js` and `outdoors.js` draw the house, what is in it and the yard.
- `tex/` holds the surfaces and the saved light. Moving walls or furniture means the light has to be worked out again.
