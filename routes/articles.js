const express = require('express')
const mongoose = require('mongoose')
const Article = require('../models/article')

const router = express.Router()

router.param('id', (req, res, next, id) => {
  next(mongoose.isValidObjectId(id) ? undefined : 'route')
})

router.get('/new', (req, res) => {
  res.render('articles/new', { article: new Article(), problem: null })
})

router.get('/edit/:id', handle(async (req, res, next) => {
  const article = await Article.findById(req.params.id)
  if (!article) return next()
  res.render('articles/edit', { article, problem: null })
}))

router.get('/:slug', handle(async (req, res, next) => {
  const article = await Article.findOne({ slug: req.params.slug })
  if (!article) return next()
  res.render('articles/show', { article })
}))

router.post('/', handle((req, res) => save(new Article(), 'new', req, res)))

router.put('/:id', handle(async (req, res, next) => {
  const article = await Article.findById(req.params.id)
  if (!article) return next()
  await save(article, 'edit', req, res)
}))

router.delete('/:id', handle(async (req, res) => {
  await Article.findByIdAndDelete(req.params.id)
  res.redirect('/')
}))

// Express 4 does not catch errors thrown in async handlers
function handle(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

async function save(article, view, req, res) {
  const { title, description, markdown } = req.body
  article.set({ title, description, markdown })
  try {
    await article.save()
  } catch (error) {
    const problem = problemText(error)
    if (!problem) throw error
    return res.status(400).render(`articles/${view}`, { article, problem })
  }
  res.redirect(`/articles/${article.slug}`)
}

function problemText(error) {
  if (error.code === 11000) return 'An article with this title already exists. Choose another title.'
  if (error.name === 'ValidationError') return 'Add a title with letters or numbers, and some text.'
  return null
}

module.exports = router
