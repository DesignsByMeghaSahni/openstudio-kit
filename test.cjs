const fs = require("node:fs"),
  assert = require("node:assert/strict");
const c = require("./config.json");
const source = fs.readFileSync("app.js", "utf8");
const validate = new Function(
  source.slice(
    source.indexOf("function validate"),
    source.indexOf("function estimate"),
  ) + ";return validate",
)();
assert.equal(validate(c), c);
for (const before of [
  "../private.png",
  "https://example.org/x.png",
  "javascript:alert(1)",
])
  assert.throws(() => validate({ ...c, before }));
assert.throws(() => validate({ ...c, rate: -1 }));
for (const path of [
  c.before,
  c.after,
  ...c.projects.map((p) => p.image),
  ...Array.from(
    fs.readFileSync("index.html", "utf8").matchAll(/(?:src|href)="([^"#]+)"/g),
    (m) => m[1],
  ),
])
  assert.ok(fs.existsSync(path), path);
for (const path of fs.readdirSync(".").filter((x) => x.endsWith(".js")))
  new Function(fs.readFileSync(path, "utf8"));
console.log("Config, path validation, assets and syntax passed");

assert.throws(() => validate({ ...c, privateNotes: "omit" }));
assert.throws(() =>
  validate({ ...c, projects: [{ ...c.projects[0], notes: "omit" }] }),
);
assert.throws(() => validate({ ...c, email: "bad\naddress" }));
assert.throws(() => validate({ ...c, whatsapp: "invalid" }));
console.log("Unexpected fields and invalid destinations rejected");
