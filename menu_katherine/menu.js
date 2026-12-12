
"use strict";

window.onload = main;

function main() {
    document.querySelector("#drinksButton").addEventListener("click", showDrinks);
    document.querySelector("#foodButton").addEventListener("click", showFood);

    showDrinks();
}

function showDrinks() {
    document.querySelector("#drinks").style.display ="";
    document.querySelector("#food").style.display ="none";
}

function showFood() {
    document.querySelector("#drinks").style.display ="none";
    document.querySelector("#food").style.display ="";
}
