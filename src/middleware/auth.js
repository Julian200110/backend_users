const auth = require('../auth');
const { createError } = require('../utils/errors');

function getToken(authorization) {
    if (!authorization) {
        throw createError('No authorization token provided', 401);
    }

    if (!authorization.startsWith('Bearer ')) {
        throw createError('Invalid authorization format', 401);
    }

    return authorization.slice(7);
}

function checkToken(req, res, next) {
    try {
        const token = getToken(req.headers.authorization);

        if (auth.isTokenRevoked(token)) {
            throw createError('Invalid or expired token', 401);
        }

        const decoded = auth.verifyToken(token);
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
            next(createError('Invalid or expired token', 401));
        } else {
            next(error);
        }
    }
}

module.exports = {
    checkToken,
};
