# Ventr design and visits preview

This copy contains a lighter visual treatment, line icons, visit scoring, reviews and a map screen.

## Try it on Windows

Open this folder in PowerShell, then run `npm ci` and `npx --yes serve www`. Open the address shown in your browser. Use Ctrl+C to stop the preview. The browser can show the interface. Location tracking and native notifications need a real device check.

## Scoring

* A new verified place earns 10 points. A repeat visit on a later day earns 3.
* A second distinct place on the same local calendar day earns 3 bonus points once that day.
* The first week starts a streak. A visit in the following Monday-to-Sunday week earns 5 points once that week.
* A written review with a rating earns 1 point once per visited place. Editing it adds no points.
* A place can be checked in once per day. Location tracking must be on, with a recent location fix within 0.6 miles and reported accuracy of 500 meters or better.

Places are matched by coordinates rounded to three decimal places. Listings with different coordinates for the same venue may be counted separately. Listings at the same coordinates may be grouped. A production version should use stable venue IDs.

Existing verified check-ins are included when calculating points. Old rewards for swiping, saving and other actions are no longer counted. Old unverified check-ins do not earn points.

## Friends and map

Open a place after checking in to write a review. The Map tab shows your rated places and ratings received through friend score codes. Choose a place to open its OpenStreetMap view. The map needs internet and sends the selected map area to OpenStreetMap.

Friends exchange codes manually. Sharing includes up to 25 rated places, their coordinates and review text. A friend needs a fresh code for updates. This preview has no live accounts, automatic friend requests or shared database. It is not ready for a public social launch.

## Publishing

The Windows and Codemagic files remain in the project. Choose an app ID and follow docs/START_HERE_WINDOWS.md and docs/CODEMAGIC_SETUP.md. The final Apple build and device behavior still need verification. Before submission, update the privacy policy and store listing to describe the final data flows and shared reviews.

## Photos, hours and friends

The app no longer bundles example photos. Users can add their own photos. See COMMUNITY_DISCOVERY.md for local storage and optional shared photo hosting.

Hours shown come from listing data or OpenStreetMap when available. Event times describe the event, and missing opening hours are marked as unlisted. Confirm hours with the venue before visiting. Custom places can include opening hours.

Friends can exchange an invite code in the Friends tab. Invites include a display name and score. Sharing ratings and review text is a separate action. Live username search, friend requests and automatic synchronization still need an online service.
