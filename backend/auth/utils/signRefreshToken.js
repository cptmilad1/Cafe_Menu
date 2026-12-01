const jwt = require('jsonwebtoken')

function signRefreshToken(user, secret) {
    return jwt.sign({ id: user.id, role: user.role, type: 'refresh' }, secret, { expiresIn: '30d' })
}

module.exports = signRefreshToken