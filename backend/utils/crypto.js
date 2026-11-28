const crypto = require('node:crypto')

const cryptoToken = () => crypto.randomBytes(32).toString('hex')

module.exports = cryptoToken
