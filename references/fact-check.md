# Fact check

Every video passes this before it is posted. It is research on the web. It does not replace a diver who has done it in the water, and it never counts as a person's approval.

## When
After the script is written and before it is pushed for rendering. Again after any change to the words, the caption or the first comment. The studio notices a change by itself and asks for a new check.

## How
1. **Write down every statement**, line by line: voice, screen text, caption, first comment, and what the picture shows. Not only the listed claims. The mistake in the first SL-002 was in the story, not in a listed claim.
2. **Search for each one.** At least two independent sources. Best first: scientific papers and official sites, then named spearfishers and specialist magazines (Apnea Magazine, Spearing Magazine), then forums. Search in Italian or Spanish too, because most knowledge of Mediterranean species is there.
3. **Search for the opposite as well.** "Dentex swims straight at the diver", not only "dentex rarely swims straight".
4. **Check the logic.** Does the right answer really cause what happens next? Could an experienced diver defend another option? A good argument is fine. A wrong answer sold as the right one is not.
5. **Check safety.** Nothing may invite long breath-holds, diving alone or an unsafe shot. If sources differ on safety, take the most careful one or leave it out.
6. **Give each claim a status** in `data/claims.json`, under `check`, with date, note and links:
   - `supported`: two or more sources agree, nothing serious against it
   - `adjust`: true only with a condition. Put the condition in the script, or change the claim
   - `disputed`: good sources disagree. Use it only as an open question, never as the answer
   - `wrong`: do not use
7. **Give the video a result.** `python engine/check.py --fact-check pass FILE "short note"`, or `fail`. Pass only when every statement holds.

## What blocks a post
`make_queue.py done` refuses a video that has no passed fact check, whose words changed after the check, or that uses a claim that is not `supported`. A person's approval is still needed as well.

## What goes to a diver
Anything `disputed`, anything about safety, and anything only found on forums. Send it as one plain question with the sources.

## Report to the owner
One line a video: pass or fail, the weakest point, and what was changed.

## Second look, always (rule since 31 December 2026)
Before a video is scheduled, every claim gets a second search that tries to prove it WRONG, not right:
1. Search for the opposite ("divers can hear direction underwater", not only "cannot").
2. Ask what the real cause is. The mask does not make fish look bigger, the water does.
3. Check absolute words: can't, never, always, everywhere, all. Use can, often, many, hard to, unless the source says otherwise.
4. Check numbers against the study itself. An optical maximum is "up to".
5. If two good sources disagree, say so in the video or leave the claim out.
Lines this caught on 31 December: "your mask makes it bigger", "3 metres is really 4", "you can't tell where the boat is", "he becomes a she".
