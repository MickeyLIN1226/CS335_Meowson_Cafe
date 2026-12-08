# Meowson Cafe

Requires Node.js 20 or newer.

```sh
npm install
npm start
```

Open http://localhost:3000/cats. Run `npm test` for the gallery checks.

The root `server.js` starts the shared Express server.
Mickey's cat gallery files are all in [`gallery_mickey/`](gallery_mickey/README.md).
That folder includes the page, data, routes, CSS, JavaScript, and tests.

## Gallery handoff

The [gallery README](gallery_mickey/README.md#teammate-handoff) explains how to:

- Add the gallery routes to the main server.
- Link to the gallery from the home page.
- Edit the gallery layout and styles.
- Read the selected cat in the adoption form.
- Reuse the cat data on another page.
