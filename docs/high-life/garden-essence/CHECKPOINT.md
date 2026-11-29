# Garden Essence quest checkpoint

**Status: paused at Chance’s direction, not blocked.** On Nov 28 ET, Chance paused this work to tackle two higher-priority items. Do not start another pass until he asks. The eight-step quest already shipped to the owner-only Dawn playtest. This GitHub review branch is a source checkpoint; it is not a new deployment or a merge into the game’s public default branch.

## What shipped

“The Night the Tower Turned” is an optional tower mystery. After reading the 7B lease, ring Tessa’s night-desk bell on Floor 1. Follow the kettle (4), stereo deck (12), vise and deduction (18), barometer (15), chime (24), thermos (21), then the stereo deck (12). The fictional rooftop batch named after Garden Essence makes the neighbors feel dizzy and too big for their bodies; the recording is the red herring and the reward. Keep Jun’s tomato-bath joke. No spinning camera or changes to the economy, Guild stories, or Jax’s fork errand. The finale unlocks the full 3:20 recording and a signed sleeve in the 7B Household Album.

## Evidence and restart point

- [Editable quest patch](garden-essence.patch) against the editable Dawn v22 source, including dialogue, save state, player controls, and three regression tests. The review branch is a checkpoint, not the exact editable v22 baseline. Do not apply the patch blind to the current game branch.
- The [previous audio review master](../../audio/review/garden-essence.m4a) is already on this branch. Restore that exact file to `artifacts/potify-high-life/src/assets/garden-essence.m4a` when reconstructing the source. SHA-256: `0f764e4a20ceb747cdb9560363d6de7b039a70024021aad4ea7ab6053063939b`. No new track upload.
- Verified: TypeScript, production and offline builds, 84 baseline tests plus three quest tests (route, deduction, old saves, reload, one reward, reset, UI prompts), browser Map & Goals smoke, and full AAC decode.
- On resume, confirm the current Dawn version and do one physical iPhone playthrough. Check the Floor 12 deck’s play, pause, seek, mute, leave and reopen behavior, including whether regular background music resumes. Then decide whether more polish is needed.
