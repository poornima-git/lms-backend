const jwt = require('jsonwebtoken')

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Authorization token is required'
            })
        }

        const token = authHeader.split(' ')[1]

        const jwtResponse = jwt.verify(token, process.env.JWTSECRET)

        req.payload = jwtResponse.userMail
        req.userId = jwtResponse.userId
        req.role = jwtResponse.role

        next()

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        })
    }
}

module.exports = authMiddleware
