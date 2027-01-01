# Bar Vittoria

A 3D game set in a café in Napoli, played in the browser. It is modelled after Caffè Vittoria on Piazza Vittoria. A customer walks in, orders in Neapolitan, and you make the coffee on a four-group lever machine: water first, purge, grind, tamp, pull the lever, milk if he wants it, serve, and clean up. Order a caffè corretto and a bottle of grappa comes up from under the counter. The customer feels it for half a minute.

## Play it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```sh
npm install
npm start
```

Then open http://localhost:8123 in Chrome.

- Pick one of three customers. After ordering, choose whether you make the coffee or watch the barista.
- Walk with W A S D or by clicking, look around with the mouse, use things with E. You can go outside too, around the scooter and into the square.
- Q switches between the customer's and the barista's eyes, at any time.
- Low, Normal and High graphics are in the top bar. The game picks one from your graphics chip the first time.

## What is where

| Folder | What it holds |
| --- | --- |
| `site/` | The game. `game.js` is the story and the controls, `world.js` the scene and the graphics settings, `clients/` the customers, `voice/` the recorded lines. |
| `make/` | The scripts that made the models, pictures and light. The game does not need them. They were written for one machine, so folder paths in them may need changing. |
| `docs/` | How to add another customer. |
| `build.py` | `python3 build.py` makes `dist/`, plain files that a web host can serve. |
| `web.js` | `npm run web` makes `web/`, the version on [gehirn.cc/bar-vittoria](https://gehirn.cc/bar-vittoria). Every push to `main` puts it online by itself. If the check in it finds something broken, the website keeps the version it has. |

The light on everything that stands still is worked out in advance. After moving, adding or removing a still thing in the café, the browser console says that the light does not fit any more. Run `make/cafe/light.sh` again then.

## Credits and rights

- `LICENSES.txt` lists the parts made by others: the bodies, dog and movements (Microsoft Rocketbox), the shape of the faces (ICT-FaceKit), three.js and the fonts.
- All faces and voices are invented. None belongs to a real person.
- This is a hobby project made for fun, not for sale. The café, the machine, the scooter and the clothes show real names (Caffè Vittoria, Caffè Moreno, La San Marco, Piaggio, Stone Island, SSC Napoli and its sponsors). They belong to their owners, and this project has no connection with them.
