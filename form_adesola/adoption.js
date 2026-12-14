const adoptionForm = document.getElementById("adoptionForm");
const errorSummary = document.getElementById("adoptionErrors");

if (errorSummary) errorSummary.focus();

if (adoptionForm) {
    adoptionForm.addEventListener("submit", function() {
        const button = adoptionForm.querySelector('button[type="submit"]');
    });
}
