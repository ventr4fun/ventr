# Location and privacy: what actually happens

I read the app's code to answer this (every network request, every saved value, every place location is used). This is what I found, not what I'd like to be true.

## 1. Your exact position
- Requested only after you tap **Turn on location** (or "Use once"). iOS shows its own permission prompt, "**While using the app**" only. The app never asks for background location.
- When tracking is on, the app asks iOS for **continuous high-accuracy** updates while the app is open. That can use noticeable battery. You can turn it off in the location sheet.
- The exact position is **kept in memory** to calculate distances and to verify check-ins (within about 0.6 miles). **It is not sent anywhere and is not saved**, with **one exception**: if you tap "Use my location for this spot" while adding your own place, those exact coordinates are saved **on your phone** with that place.

## 2. What leaves the phone
| Request | When | What is sent | Who receives it |
|---|---|---|---|
| Nearby places | You tap **Scan here**, pick an area, or auto-scan runs after you move ~5 miles (at most every 10 minutes) | A location **rounded to 2 decimal places (about 1 km)** plus a search radius | OpenStreetMap's public Overpass server (`overpass-api.de`) |
| Place name for the header | After a scan | The same rounded location | OpenStreetMap's Nominatim server |
| Concerts/sports/theater | Only if **you** paste a Ticketmaster key in Settings | Rounded location + your key | Ticketmaster |
| Event updates | Only if you set `VENTR_FEED` (off by default) | Nothing about you; it's a plain download | Whoever hosts your file |
| Directions / Photos / Info / Calendar | Only when you tap them | Event name and address (never your position) | Apple Maps or Google; they follow their own rules, and Maps apps may use your location themselves |

Not used: analytics, advertising, tracking, third-party scripts, accounts, crash reporting. (I searched the code to confirm: no external script or stylesheet is loaded.)
Every web request also reveals your **IP address** and timing to the server it talks to. That's unavoidable on the internet.

## 3. What is saved on the phone
Collections and saved places; swipes and learned taste; points, level, streak; check-ins (place id, date, verified yes/no, category; **no coordinates**); friends you added (name and monthly points from their codes); your display name and a random ID used in your share code; custom places you add; settings (including a Ticketmaster key if you enter one, stored as plain text on the phone); the last scan results (with the **rounded** center); a cached events file if you use one.
All of this is inside the app. Deleting the app deletes it. iOS can also clear web storage if the phone is very low on space or the app is unused for a long time, so treat it as convenience data, not a backup.

## 4. What I could NOT confirm
1. **How long OpenStreetMap's servers and Ticketmaster keep request logs.** That's up to them. It matters for Apple's label (below).
2. **That OpenStreetMap's Nominatim policy is satisfied.** Nominatim requires apps to identify themselves and limits request rates. The app makes at most one lookup per scan, but I haven't verified what identification the native iPhone request sends. Check their usage policy before launch; if in doubt, remove the place-name lookup.
3. **Real-iPhone behavior** of the permission prompt, continuous location, and scanning. Only simulated tests so far.
4. Your own legal obligations (for example, privacy law in your state or country). I'm not a lawyer.

## 5. App Store privacy label (what I recommend you enter)
Apple's rules: "collect" means data sent off the device where you or a partner can keep it **longer than needed to answer the request in real time**. Apple's definition of *Coarse Location* is a location with **lower resolution than three decimal places**. Two-decimal rounding fits that.

| Question in App Store Connect | Recommended answer | Why |
|---|---|---|
| Do you collect data? | **Yes** | I can't confirm OpenStreetMap/Ticketmaster don't retain request logs. The safe, honest choice is to declare. |
| Data type | **Location > Coarse Location** | Only the rounded location is sent. |
| Precise Location | Not collected | Exact position never leaves the phone. |
| Purpose | **App Functionality** | Used only to find nearby places. |
| Linked to the user? | **No** | No account or identifier is attached. |
| Used to track? | **No** | No ads, no data brokers. |
| Everything else (contact info, identifiers, usage, diagnostics...) | Not collected | None exists in the app. |

If you can confirm in writing that those services only process requests in real time, "Data Not Collected" might be defensible, but I would not choose it on a guess. **You** are the one answering to Apple, so make the final call.
If you later add accounts, analytics, or a leaderboard server, this changes (see `FRIENDS_AND_BACKEND.md`).
