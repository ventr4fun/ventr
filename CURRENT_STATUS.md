# Ventr progress and launch checklist

## What changed

- Switching areas while a search runs now queues the new area and ignores the old result.
- Saved places remain available even if they no longer match discovery filters. Past events remain in saved lists.
- Check-in can request a fresh one-time location instead of requiring continuous tracking.
- Ticketmaster events with a supplied time zone and timestamp use the venue's time zone. Events without a confirmed end are shown as started rather than confirmed ongoing.
- Settings now includes a manual progress backup and restore. Keep the copied text private. Photos and settings are excluded.
- The build files now use the provisional app ID `com.ventr.localadventures`.

## What still needs real-world setup

1. Confirm that Apple accepts the app ID before creating the permanent app record. Change it with `npm run set-id -- your.chosen.id` if needed. Use an ID you control.
2. Connect and deploy shared services for real accounts, automatic friend updates, shared photos and cross-device progress. The current preview uses local profiles and manual friend codes. The optional photo service must be hosted and configured before community sharing works.
3. Arrange photo reporting, removal and moderation, and prepare the public privacy information and support contact before inviting the public.
4. Connect licensed event providers as needed. OpenStreetMap provides place suggestions, not complete event calendars. Ticketmaster is optional and needs a provider key. Social platforms are not connected.
5. Build through Codemagic with your Apple developer account and test on a real iPhone. Test location permission, check-ins, notifications, onboarding and sharing. An Android device build and test remain outstanding too.

## Checks run here

The simulated app checks cover discovery filters, city switching during a search, saved places, event time zones, onboarding, and username formatting. The local photo service test and project configuration check passed. These checks do not verify a live iPhone build or public services.
