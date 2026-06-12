const express = require('express');
const router = express.Router();
const response = require('../../utils/response');
const controller = require('./index');
const { checkToken } = require('../../middleware/auth');


router.use(checkToken);
router.get('/', getAudits);

async function getAudits(req, res, next) {
    try {
        const audits = await controller.getAudits();
        response.success(req, res, audits, 200);
    } catch (error) {
        next(error);
    }
}


module.exports = router;
