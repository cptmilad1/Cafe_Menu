const jwt = require('jsonwebtoken')

function signToken(user, JWT_SECRET) {
    return jwt.sign({ id: user.id, role: user.role, type: 'access' }, JWT_SECRET, { expiresIn: '15m' })
}
module.exports = signToken
