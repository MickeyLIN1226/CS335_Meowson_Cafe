# Meowson Cafe

Requires Node.js 20 or newer.

```sh
npm install
npm start
```

Open http://localhost:3000/. The menu is at `/menu`, [Mickey's gallery](gallery_mickey/README.md)
at `/cats`, and the [adoption form](form_adesola/README.md) at `/adoption`.

Kaitlyn's home page, and css styling are under [`home_kaitlyn/`](home_kaitlyn).
- includes header styling for each page
- additional css styling for adoption page and titles for each section

## MongoDB

To save applications, copy `.env.example` to `.env`, set `MONGODB_URI`, and restart the server.
For a local MongoDB instance, use `MONGODB_URI=mongodb://127.0.0.1:27017/meowson_cafe`.
