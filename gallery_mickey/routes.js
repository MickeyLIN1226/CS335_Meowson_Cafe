const express = require("express");
const path = require("node:path");
const cats = require("./cats");

const router = express.Router();

async function firstPhoto(cat) {
  try {
    const response = await fetch(`https://api.thecatapi.com/v1/images/${cat.imageId}`, {
      headers: process.env.CAT_API_KEY ? { "x-api-key": process.env.CAT_API_KEY } : {},
      signal: AbortSignal.timeout(3000)
    });
    if (response.ok) {
      const photo = await response.json();
      if (photo.id === cat.imageId && /^https:\/\/cdn2?\.thecatapi\.com\/images\//.test(photo.url)) {
        return photo.url;
      }
    }
  } catch {
    // Use the saved URL when TheCatAPI is unavailable.
  }
  return cat.imageUrl;
}

router.get("/cats", async (req, res) => {
  const profiles = cats.map(cat => ({
    ...cat,
    adoptionUrl: `/adoption?catId=${encodeURIComponent(cat.id)}`
  }));
  profiles[0].imageUrl = await firstPhoto(profiles[0]);
  res.render(path.join(__dirname, "gallery.ejs"), { cats: profiles });
});

router.get("/gallery_mickey/gallery.css", (req, res) => {
  res.sendFile(path.join(__dirname, "gallery.css"));
});

router.get("/gallery_mickey/gallery.js", (req, res) => {
  res.sendFile(path.join(__dirname, "gallery.js"));
});

module.exports = router;
