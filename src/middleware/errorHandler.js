const response = require('../utils/response');

function handleError(err, req, res, next) {
    const status = err.status || 500;
    const message = err.expose ? err.message : 'Internal server error';

    if (status >= 500) {
        console.error('error: ', err);
    }

    response.error(req, res, message, status);
}

module.exports = {
    handleError,
};
