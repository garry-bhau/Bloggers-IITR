const mongoose = require('mongoose')
const { marked } = require('marked')
const slugify = require('slugify')
const createDomPurify = require('dompurify')
const { JSDOM } = require('jsdom')

const domPurify = createDomPurify(new JSDOM().window)
const RESERVED_SLUGS = ['new', 'edit'] // these addresses belong to the forms

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 500 },
  markdown: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  slug: { type: String, required: true, unique: true },
  sanitizedHtml: { type: String, required: true }
})

articleSchema.pre('validate', function () {
  if (this.title) {
    const slug = slugify(this.title, { lower: true, strict: true })
    this.slug = RESERVED_SLUGS.includes(slug) ? `${slug}-article` : slug
  }
  if (this.markdown) this.sanitizedHtml = domPurify.sanitize(marked.parse(this.markdown))
})

module.exports = mongoose.model('Article', articleSchema)
