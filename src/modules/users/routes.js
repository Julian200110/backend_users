const express = require('express');
const router = express.Router();
const response = require('../../utils/response');
const controller = require('./index');
const { checkToken } = require('../../middleware/auth');


router.post('/', createUser);
router.use(checkToken);
router.get('/', getUsers);
router.get('/:id', getUser);
router.post('/:id', createUser);

async function getUsers(req, res, next) {
    try {
        const users = await controller.getUsers()
        response.success(req, res, users, 200);
    } catch (error) {
        next(error);
    }
}


async function getUser(req, res, next) {
    try {
        const user = await controller.getUser(req.params.id)
        response.success(req, res, user, 200);
    } catch (error) {
        next(error);
    }
}


async function createUser(req, res, next) {
    try {
        const data = { ...req.body };

        if (req.params.id) {
            data.id = req.params.id;
        }

        const user = await controller.createUser(data, req.user ? req.user.id : null)
        response.success(req, res, user, user.created ? 201 : 200);
    } catch (error) {
        next(error);
    }
}


module.exports = router;