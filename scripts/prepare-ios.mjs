// Runs in Codemagic after "cap add ios" and "cap sync ios".
// Applies App Store settings to the generated iOS project. Safe to run twice.
import fs from "node:fs";

const cfg = JSON.parse(fs.readFileSync("ventr.config.json", "utf8"));
const build = String(process.env.BUILD_NUMBER || process.argv[2] || "1");
const version = String(cfg.version || "1.0");
const plistPath = "ios/App/App/Info.plist";
const pbxPath = "ios/App/App.xcodeproj/project.pbxproj";
const LOCATION_TEXT =
  "Ventr uses your location while the app is open to show how far events and places are from you and to find things near you. Your exact location stays on your device.";

function die(msg) { console.error("❌ " + msg); process.exit(1); }
if (!fs.existsSync(plistPath) || !fs.existsSync(pbxPath)) die("iOS project not found. Run 'npx cap add ios' first.");

/* ---------- Info.plist ---------- */
let plist = fs.readFileSync(plistPath, "utf8");
function setString(key, value) {
  const re = new RegExp(`(<key>${key}</key>\\s*<string>)[\\s\\S]*?(</string>)`);
  if (re.test(plist)) plist = plist.replace(re, `$1${value}$2`);
  else plist = plist.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${key}</key>\n\t<string>${value}</string>\n</dict>\n</plist>\n`);
}
function setBool(key, value) {
  const tag = value ? "<true/>" : "<false/>";
  const re = new RegExp(`(<key>${key}</key>\\s*)<(true|false)/>`);
  if (re.test(plist)) plist = plist.replace(re, `$1${tag}`);
  else plist = plist.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${key}</key>\n\t${tag}\n</dict>\n</plist>\n`);
}
setString("NSLocationWhenInUseUsageDescription", LOCATION_TEXT);
setBool("ITSAppUsesNonExemptEncryption", false);
// iPhone: portrait only (the swipe cards are designed for it)
plist = plist.replace(
  /(<key>UISupportedInterfaceOrientations<\/key>\s*<array>)[\s\S]*?(<\/array>)/,
  `$1\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t$2`
);
fs.writeFileSync(plistPath, plist);

/* ---------- project.pbxproj ---------- */
let pbx = fs.readFileSync(pbxPath, "utf8");
const ids = [...new Set([...pbx.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/g)].map((m) => m[1].trim()))];
if (ids.length !== 1 || ids[0] !== cfg.bundleId) die(`The iOS project uses ${JSON.stringify(ids)} but ventr.config.json says "${cfg.bundleId}".`);
pbx = pbx.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`);
pbx = pbx.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`);
pbx = pbx.replace(/TARGETED_DEVICE_FAMILY = "?1,2"?;/g, 'TARGETED_DEVICE_FAMILY = "1";'); // iPhone only
fs.writeFileSync(pbxPath, pbx);

/* ---------- verify ---------- */
const p2 = fs.readFileSync(plistPath, "utf8"), x2 = fs.readFileSync(pbxPath, "utf8");
const checks = [
  [p2.includes("NSLocationWhenInUseUsageDescription"), "location description present"],
  [/ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/.test(p2), "encryption flag set"],
  [!/UIInterfaceOrientationLandscape/.test(p2.split("UISupportedInterfaceOrientations~ipad")[0]), "iPhone is portrait only"],
  [new RegExp(`CURRENT_PROJECT_VERSION = ${build};`).test(x2), `build number ${build}`],
  [new RegExp(`MARKETING_VERSION = ${version.replace(".", "\\.")};`).test(x2), `version ${version}`],
  [!/TARGETED_DEVICE_FAMILY = "1,2"/.test(x2), "iPhone only (no iPad)"],
];
let bad = 0;
for (const [pass, label] of checks) { console.log((pass ? "✅ " : "❌ ") + label); if (!pass) bad++; }
process.exit(bad ? 1 : 0);
