// Sets your app ID (bundle ID) everywhere it is needed, in one step.
// Usage:  npm run set-id -- com.yourdomain.ventr
import fs from "node:fs";

const id = (process.argv[2] || "").trim();
const PLACEHOLDER_WORDS = ["example", "mycompany", "test", "sample", "company", "domain", "name", "app"]; // whole parts only
const PLACEHOLDER_STARTS = ["your", "replace", "changeme", "myname"];

function fail(msg) {
  console.error("\n❌ " + msg + "\n");
  console.error("Read docs/APP_ID.md for how to choose one. Example shape: com.yourdomain.ventr (use YOUR real domain or username).\n");
  process.exit(1);
}

if (!id) fail("No ID given. Run:  npm run set-id -- com.yourdomain.ventr");
if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/.test(id))
  fail(`"${id}" isn't a valid ID. Use 3 or more parts separated by dots, lowercase letters and numbers only, each part starting with a letter (for example com.janedoe.ventr).`);
if (id.length > 100) fail("That ID is too long. Keep it under 100 characters.");
const lower = id.toLowerCase();
const hit = lower.split(".").find((part) => PLACEHOLDER_WORDS.includes(part) || PLACEHOLDER_STARTS.some((s) => part.startsWith(s)));
if (hit) fail(`"${id}" still looks like a placeholder (the part "${hit}" is a common placeholder). Use something that is really yours so it can't clash with someone else's app.`);

// 1) ventr.config.json
const cfgPath = "ventr.config.json";
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
cfg.bundleId = id;
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + "\n");

// 2) codemagic.yaml (the line ending with the marker  # <<bundle-id>>)
const ymlPath = "codemagic.yaml";
let yml = fs.readFileSync(ymlPath, "utf8");
const re = /^(\s*bundle_identifier:\s*)\S+(\s*# <<bundle-id>>)\s*$/m;
if (!re.test(yml)) fail("Couldn't find the bundle_identifier line in codemagic.yaml. Did the marker comment get deleted?");
yml = yml.replace(re, `$1${id}$2`);
fs.writeFileSync(ymlPath, yml);

console.log(`\n✅ App ID set to: ${id}`);
console.log("   Updated: ventr.config.json and codemagic.yaml");
console.log("   Still to do by hand: create the same ID in your Apple Developer account and App Store Connect (docs/APP_ID.md, step 3).\n");
