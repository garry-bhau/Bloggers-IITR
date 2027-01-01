const mongoose = require('mongoose')
const app = require('./app')

const databaseUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blog'
const port = process.env.PORT || 5000

mongoose.connect(databaseUrl).then(
  () => app.listen(port, () => console.log(`Open http://localhost:${port}`)),
  error => {
    console.error('Cannot connect to MongoDB:', error.message)
    process.exit(1)
  }
)
