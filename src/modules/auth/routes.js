const express = require('express');
const router = express.Router();
const response = require('../../utils/response');
const controller = require('./index');
const { checkToken } = require('../../middleware/auth');


router.post('/login', login);
router.post('/logout', checkToken, logout);

async function login(req, res, next) {
    try {
       const result = await controller.login(req.body.email, req.body.password);
       response.success(req, res, result, 200);
    } catch (error) {
        next(error);
    }
}

async function logout(req, res, next) {
    try {
        const result = await controller.logout(req.user.id, req.token);
        response.success(req, res, result, 200);
    } catch (error) {
        next(error);
    }
}
module.exports = router;