# Scheduled tasks

Create these in Claude after setup step 8. Each run starts fresh, so the text has to be complete. Replace NAME/REPO. Turn on GitHub and Metricool for the tasks, and choose automatic approval if you want them to run without you. Start with manual approval in week one.

## 1. Make, every day at 06:37
> Use the spearline-studio skill with the GitHub repository NAME/REPO. Do "The daily run: make" from SKILL.md. Pull first. Collect the Metricool numbers of posts older than 72 hours that have none yet, run learn.py, and follow make_next. Keep two days of videos in stock, never more than three. Use the SKILL.md in the repository, it is the newest. Fact check every new or changed video by references/fact-check.md. Check every scenario and look at its contact sheet before you push. List new claims that need a diver. Never fill in approved_by or audited_by yourself. End with three lines: what you made, what you learned, what waits for me.

## 2. Post, every day at 08:52
> Use the spearline-studio skill with the GitHub repository NAME/REPO. Do "The daily run: post" from SKILL.md. Use the SKILL.md in the repository, it is the newest. Schedule only approved videos with a passed fact check in Metricool, for the slots of today and tomorrow that are still empty. AI label as in SKILL.md. Check scheduled posts first so nothing goes out twice. Record each with make_queue.py done and push. If a slot stays empty, tell me why. End with the links and times.

## 3. Weekly review, Sunday at 17:14
> Use the spearline-studio skill with the GitHub repository NAME/REPO. Weekly review. Run learn.py plan and read data/learnings.json. Tell me on one page: posts against the channel's own normal, the best and worst video and the most likely reason, the state of each format, what viewers asked for. Then propose at most one change to a skeleton, hook or rule, with the number behind it. Write it in data/changelog.md. Add ten ideas to the backlog from comments and results. Say which new artwork would unlock the most ideas. Ask me for the interesting comments of the week and for Instagram Insights of the best and worst video.

## Once a month
> Use the spearline-studio skill. Monthly review of the strategy itself. Compare the first and last ten videos. Are the weights in learn.py still right? Which lines in references/strategy.md do our own numbers now contradict? Propose edits. Is any account ready for the next country, by the four conditions? Check whether Instagram, Metricool or ElevenLabs changed limits, prices or label rules.

# How the loop improves itself
1. **Every day:** the numbers choose format, sequel and test.
2. **Every week:** one change to how the videos are written.
3. **Every month:** the strategy is checked against your own numbers.
Each change is in `data/changelog.md` and in the Git history, so a bad one can be undone.
