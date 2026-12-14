const express = require("express");
const path = require("node:path");
const cats = require("./cats");

const router = express.Router();
const adoptionFormPath = "/adoption";

async function getCats() {
  return Promise.all(cats.map(async (cat) => {
    let imageUrl = cat.imageUrl;

    try {
      const response = await fetch(`https://api.thecatapi.com/v1/images/${cat.imageId}`, {
        headers: process.env.CAT_API_KEY ? { "x-api-key": process.env.CAT_API_KEY } : {},
        signal: AbortSignal.timeout(3000)
      });
      if (!response.ok) throw new Error(`TheCatAPI returned ${response.status}`);

      const photo = await response.json();
      if (photo.id !== cat.imageId || !/^https:\/\/cdn2?\.thecatapi\.com\/images\//.test(photo.url)) {
        throw new Error("TheCatAPI returned an invalid photo");
      }
      imageUrl = photo.url;
    } catch (error) {
      console.warn(`Using the saved photo for ${cat.name}: ${error.message}`);
    }

    return {
      ...cat,
      imageUrl,
      adoptionUrl: `${adoptionFormPath}?catId=${encodeURIComponent(cat.id)}`
    };
  }));
}

router.get("/cats", async (req, res) => {
  res.render(path.join(__dirname, "gallery.ejs"), { cats: await getCats() });
});

router.get("/api/cats", async (req, res) => {
  res.json(await getCats());
});

router.get("/gallery_mickey/gallery.css", (req, res) => {
  res.sendFile(path.join(__dirname, "gallery.css"));
});

router.get("/gallery_mickey/gallery.js", (req, res) => {
  res.sendFile(path.join(__dirname, "gallery.js"));
});

module.exports = router;
