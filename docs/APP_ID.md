# Choosing your app ID (bundle ID)

**I did not choose one for you.** Apple IDs are unique worldwide: if I guessed, it might already belong to someone else's app, and your uploads would be rejected. The project is set to refuse to build until you pick your own.

## What it is
A name like `com.something.ventr` that identifies your app to Apple. Users never see it, but Apple, Codemagic and your certificates all use it. **Once you create the app in App Store Connect you cannot change it**, so choose carefully now.

## How to choose a safe one
The idea: start from something **only you control**, written backwards.

| You have... | Use this shape | Example shape (not a real value) |
|---|---|---|
| A website domain you own | `com.<yourdomain>.ventr` | domain `janedoe.com` becomes `com.janedoe.ventr` |
| No domain, but a GitHub username | `io.github.<username>.ventr` | username `janedoe` becomes `io.github.janedoe.ventr` |

Rules (the script enforces them):
- 3 or more parts separated by dots
- lowercase letters and numbers only (no hyphens, spaces, or capitals; this keeps it valid on Android too)
- each part starts with a letter
- don't use placeholder words such as `example`, `yourname`, `test`, `app`

Why this avoids clashes: nobody else controls your domain or GitHub username, so nobody else will have registered an ID built from it. Apple is the final judge: if the ID is already taken in their system, they'll say so at step 3 below, and you simply pick another *before* creating the app record.

## Steps
1. **Decide** your ID using the table above.
2. **Set it** (updates `ventr.config.json` and `codemagic.yaml` together):
   ```
   npm run set-id -- <your id here>
   npm run check
   ```
3. **Register it with Apple** (after your membership is approved):
   - developer.apple.com > Account > **Certificates, Identifiers & Profiles** > **Identifiers** > **+** > **App IDs** > **App** > Continue
   - Description: Ventr. Bundle ID: choose **Explicit** and type your ID exactly. No extra capabilities are needed (reminders are local notifications).
4. **Create the app in App Store Connect** (appstoreconnect.apple.com > My Apps > **+** > New App) and pick that same ID from the list.

## Where the ID appears (all handled by `set-id`, except Apple's side)
| Place | Who updates it |
|---|---|
| `ventr.config.json` (`bundleId`) | `npm run set-id` |
| `codemagic.yaml` (`bundle_identifier`) | `npm run set-id` |
| The generated iPhone project (Capacitor reads `ventr.config.json`) | Automatic during the build; `scripts/prepare-ios.mjs` double-checks it |
| Apple Developer > Identifiers | **You**, step 3 |
| App Store Connect app record | **You**, step 4 |

`npm run check` and the first Codemagic step both fail with a clear message if the two files disagree.
