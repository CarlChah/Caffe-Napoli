# How the code is set up

| Folder | What it holds |
| --- | --- |
| `site/` | The game. `game.js` is the story and the controls, `world.js` the scene and the graphics settings, `clients/` the customers, `voice/` the recorded lines. |
| `make/` | The scripts that made the models, pictures and light. The game does not need them. They were written for one machine, so folder paths in them may need changing. |
| `docs/` | How to add another customer. |
| `build.py` | `python3 build.py` makes `dist/`, plain files that a web host can serve. |
| `web.js` | `npm run web` makes `web/`, the version on [gehirn.cc/bar-vittoria](https://gehirn.cc/bar-vittoria). Every push to `main` puts it online by itself. If the check in it finds something broken, the website keeps the version it has. |

The light on everything that stands still is worked out in advance. After moving, adding or removing a still thing in the café, the browser console says that the light does not fit any more. Run `make/cafe/light.sh` again then.

To add a customer, see [adding a customer](adding-a-customer.md).
