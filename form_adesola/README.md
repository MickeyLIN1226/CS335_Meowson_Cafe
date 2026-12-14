# Adoption Form

The shared server mounts this folder's `routes.js` and parses HTML form submissions.
Run `npm start` and `npm test` from the project root.

## Routes

| Route | Purpose |
| --- | --- |
| `GET /adoption` | Show the form with all gallery cats available |
| `GET /adoption?catId=mochi` | Show the form with Mochi preselected |
| `POST /adopt` | Validate and save an application |
| `/adoption/adoption.css` | Form stylesheet |
| `/adoption/adoption.js` | Error focus and submission feedback |

The cat dropdown uses IDs from `gallery_mickey/cats.js`.
The server looks up the cat's display name, so a submitted name cannot override it.
An unknown cat ID is rejected. Missing or invalid fields return HTTP 400 with
field errors and the previously entered values.

## Database

Set `MONGODB_URI` in the root `.env` file and restart the server.
Use an existing MongoDB server or Atlas cluster; see the root README for an example.
`models/adoption.js` defines the saved fields.
Only a successful database save shows the confirmation page.
Database failures return HTTP 503 and keep the visitor's entries in the form.

## Files

- `adoption.ejs`: form markup and success/error messages.
- `adoption.css`: existing form styles and error styles.
- `adoption.js`: focus the error summary and disable the submit button while submitting.
- `routes.js`: cat selection, field validation, saving, and browser asset routes.
- `adoption.test.js`: preselection, valid/invalid submissions, escaping, and database failures.

This form records applications. Automatic eligibility rules still need to be agreed
by the team before they can be implemented.
