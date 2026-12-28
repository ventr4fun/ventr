# Codemagic setup: your first iPhone build

Codemagic rents you a Mac in the cloud. `codemagic.yaml` (already in this project) is the recipe it follows. **No passwords, keys or secrets go in any project file.** Your Apple key goes only into Codemagic's website.

> **Honest status:** I ran the recipe's steps 1 to 6 on a test copy and they work (install, create the iPhone project, make icons from your logo, copy the app in, apply App Store settings). Steps 7 and 8 (Apple code signing, building, uploading) only run on Apple's machines with your Apple account, so **they are untested until your first real build.** Expect to fix one or two small things on the first try; the table at the end covers the likely ones. Codemagic's screens also change, so if a button is labeled differently, follow their on-screen wording.

## Before you start
You need: the project on GitHub (see `START_HERE_WINDOWS.md`), your app ID chosen and set (`APP_ID.md`), and an approved Apple Developer membership.

## Part 1: Create the Codemagic account
1. Go to codemagic.io and sign up **with GitHub**.
2. The free personal plan needs no credit card. **Free build minutes:** Codemagic's own announcement says the free Mac allowance dropped from 500 to **250 minutes per month starting Dec 16, 2026**, while some older pages still say 500. Check their pricing page. A build of this app should take roughly 10 to 20 minutes (my estimate, not measured), so you'd get a handful of builds per month.

## Part 2: Add your project
1. **Applications > Add application** > GitHub > select your `ventr` repository.
2. When asked how to configure, choose **codemagic.yaml** (the file is already there).
3. If asked for a project type, **Ionic Capacitor** or **Other** both work, because the yaml controls everything.

## Part 3: Give Codemagic permission to talk to Apple (the one secret step)
This lets Codemagic sign your app and upload to TestFlight. You do this in **two websites**; nothing is pasted into chat or files.
1. **App Store Connect** > **Users and Access** > **Integrations** > **App Store Connect API** > **Team Keys** > **Generate API Key**. Name it `Codemagic`, access **App Manager**.
2. **Download the key file (`.p8`)**. Apple lets you download it **only once**. Also note the **Key ID** and **Issuer ID** shown on that page.
3. In **Codemagic**: your team/account settings > **Integrations** > **Developer Portal** (Apple) > connect. Enter:
   - **Name: `Ventr-AppStoreConnect`** (exactly; `codemagic.yaml` refers to this name. If you choose a different name, change the `app_store_connect:` line near the top of `codemagic.yaml` to match)
   - Issuer ID, Key ID, and upload the `.p8` file.
4. Keep the `.p8` somewhere private. **Never email it, commit it, or paste it anywhere.** If it leaks, revoke it in App Store Connect and make a new one.

## Part 4: Register the ID and create the app record in Apple
Follow `APP_ID.md` steps 3 and 4. The app record must exist before TestFlight can accept an upload.
- If **"Ventr"** is already taken as an app name, App Store Connect will say so; add a few words (for example "Ventr: Local Adventures"). The name on the App Store can differ from the icon label.
- **SKU**: any unique text you like (for example `ventr-001`). It's private.

## Part 5: Run the first build
1. In Codemagic open your app > **Start new build** > branch `main` > workflow **Ventr iPhone build (sends to TestFlight)** > **Start**.
2. Watch the steps. What each one does:

| # | Step | What it does | If it fails |
|---|---|---|---|
| 1 | Check project settings | Confirms the app ID is chosen and matches in both files | Run `npm run set-id` on your PC, commit, push |
| 2 | Install exact package versions | `npm ci` from the lockfile | Make sure `package-lock.json` is committed |
| 3 | Create the iOS project | `npx cap add ios` (only if missing) | Usually an app ID problem |
| 4 | Make icon and launch screen | Turns `assets/icon-only.png` and `splash.png` into every size | Check the icon is 1024x1024 with no transparency |
| 5 | Copy web app in | `npx cap sync ios` | Rare |
| 6 | Apply App Store settings | Location text, iPhone-only, portrait, version numbers | Message says exactly what mismatched |
| 7 | Code signing | Codemagic asks Apple for a certificate and profile | See table below |
| 8 | Build the .ipa | Compiles and packages the app | Open the log, search for `error:` |

3. On success Codemagic uploads to **TestFlight** automatically (`submit_to_testflight: true`). **It never submits for App Review**; you do that yourself.

### Likely first-build problems
| Message (roughly) | Cause | Fix |
|---|---|---|
| "no matching provisioning profile" / "bundle identifier not found" | ID not registered at Apple | `APP_ID.md` step 3 |
| "Could not find app" / upload error | App record not created | `APP_ID.md` step 4 |
| Authentication / key errors | Wrong Issuer/Key ID, or key name mismatch | Re-enter in Codemagic; check the name `Ventr-AppStoreConnect` |
| "scheme App not found" | The generated project has no shared scheme | Tell me the exact log line and I'll adjust `xcode-project build-ipa` (this is the item I'm least sure about) |
| Build number already used | Same build number uploaded before | Codemagic's `$BUILD_NUMBER` increases each run, so just run again |

## Part 6: Try it on your iPhone
1. Wait for App Store Connect > your app > **TestFlight** to finish **processing** the build (often 10 to 30 minutes).
2. App Store Connect > **Users and Access**: make sure your own Apple ID is a user. In TestFlight add yourself under **Internal Testing** and select the build.
3. On your iPhone install the free **TestFlight** app, sign in with that Apple ID, and install Ventr.
4. Run through `docs/CHECKLIST.md` section "Test on your iPhone".

## Part 7: Updating the app later
Change files, commit and push, then run the workflow again. For a new public release raise `"version"` in `ventr.config.json` (for example `1.0` to `1.1`).

## What this recipe deliberately does not do
- Submit to App Review or release to the public (you click that in App Store Connect).
- Store your secrets (it only refers to the integration by name).
- Build Android (add later with `npx cap add android`).
