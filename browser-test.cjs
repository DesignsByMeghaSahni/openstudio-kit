const { chromium } = require("playwright"),
  assert = require("node:assert");
const dir = require("node:fs").mkdtempSync(
  require("node:path").join(require("node:os").tmpdir(), "studio-"),
);
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--disable-crash-reporter"],
  });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("http://127.0.0.1:8743/");
    await p.waitForSelector("article");
    for (const width of [320, 390, 768, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      console.log("Layout passed", width);
    }
    await p.fill("#qty", "4");
    assert.match(await p.innerText("#total"), /480/);
    await p.click(".home-budget-next");
    await p.selectOption("#scope", "1.5");
    await p.click(".home-budget-next");
    assert.match(await p.innerText("#total"), /720/);
    assert(await p.isVisible(".home-budget-submit"));
    await p.click(".home-budget-back");
    assert(await p.isVisible("#scope"));
    console.log("Planner 480 -> 720 and Back passed");
    await p.press("input[type=range]", "ArrowRight");
    assert.match(
      await p.getAttribute(".home-comparison-frame", "style"),
      /51%/,
    );
    await p.click("#mode");
    await p.click("#edit");
    await p.selectOption("#industry", "Photography");
    await p.selectOption("#theme", "Forest");
    const saved = p.waitForEvent("download");
    await p.click("#save");
    await (await saved).saveAs("" + dir + "/demo.json");
    await p.selectOption("#industry", "Agency");
    await p.setInputFiles("#file", "" + dir + "/demo.json");
    await p.waitForFunction(
      () => document.querySelector("#industry").value === "Photography",
    );
    console.log("Preset and JSON roundtrip passed");
    await p.fill("#name", "<b>Demo</b>");
    assert.equal(await p.innerText("#brand"), "<b>Demo</b>");
    const d = p.waitForEvent("download");
    await p.click("#zip");
    await (await d).saveAs("" + dir + "/site.zip");
    await p.fill(
      "#json",
      (await p.inputValue("#json")).replace("court.svg", "../bad.svg"),
    );
    assert(await p.innerText("#error"));
    assert.deepEqual(errors, []);
    require("node:child_process").execFileSync("unzip", [
      "-t",
      dir + "/site.zip",
    ]);
    console.log("Browser checks and ZIP integrity passed", dir);
  } finally {
    await b.close();
  }
})();
