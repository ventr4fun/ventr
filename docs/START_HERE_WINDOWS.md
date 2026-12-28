# Start here: Windows setup

## The big picture (plain English)
Building an iPhone app normally needs a Mac. You don't have one, so the work is split:

| Who | Does what |
|---|---|
| **Your Windows PC** | Holds the project files, runs health checks, uploads to GitHub |
| **GitHub** | Stores your project online (Codemagic reads it from there) |
| **Codemagic** | Rents you a Mac for a few minutes to build the iPhone app and sign it |
| **Apple (App Store Connect + TestFlight)** | Receives the build; TestFlight lets you try it on your iPhone; later, App Review |

What you **can't** do on Windows: run the iPhone simulator. You'll test on a real iPhone through TestFlight.

## Part 1: Install three tools (about 15 minutes)
1. **Node.js 22 (LTS)**: nodejs.org. Choose the Windows installer, accept the defaults.
2. **Git**: git-scm.com/download/win. Accept the defaults. (If you prefer clicking over typing, install **GitHub Desktop** from desktop.github.com instead, and skip Git's command line.)
3. *(Optional)* **Visual Studio Code**: code.visualstudio.com, a friendly editor for the few files you'll touch.

Check it worked. Open **PowerShell** (Start menu, type PowerShell) and run:
```
node -v
npm -v
```
`node -v` must print `v22` or higher. If it says "not recognized", close PowerShell and open it again (or restart the PC).

## Part 2: Open the project and run the health check
1. Unzip the project somewhere simple, for example `C:\Projects\ventr-app`.
2. In File Explorer open that folder, click the address bar, type `powershell`, press Enter. PowerShell opens **in the folder**.
3. Install the locked tool versions:
```
npm ci
```
(This reads `package-lock.json`, so you get exactly the versions Ventr was tested with. It should take under a minute.)
4. Run the health check:
```
npm run check
```
Expect one ❌ about the **app ID**. That's correct: I deliberately did not pick one for you.

## Part 3: Choose your app ID
Read `docs/APP_ID.md` (5 minutes), then run, with **your** value:
```
npm run set-id -- com.yourdomain.ventr
npm run check
```
Everything should now show ✅.

## Part 4 (optional but recommended): look at the app on your PC
```
npx --yes serve www
```
Open the address it prints (usually http://localhost:3000) in Chrome. You can swipe cards, filter, and Chrome will even **ask for location permission** (it allows that on `localhost`). Nearby search needs the internet, and some browser rules differ from the real iPhone app. Stop it with Ctrl+C.

## Part 5: Put the project on GitHub
Codemagic needs a repository to read.
1. Make a free account at github.com.
2. In GitHub Desktop: **File > Add local repository** > pick your project folder > "create a repository" if asked > **Publish repository**. **Tick "Keep this code private."**
3. The `.gitignore` file already keeps out secrets (`.p8`, `.p12`, `.env`) and the generated `ios/` folder. **Never add Apple keys to this folder.**

## Part 6: Apple Developer Program (the $99/year membership)
1. Go to developer.apple.com/programs and follow **Enroll** with your Apple ID (two-factor sign-in must be on).
2. Choose **Individual** unless you have a registered business. Business enrollment needs extra paperwork (a D-U-N-S number) and takes longer.
3. Approval can be quick or take days. I can't check your country's exact steps, so follow Apple's screens.
4. You can't upload builds until you're approved.

## Part 7: Next
Open `docs/CODEMAGIC_SETUP.md`.

## When something goes wrong
| You see | What it means | Fix |
|---|---|---|
| `node is not recognized` | Node isn't installed or PowerShell is stale | Reinstall Node, reopen PowerShell |
| `npm ci` says lock file mismatch | A file was edited by hand | Re-unzip the project fresh |
| `Ventr: you haven't chosen your app ID yet` | Normal until Part 3 | Run `npm run set-id` |
| `npm run check` ❌ "codemagic.yaml uses X but ventr.config.json uses Y" | The two files disagree | Run `npm run set-id` again with the ID you want |
| Script execution policy error in PowerShell | Windows blocks scripts | Use **Command Prompt** (`cmd`) instead; the commands are identical |
