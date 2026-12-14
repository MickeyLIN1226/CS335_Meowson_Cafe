# Adoption Form

`GET /adoption` lists the cats from `gallery_mickey/cats.js`. A link like
`/adoption?catId=mochi` preselects Mochi.

`POST /adopt` validates the form and saves the application to [MongoDB](../README.md#mongodb).
If the save fails, the form keeps the answers so the visitor can try again.
