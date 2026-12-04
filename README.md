# $POTIFY: A Wonderful High Life

## Find your way in

### Play Canopy House

[Play Canopy House in your browser](https://potify-canopy-house.wile-e-coyot.chatgpt.site/). Start in Apartment 7B and read the lease. Can you find your first rooftop job without a guide?

[Leave a playtest note](https://github.com/jonathanbabec5-hash/Potify/issues/new?title=Canopy%20House%20playtest&body=Device%20and%20browser%20(optional)%3A%0ALast%20place%20or%20prompt%20I%20reached%3A%0AI%20found%20the%20first%20rooftop%20job%3A%20yes%20%2F%20no%0AOne%20thing%20that%20was%20clear%20or%20confusing%3A) with the last room or prompt you reached. GitHub asks you to sign in to publish a note. If you came from a community post, you can reply there instead.

| If you are… | Start here | Try this |
| --- | --- | --- |
| A player | [Run the game](#run-locally) | Create a grower, plant a seed and return in the same browser. |
| A storyteller | [Explore the original campaign](docs/marketing/ORIGINALS.md) | Trace the rooftop vision through the public design archive. |
| A developer | [Inspect the game state](artifacts/potify-high-life/src/game/store.ts) | Follow how the game records the player’s progress. |
| A worldbuilder | [Read the world bible](https://github.com/jonathanbabec5-hash/potify-city-canon) | Compare a design idea with what the game actually supports. |

[Complete repository directory tree](docs/DIRECTORY.md) · [Whitepaper](docs/WHITEPAPER.md) · [Marketing and sales plan](docs/MARKETING.md) · [Build log](docs/BUILD-LOG.md)

You move into Apartment 7B in Canopy House. Your lease comes with six rooftop beds and a key. Grow a first crop, take it downstairs to Mira at Green Exchange, and decide what that harvest will build for the neighborhood. This is the choice described in the [original November 8 campaign](docs/marketing/2026-11-08-original-campaign.md). The game uses fictional simSOL and saves in your browser.

To play offline, [build the single-file edition](#downloadable-edition) and open the resulting HTML file in a WebGL-capable browser.

The opening holds on the sunrise until you turn toward Tessa for the keys. After the conversation, a high camera follows your grower. Drag to look around and move with the joystick or WASD. You can change the camera in Pause → Settings. The [editable opening scene](art-source/first-light/) sits alongside its in-game export.

On a phone, the clock, objectives and notifications start hidden. Open the pause menu in the upper right and tap **Show overlays** or **Hide overlays**. The game remembers the setting on this browser.

The market-square board carries signed crop orders and festival invitations. Upstairs, the notes belong to individual landings. Low Tide and the rooftop radio play the official POTIFY release *The Soil Remembers (Grow Room Version)*. [First Cycle source recording](https://github.com/jonathanbabec5-hash/potify-first-cycle-public-edition/blob/76c38a7629db38130de6a263a75cba02d578a022/public/assets/the-soil-remembers-grow-room.mp3).

## From Roof 7B to the canal

| Place | What you can do |
| --- | --- |
| Home 7B | Read the lease and follow Moss or Jun through the existing caretaker story. |
| Seed & Signal | Inspect Mira’s Moonmint packet at the seed counter. Pick a detail to remember and return on a later game day. [Packet model and inspection art](artifacts/potify-high-life/src/assets/lore/seed-and-signal/) |
| Green Exchange | Sell a first harvest and commission either roof project for 4 simSOL. The second costs 80. Turn over Mira’s work slip to find out which neighbor used part of that first job. Visit the signer to hear their side. The city remembers which project came first. |
| Glasshouse extension | Plant and tend two additional beds under an open-sided glass canopy. |
| Rooftop delivery cart | Pack a harvested batch beside the stairs. Carry it downstairs to the café or lab. Each signed delivery pays the market value plus 5 simSOL. |
| Old Industrial Ward | Walk east of the exchange. With a roof project, 250 traded units and 90 simSOL, lease the canal warehouse. The shutter opens onto a freight bench that takes two batches each day for their combined value plus 12 simSOL. |

## Life in Canopy House

[Roof 7B concept art for the next 3D modeling pass](docs/concept-art/canopy-house/README.md) covers the rooftop, grow workroom, plant forms and workshop props.

Apartment 7B is on the seventh floor. Leave the lease table and head east to the lift, or climb the right-hand stair flight, turn at the window, and take the left flight back to the next hall. Every landing from 1 through 24 is walkable. The last flight opens onto the growing roof. Your position saves mid-climb. Open **Pause → Map & goals → Canopy House · Rooms & visitors** to find doors, shared spaces and resident routines.

| Floor | What happens there |
| --- | --- |
| 1 | Tessa runs the night desk. The front door opens onto Canopy Quarter. |
| 4 | Neighbors meet in the common kitchen after work and for Autumn Harvest Fest. |
| 7 | Read the lease, sleep, collect keepsakes and make a home. |
| 12 | The listening room hosts the Summer Sunrise Jam. A pass from the archive opens the tape booth. |
| 18 | Find Jax at the repair archive and join the Winter Repair Fair. |
| 21 | In year two, two festival keepsakes and a trusted friend qualify you to restore the commons. A seed exchange supplies seasonal packets. A tape library lets neighbors listen to two original reels. |
| 24 | Rowan tends the sky garden. Spring Bloom Fest leaves flowers in the color you chose. The roof is one flight above. |

Each season lasts ten days. Festivals run on days four through six. Outdoor growth changes with the season. The glasshouse holds its pace through winter. Neighbors remember visits on distinct days and decisions in their personal stories. Partnership and parenthood are optional. After a full year together, a household can welcome a child. Shared meals, music and repair projects shape the family album through childhood, adolescence and adulthood.

The opening illustration comes from the original campaign. The interior and skyline render in 3D. The [public design bible](docs/canon/originals/POTIFY_Master_Key_PUBLIC.txt) records the wider city design.

[Writing for POTIFY City](docs/STORY-AND-WORLD.md) covers the residents, the Chronicles and how to review a new in-world story beat.

The original [Canopy House development branch](https://github.com/jonathanbabec5-hash/Potify/tree/redesign/first-harvest-neighborhood/artifacts/potify-high-life) introduced the first rooftop project choice, crop-status tags, and neighborhood stories at the fourth-floor kitchen and Seed & Signal. Follow [development and playtest notes in PR #5](https://github.com/jonathanbabec5-hash/Potify/pull/5).

## Original development and marketing archive

[Open the original marketing and design archive](docs/marketing/ORIGINALS.md) for the November 4 X and vertical story images, the November 8 campaign copy and artwork, and the original public game bible. The [public Master Key PDF](docs/canon/originals/POTIFY_Master_Key_PUBLIC.pdf) preserves the November 4 layout. A [text extraction](docs/canon/2026-11-04-public-master-key-extracted.txt) is also available.

## Run locally

Use Node 24 and pnpm 11. From the root run the following commands.

```sh
pnpm install --frozen-lockfile
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/potify-high-life dev
```

Open http://localhost:5173. Create a grower, plant your first seed and water it. Return in the same browser to check your plot. For game logic, start with `artifacts/potify-high-life/src/game/store.ts`. The scene, user interface and developer log live under the same application's `src/` directory.

## Downloadable edition

Run `pnpm --filter @workspace/potify-high-life build:offline` to package the game, artwork, and devlog in one HTML file under `artifacts/potify-high-life/dist/offline/`. Open the file in a WebGL-capable browser. Keep it at the same path to continue its local save.

## Test and build

```sh
pnpm --filter @workspace/potify-high-life test
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/potify-high-life build
```

The client build is written to `artifacts/potify-high-life/dist/public`. The game runs locally with fictional simSOL.

## Mobile frame budget

The gameplay target is 60 frames per second. The renderer adjusts internal resolution during play to stay near a 16.7 ms frame budget. On your phone, walk through the area you want to check, then open **Pause → Settings**. The last active play sample shows average FPS and the 95th-percentile frame time. Sampling restarts after a menu, a zone change, or switching apps.

To compare art changes on the same machine, build the downloadable edition and run the following from `artifacts/potify-high-life` with Node 24, Playwright and its Chromium installed. If Playwright is installed separately, set `PLAYWRIGHT_MODULE` to its module path.

```sh
PROFILE_SECONDS=60 npm run profile:mobile -- --check
```

The benchmark walks Apartment 7B, the mature rooftop, evening greenhouse, floor 24 and market in a fresh offline save for each location. It reports average FPS, 95th-percentile frame time, draw calls and internal image width for a 390 × 844 touch viewport. The check uses a 60 FPS target by default. Pass `--target=58` for a 60 Hz display with a lower measured refresh rate. The old software-renderer measurements below predate the new target. Use a physical iPhone to measure sustained performance on Safari.

Before the eye-level update on November 27, 2026, a 60-second run per route in headless Chromium 158 with SwiftShader produced the following reference measurements. The build used the Full graphics setting with adaptive resolution. Width is the median internal 3D canvas width in pixels. The touch controls and text render at the browser's display resolution.

| Route | Average FPS | 95th-percentile frame | Median draw calls | Width |
| --- | ---: | ---: | ---: | ---: |
| Rooftop with eight mature beds | 53.1 | 33.4 ms | 92 | 265 |
| Evening greenhouse | 48.4 | 33.4 ms | 53 | 302 |
| Canopy House, floor 24 | 42.1 | 33.4 ms | 60 | 343 |
| Market square | 48.0 | 33.4 ms | 52 | 390 |

An 8.8-second comparison route through the rooftop went from 9.1 to 40.2 FPS and from 447 to 87 median draw calls after the changes. Its 95th-percentile frame time went from 216.7 to 50.0 ms. Physical iPhone Safari measurements remain open.

From the game package, run `node scripts/check-opening.mjs`, `node scripts/check-resident-reset.mjs` and `node scripts/check-first-work-slip.mjs` after building the offline edition. These browser checks cover the sunrise and handoff, both reset buttons, the first sale, both upgrade orders and the signer’s dialogue after a reload. They use disposable browser saves.

Run `node scripts/check-fourth-mug.mjs` against the same offline edition to play through both autumn suppers, make each choice at Tessa’s table and return to the kitchen the following day.

Run `node scripts/check-packet-fold.mjs` to inspect Mira’s packet on two game days, reload the observations and revisit Tessa’s sugar tin through the mobile controls.

The eye-level release at commit `659984a` completed the same one-minute walks on the same software renderer. Apartment 7B averaged 53.2 FPS, the rooftop 48.0, the evening greenhouse 48.8, floor 24 51.8 and the market 51.5. The 95th-percentile frame time was 33.4 ms on each route. Median internal canvas widths ranged from 249 to 333 pixels with the HUD drawn at native display resolution.
