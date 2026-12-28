# Feature review: does it work, and what still needs a real iPhone?

Legend: ✅ tested in my simulated browser (260 automated checks) | ⚠️ built but **needs a real iPhone or live service** | 🔧 needs your action

## Summary table
| Feature | How it works | Status | Main risks |
|---|---|---|---|
| **Nearby search** | Overpass (OpenStreetMap) finds parks, reserves, beaches, museums, zoos, markets, shops within 10/25/40 km of a rounded location; Ticketmaster adds events if you add a key | ✅ logic, ⚠️ live | Free public server can be slow or busy; Ticketmaster key shared by all users would hit the 5,000/day cap |
| **Browse another area** | Presets (Miami, Orlando, Atlanta, New York...) then scans there | ✅ logic, ⚠️ live | Same as above |
| **Directions** | Apple Maps link on iPhone, Google Maps as backup | ✅ links, ⚠️ iPhone | Need to confirm the iPhone app opens Apple Maps instead of staying inside the app |
| **Reminders** | Local notifications 30 min to 1 day before saved events that have a start time; at most 40 scheduled | ✅ logic, ⚠️ iPhone | Permission prompt; only the **next** date of a repeating event is scheduled, refreshed whenever you open the app |
| **Event updates** | Optional hosted `events.json`, merged by id; cached for offline | ✅ logic, ⚠️ live | Off by default; you must host a file |
| **Offline** | App, icons and bundled listings load with no internet | ⚠️ iPhone | Scanning, updates and map links need internet; iOS can clear saved data on very low storage |
| **Location + distance** | Continuous updates while open; distance and drive-time estimates; check-in verification | ✅ logic, ⚠️ iPhone | Drive time is a rough estimate (straight line x 1.7 min/mile + 3); battery use; GPS can be spoofed (check-ins are honor system) |
| **Friends (codes)** | Share and paste score codes | ✅ | Not real-time; can be edited by a determined person |
| **Light design** | Single light theme; contrast checked | ✅ numbers, ⚠️ eyes | Needs your opinion on a real screen |

## Things I fixed during this review
- Scanning could **hang forever** if the network stalled; now it gives up after 30 seconds and recovers.
- The "listings are out of date" warning ignored refreshed event files; now the events file can carry its own date.
- Custom events couldn't have a start time, so reminders couldn't be tested on demand; fixed.
- A reviewer outside Florida would have seen almost nothing; added **Browse another area**.

## Event updates (how to keep listings fresh without re-submitting)
1. Make a free GitHub repository (or use the same one) and turn on **GitHub Pages** to host a file called `events.json`.
2. Use `www/events.json` as the starting point. The file can be either a plain list, **or** this shape, which also moves the "last updated" date shown in the app:
```json
{ "updated": "2027-03-01",
  "items": [ { "i": "e10", "n": "Name", "c": "Food", "a": "Place, City",
               "ll": [26.84, -80.09], "ts": "08:00", "te": "13:00",
               "w": [["2027-03-14"]], "o": "One-sentence description." },
             { "i": "e12", "gone": 1 } ] }
```
   Fields: `i` unique id, `n` name, `c` category (Food, Cards, Sports, Trails, Fests, Shops, Music, Family, Culture, Outdoors), `a` place, `ll` [latitude, longitude], `ts`/`te` start/end time, `w` dates (`[["2027-03-14"]]` or a range `[["2027-03-14","2027-03-16"]]`), `k` weekly rule `{d:0,u:"2027-05-30"}` (d: 0 Sunday to 6 Saturday; `n:[2,4]` for 2nd/4th; `x:["2027-04-04"]` skip dates), `f:1` free, `p` price text, `o` description. An entry with `"gone":1` removes a built-in event.
3. In `www/index.html` find `window.VENTR_FEED=""` and put your file's web address between the quotes. Commit, push, rebuild.
4. After that, updating listings is just editing the file on GitHub. Apple allows content updates this way; changing the app's **code** needs a new submission.

**Before you submit to App Review:** check that several upcoming events with start times exist for the review dates. After about May 2027 the weekly markets in the built-in list end and the app would look sparse. I can turn pages or notes you give me into this file format on request.

## Is it easy to find the useful features? (reviewers and users)
Changes made for this: Home now starts with **"Find things near me"** (scan) and a **row of category circles**; a **welcome prompt** offers location on first launch; the location button at the top opens **Browse another area**; **Settings** is a button on that card; Filters show a one-line summary with **Clear**; empty states explain what to do. `APP_REVIEW_NOTES.md` gives the reviewer a click-by-click path.

## Real iPhone test list (do these on your TestFlight build)
1. First launch: welcome sheet appears; **Turn on location** shows Apple's prompt; choose "Allow While Using App." Header shows your area.
2. Home > **Scan here**: results appear in under ~30 seconds. Repeat with airplane mode on: friendly error, app still usable.
3. Location button > **Browse another area** > San Francisco: results appear; switch back to Palm Beach Gardens: built-in events return.
4. **Discover**: swipe feels smooth; tap a card opens details; undo works.
5. Details > **Directions** opens Apple Maps. **Calendar** opens a calendar page.
6. **Add** an event with a start time 90 minutes from now > Save > Settings > Reminders > allow > 30 min before. Lock the phone; the notification should arrive 60 minutes from now.
7. Kill the app and reopen: saved items, level and streak are still there.
8. **Check in** at a real place with location tracking on: "Checked in! +10 points." Try the same place again: it says you already did today.
9. Rotate the phone: it stays portrait. Turn on **Dark Mode** in iOS: Ventr stays light.
10. **Friends**: share your code to yourself in Messages and paste it into a second device or try "own code" rejection.
