const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.role)) {
            return res.status(403).json({
                message: 'You do not have permission to access this route'
            })
        }

        next()
    }
}

module.exports = roleMiddleware
