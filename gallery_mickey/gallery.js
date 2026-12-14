"use strict";

const slides = document.querySelectorAll(".cats-slide");
let currentIndex = 0;

main();

function main() {
    document.querySelector("#previousButton").addEventListener("click", previousCat);
    document.querySelector("#nextButton").addEventListener("click", nextCat);
    showCat();
}

function previousCat() {
    currentIndex = (currentIndex + slides.length - 1) % slides.length;
    showCat();
}

function nextCat() {
    currentIndex = (currentIndex + 1) % slides.length;
    showCat();
}

function showCat() {
    slides.forEach((slide, index) => {
        slide.hidden = index !== currentIndex;
    });

    const name = slides[currentIndex].querySelector(".cats-name").textContent;
    document.querySelector("#slideCounter").textContent = `${currentIndex + 1} / ${slides.length} — ${name}`;
}
