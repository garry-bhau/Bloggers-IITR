# Bloggers@IITR

A small blog: write posts in Markdown, then read, edit and delete them. Built with Node.js, Express, EJS and MongoDB.

Posts are converted to HTML and cleaned with DOMPurify before they are saved, so a script inside a post never reaches a reader.

## Run it

You need Node.js 20 or newer and [MongoDB](https://www.mongodb.com/docs/manual/installation/) running on your computer.

```
npm install
npm start
```

Then open http://localhost:5000. To use another database or port, set `MONGODB_URI` or `PORT`.

`npm test` runs the tests. They need MongoDB too, and use a separate `blog_test` database.

## Limits

There are no accounts: anyone who can open the site can edit or delete any post. Run it on your own computer only.

First version: May 2023. Repaired and tested in January 2027 with AI assistance (Claude).
