const express = require("express");
const path = require("node:path");
const cats = require("./cats");

const router = express.Router();

const photoUrls = new Map();

async function getPhoto(cat) {
  if (photoUrls.has(cat.imageId)) return photoUrls.get(cat.imageId);

  try {
    const response = await fetch(`https://api.thecatapi.com/v1/images/${cat.imageId}`, {
      headers: process.env.CAT_API_KEY ? { "x-api-key": process.env.CAT_API_KEY } : {},
      signal: AbortSignal.timeout(3000)
    });
    if (response.ok) {
      const photo = await response.json();
      if (photo.id === cat.imageId && photo.url?.startsWith("https://")) {
        photoUrls.set(cat.imageId, photo.url);
        return photo.url;
      }
    }
  } catch {
    // Use the saved URL when TheCatAPI is unavailable.
  }
  return cat.imageUrl;
}

router.get("/cats", async (req, res) => {
  const profiles = await Promise.all(cats.map(async cat => ({
    ...cat,
    imageUrl: await getPhoto(cat),
    adoptionUrl: `/adoption?catId=${encodeURIComponent(cat.id)}`
  })));
  res.render(path.join(__dirname, "gallery.ejs"), { cats: profiles });
});

router.get("/gallery_mickey/gallery.css", (req, res) => {
  res.sendFile(path.join(__dirname, "gallery.css"));
});

router.get("/gallery_mickey/gallery.js", (req, res) => {
  res.sendFile(path.join(__dirname, "gallery.js"));
});

module.exports = router;
