const slideshow = document.querySelector("[data-cat-slideshow]");

if (slideshow) {
  const slides = slideshow.querySelectorAll("[data-cat-slide]");
  const counter = slideshow.querySelector("[data-slide-counter]");
  let currentIndex = 0;

  function showCat(index) {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== currentIndex;
    });
    const name = slides[currentIndex].querySelector(".cats-name").textContent;
    counter.textContent = `${currentIndex + 1} / ${slides.length} — ${name}`;
  }

  slideshow.querySelector("[data-previous-cat]").addEventListener("click", () => {
    showCat(currentIndex - 1);
  });
  slideshow.querySelector("[data-next-cat]").addEventListener("click", () => {
    showCat(currentIndex + 1);
  });
  slideshow.querySelector("[data-slide-controls]").hidden = false;
}

document.querySelectorAll(".cats-photo img").forEach((image) => {
  function showPhotoError() {
    image.hidden = true;
    image.parentElement.querySelector("[data-photo-error]").hidden = false;
  }

  image.addEventListener("error", showPhotoError);
  if (image.complete && image.naturalWidth === 0) showPhotoError();
});
