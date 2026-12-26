# Edict

The Kingdom of Unintended Consequences

Govern for twelve years. Each law changes income for six settlements. A second seal of the same kind changes it permanently. Keep Food, Treasury, Knowledge, Order and Joy above zero, then meet all five charter minimums.

## Playing

Choose a law to pass it. Calendar shows the fixed ballots, crises and expiring laws. Seals & effects shows which permanent changes are active. Cases 01–24 preserve the original charters. Cases 25–48 are the new set.

Start with **Guided game** for a complete worked example. **Practice endings** gives you two shorter positions with undo. **Choose a case** opens 48 fixed challenges with separate saves. Challenge moves commit immediately and cannot be undone. Retrying keeps earlier wins.

The game records progress under `edict:edition-v` in the current browser. If storage is blocked, progress lasts for the open tab. **Playtest record** exports up to 100 ended or restarted attempts as Edition V JSON, including any optional ratings. Guided and practice games stay out of the export. Nothing is sent to a server.

## Running it

Node 22.18 or newer.

| Command | What it does |
| --- | --- |
| `npm ci` | Installs what the build needs |
| `npm run dev` | Serves the game while it is being worked on, without the offline parts |
| `npm test` | Runs the tests |
| `npm run build` | Checks the types and builds into `dist/` |
| `npm run preview` | Serves that build, offline parts included |

Anything merged into `main` is tested, built and published at <https://hamorjoshua.github.io/Edict/>.

## Checking a build

1. Serve the production build with `npm run preview` and open it on localhost. Service workers also work over HTTPS. Wait for the first installation.
2. Start the guide, reload partway through and complete it. Try undo in practice. A practice win should leave the challenge count unchanged.
3. Look at the seventh settlement. The first law should expire, while any second-seal effects remain active.
4. Play a challenge, go offline and reload. The same position should return. Reconnect before testing an update.

## Source

- `src/main.ts` starts the app and handles navigation and input. `src/board.ts` draws the position, reference panels, history and results.
- `src/rules.ts` applies checked actions to immutable positions. `src/catalog.ts` and `src/content.ts` contain the game tables and fixed scenarios.
- `src/save.ts` checks saved command histories and stores local progress. `src/solutions.test.ts` contains spoilers and stays out of the browser bundle.
- [The shared frame](src/frame/README.md) handles installation, offline caches, updates and safe areas. Its seal and the existing icons and launch screens are unchanged.
