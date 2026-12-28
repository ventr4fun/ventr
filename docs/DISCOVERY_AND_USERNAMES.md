# Distinctive discovery

Ventr now emphasizes cultural sites, natural areas, special events, specialty markets, vintage finds, games and unusual attractions. Ordinary cafés, restaurants and general shops are excluded from discovery. A scheduled food festival or specialty market can still appear.

The filters apply to built-in and cached listings as well as new OpenStreetMap results. Existing saved data is retained on the device. Search by city, neighborhood or US ZIP code from **Change area**. The area search sends the typed query to OpenStreetMap when you press Search.

# Usernames

Usernames use 3–20 ASCII letters, digits, periods or underscores. Spaces, leading or trailing periods, and consecutive periods are rejected. Handles are displayed in lowercase and compared without regard to capitalization.

The included Node service supports a shared username directory. It stores claims in the persistent photo-data directory under usernames. When VENTR_PHOTO_API is set, directory-config.js uses that same service address by default. You can set VENTR_DIRECTORY_API to a different instance of the included service.

Without a configured directory, profiles are local previews and global uniqueness cannot be checked. With the directory connected, finishing setup requires a successful claim and a different profile cannot claim the same handle. The directory has not been deployed. It does not provide online accounts, identity verification or cross-device recovery.

Usernames are permanent after setup. Existing profiles with a valid username keep it. Profiles with an older, invalid username are prompted to choose a valid one once. Previously saved activity is retained.
