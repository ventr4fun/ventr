# Community photos and discovery

## Photos

Open a place and choose **Add a photo**. Users enter a display name and confirm they took the photo and have permission to use it. The app shows the display name and upload date with the photo. Display names are self-entered and are not verified accounts. Older photos may have incomplete attribution. The app resizes and re-encodes images before saving or submitting. JPEG and PNG work on most devices. HEIC support depends on the device.

By default photos stay on the device. To share approved photos across devices, host the included Node service on a persistent server with HTTPS. This has not been deployed. Set `window.VENTR_PHOTO_API` in `www/photo-config.js` to its HTTPS address, then rebuild the app. The server needs persistent storage for its photo-data directory, or set VENTR_PHOTO_DIR to a persistent location.

Run `npm run photos:serve` to start the service locally on port 8787. A deployed service may set PORT. A phone cannot use the computer's localhost address. Use the deployed HTTPS address for the mobile app.

On the server, use `node scripts/photo-server.mjs list` to list pending submissions. Use `node scripts/photo-server.mjs preview ID` to export a photo for inspection to the review directory. After inspection, use `node scripts/photo-server.mjs approve ID` or `node scripts/photo-server.mjs reject ID`. Use `node scripts/photo-server.mjs remove ID` to remove an approved photo. Review exports remain on the server until you remove them. Approved photos are visible to other users when they reopen the place. One latest approved photo is shown per listing.

Before a public launch, arrange ongoing moderation, a reporting and removal process, storage limits, and review the final privacy and store disclosures. The included service is a starting point and has not been deployed or tested under public traffic.

## Discovery

Nearby search uses OpenStreetMap for common places and a separate pass for less common attractions, historic sites, specialty shops, trails and cultural places. Results are deduplicated and limited to 600 nearby listings. Ticketmaster remains optional for scheduled events. Search availability and coverage depend on the sources. The app includes additional researched Palm Beach-area suggestions, with source links under More actions. Coordinates for these suggestions are attached when a matching nearby OpenStreetMap result is found.

The search uses listing data and the existing recommendation logic. It does not connect to a new AI model or scan every social network. OpenStreetMap attribution remains required for the map and data.

## Dates and XP

Explore groups scheduled events by date and start time, with places listed separately. Recurring events are expanded up to 90 days ahead, up to 40 occurrences per listing. Missing times remain unlisted. The XP total determines the level. A new place earns 10 XP, a repeat earns 3 XP, a second distinct place in a day adds 3 XP, a continued weekly streak adds 5 XP, and a first written review adds 1 XP.
