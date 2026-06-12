const jwt = require('jsonwebtoken');
const config = require('../config');


const revokedTokens = new Map();

function purgeExpiredTokens() {
    const now = Date.now();
    for (const [token, expiresAt] of revokedTokens) {
        if (expiresAt <= now) {
            revokedTokens.delete(token);
        }
    }
}

function assignToken(data) {
    return jwt.sign(data, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
}

function verifyToken(token) {
    return jwt.verify(token, config.jwt.secret);
}

function revokeToken(token) {
    const decoded = jwt.decode(token);
    const expiresAt = decoded && decoded.exp ? decoded.exp * 1000 : Date.now();
    revokedTokens.set(token, expiresAt);
    purgeExpiredTokens();
}

function isTokenRevoked(token) {
    const expiresAt = revokedTokens.get(token);

    if (expiresAt === undefined) {
        return false;
    }
    if (expiresAt <= Date.now()) {
        revokedTokens.delete(token);
        return false;
    }

    return true;
}

module.exports = {
    assignToken,
    verifyToken,
    revokeToken,
    isTokenRevoked,
};