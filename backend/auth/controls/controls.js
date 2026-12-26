require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') })
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const pool = require('../../utils/pool')
const signToken = require('../utils/signToken')
const signRefreshToken = require('../utils/signRefreshToken')
const insertToken = require('../utils/insertToken')
const insertRefreshToken = require('../utils/insertRefreshToken')
const getToken = require('../utils/getToken')
const Report = require('../../utils/reportSenter')
const AppError = require('../../utils/appError')
const cryptoToken = require('../../utils/crypto')

const JWT_SECRET = process.env.JWT_SECRET
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.')
}
if (!JWT_REFRESH_SECRET || JWT_REFRESH_SECRET.length < 32) {
    throw new Error('JWT_REFRESH_SECRET must be configured with at least 32 characters.')
}
if (JWT_SECRET === JWT_REFRESH_SECRET) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different.')
}

async function createUser(body) {
    const { full_name, email, password } = body
    const token = cryptoToken()
    const passwordHash = await bcrypt.hash(password, 10)
    const client = await pool.connect()
    try {
        await client.query('BEGIN')
        const result = await client.query(
            `INSERT INTO users (full_name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, full_name, email, role, is_active, created_at;`,
            [full_name, email, passwordHash]
        )
        const insertTokens = await client.query(
            `INSERT INTO access_token (user_id, token) VALUES ($1, $2)`,
            [result.rows[0].id, token]
        )
        if (result.rowCount === 0 || insertTokens.rowCount === 0)
            throw new AppError(500, 'database error cannot add user')
        await client.query('COMMIT')
        return result.rows[0]
    } catch (err) {
        await client.query('ROLLBACK')
        throw err
    } finally {
        client.release()
    }
}

function sendAuth(res, status, msg, user) {
    const token = signToken(user, JWT_SECRET)
    const refreshToken = signRefreshToken(user, JWT_REFRESH_SECRET)
    insertToken(res, token)
    insertRefreshToken(res, refreshToken)
    return Report(status, msg, { user, token }, res)
}

async function signUp(req, res, next) {
    try {
        const user = await createUser(req.body)
        return sendAuth(res, 201, 'User Created Successfully', user)
    } catch (err) {
        next(err)
    }
}

async function signIn(req, res, next) {
    try {
        const { email, password } = req.body
        if (!email || !password)
            throw new AppError(400, 'Email and password are required!')

        const result = await pool.query(
            `SELECT id, full_name, email, role, is_active, password_hash FROM users WHERE email=$1`, [email]
        )
        const user = result.rows[0]
        if (!user || !(await bcrypt.compare(String(password), user.password_hash)))
            throw new AppError(401, 'Invalid email or password!')
        if (!user.is_active)
            throw new AppError(403, 'This account is inactive!')
        delete user.password_hash
        return sendAuth(res, 200, 'User signed in successfully', user)
    } catch (err) {
        next(err)
    }
}

async function refreshToken(req, res, next) {
    try {
        const token = req.cookies?.refresh_token
        if (!token) throw new AppError(401, 'No refresh token provided!')
        const decoded = jwt.verify(token, JWT_REFRESH_SECRET)
        if (decoded.type !== 'refresh') throw new AppError(401, 'Invalid refresh token!')
        const result = await pool.query(
            'SELECT id, full_name, email, role, is_active FROM users WHERE id=$1',
            [decoded.id]
        )
        const user = result.rows[0]
        if (!user || !user.is_active) throw new AppError(401, 'Session is no longer available!')
        return sendAuth(res, 200, 'Token refreshed successfully', user)
    } catch (err) {
        next(err)
    }
}

module.exports = { signIn, signUp, refreshToken }
