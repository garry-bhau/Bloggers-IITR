// Needs MongoDB. Uses its own database, which is emptied before every test.
const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const request = require('supertest')
const app = require('../app')
const Article = require('../models/article')

before(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/blog_test')
  await Article.init() // builds the unique index on slug
})
beforeEach(() => Article.deleteMany())
after(() => mongoose.disconnect())

const create = fields => request(app).post('/articles').type('form').send({ title: 'First post', markdown: '# Hello', ...fields })

test('an article can be written, listed, read, edited and deleted', async () => {
  const created = await create({ description: 'A start' }).expect(302)
  assert.equal(created.headers.location, '/articles/first-post')
  assert.match((await request(app).get('/').expect(200)).text, /First post[\s\S]*A start/)
  assert.match((await request(app).get('/articles/first-post').expect(200)).text, /<h1>Hello<\/h1>/)

  const { id } = await Article.findOne()
  await request(app).put(`/articles/${id}`).type('form').send({ title: 'Second title', markdown: 'Changed' }).expect(302)
  assert.match((await request(app).get('/articles/second-title').expect(200)).text, /Changed/)

  await request(app).delete(`/articles/${id}`).expect(302)
  assert.equal(await Article.countDocuments(), 0)
})

test('scripts inside an article are removed', async () => {
  await create({ markdown: 'Hi <script>alert(1)</script><img src=x onerror=alert(1)>' }).expect(302)
  const { text } = await request(app).get('/articles/first-post')
  assert.doesNotMatch(text, /alert\(1\)/)
})

test('a repeated or empty title is explained, and the text is kept', async () => {
  await create().expect(302)
  assert.match((await create({ markdown: 'Keep me' }).expect(400)).text, /already exists[\s\S]*Keep me/)
  assert.match((await create({ title: '' }).expect(400)).text, /Add a title/)
})

test('an article called "new" does not hide behind the form', async () => {
  const { headers } = await create({ title: 'New' }).expect(302)
  await request(app).get(headers.location).expect(200)
})

test('unknown addresses give a 404 page', async () => {
  for (const path of ['/articles/missing', '/articles/edit/not-an-id', `/articles/edit/${new mongoose.Types.ObjectId()}`, '/nothing']) {
    await request(app).get(path).expect(404)
  }
})
