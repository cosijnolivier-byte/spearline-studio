# First-time setup

About half an hour, once. Claude can do steps 4, 6 and 7 with you.

**1. Accounts**
- Instagram: a professional account (creator is free), connected in Metricool. Reserve @spearline and the country names. Check yourself whether they are still free.
- Metricool: a paid plan for two posts a day.
- ElevenLabs: a plan with commercial rights. Choose one voice, press "copy voice ID", and keep it for good.
- GitHub: a free account.

**2. GitHub repository.** Create an empty one, for example `spearline-studio`. On a free GitHub account the repository must be **public** to host the videos, so anyone can read your scripts and results. A paid GitHub plan allows a private one. The hosted videos themselves are always public links.

**3. The ElevenLabs key.** In the repository: Settings > Secrets and variables > Actions > New repository secret. Name: `ELEVENLABS_API_KEY`. Create the key in ElevenLabs with only text to speech allowed, and set a monthly credit limit on it. Never paste it in a chat.

**4. Fill the repository.** Connect GitHub to Claude, add the repository to the chat and say: "Set up the Spearline studio in this repository". Claude then runs `bash setup/make_repo.sh TARGET_FOLDER`, fills in `config.json` (handle, Metricool brand name, voice ID, `https://raw.githubusercontent.com/NAME/REPO/gh-pages`), commits and pushes.

**5. Hosting.** Nothing to switch on. After the first run of the "render" action the videos are in the branch `gh-pages`. In a public repository Metricool takes them from there by direct link and keeps its own copy.

**6. Connect Metricool to Claude.** Add Metricool from Claude's connector list. If it is not there, add a custom connector with `https://ai.metricool.com/mcp`. Then ask Claude to list your Metricool brands as a test.

**7. First approval.** Claude runs the fact check (`fact-check.md`) first. Watch the pilots that pass. Read `data/claims.json` with a diver you trust. Tell Claude who approves what: "I approve SL-001 and claims C01 to C05". Claude writes that name in the files.

**8. Test one post.** Let Claude schedule one video for tomorrow. Check in Metricool that the video, cover, caption and AI label are right.

**9. Switch on the scheduled tasks** from `tasks.md`.

## When something fails
| What you see | What it is |
|---|---|
| Action fails at "Build what is new" | Read the message. Usually a rule in `check.py`, a missing voice ID or an empty ElevenLabs balance |
| Action fails at "Host the files" | Workflow permissions are read only (step 5) |
| Video link gives "404" | The repository is not public, or `base_url` in `config.json` is wrong. New files can take a few minutes |
| No credits left | Set the repository variable `DRAFT_VOICE` to `true` for the free English voice. Set it back later. Draft voices are not posted unless you say so |
| Everything stops | Run it on your own computer: install Node, Python and ffmpeg, then `npm install`, `npx playwright install chromium`, `pip install numpy`, and the commands in `scenario-guide.md` |
