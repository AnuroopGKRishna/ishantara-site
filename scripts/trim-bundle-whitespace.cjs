const fs = require("node:fs");
const path = require("node:path");

const bundlePath = path.resolve(__dirname, "..", "assets", "vajra-fight.bundle.js");
const source = fs.readFileSync(bundlePath, "utf8");
const cleaned = source
  .replace(/\r\n/g, "\n")
  .replace(/[ \t]+$/gm, "")
  .replace(/^ +\t+/gm, (indentation) => indentation.replace(/ /g, ""));

if (cleaned !== source) {
  fs.writeFileSync(bundlePath, cleaned, "utf8");
}
