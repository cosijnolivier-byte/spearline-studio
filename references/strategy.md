# Spearline: the master strategy

This joins three things: your friend's channel strategy as rewritten for Spearline, the research from your Meta conversation, and what we learned making Video 1. Where they disagreed, the choice is written down at the end.

## In short

Spearline makes animated spearfishing videos where a viewer learns one thing in about a minute. Every video is measured against its own account. What works gets more slots, what does not stops. An app or product comes at the end, after the community.

**The gap.** Forecast apps help divers decide whether to go. Nobody in the research clearly owns the other question: what do you do once you are underwater? Spearline owns that.

**The strongest formula in the research:** a failure or danger, plus one debatable decision, plus a named species or place, plus a question people can answer about themselves.
**The weakest:** an app feature, plus an obvious benefit, plus "download now".

## Five things that carry the result

1. **The first 3 seconds.** The fish reacts, escapes or turns, or the mistake is visible at once.
2. **One recognisable subject.** One species, one habitat, one situation. Never "Mediterranean spearfishing tips".
3. **A statement in the you-form.** "You chase the seabream. That is why it leaves." No question and no advert as the opening.
4. **Local and checkable.** Local species name, coast type, season and rules. Facts have a source.
5. **Adjust on numbers.** Proven formats get most slots. One new test at a time per account.

Spearline is not built around one person, one trophy or one secret spot. It is built around decisions that spearfishers recognise from their own dives.

## Accounts

| Account | Role | Status |
|---|---|---|
| @spearline | English master account. Behaviour, mistakes, safety, proven winners | Starts now, 2 a day |
| @spearline.it | First local account. Italian voice, names, coasts, rules | Prepared, switched off |
| .es, .hr, .gr, .fr, .pt | Later | Reserve the names only |

**Port the format, never the script.** The structure stays. Species and local name, coast and habitat, season and behaviour, law and terminology change.

A new country opens only when all four are true: a format is proven, comments show demand from that country, a local diver checks the videos and a local voice is chosen, and thirty local ideas exist. Order after Italy: Spain, Croatia, Greece, France, Portugal. A winner in Italy is only a guess in Croatia until Croatian numbers say so.

| | Gilthead | Sea bass | Dentex | White seabream | Grouper | Amberjack |
|---|---|---|---|---|---|---|
| Italy | orata | spigola | dentice | sarago | cernia | ricciola |
| Spain | dorada | lubina | dentón | sargo | mero | serviola |
| Croatia | orada | brancin | zubatac | šarag | kirnja | gof |
| Greece | tsipoura | lavraki | synagrida | sargos | rofos | |
| France | dorade | loup | denti | sar | mérou | sériole |
| Portugal | dourada | robalo | | sargo | mero | lírio |

A local diver confirms these names before use. The same opening in five languages, as a pattern: IT "Insegui l'orata. Per questo scappa." ES "Persigues la dorada. Por eso se va." HR "Juriš oradu. Zato bježi." FR "Tu poursuis la dorade. C'est pour ça qu'elle part." GR "Κυνηγάς την τσιπούρα. Γι' αυτό φεύγει."

## Fast explainer style (from 30 December 2026)

One surprising, sourced fact about fish or water, told in 35 to 45 seconds. This leads, the mistake videos are the second series.
- **Order of topics:** fish behaviour, colour underwater, recognising species, depth, visibility.
- **Goal: sends.** Instagram's head says sends matter most for reaching people who do not follow you. End on a line you would send to a buddy.
- **Pace:** a new picture every 2.5 to 4 seconds, about 175 words a minute. Large explainer channels sit at 2.5 to 3.5 seconds and 159 to 213 words (a small sample, so test it).
- **Build:** strange picture, surprising fact, proof, what it means for your dive, a line worth sending, one question.
- **A, B, C only when divers would really disagree.** An obvious answer starts no conversation.
- **Voice:** Adam (ElevenLabs), the whole script in one take, set in `config.json`.
- **Length is a test.** The friend's channel did better at 45 to 75 seconds. Compare after 10 videos.
Example: `sl-005`. Scenes are described in `scenario-guide.md`.

## Formats

**Launch formats, rotated evenly until one is proven:**

1. **Your mistake, with the fix.** Mistake, consequence, reset, right approach, one debatable detail. This is the community format, because experienced divers can correct and add. Lost fish and tear-offs belong here.
2. **One species, one decision.** What the fish does, a freeze, three choices, the answer. Opening is still a statement.
3. **Where the fish is, and why.** Habitat edge or season, never a spot. *Waits for artwork: posidonia edge, foam, drop-off, hole.*

**Tested one at a time after that:** identity contrast (hole hunter or ambush hunter), wrong against right technique (three duck dives), and "you voted, we animated it".

**Safety lives inside these formats.** Show the chain of decisions: no eye contact with your buddy, one last dive, a short surface interval. A separate safety video runs when it is strong. Never copy a real tragedy for views, and never turn the channel into a lecture.

**Not core formats:** the app as opening, a question as first sentence, weekend forecasts, trophy recaps, gear reviews, hard rules without a source, translated content on a local account.

## One video, 50 to 65 seconds

| Time | What happens |
|---|---|
| 0 to 3 s | The fish reacts or the mistake is visible. The voice makes a statement |
| 3 to 15 s | What went wrong, seen from the side |
| 15 to 25 s | Rewind or same scene again. Freeze. A, B or C on screen for at least 2 seconds |
| 25 to 50 s | The answer, and why. Two or three usable points. Something changes on screen every 2 to 4 seconds |
| Last 8 s | One line to remember, "This is Spearline", and one question |

Every video has at least two of these: a visible failure, a debatable decision, a named species, a named place, an identity label.

## What Video 1 taught us

- **Scale has to be true.** A fish at 7 metres looks small, and a 40 cm fish is small next to a diver. Divers see a mistake at once. The engine works out sizes from centimetres and metres, so give it honest numbers.
- **Text sits high and to the left.** Instagram covers the bottom third and the top edge.
- **Hook text is there from the first frame,** because many people watch without sound.
- **The voice has to be in the file.** This engine writes it into the MP4.
- **Ask for the comment before the answer,** and ask viewers to send it to one specific buddy.

## The machine

The numbers of yesterday choose the video of tomorrow, for each account on its own.

**Analyse** views, early skips, saves, sends, comments, follows, requests. **Choose** one proven format plus at most one change. **Make** scenario, voice, animation, cover. **Audit** species, behaviour, law, safety, language. **Schedule** only approved videos. **Measure** after 72 hours against that account's own middle post.

### Rules for adjusting (built into `learn.py`)

- One flop means little. Single videos can differ tenfold by luck.
- A format is **proven** after two in a row at or above normal.
- After **two heavy misses in a row** the format pauses for 14 days.
- A **hit** gets a sequel within 5 days: same structure, another species or habitat.
- Only when the sequel works does the format travel to another country.
- At most one new format runs at a time per account.
- After 30 days the best format gets half the slots and the weakest stops.
- Comments are research. Corrections, local names and species requests go into the next scripts.

"Normal" is the median of the account. A hit is 1.5 times normal, a heavy miss is half of normal. Views count for 35%, sends for 30%, saves for 15%, comments and follows for 10% each, all per 1,000 views. These cut-offs and weights are our starting choice, not from the strategy document. Change them in `config.json` and `learn.py`.

**The signal that matters most is not likes.** It is "animate dentex in Greece", "that would never work in Croatia", "do one about buddy safety", "when is the app coming?". That is a community, not only an audience.

## Start plan

**Before launch.** Reserve @spearline and the country names. Pick the ElevenLabs voice and keep it. Have a diver read the four pilots and the claims list.
**Days 1 to 30.** @spearline, two a day. Rotate the launch formats. Reply to comments with a follow-up question, not with thanks. Save every correction. No app in the videos. Mention it in the caption at most one time in five.
**After 30 days.** Best format gets half the slots. Weakest stops. The best structure is prepared for Italy. Only then decide on an app, product, course or partners.
**Later.** One video in three may carry a product question as content: "Would you log a spot if only your buddy could see it?" A possible promise: founding divers vote on the first 20 species. A matching web page per video ("Why seabream turn away") can bring search traffic for months.

## Choices made where sources disagreed

| Question | Choice | Why |
|---|---|---|
| Two a day, or one Italian a day plus three English a week? | Two a day on @spearline first | You asked for two a day and said you start with this account. When Italy opens, set both accounts to one a day |
| Question or statement as hook? | Statement | Questions scored lower in your friend's figures. The A/B/C question still comes at the freeze |
| 35 or 50 to 65 seconds? | 50 to 65 | The later strategy says so, and separate Instagram figures also favour 45 to 60 |
| AI-generated 3D clips or this engine? | This engine | Same diver, true scale and right number of fish every time, no cost per clip. The clip prompts are kept in `ai-clips.md` |
| A person checks every video? | The first 6, then every new claim once | Keeps the audit from the strategy, and still lets it run daily |
| "Your buddy hasn't surfaced" script | Parked | It gives rescue instructions. A certified instructor has to write those lines |

## Week 1 plan: "What the fish knows, and you don't"
31 December 2026 to 6 January 2027, two a day at 12:00 and 18:30 (Amsterdam), SL-005 to SL-018. One surprising, sourced fact per video, then one question about the viewer's own experience. No brand line and no app. After 72 hours compare the subjects: fish senses, human senses, fish life, species, safety.
