const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const app = require("../server");
const cats = require("./cats");

test("gallery pages and API", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const realFetch = globalThis.fetch;

  const photoFetch = t.mock.method(globalThis, "fetch", async (url) => {
    const id = url.split("/").pop();
    return {
      ok: true,
      json: async () => ({ id, url: `https://cdn2.thecatapi.com/images/${id}.png` })
    };
  });
  t.mock.method(console, "warn", () => {});

  await t.test("every cat has a distinct profile, photo, and adoption link", async () => {
    const response = await realFetch(`${baseUrl}/api/cats`);
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.length, 12);
    assert.equal(new Set(result.map((cat) => cat.id)).size, 12);
    assert.equal(new Set(result.map((cat) => cat.imageId)).size, 12);
    for (const cat of result) {
      assert.ok(cat.name && cat.sex && cat.age && cat.description && cat.favoriteThing);
      assert.equal(cat.personality.length, 3);
      assert.equal(cat.imageUrl, `https://cdn2.thecatapi.com/images/${cat.imageId}.png`);
      assert.equal(cat.adoptionUrl, `/adoption?catId=${cat.id}`);
    }
  });

  await t.test("HTML contains all cards, slides, and navigation controls", async () => {
    const response = await realFetch(`${baseUrl}/cats`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.equal((html.match(/class="cats-card"/g) || []).length, 12);
    assert.equal((html.match(/data-cat-slide role=/g) || []).length, 12);
    assert.equal((html.match(/aria-label="\d+ of 12: [^"]+" hidden/g) || []).length, 11);
    assert.ok(html.includes("data-previous-cat") && html.includes("data-next-cat"));
    assert.ok(html.includes("/adoption?catId=mochi"));
    assert.ok(html.includes("these are not real adoption listings"));
    assert.ok(html.includes("/gallery_mickey/gallery.css"));
    assert.ok(html.includes("/gallery_mickey/gallery.js"));
  });

  await t.test("gallery assets load without exposing server files", async () => {
    const css = await realFetch(`${baseUrl}/gallery_mickey/gallery.css`);
    const script = await realFetch(`${baseUrl}/gallery_mickey/gallery.js`);
    assert.equal(css.status, 200);
    assert.ok((await css.text()).includes(".cats-grid"));
    assert.equal(script.status, 200);
    assert.ok((await script.text()).includes("function showCat"));
    const source = await realFetch(`${baseUrl}/gallery_mickey/routes.js`);
    assert.equal(source.status, 404);
  });

  await t.test("every gallery adoption link opens the team's form", async () => {
    const result = await (await realFetch(`${baseUrl}/api/cats`)).json();
    for (const cat of result) {
      const response = await realFetch(`${baseUrl}${cat.adoptionUrl}`);
      assert.equal(response.status, 200, cat.name);
      assert.ok((await response.text()).includes('id="adoptionForm"'), cat.name);
    }
  });

  for (const failure of ["network", "http", "json", "wrong ID", "unsafe URL"]) {
    await t.test(`saved photos still work after ${failure} errors`, async () => {
      photoFetch.mock.mockImplementation(async (url) => {
        const id = url.split("/").pop();
        if (failure === "network") throw new Error("Connection timed out");
        return {
          ok: failure !== "http",
          status: 429,
          json: async () => {
            if (failure === "json") throw new SyntaxError("Invalid JSON");
            return {
              id: failure === "wrong ID" ? "other-cat" : id,
              url: failure === "unsafe URL"
                ? "https://example.com/untrusted.jpg"
                : `https://cdn2.thecatapi.com/images/${id}.jpg`
            };
          }
        };
      });
      const result = await (await realFetch(`${baseUrl}/api/cats`)).json();
      assert.equal(result.length, cats.length);
      result.forEach((cat, i) => assert.equal(cat.imageUrl, cats[i].imageUrl));
    });
  }

  await t.test("root redirects to the team's home page", async () => {
    const response = await realFetch(baseUrl, { redirect: "manual" });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/index");
  });
});

test("slideshow wraps in both directions and reports failed images", () => {
  function element() {
    return {
      hidden: true,
      listeners: {},
      addEventListener(event, callback) { this.listeners[event] = callback; }
    };
  }

  const slides = cats.map((cat, i) => ({
    hidden: i !== 0,
    querySelector: () => ({ textContent: cat.name })
  }));
  const controls = {
    "[data-slide-counter]": element(),
    "[data-previous-cat]": element(),
    "[data-next-cat]": element(),
    "[data-slide-controls]": element()
  };
  const slideshow = {
    querySelectorAll: () => slides,
    querySelector: (selector) => controls[selector]
  };
  const errorMessage = element();
  const image = element();
  image.hidden = false;
  image.complete = false;
  image.parentElement = { querySelector: () => errorMessage };

  const document = {
    querySelector: () => slideshow,
    querySelectorAll: () => [image]
  };
  const script = fs.readFileSync(path.join(__dirname, "gallery.js"), "utf8");
  vm.runInNewContext(script, { document });

  assert.equal(controls["[data-slide-controls]"].hidden, false);
  controls["[data-previous-cat]"].listeners.click();
  assert.equal(slides[11].hidden, false);
  assert.equal(slides.filter((slide) => !slide.hidden).length, 1);
  controls["[data-next-cat]"].listeners.click();
  assert.equal(slides[0].hidden, false);
  assert.equal(controls["[data-slide-counter]"].textContent, "1 / 12 — Mochi");
  controls["[data-next-cat]"].listeners.click();
  assert.equal(slides[1].hidden, false);
  assert.equal(slides.filter((slide) => !slide.hidden).length, 1);

  image.listeners.error();
  assert.equal(image.hidden, true);
  assert.equal(errorMessage.hidden, false);
});
