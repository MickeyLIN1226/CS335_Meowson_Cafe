require("dotenv").config({ quiet: true });

const express = require("express");
const path = require("node:path");
const mongoose = require("mongoose");
const galleryRoutes = require("./gallery_mickey/routes");
const adoptionRoutes = require("./form_adesola/routes");

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false }));


// Home
app.get("/", (req, res) => res.redirect("/index"));
app.get("/index", (req, res) => {
  res.sendFile("home_kaitlyn/index.html", { root: __dirname });
});
app.use("/home", express.static("home_kaitlyn"));

app.use(galleryRoutes);


//Menu
app.use(express.static("menu_katherine"));
app.use("/images", express.static("images"));
app.use("/images", express.static(path.join(__dirname, "fonts_icons/favicon")));

app.get("/menu", (req, res) => {
    res.render("../menu_katherine/menu");
});

//Adoption
app.use(adoptionRoutes);


app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Sorry, something went wrong. Please try again.");
});

if (require.main === module) {
  if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
      .then(() => console.log("MongoDB connected."))
      .catch(() => console.error("MongoDB connection failed. Check MONGODB_URI and restart the server."));
  } else {
    console.log("Set MONGODB_URI in .env to enable adoption submissions.");
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Meowson Cafe: http://localhost:${port}/`);
  });
}

module.exports = app;
