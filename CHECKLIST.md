# Checklist: who does what

Tick boxes as you go. Details are in the guide named in brackets.

## A. On your Windows PC
- [ ] Install Node.js 22 and GitHub Desktop (or Git) [`START_HERE_WINDOWS.md`]
- [ ] Unzip the project; run `npm ci` then `npm run check`
- [ ] Choose your app ID and run `npm run set-id -- <your id>` [`APP_ID.md`]
- [ ] Optional: preview with `npx --yes serve www`
- [ ] Create a **private** GitHub repository and publish the folder
- [ ] Run `npm run placeholders`; fill in each `[YOUR ...]` in `PRIVACY_POLICY.md`, `APP_STORE_LISTING.md`
- [ ] Put the privacy policy and a support page on public web pages (GitHub Pages is free); write their addresses into the listing
- [ ] Decide where you'll host `events.json` (optional but recommended) [`FEATURE_REVIEW.md`]

## B. Apple (developer.apple.com and App Store Connect), done by you
- [ ] Enroll in the Apple Developer Program ($99/year)
- [ ] Register your bundle ID [`APP_ID.md` step 3]
- [ ] Create the app record in App Store Connect [`APP_ID.md` step 4]
- [ ] Create an **App Store Connect API key**; download the `.p8` once; keep it private [`CODEMAGIC_SETUP.md` part 3]

## C. In Codemagic (website)
- [ ] Sign up with GitHub; add the repository; choose `codemagic.yaml`
- [ ] Add the Apple key under the name `Ventr-AppStoreConnect`
- [ ] Start the workflow **Ventr iPhone build**
- [ ] Automatic steps: check settings, install, create iOS project, make icon, sync web app, apply App Store settings, sign, build, upload to TestFlight
- [ ] If a step fails, read the table in `CODEMAGIC_SETUP.md` and send me the exact error line

## D. Test on a real iPhone (via TestFlight) [`FEATURE_REVIEW.md` list]
- [ ] Add yourself as an internal tester; install TestFlight, then Ventr
- [ ] Location prompt, Scan here, Browse another area, airplane-mode behavior
- [ ] Swipe feel, details, Apple Maps directions, calendar link
- [ ] Reminder arrives on time (use an Add event + 30-min lead)
- [ ] Check-in, Friends code sharing, Dark Mode stays light, portrait only
- [ ] Take App Store screenshots from the phone

## E. App Store Connect, before pressing "Submit for Review"
- [ ] Paste listing text, links and contact info [`APP_STORE_LISTING.md`]
- [ ] Privacy policy URL, App Privacy answers (**Coarse Location**, App Functionality) [`LOCATION_AND_PRIVACY.md`]
- [ ] Age rating questionnaire
- [ ] Choose the TestFlight build; paste review notes [`APP_REVIEW_NOTES.md`]
- [ ] Refresh events so upcoming ones exist for the review dates
- [ ] You press **Submit for Review**. Nothing in this project does that for you.

## F. Later: features that need accounts, a backend, money, or your decisions
- [ ] More event sources (SeatGeek, official calendar feeds) [`AI_EVENT_DISCOVERY.md`]
- [ ] A small server to hold event-API keys and cache results
- [ ] AI tidy-up of event data (language-model account and budget)
- [ ] Real friends: accounts, sync, leaderboard, report/block, account deletion [`FRIENDS_AND_BACKEND.md`]
- [ ] Real push notifications (needs a server and Apple push setup)
- [ ] Real photos (need image rights)
- [ ] App privacy manifest for the app shell if Apple's upload email asks
- [ ] Android version (Google Play, $25 one-time)
- [ ] Upgrade Capacitor 8 to 9 once it has settled (`npx cap migrate`)
