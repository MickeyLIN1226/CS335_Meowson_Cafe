# Cat Gallery

`/cats` shows the 12 cats in `cats.js`. The slideshow and cards use the same profiles.

The server looks up each cat's photo on [TheCatAPI](https://thecatapi.com/) and
caches the URL until restart. If a lookup fails, it uses the saved URL in `cats.js`.
You can set `CAT_API_KEY` in the root `.env` file.

Each adoption link passes the cat's ID to the form, e.g. `/adoption?catId=mochi`.
Teddy's ID is `nelson`.
