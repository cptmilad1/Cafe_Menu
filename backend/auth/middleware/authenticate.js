require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') })
const jwt = require('jsonwebtoken')
const getToken = require('../utils/getToken')
const AppError = require('../../utils/appError')

const JWT_SECRET = process.env.JWT_SECRET || 'dev_only_secret_change_me'

function Authenticator(req, res, next) {
    try {
        const token = getToken(req)
        if (!token) return next(new AppError(401, 'ReLogin required'))
        req.user = jwt.verify(token, JWT_SECRET)
        next()
    } catch (err) {
        next(err)
    }
}
module.exports = Authenticator
