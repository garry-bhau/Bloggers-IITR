const express = require('express')
const methodOverride = require('method-override')
const path = require('path')
const Article = require('./models/article')
const articleRouter = require('./routes/articles')

const app = express()

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))
app.use(express.static(path.join(__dirname, 'public')))
app.use(express.urlencoded({ extended: false }))
app.use(methodOverride('_method'))

app.get('/', async (req, res, next) => {
  try {
    const articles = await Article.find().sort({ createdAt: 'desc' })
    res.render('articles/index', { articles })
  } catch (error) {
    next(error)
  }
})

app.use('/articles', articleRouter)

app.use((req, res) => {
  res.status(404).render('message', { title: 'Page not found', text: 'There is nothing at this address.' })
})

app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).render('message', { title: 'Something went wrong', text: 'Please try again in a moment.' })
})

module.exports = app
