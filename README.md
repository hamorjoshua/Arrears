# Arrears

Borrowed Tomorrow

Supply a town for fourteen days. You can run stores down to zero. Falling below zero in any resource loses. Cover the winter order and all debt on day 14.

![Arrears on a phone, from the title screen to a live challenge](docs/mobile.webp)

## Playing

Draft a day by selecting an optional advance, freight contract and building, then close the day. Loans of three or six units mature in three or five days and cost four or eight to repay. Buildings produce for ten days starting tomorrow. Markets on days 5, 9 and 12 let you pay now for deliveries before the winter order. Ledger shows demands, markets, debt and working buildings.

The same wheat, timber and lightning symbols appear in stores and construction costs. Each building shows its daily output. The **Close day** button summarizes your building, advance and freight choices before you commit.

Choose **Learn to play** for a worked example or **Practice** for two shorter positions with undo. **Casebook** holds 24 challenges with separate saves. Filter by **Unsolved** or **Solved** to find a case. The main button resumes your current challenge or suggests an unsolved case after a win. Committed challenge moves are final. Retrying keeps earlier wins.

The game records progress under `arrears:edition-v` in the current browser. If storage is blocked, progress lasts for the open tab. **Playtest record** exports up to 100 ended or restarted attempts as Edition V JSON, including any optional ratings. Guided and practice games stay out of the export. Nothing is sent to a server.

## Running it

Node 22.18 or newer.

| Command | What it does |
| --- | --- |
| `npm ci` | Installs what the build needs |
| `npm run dev` | Serves the game while it is being worked on, without the offline parts |
| `npm test` | Runs the tests |
| `npm run build` | Checks the types and builds into `dist/` |
| `npm run preview` | Serves that build, offline parts included |

Anything merged into `main` is tested, built and published at <https://hamorjoshua.github.io/Arrears/>.

## Checking a build

1. Serve the production build with `npm run preview` and open it on localhost. Service workers also work over HTTPS. Wait for the first installation.
2. Start the guide, reload partway through and complete it. Try undo in practice. A practice win should leave the challenge count unchanged.
3. Make a borrowing or construction choice, reload, then check that the draft is intact. Leaving the case discards an uncommitted draft. Check the first freight market on day 5.
4. Play a challenge, go offline and reload. The same position should return. Reconnect before testing an update.

## Source

- `src/main.ts` starts the app and handles navigation and input. `src/board.ts` draws the position, reference panels, history and results.
- `src/rules.ts` applies checked actions to immutable positions. `src/catalog.ts` and `src/content.ts` contain the game tables and fixed scenarios.
- `src/save.ts` checks saved command histories and stores local progress. `src/solutions.test.ts` contains spoilers and stays out of the browser bundle.
- [The shared frame](src/frame/README.md) handles installation, offline caches, updates and safe areas.
- `src/style.css` handles the responsive layout. `src/theme.css` styles the board. The cover painting and illustrated sheet in `src/art/` are original AI-generated artwork depicting an alpine freight train, six buildings and three resource illustrations. `src/icons.ts` maps the illustrations to their positions and provides the navigation icons.
- The install icons and launch screens in `public/` use the design in `src/art/emblem.svg`. Barlow Condensed and DM Sans are bundled locally with their SIL Open Font Licenses in [src/fonts](src/fonts/). All game assets are available offline after the first install.
