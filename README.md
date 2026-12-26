# Edict

The Kingdom of Unintended Consequences

Govern for twelve years. Each law changes income for six settlements. A second seal of the same kind changes it permanently. Keep Food, Treasury, Knowledge, Order and Joy above zero, then meet all five charter minimums.

![Edict on a phone, from the title screen to a live challenge](docs/mobile.webp)

## Playing

Read the five banners above the ballot. A black tick marks each final minimum. The two sockets beside a crest fill as that seal passes. A full pair keeps its effect even when the laws expire.

The star marks the open year. The gold line shows the years left in the charter that a new law will affect. Faded seals mark expired laws. Each card lists income changes above the dashed line and any new permanent effect below it.

Choose a law to pass it. Calendar shows the fixed ballots, crises and expiring laws. Seals & effects shows which permanent changes are active. Cases 01–24 preserve the original charters. Cases 25–48 are the new set.

The account strip stays in view while you read the ballot. Rates already reflect the expiring law. A crisis hits once. The printed changes to annual income last six settlements, and the second seal of a type adds its permanent income change. Zero loses immediately. The Y12 line is the final requirement.

Open **Calendar** at the current year or inspect **Seals & effects** without voting. **History** breaks down each account from opening stock to closing stock. The chosen law flies to its year on the calendar. The other two cards clear and the next three turn over one at a time. You can vote again when all three have landed. With reduced motion enabled, a brief year heading replaces the deal.

Green and red circles beside the totals show how much each account gained or lost that year, including the crisis and the 0–18 limits. The circles stay visible until you choose another law. Unchanged totals have no circle.

Choose **Learn to play** for a worked example or **Practice** for two shorter positions with undo. **Casebook** holds 48 challenges with separate saves. Filter by **Unsolved** or **Solved** to find a case. The case button resumes your current challenge or suggests an unsolved case after a win. Committed challenge moves are final. Retrying keeps earlier wins.

The game records progress under `edict:edition-v` in the current browser. If storage is blocked, progress lasts for the open tab. **Playtest record** exports up to 100 ended or restarted attempts as Edition V JSON, including any optional ratings. Guided and practice games stay out of the export. Nothing is sent to a server.

On a first visit, **Learn to play** comes first. In portrait play, the turn counter shares the navigation bar. Browser Back can dismiss an open panel. For the mobile regression checks see [Phone checks](docs/phone-checks.md).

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

- `src/main.ts` starts the app and handles navigation and input. `src/board.ts` draws the position, reference panels, history and results. `src/deal.ts` handles the vote, year transition and balance indicators.
- `src/rules.ts` applies checked actions to immutable positions. `src/catalog.ts` and `src/content.ts` contain the game tables and fixed scenarios.
- `src/save.ts` checks saved command histories and stores local progress. `src/solutions.test.ts` contains spoilers and stays out of the browser bundle.
- [The shared frame](src/frame/README.md) handles installation, offline caches, updates and safe areas.
- `src/style.css` handles the responsive layout. `src/theme.css` styles the board. The cover painting and illustrated sheet in `src/art/` are original AI-generated artwork depicting a hilltop citadel and a sheet of nine wax seals and court illustrations. `src/icons.ts` maps the illustrations to their positions and provides the navigation icons.
- The install icons and launch screens in `public/` use the design in `src/art/emblem.svg`. Cinzel and DM Sans are bundled locally with their SIL Open Font Licenses in [src/fonts](src/fonts/). All game assets are available offline after the first install.
