// Quick health check. Run it any time:  npm run check
// Codemagic runs it first so a mistake fails early with a plain-English message.
import fs from "node:fs";

let bad = 0;
const ok = (m) => console.log("✅ " + m);
const no = (m) => { bad++; console.log("❌ " + m); };

const cfg = JSON.parse(fs.readFileSync("ventr.config.json", "utf8"));
const id = cfg.bundleId;
const PLACEHOLDER = "REPLACE_WITH_YOUR_BUNDLE_ID";

if (!id || id === PLACEHOLDER) no("App ID not chosen yet. Run: npm run set-id -- com.yourdomain.ventr (see docs/APP_ID.md)");
else if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/.test(id)) no(`App ID "${id}" has an invalid shape`);
else ok(`App ID: ${id}`);

const yml = fs.readFileSync("codemagic.yaml", "utf8");
const m = yml.match(/^\s*bundle_identifier:\s*(\S+)\s*# <<bundle-id>>\s*$/m);
if (!m) no("codemagic.yaml: bundle_identifier line (with its marker comment) not found");
else if (m[1] !== id) no(`codemagic.yaml uses "${m[1]}" but ventr.config.json uses "${id}". Run npm run set-id again.`);
else ok("codemagic.yaml uses the same app ID");

for (const f of ["package.json", "package-lock.json", "www/index.html", "www/manifest.webmanifest", "assets/icon-only.png", "assets/splash.png"]) {
  fs.existsSync(f) ? ok(`found ${f}`) : no(`missing ${f}`);
}

// icon must be exactly 1024 x 1024 (read straight from the PNG header)
try {
  const b = fs.readFileSync("assets/icon-only.png");
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20), colorType = b[25];
  if (w === 1024 && h === 1024) ok("icon is 1024 x 1024"); else no(`icon is ${w}x${h}, needs 1024x1024`);
  if (colorType === 6 || colorType === 4) no("icon has transparency; Apple rejects that. Re-export it without transparency.");
} catch (e) { no("couldn't read assets/icon-only.png"); }

const major = Number(process.versions.node.split(".")[0]);
major >= 22 ? ok(`Node ${process.versions.node}`) : no(`Node ${process.versions.node} is too old; install Node 22 or newer`);

console.log(bad ? `\n${bad} problem(s) found.\n` : "\nAll good.\n");
process.exit(bad ? 1 : 0);
