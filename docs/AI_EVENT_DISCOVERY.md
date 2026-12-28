# "AI event discovery": what's possible, what isn't

**Short answer:** no AI can legitimately scan "every" event on Google, Facebook, Instagram and other social platforms near a user. Those platforms don't offer a way to search public events by location, and scraping them would break their rules (and likely Apple's, too). What *is* realistic is a smaller, honest version. I researched this in December 2026; sources below were checked, anything marked ⚠ I did not verify.

## What each source really allows
| Source | Can an app search events near a location? | Needs | Cost / limits | Verdict |
|---|---|---|---|---|
| **Facebook / Meta events** | **No.** The public Events/Search endpoints were removed in 2018. The remaining Events API works only with specific Pages or users who grant permission, and requires Meta App Review | Developer app + review | n/a | ❌ Not usable for discovery |
| **Instagram** | **No events.** Hashtag search exists but returns posts, needs a Business/Creator account and App Review (public-content access), and is limited to 30 unique hashtags per week | Business account + review | n/a | ❌ Not for events |
| **Eventbrite** | **No public search** since Dec 2019. The API only reads events by ID or your own organization's events | n/a | n/a | ❌ unless an organizer connects their own account. Scraper services exist but scrape pages and I won't use them |
| **Google (Search / "events" box)** | **No official events API.** Google **Places API** finds *places* (restaurants, parks), not events | Google Cloud billing + key | Nearby Search (Pro): 5,000 free calls/month then roughly $32 per 1,000 ⚠ check current pricing | 🟡 Places only |
| **Ticketmaster Discovery API** | **Yes:** concerts, sports, theater, family shows by lat/long | Free developer key | 5,000 calls/day and 5/second per key; more by request after review; must follow their terms and branding | ✅ Best free source (already in the app) |
| **SeatGeek Platform API** | **Yes:** events by lat/lon and range (US/Canada) | Free client ID from SeatGeek | Read their API Terms (updated Mar 2025) before commercial use | ✅ Good second source (not built yet) |
| **Meetup** | Yes, but the API is behind a **paid Meetup Pro** subscription | Pro subscription | Paid (one third-party summary says about $55 per group per month ⚠ verify) | ❌ Too costly for v1 |
| **OpenStreetMap (Overpass)** | Places, not events | none | Free, light use only; public servers can be busy | ✅ Already in the app |
| **City, venue and tourism calendars** | Often publish **iCal (.ics) or RSS** feeds meant for reuse | Permission/terms check per site | Free | ✅ Best source of **local** events; slower to set up |
| **Yelp, Songkick, Bandsintown, PredictHQ, others** | ⚠ Not researched | | | Check each one's terms before relying on it |

## What "AI" can honestly do here
AI is best at **tidying** data you're allowed to use, not at finding data you aren't:
1. **Normalize** messy details (dates, times, categories, price text) from permitted feeds or pages.
2. **Deduplicate** the same event listed by several sources.
3. **Summarize** into one friendly sentence.
4. **Natural-language search** ("free things for kids this weekend near me"), either with simple on-device rules (cheap, private) or a language model through a server.
5. **Recommend** (already done on-device by the taste model).
An AI model **can't** log into social networks for you, bypass paywalls, ignore `robots.txt`, or read content a site forbids automated access to. I did not build anything that does.

## Recommended first version (cheapest path that's real)
**Step 1: no new accounts (works now).** Keep the built-in curated listings; refresh them monthly through the hosted `events.json` (see `FEATURE_REVIEW.md`). I can help convert official pages or calendars you give me into that file. Keep OpenStreetMap nearby search.
**Step 2: free keys, no server.** Let *testers* paste their own Ticketmaster key (already supported). Add SeatGeek the same way if you want.
**Step 3: a tiny server ("proxy").** One small cloud function holds the Ticketmaster/SeatGeek keys, caches results per area for a few hours, and rate-limits. Needed before a public launch because a key inside the app can be pulled out and the daily quota is shared by everyone. Free tiers on services like Cloudflare Workers or Supabase likely cover a small launch ⚠ verify at the time. This is the first point where you need **your accounts and approval**.
**Step 4: AI tidy-up on that server.** Optional language-model calls to normalize/dedupe/summarize. Costs a few cents per batch at small scale ⚠ depends on provider; needs an API key and billing you control.
**Step 5: partnerships.** Ask local organizers or the tourism board for feed access, or add a "submit your event" form for organizers (needs a backend and moderation).

## Decisions and approvals I need from you before any of this is built
| Item | Needs |
|---|---|
| Ticketmaster / SeatGeek production use | Your developer accounts and agreement to their terms |
| Server/proxy | A cloud account you own, and a decision about monthly budget |
| Language model | Your API account, billing limits |
| Using any website's event data | Permission or clear terms allowing reuse |
| Any scraping | **I won't build it.** If a site offers no feed, ask them for permission or a feed |
