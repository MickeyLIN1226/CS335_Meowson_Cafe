require("dotenv").config({ quiet: true });

const express = require("express");
const galleryRoutes = require("./gallery_mickey/routes");

const app = express();

app.set("view engine", "ejs");
app.get("/", (req, res) => res.redirect("/cats"));
app.use(galleryRoutes);


//Menu
app.use(express.static("menu_katherine"));
app.use("/images", express.static("images"));

app.get("/menu", (req, res) => {
    res.render("../menu_katherine/menu");
});



app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Sorry, we couldn't load the cats. Please try again.");
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Meowson Cafe: http://localhost:${port}/cats`);
  });
}

module.exports = app;
