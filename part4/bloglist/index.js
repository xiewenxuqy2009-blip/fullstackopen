const app = require('./app')
const config = require('./utils/config')
const logger = require('./utils/logger')

app.listen(config.PORT, '127.0.0.1', () => {
  logger.info(`Server running at http://127.0.0.1:${config.PORT}`)
})
