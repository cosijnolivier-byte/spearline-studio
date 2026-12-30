# Posting and measuring

## Caption, always in this order
1. The opening statement again. No question in the first line.
2. Two or three practical points, each on its own line.
3. "Tell us if this works where you dive." Then "Send this to the buddy who ..." with one recognisable type.
4. "Never dive alone. Check your local sizes, seasons and rules."
5. Exactly one question.
6. At most 5 hashtags: three from the account in `config.json`, one for the species, and #spearline.

**First comment:** invites expertise, not agreement. "Experienced divers: what changes this in your area: visibility, current, depth, or fish size?" Pinning it is done by hand in the app.

## Scheduling in Metricool
Use the Metricool connector. Find its tools with a tool search for "metricool". Names seen so far: `get_brands`, `post_schedule_post`, `update_schedule_post`, `get_scheduled_posts`, `get_instagram_reels`, `get_instagram_posts`, and one for the best time to post. Go by the tool descriptions, because names can change.

1. Find the brand that matches `metricool_brand` of the account. Never post to a brand that is not in `config.json`.
2. Check `get_scheduled_posts` first. The same video twice is worse than an empty slot.
3. Schedule an Instagram **Reel**: `video` and `cover` links from `media/latest.json`, caption, first comment, **AI-generated content label on**, also shown in the feed.
4. The video must have a passed fact check for its current words (`fact-check.md`) and a person's approval. `python engine/check.py --posting FILE` shows what is missing.
5. The file must be at a public direct link. Open the link once before scheduling. If it does not load, do not schedule.
6. **YouTube and TikTok** get the same video at the same time, as separate posts, so one refusal does not stop the other. YouTube: type `short`, public, category SPORTS, not made for kids, AI content off, title is the opening line. TikTok: the title is required, public, `isAigc` off, no added music. Neither gets a first comment.
7. Time is in the channel's time zone. After 20 posts, compare the slots with Metricool's best times and change `slots` in `config.json` if they clearly differ.

If the connector fails twice, stop. Give the person the video link, caption and first comment so they can post by hand.

## Numbers to collect, 72 hours after posting
```json
[{"id": "SL-001", "hours": 72, "views": 0, "reach": 0, "likes": 0, "comments": 0, "shares": 0, "saves": 0, "follows": null, "profile_visits": null, "avg_watch_s": null, "skipped_3s": null}]
```
Use `null` for what Metricool does not show. Never estimate. Then `python engine/learn.py add FILE`.
Measure every post at about the same age. Late numbers are higher and would make old posts look better.

Metricool has both for reels: average watch time (IGRE24) and skip rate (IGRE30). They are the best clue for why a video failed. If Metricool does not have them, ask the person once a week for a screenshot of Instagram Insights for the best and worst video.

## Comments
The connector does not give comments. Once a week ask the person to paste the interesting ones. Store corrections, local names and requests with `python engine/learn.py note "text" --id SL-001`. Draft replies as a follow-up question when asked. The person posts them.

## Costs to keep in mind
- Metricool Free allows 20 scheduled posts a month. Two a day is about 60, so a paid plan is needed.
- ElevenLabs charges by the character. About 650 characters a video is about 39,000 a month at two a day. `eleven_flash_v2_5` counts half, `eleven_multilingual_v2` counts full. Lines that did not change are never bought twice.

## Learned on 30 December 2026
- YouTube and TikTok can go in one Metricool post: two providers, one text, `youtubeData` and `tiktokData`.
- YouTube refuses a custom cover until the channel owner has verified the phone number at youtube.com/verify. The video itself still goes live, and Metricool shows a warning.
- For a cover from inside the video use `videoCoverMilliseconds` instead of `videoThumbnailUrl`.
