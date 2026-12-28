# Ventr setup to remember

## Online features still to complete

- Real Google, Apple and phone accounts and unique usernames.
- Automatic friend requests, shared XP and progress across devices.
- Public photo uploads, reporting, moderation, removal and a support contact.
- Additional event providers and local organizer submissions. No single feed covers every social platform.
- Real iPhone and Android testing.

## Suggested order

1. Plan an online backend. Firebase is one possible service for shared records and photos. Creating a project alone does not connect Ventr.
2. Have the app connected to real accounts and shared friend and XP records. Test with two separate users.
3. Connect shared photos and add reporting, moderation and removal before public use.
4. Evaluate Ticketmaster for events, Google Places for place details and hours, and local organizers for niche events. Check provider costs and usage terms before choosing services.
5. Build the iPhone app using Codemagic and test with TestFlight. Apple enrollment requires the legal age of majority, so a parent or guardian may need to enroll.
6. Test Android with Android Studio or a real Android phone.

## Current prototype

Friend scores still update by sharing a new code. New codes carry monthly totals and daily totals for the last week. Older codes may lack enough information for weekly rankings. The online services and real-device builds remain unfinished.
