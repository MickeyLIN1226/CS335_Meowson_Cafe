const express = require("express");
const path = require("node:path");
const cats = require("../gallery_mickey/cats");
const Adoption = require("../models/adoption");

const router = express.Router();
const formPath = path.join(__dirname, "adoption.ejs");

router.get("/adoption", (req, res) => {
    const catId = req.query.catId || "";
    if (catId && !cats.some((cat) => cat.id === catId)) {
        return res.status(400).send("Unknown cat. Please choose a cat from the gallery.");
    }
    res.render(formPath, { cats, values: { catId }, errors: {}, submitted: false, applicationId: null});
});

router.post("/adopt", async (req, res) => {
    const values = {};
    const errors = {};
    const fields = ["firstname", "lastname", "address", "phone", "email", "visitedCafe", "reason", "catId", "catExperience"];

    for (const field of fields) {
        values[field] = typeof req.body?.[field] === "string" ? req.body[field].trim() : "";
        if (field !== "reason" && !values[field]) errors[field] = "Please complete this field.";
    }

    if (values.visitedCafe !== "" && values.visitedCafe !== "Yes" && values.visitedCafe !== "No") {
        errors.visitedCafe = "Please choose Yes or No.";
    }
    if (values.catExperience !== "" && values.catExperience !== "Yes" && values.catExperience !== "No" && values.catExperience !== "Some experience") {
        errors.catExperience = "Please choose one of the listed answers.";
    }

    const selectedCat = cats.find((cat) => cat.id === values.catId);

    if (!selectedCat) {
        errors.catId = "Please choose a valid cat.";
    }

    try {
        const application = new Adoption({
            name: values.firstname + " " + values.lastname,
            address: values.address,
            phone: values.phone,
            email: values.email,
            visitedCafe: values.visitedCafe,
            reason: values.reason,
            catName: selectedCat.name,
            catId: selectedCat.id,
            catExperience: values.catExperience
        });
        await application.save();
        res.render(formPath, { cats, values: {}, errors: {}, submitted: true, applicationId: application._id});
    } catch (error) {
        console.error("Could not save adoption application:", error.name);
        errors.form = "We could not save your application. Your entries are still below. Please try again later.";
        res.status(503).render(formPath, { cats, values, errors, submitted: false });
    }
});

    router.get("/adopt/review/:id", async(req,res) => {
        try {
            const application = await Adoption.findById(req.params.id);

            if (!application) {
                return res.status(404).send("Application was not found.");
            }

            res.render(path.join(__dirname, "adoption-review.ejs"), {
                application
            });
        }

        catch (error) {
            console.error("Could not find application:", error);
            res.status(500).send("We can't get to your application.");
        }
    });

router.get("/adoption/adoption.css", (req, res) => {
    res.sendFile(path.join(__dirname, "adoption.css"));
});

router.get("/adoption/adoption.js", (req, res) => {
    res.sendFile(path.join(__dirname, "adoption.js"));
});

module.exports = router;
