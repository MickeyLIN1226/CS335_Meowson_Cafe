# Cat Gallery

`/cats` shows the 12 cats in `cats.js`. The slideshow and cards use the same profiles.

The server looks up the first slideshow photo on [TheCatAPI](https://thecatapi.com/).
The other photos use saved URLs, as does the first photo if the lookup fails.
You can set `CAT_API_KEY` in the root `.env` file.

Each adoption link passes the cat's ID to the form, e.g. `/adoption?catId=mochi`.
Teddy's ID is `nelson`.
