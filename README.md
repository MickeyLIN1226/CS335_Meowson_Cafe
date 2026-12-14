# Meowson Cafe

Requires Node.js 20 or newer.

```sh
npm install
npm start
```

Open http://localhost:3000/ for the home page, `/cats` for the gallery, or
`/adoption` for the adoption form. Run `npm test` for the gallery and form checks.

The root `server.js` starts the shared Express server.
Mickey's cat gallery files are all in [`gallery_mickey/`](gallery_mickey/README.md).
That folder includes the page, data, routes, CSS, JavaScript, and tests.

Kaitlyn's home page, and css styling are under [`home_kaitlyn/`](home_kaitlyn).
- includes header styling for each page
- additional css styling for adoption page and titles for each section

## Gallery handoff

The [gallery README](gallery_mickey/README.md#teammate-handoff) explains how to:

- Add the gallery routes to the main server.
- Link to the gallery from the home page.
- Edit the gallery layout and styles.
- Read the selected cat in the adoption form.
- Reuse the cat data on another page.

## Adoption form and MongoDB

See [form_adesola/README.md](form_adesola/README.md) for the form routes and submission flow.

Copy `.env.example` to `.env` in the project root and set `MONGODB_URI` to your
MongoDB connection string. Restart the server after changing it.
For an existing local MongoDB server, an example is:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/meowson_cafe
```

For Atlas, use the connection string for your cluster. `.env` is ignored by Git.
The server prints `MongoDB connected.` when the connection succeeds.
The pages still load without MongoDB. Submissions return an error and retain the
form entries until a database is connected; they never show a false success message.
