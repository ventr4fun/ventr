// Lists every spot where YOUR real information still has to go.   npm run placeholders
// Add --strict to make it fail (exit 1) while any placeholder remains.
import fs from "node:fs";

const files = ["PRIVACY_POLICY.md", "APP_STORE_LISTING.md", "APP_REVIEW_NOTES.md", "ventr.config.json", "codemagic.yaml"].filter((f) => fs.existsSync(f));
// "[YOUR ...]" written literally with three dots is just an explanation, not a blank to fill in.
const patterns = [/\[YOUR(?! \.\.\.\])[^\]]*\]/g, /\[DATE\]/g, /\[YEAR\]/g, /REPLACE_WITH_[A-Z_]+/g];
let n = 0;
for (const f of files) {
  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const p of patterns) for (const m of line.matchAll(p)) { n++; console.log(`${f}:${i + 1}  ${m[0]}`); }
  });
}
console.log(n ? `\n${n} placeholder(s) still need your real information.\n` : "\nNo placeholders left.\n");
process.exit(n && process.argv.includes("--strict") ? 1 : 0);
