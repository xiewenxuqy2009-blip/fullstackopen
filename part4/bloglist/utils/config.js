require('dotenv').config()

const testing = process.env.NODE_ENV === 'test'
const PORT = Number(process.env.PORT || 3003)
const development = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bloglist'
const test = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/bloglist_test'
const SECRET = process.env.SECRET

if (testing && (new URL(test).pathname !== '/bloglist_test' ||
    new URL(development).pathname === '/bloglist_test')) {
  throw new Error('Tests require a separate bloglist_test database')
}

module.exports = {
  PORT,
  MONGODB_URI: testing ? test : development,
  SECRET,
}
