# Mickey's Cat Gallery

Mickey's part of Meowson Cafe: 12 cat profiles, a slideshow, and adoption links.
Uses Express, EJS, and plain JavaScript. Profiles are fictional student-project
content; photos come from [TheCatAPI](https://thecatapi.com/).

## Run locally

Use Node.js 20 or newer. From the project root:

```sh
npm install
npm start
```

Open http://localhost:3000/cats. Run `npm test` for the gallery checks.
The root `server.js` and `package.json` are shared project files.

Optional: copy the root `.env.example` to `.env` and set `CAT_API_KEY`.
The key stays on the server. `PORT` defaults to 3000.

## Files

| File | Purpose |
| --- | --- |
| `cats.js` | Cat profiles and fixed photo IDs |
| `routes.js` | Page, API, photo lookup, and adoption destination |
| `gallery.ejs` | Page HTML |
| `gallery.css` | Layout, colors, fonts, and image cropping |
| `gallery.js` | Slideshow and image error messages |
| `gallery.test.js` | Route, asset, API fallback, and slideshow checks |

## Teammate handoff

### Main server owner

Keep this folder together. In the main Express server at the project root, add
this line after creating `app`, before any catch-all or 404 handler:

```js
app.use(require("./gallery_mickey/routes"));
```

Express and EJS are already in `package.json`. No new dependency is needed.
The router finds its own EJS file and serves its CSS and browser JavaScript.
Your existing views folder and static-file setup can stay as they are.
The current root `server.js` already mounts this router; add it only once.
Use one main server. The shared server already redirects `/` to the home page at `/index`.

### Home page or navigation owner

Add this link to your page or navigation:

```html
<a href="/cats">Meet Our Cats</a>
```

`/cats` is the page URL. `gallery_mickey/` is the source folder.

### Design or CSS owner

Edit `gallery.css` for fonts, colors, spacing, and effects. Color variables are
at the top. Edit `gallery.ejs` to change the HTML layout.

Main classes: `.cats-grid` for the grid, `.cats-card` for each card,
`.cats-tags` and `.cats-tag` for personality tags, and `.cats-adopt-link` for links.
All classes start with `cats-` to avoid affecting other pages.

Keep the existing `data-*` attributes and `hidden` behavior; the slideshow uses them.
Photos fill their frames without stretching. Coco has a separate crop-position rule.

### Adoption form owner

Each adoption link passes the selected cat's ID:

```text
/adoption?catId=mochi
```

The shared server displays the form at `GET /adoption`.
The form submits to `POST /adopt`; this is a separate route, not the page URL.
If the page path changes, update `adoptionFormPath` near the top of `routes.js`.
The current form does not read `catId` yet. To preselect the cat, read
`req.query.catId` in the form GET handler and find the matching cat.
For a handler defined in the root server file:

```js
const cats = require("./gallery_mickey/cats");

// Inside the existing form GET handler:
const selectedCat = cats.find((cat) => cat.id === req.query.catId);

if (req.query.catId && !selectedCat) {
  return res.status(400).send("Unknown cat.");
}
```

If your handler is in another teammate's folder, use
`require("../gallery_mickey/cats")` instead.
Pass `selectedCat` to your form view and preselect that cat.
If no `catId` was supplied, let the visitor choose one.
Include the chosen `catId` in the form submission and validate it again on POST.

Match cats by `id`, not their display name. Teddy's ID is still `nelson`.
The form owner handles preselection, qualification rules, and MongoDB saves.
The current shared server does not mount the form's `POST /adopt` handler yet.
The Gallery link opens the form; it does not submit or save an application.

### Anyone reusing cat data

In browser JavaScript:

```js
const response = await fetch("/api/cats");
if (!response.ok) throw new Error("Could not load cats.");
const cats = await response.json();
```

The response is an array. Each cat has `id`, `name`, `sex`, `age`, `breed`,
`personality`, `description`, `favoriteThing`, `imageId`, `imageUrl`, and `adoptionUrl`.
`personality` is an array of tags. An unknown `breed` is an empty string.
For example, Mochi has `id: "mochi"` and `adoptionUrl: "/adoption?catId=mochi"`.

For server-side access, import `cats.js` using the paths shown above.
These saved profiles include photo URLs; `adoptionUrl` is added by the API route.

## Routes and limits

| URL | Returns |
| --- | --- |
| `/cats` | Gallery page |
| `/api/cats` | Cat profiles as JSON |
| `/gallery_mickey/gallery.css` | Stylesheet |
| `/gallery_mickey/gallery.js` | Browser JavaScript |

Do not serve the entire folder with `express.static`; it also contains server code.
Each page or API request looks up the fixed photo IDs with a three-second timeout.
If the API fails, saved photo URLs are used. Photos still need an internet connection.
If a photo cannot load, the page shows a text message.
