const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const app = require("../server");
const Adoption = require("../models/adoption");
const cats = require("../gallery_mickey/cats");

test("adoption form integration", async (t) => {
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const valid = {
        firstname: "Alex",
        lastname: "Example",
        address: "123 Example Street",
        phone: "202-555-0123",
        email: "alex@example.com",
        visitedCafe: "Yes",
        reason: "I would like to give this cat a home.",
        catId: "mochi",
        catExperience: "Some experience"
    };
    function submit(values) {
        return fetch(`${baseUrl}/adopt`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(values)
        });
    }

    await t.test("every gallery cat is preselected by ID", async () => {
        for (const cat of cats) {
            const response = await fetch(`${baseUrl}/adoption?catId=${cat.id}`);
            assert.equal(response.status, 200);
            const html = await response.text();
            assert.ok(html.includes(`<option value="${cat.id}" selected>${cat.name}</option>`), cat.name);
        }
        const response = await fetch(`${baseUrl}/adoption`);
        assert.equal(response.status, 200);
        assert.ok(!(await response.text()).includes(' selected>'));
    });

    await t.test("unknown cat IDs are rejected", async () => {
        for (const query of ["catId=unknown", "catId=mochi&catId=tofu"]) {
            const response = await fetch(`${baseUrl}/adoption?${query}`);
            assert.equal(response.status, 400);
        }
    });

    await t.test("form assets and home icons load without exposing form source", async () => {
        for (const path of ["/adoption/adoption.css", "/adoption/adoption.js", "/images/favicon-96x96.png", "/images/favicon.svg", "/images/favicon.ico", "/images/apple-touch-icon.png", "/images/site.webmanifest"]) {
            assert.equal((await fetch(baseUrl + path, { method: "HEAD" })).status, 200, path);
        }
        assert.equal((await fetch(`${baseUrl}/adoption/routes.js`)).status, 404);
    });

    await t.test("valid submissions save the canonical cat name and ID", async (t) => {
        let saved;
        const save = t.mock.method(Adoption.prototype, "save", async function() {
            await this.validate();
            saved = this.toObject();
            return this;
        });
        const response = await submit({ ...valid, catId: "nelson", catName: "Wrong name" });
        assert.equal(response.status, 200);
        assert.equal(save.mock.callCount(), 1);
        assert.equal(saved.name, "Alex Example");
        assert.equal(saved.catId, "nelson");
        assert.equal(saved.catName, "Teddy");
        assert.equal(saved.email, valid.email);
        assert.ok((await response.text()).includes("Your adoption application has been saved."));
    });

    await t.test("invalid fields show errors, keep input, and never save", async (t) => {
        const save = t.mock.method(Adoption.prototype, "save", async function() { return this; });
        for (const field of ["firstname", "lastname", "address", "phone", "email", "visitedCafe", "catId", "catExperience"]) {
            const response = await submit({ ...valid, [field]: "" });
            assert.equal(response.status, 400, field);
            assert.ok((await response.text()).includes(`id="${field}-error"`), field);
        }
        for (const change of [{ email: "invalid" }, { visitedCafe: "Maybe" }, { catId: "unknown" }, { catExperience: "Invalid answer" }]) {
            assert.equal((await submit({ ...valid, ...change })).status, 400);
        }
        const response = await submit({ ...valid, firstname: '<script>alert("x")</script>', email: "invalid" });
        const html = await response.text();
        assert.equal(response.status, 400);
        assert.ok(html.includes("&lt;script&gt;"));
        assert.ok(!html.includes('<script>alert("x")</script>'));
        assert.ok(html.includes(`value="${valid.address}"`));
        assert.equal(save.mock.callCount(), 0);
    });

    await t.test("repeated form fields are rejected", async () => {
        const body = new URLSearchParams(valid);
        body.append("catId", "tofu");
        const response = await fetch(`${baseUrl}/adopt`, { method: "POST", body });
        assert.equal(response.status, 400);
    });

    await t.test("missing request bodies are rejected", async () => {
        const response = await fetch(`${baseUrl}/adopt`, { method: "POST" });
        assert.equal(response.status, 400);
    });

    await t.test("failed saves retain entries and do not show success", async (t) => {
        t.mock.method(console, "error", () => {});
        t.mock.method(Adoption.prototype, "save", async () => { throw new Error("Database unavailable"); });
        const response = await submit(valid);
        const html = await response.text();
        assert.equal(response.status, 503);
        assert.ok(html.includes("We could not save your application."));
        assert.ok(html.includes(`value="${valid.firstname}"`));
        assert.ok(html.includes(`value="${valid.email}"`));
        assert.ok(html.includes('<option value="mochi" selected>Mochi</option>'));
        assert.ok(!html.includes("Your adoption application has been saved."));
    });

    await t.test("a disconnected database fails immediately", async (t) => {
        t.mock.method(console, "error", () => {});
        assert.equal(Adoption.schema.options.bufferCommands, false);
        const response = await submit(valid);
        assert.equal(response.status, 503);
    });
});

test("form script focuses errors and prevents repeated clicks", () => {
    const script = fs.readFileSync(path.join(__dirname, "adoption.js"), "utf8");
    const button = { disabled: false, textContent: "Submit Adoption Application" };
    let focused = false;
    let onSubmit;
    const form = {
        querySelector: () => button,
        addEventListener(event, callback) { onSubmit = callback; }
    };
    const document = {
        getElementById(id) {
            return id === "adoptionForm" ? form : { focus() { focused = true; } };
        }
    };
    vm.runInNewContext(script, { document });
    assert.equal(focused, true);
    onSubmit();
    assert.equal(button.disabled, true);
    assert.equal(button.textContent, "Submitting...");
    assert.doesNotThrow(() => vm.runInNewContext(script, { document: { getElementById: () => null } }));
});
