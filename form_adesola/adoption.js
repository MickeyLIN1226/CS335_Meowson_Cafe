// Get the adoption form
const adoptionForm = document.getElementById("adoptionForm");

// Listen for form submission
adoptionForm.addEventListener("submit", function(event) {

    // Get the applicant's first and last name
    const firstName = document.getElementById("firstname").value;
    const lastName = document.getElementById("lastname").value;

    // Display a confirmation message
    console.log("Adoption application submitted by " + firstName + " " + lastName);

});
