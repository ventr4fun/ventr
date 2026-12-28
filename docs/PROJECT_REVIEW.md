# Project review: what's here, what was missing, what's realistic

## What was already there (from the earlier kit)
- **A working app** (one web page, `www/index.html`) with: 10 categories, ~90 real Palm Beach area listings, a swipe deck that learns your taste, collections, "Plan my weekend", check-ins and points, friends by shareable codes, nearby search, reminders, filters by drive time or distance.
- **Capacitor wrapper settings**, a README, a draft App Store listing and privacy policy.
- It was written assuming you have a **Mac with Xcode**.

## Problems I found when I inspected it (and fixed)
| # | Problem | Why it mattered | Fix |
|---|---|---|---|
| 1 | No dependencies or lockfile in `package.json` | Two installs could get different versions; one earlier install really did pull mismatched Capacitor versions | Pinned exact Capacitor **8.7.2** family + `package-lock.json` (I chose 8.x because 9.0 only came out Nov 30, 2026) |
| 2 | Icons were in `resources/` | The icon tool reads **`assets/`**, so **no icon would have been generated** | Moved to `assets/`, built from **your logo** |
| 3 | App ID was `com.yourname.ventr` | Not yours; would clash or be rejected | Blocks the build until you choose one; one command sets it everywhere (`docs/APP_ID.md`) |
| 4 | iPad support on by default | Apple then demands iPad screenshots and iPad layouts | Build script sets **iPhone only** |
| 5 | Landscape allowed | Swipe cards are designed for portrait | Portrait only |
| 6 | Location permission text lived in a notes file | iOS closes apps that ask for location without it | Script writes it into the iPhone project |
| 7 | No cloud build; instructions assumed a Mac | You're on Windows | `codemagic.yaml` + Windows guide |
| 8 | App copied your phone's **dark mode** | You asked for light | Light-only redesign |
| 9 | Built-in events are Palm Beach only | An App Reviewer in California would see an almost empty app | "Browse another area" + "Scan here" on Home; stale-data warning |
| 10 | Can't test reminders with your own event (no time field) | Reviewers couldn't try reminders on demand | Added a start-time field to Add |
| 11 | Directions used Google only | iPhone users expect Apple Maps | Apple Maps on iPhone, Google as backup |
| 12 | Privacy text said "no data collected" | Not accurate once nearby search sends a rounded location out | Rewritten; see `LOCATION_AND_PRIVACY.md` |

## Still missing (needs you or a decision)
- Your **app ID**, Apple membership, GitHub repo, Codemagic account and Apple key.
- **Real details** in the store text: privacy-policy web address, support web address, contact name/email, policy date (marked `[YOUR ...]`; run `npm run placeholders`).
- **App Store screenshots** (they must come from an iPhone or simulator, so after your first TestFlight build you take screenshots on your phone).
- **Fresh events before you submit.** The built-in listings are dated Dec 2026 to Apr 2027 and many weekly items stop in May 2027. If review happens later, the app will look empty unless you refresh `events.json` (see `FEATURE_REVIEW.md`).
- A **privacy manifest for the app itself.** Capacitor's own parts include one; the app shell doesn't. Apple may email a warning after upload; if so, tell me the exact text and I'll add one.

## Ideas, sorted by how realistic they are
| Idea | Verdict | Needs |
|---|---|---|
| Light redesign | Done | nothing |
| Levels, points, streaks, collections, local leaderboard of codes | Works now, on the phone alone | nothing |
| Nearby places from OpenStreetMap | Built; **untested live** | internet; free; light use only |
| Concerts/sports/theater near you | Built for Ticketmaster; **untested live** | free API key; ideally a small proxy |
| "AI finds every event on Google/Facebook/Instagram" | **Not possible as described.** None of them offer a public way to search events by location | see `AI_EVENT_DISCOVERY.md` |
| A realistic "AI-assisted" v1 | Practical | curated official feeds + free APIs; AI only helps tidy and summarize data you're allowed to use |
| Friends who find each other, synced leaderboard | Possible, but a real project | server, accounts, moderation, account deletion (`FRIENDS_AND_BACKEND.md`) |
| Push notifications from a server | Not needed yet | reminders already work locally |

## Will Apple think it's "just a website in an app"?
Apple can reject apps that add little beyond a website (guideline 4.2). What Ventr does natively or on-device: live location and distance, local reminders, haptic feedback, offline use of bundled listings, on-device personalization, share sheet, Apple Maps hand-off. That's a reasonable case, not a guarantee. Biggest risks: (1) stale or empty content during review, (2) the reviewer not being able to find the main features. Both are addressed in `APP_REVIEW_NOTES.md` and `FEATURE_REVIEW.md`. Adding a server-driven feature later (for example real push reminders) strengthens the case further.
