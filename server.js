require("dotenv").config({ quiet: true });

const express = require("express");
const galleryRoutes = require("./gallery_mickey/routes");

const app = express();

app.set("view engine", "ejs");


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

app.get("/menu", (req, res) => {
    res.render("../menu_katherine/menu");
});

//Adoption
app.get("/adoption", (req, res) => {
  res.render("../form_adesola/adoption");
});

app.use("/adoption", express.static("form_adesola"));


app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Sorry, something went wrong. Please try again.");
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Meowson Cafe: http://localhost:${port}/`);
  });
}

module.exports = app;
