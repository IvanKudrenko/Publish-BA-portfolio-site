const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");

const base = process.env.BA_STORY_URL || "http://127.0.0.1:8041/";
const chapters = ["phones", "cardboard", "ba", "computer", "video", "actiview", "blinkclip"];
const fragment = index => "#story-" + chapters[index];

async function testStory(engine) {
  const channel = engine === chromium ? process.env.BA_CHROMIUM_CHANNEL : undefined;
  const browser = await engine.launch({ channel });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(7000);
    const wheel = delta => page.mouse.wheel(0, delta);

    async function waitForRest(index) {
      await page.waitForFunction(({ hash, title, angle }) => {
        const story = document.querySelector(".story-experience");
        const active = story.querySelector(".story-chapter:not([inert])");
        const top = document.getElementById(hash.slice(1)).getBoundingClientRect().top;
        return location.hash === hash && active?.querySelector("h3").id === title &&
          Math.abs(parseFloat(story.style.getPropertyValue("--dial-angle")) - angle) < .025 &&
          Math.abs(top - parseFloat(getComputedStyle(story).getPropertyValue("--story-header")) - 8) <= 1 &&
          getComputedStyle(active.querySelector("figure")).opacity === "1" &&
          document.querySelector('.site-nav [href="#story"]').getAttribute("aria-current") === "location";
      }, { hash: fragment(index), title: "story-title-" + chapters[index], angle: -24 * index });
    }

    let route = 0;
    async function open(index) {
      const url = new URL(base);
      url.searchParams.set("snap-test", String(++route));
      url.hash = fragment(index);
      await page.goto(url.href);
      await page.mouse.move(810, 315);
      await page.waitForTimeout(160);
      await waitForRest(index);
    }

    async function scrollSequence(deltas) {
      for (const delta of deltas) {
        await wheel(delta);
        await page.waitForTimeout(22);
      }
    }

    for (const direction of [1, -1]) {
      const start = direction > 0 ? 3 : 5;
      const next = start + direction;
      for (const [description, movement, target] of [
        ["accidental movement", 9, start],
        ["short gesture", 43, next],
        ["halfway", 211, next],
        ["exact landing", 430, next],
        ["35px overshoot", 465, next]
      ]) {
        await open(start);
        const entries = await page.evaluate(() => history.length);
        await wheel(direction * movement);
        // Tiny movement initially keeps the same hash, so let the snap finish.
        if (target === start) await page.waitForTimeout(420);
        await waitForRest(target);
        assert.equal(await page.evaluate(() => history.length), entries);
        console.log(engine.name(), direction > 0 ? "forward" : "reverse", description);
      }

      await open(start);
      await scrollSequence([156, 122, 97, 75, 61, 49, 39, 32, 27, 22, 18, 15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1].map(value => value * direction));
      await waitForRest(next);
      await page.waitForTimeout(220);
      await wheel(58 * direction);
      await waitForRest(next + direction);
      console.log(engine.name(), "momentum tail followed by a new gesture", direction);
    }

    await open(3);
    await wheel(170);
    await page.waitForFunction(() => parseFloat(document.querySelector(".story-experience").style.getPropertyValue("--dial-angle")) < -83);
    await wheel(-78);
    await waitForRest(3);

    await open(3);
    await scrollSequence([124, 106, 87, 43, 19, 7, 4, 5, 9, 16, 23, 31, 41]);
    await waitForRest(5);

    await open(3);
    await wheel(110);
    await page.locator(".projects-summary").click();
    await page.getByRole("link", { name: "All projects", exact: true }).click();
    await page.waitForFunction(() => location.hash === "#projects" && document.querySelector(".projects-summary").classList.contains("active"));
    await page.goBack();
    await waitForRest(3);

    await open(6);
    await wheel(1450);
    await page.waitForFunction(() => location.hash === "#projects");

    await open(0);
    await wheel(-120);
    await page.waitForFunction(() => location.hash === "#home" && scrollY === 0);
    console.log(engine.name(), "reversal, interruption, Projects, Back, and Hero");
  } finally {
    await browser.close();
  }
}

(async () => {
  for (const engine of [chromium, webkit]) await testStory(engine);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
