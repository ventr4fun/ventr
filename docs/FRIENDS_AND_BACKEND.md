# Friends, adventures, levels and leaderboards

## What works on the phone alone (already in the app)
- **Points, levels, streaks, badges**, **collections** (your saved "adventures"), **check-ins** with a monthly personal score.
- **Friends by code:** "Share my score" makes a text code; a friend pastes it into **Add friend**. The Friends tab ranks everyone whose code you've pasted, month by month.
- No account, no server, no data collected about you. This is why it can ship now.

**Its limits (by design):** you can't *search* for friends; scores update only when a friend sends a fresh code; nothing proves a score is honest; nothing syncs if you change phones; profiles can't be shared.

## What needs a server
Finding people by username or invite link, syncing between devices or after reinstalling, a real-time leaderboard, a feed of friends' adventures, server-checked check-ins (anti-cheat), notifications about friends, photos.
**I haven't built or connected any backend.** Doing so needs a cloud account you own (for example Supabase or Firebase; free tiers may cover a small launch ⚠ verify) and decisions from you (below).

## Work required *before* any shared or public profiles
| Area | What's required | Why |
|---|---|---|
| **Accounts** | A sign-in method. If you offer Google/Facebook-style sign-in you must also offer **Sign in with Apple** (App Review Guideline 4.8) | Apple rule |
| **Account deletion** | An easy **in-app** "Delete account" that deletes server data (Guideline 5.1.1(v)) | Apple rule; also privacy law |
| **User-generated content** (names, bios, shared adventures, photos) | A way to **filter** objectionable content, **report** it, **block** users, act on reports quickly, publish contact info, and Terms that forbid abuse (Guideline 1.2) | Apple rule |
| **Privacy** | Update the policy and the App Privacy label (you would now collect name/ID and activity). Default profiles to **private**; make leaderboards **opt-in**; share only venue-level check-ins, never a live location or home area | Location history is sensitive and can enable stalking |
| **Security** | Server rules so each person can only change their own data (row-level security), input validation, rate limits, HTTPS, no secret keys in the app | A key or open database in an app can be copied by anyone |
| **Anti-cheat** | Server checks: one check-in per place per day, plausible travel speed, accuracy limits. Can't stop GPS spoofing completely | Leaderboards invite cheating |
| **Young users** | Decide a minimum age (13+ for US law; some places higher) and answer Apple's age questions accordingly | Children's privacy law |
| **Moderation** | A person responsible for reading reports within about a day, plus a contact email | Apple expects timely action |
| **Legal** | Terms of Service, retention and deletion rules, privacy-law rights requests | Required once you store people's data |
*(Apple guideline numbers are from memory of their review guidelines; re-read the current text before building.)*

## Suggested path
1. **Now:** keep friend codes. It's honest and works.
2. **Next:** add a friend invite *link* that opens the app (still no server) if you want more convenience.
3. **When ready:** pick a backend and sign-in method, then I can build the sync, leaderboard and report/block/delete screens. I'd need your project's public web address and public key, never any secret key.

## Decisions I need from you
- Do you want real-time friends at all, or are codes enough for launch?
- Sign-in choice (Apple only, email link, or more).
- Minimum age.
- Who will handle abuse reports.
- Monthly budget for a server (possibly $0 at small scale).
