require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') })
const jwt = require('jsonwebtoken')
const getToken = require('../utils/getToken')
const AppError = require('../../utils/appError')

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.')
}

function Authenticator(req, res, next) {
    try {
        const token = getToken(req)
        if (!token) return next(new AppError(401, 'ReLogin required'))
        const decoded = jwt.verify(token, JWT_SECRET)
        if (decoded.type !== 'access') return next(new AppError(401, 'Invalid access token!'))
        req.user = decoded
        next()
    } catch (err) {
        next(err)
    }
}
module.exports = Authenticator
