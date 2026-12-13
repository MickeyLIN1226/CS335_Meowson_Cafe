router.post("/adopt", async (req, res) => {

    try {

        // 1. Get the information from the form
        const {
            firstname,
            lastname,
            address,
            phone,
            email,
            visitedCafe,
            reason,
            catName,
            catExperience
        } = req.body;


        // 2. Find the cat in Mickey's gallery
        const selectedCat = cats.find(
            (cat) => cat.name.toLowerCase() === catName.trim().toLowerCase()
        );

        if (!selectedCat) {
            return res.status(400).send("Please enter a valid cat name.");
        }


        // 3. Create the adoption application
        const newAdoption = new Adoption({
            name: firstname + " " + lastname,
            address,
            phone,
            email,
            visitedCafe,
            reason,
            catName: selectedCat.name,
            catId: selectedCat.id,
            catExperience
        });


        // 4. Save the application to MongoDB
        await newAdoption.save();

        res.send("Your adoption application has been submitted successfully!");

    } catch (error) {

        console.error("Error saving adoption application:", error);
        res.status(500).send("Something went wrong. Please try again.");

    }

});