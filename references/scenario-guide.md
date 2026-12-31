# How to write a scenario

A scenario is one JSON file in `scenarios/queue/`, named `sl-012-short-name.json`. The four pilots show every feature. Copy the closest one and change it.

## Fields

| Field | What goes in |
|---|---|
| `id`, `slug`, `title` | `SL-012`, never reused |
| `account`, `language` | as in `config.json` |
| `format` | `mistake`, `decision`, `habitat`, `identity`, `technique`, `community` |
| `topic`, `mechanic`, `hook` | short labels, reused where possible, because the learning loop groups on them. Hooks: `mistake_visible`, `failure_first`, `fish_reacts`, `danger_first`, `myth_statement` |
| `species`, `fish_cm` | `sarago` 12 to 45, `orata` 20 to 60, `dentice` 30 to 90. Honest length: it sets the size on screen |
| `habitat`, `country` | country only on local accounts |
| `options`, `answer` | three choices of at most 15 characters, and A, B or C |
| `env` | `{"haze": 0 to 0.4, "current": 0 to 1}` |
| `air` | `{"from": 40, "to": 6}` shows an air gauge. Leave out otherwise |
| `cover_text` | up to 5 words, `*yellow*` between stars, `\n` for a new line |
| `caption`, `pinned_comment` | see `posting.md` |
| `claims`, `sources` | claim ids from `data/claims.json`, and where the facts come from |
| `sequel_of`, `ported_from` | id of the earlier video |
| `audited_by` | only a person fills this in |
| `fact_check` | written by `check.py --fact-check`, never by hand. See `fact-check.md` |
| `shots` | the film, below |

## Shots

Six to nine shots. One action per shot.

| `type` | What you see | Extra fields |
|---|---|---|
| `stare` | Opens close on the fish, then pulls back to the true distance | |
| `pov` | Through the diver's eyes, gun in the corner | `freeze`, `options_at`, `prompt_at`, `mark_at`, `buddy`, `school` |
| `side` | Diver behind a rock on the left, fish on the right | `rewind: true` replays the last side shot backwards. `follow: true` moves with the fish. `range: true` shows the metres |
| `fire` | Gun aimed, spear flies | `fire` (time), `hit: false` misses, `tear` (time) lets the fish tear off, `freeze` |
| `tip` | Close-up, cut through the fish, with the flopper | `depth` 0.5 is still inside, 1 is through. `pull_at`, `open_at` |
| `surface` | The diver at the surface | `catch: false` for no fish |

**Fast explainer scenes** (`engine/lib/scenes.js`, sizes are true to scale). Add `"pace": {"lead": 0.06, "tail": 0.12}` to the scenario.

| `type` | What you see | Extra fields |
|---|---|---|
| `eye` | The fish's eye fills the frame, the hunter grows in it | |
| `fishview` | The hunter coming, through the fish's eyes | `from`, `to` size |
| `count` | A crowd of fish and a running number | `number`, `unit` |
| `kit` | A `snorkeler` or `spearo`, the camera jumps to each part | `kind`, `tags`: `[text, part, time, zoom]`, parts `suit`, `fins`, `gun`, `mask` |
| `lanes` | Both divers, one above the other, the fish flees at two moments | `flee`: `[snorkeler, spearfisher]` |
| `reach` | The gun's reach and a fish outside it. `calm: true` shows fish that stay | `meters`, `kind`, `sign` |
| `suspects` | Gun, suit and fins light up as A, B, C | `parts`: `[text, part, time]` |

`sfx` adds sounds to any shot: `[["whoosh", 0], ["tock", "p1"]]`.

On every underwater shot:
- `meters`: distance to the fish. Clean hits stay within 4 m.
- `pose: "side"` starts the fish side-on. Without it the fish faces the diver.
- `fish`: `hold`, `face`, `half_turn`, `side_on`, `come_to` (with `meters`, `over`), `turn_tail`, `leave` (with `meters`), `bolt`
- `gun`: `low`, `rise`, `aim`, `aim_hard`, `lower`, `hidden`
- Several actions: `[{"at": 0, "do": "low"}, {"at": "p1", "do": "aim_hard"}]`
- A shot without `meters` carries on where the last one stopped.
- `min`, `lead`, `tail`: shortest length, silence before and after the voice.

**Times** are seconds inside the shot, or tied to the words: `"p1"` is when the second phrase starts, `"p1+0.3"`, `"end-0.5"`. Tie actions to words. Then they still match when the voice is slower or faster.

## Words

`"say": [{"v": "what the voice says", "s": "what the *screen* says"}]`

- The screen line is shorter than the voice line. At most 60 characters, better under 30.
- `"s": ""` clears the screen. Leave `s` out and the last line stays.
- Break lines yourself with `\n` where a line wraps badly.
- Numbers in the voice are written out: "three and a half metres".
- 550 to 700 spoken characters gives 35 to 45 seconds at the set pace.
- Short sentences. No long dashes. No "did you know", no "in this video".
- Sound like one diver talking to another at the boat.

## The freeze

```json
{"type": "pov", "meters": 4.5, "pose": "side", "gun": "low", "fish": [{"at": 0.2, "do": "turn_tail"}],
 "freeze": "p1-0.1", "options_at": "p1", "prompt_at": "p1+1.3", "min": 5.6,
 "say": [{"v": "It is leaving.", "s": "It is leaving."}, {"v": "What do you do?", "s": ""}]}
```
The next shot shows the answer: `"options_at": 0, "mark_at": 0.2, "lead": 0.5`.

## Last shot

A `surface` shot. One line to remember, then "This is Spearline." and one question. The name appears on screen by itself.

## Commands

```
python engine/check.py scenarios/queue/*.json          rules
python engine/check.py --fact-check pass FILE "note"   record the fact check (or: fail)
python engine/build.py FILE --stills                    contact sheet, half a minute
python engine/build.py FILE --draft-voice               full video with the free voice (English)
python engine/build.py FILE                             full video with ElevenLabs
```
No key at hand? Save each line as `out/NAME/voice/shot-0.mp3`, `shot-1.mp3` and so on (for example through the ElevenLabs connector) and run the last command.

## Not possible yet

Holes with fish inside, posidonia, foam, drop-offs, torch, grouper, sea bass, amberjack, a second diver up close, duck dives from the side. Those ideas are marked `needs_art` in the backlog.

## Endings (rule since 30 December 2026)
- No "This is Spearline." and no app. End with one question about the viewer's own dives, such as "What keeps you invisible down there?"
- The last picture shows the fish or the fact, never an empty scene.
- A clear call to action comes later, when several videos have done well.

## Scenes added on 30 December 2026
`hero` one big fish (`px` size, `yaw`, `ear`, `line`, `stat`, `tags`) · `duo` two fish to scale · `colour` colour lost with depth · `mask` looks and is, through a mask · `gap` distance looks and is · `follow` two divers and a school · `boat` sound, float and flag · `bars` compare numbers · `window` the sky from below · `thermo` warm and cold water · `flash` hidden fish that flashes · `plates` mirrors in the skin · `grow` size and age · `water` clear and green (`life` adds fish) · `plankton` · `days` distance over time.
Never use the key `size` for a fish: it sets the size of the text.

## Steady picture (rule since 31 December 2026)
- The same water in two shots keeps exactly the same background. No zoom, slide, flash or blink at the cut. Only the fish and divers change over, softly.
- Another place (the eye, the mask, the surface, looking up) is a clean cut.
- Words appear at once, without moving.
- Two shots of the same scene go on from where the first one stopped (`SCENES_CARRY`).
- `engine/steady.py` measures every frame of the finished file. `build.py` refuses a video whose background jumps anywhere else than at a move to another place. A new scene that is drawn in open water goes in the OPEN list in both `lib/shots.js` and `steady.py`, and uses `sea()` and `W.floor` without its own camera.
