const db = require('../../DB/mysql');
const table = 'users';
const auth = require('../auth');
const audit = require('../audit');
const { createError } = require('../../utils/errors');

module.exports = function(dbinyection) {
    let db = dbinyection;

    if (!db) {
        db = require('../../DB/mysql');
    }

    function getUsers(req, res) {
        return db.getUsers(table);
    }
    
    async function getUser(id) {
        const user = await db.getUser(table, id);

        if (!user) {
            throw createError('User not found', 404);
        }

        return user;
    }
    
    async function createUser(data, actingUserId) {
        const hasExplicitId = data.id != null && data.id !== '' && Number(data.id) !== 0;

        if (hasExplicitId) {
            return editUser(data, actingUserId);
        }

        const userData = {
            name: data.name,
            phoneNumber: data.phoneNumber,
        };

        const response = await db.createUser(table, userData);
        const insertId = response.insertId;

        if (data.email || data.password) {
            await auth.createUser({
                id: insertId,
                email: data.email,
                password: data.password,
            });
        }

        await audit.register('create', actingUserId != null ? actingUserId : insertId);

        return {
            created: true,
            id: insertId,
            name: data.name,
            phoneNumber: data.phoneNumber,
        };
    }

    async function editUser(data, actingUserId) {
        const id = data.id;

        const userData = {};

        if (data.name !== undefined) {
            userData.name = data.name;
        }

        if (data.phoneNumber !== undefined) {
            userData.phoneNumber = data.phoneNumber;
        }

        if (Object.keys(userData).length > 0) {
            await db.updateUser(table, id, userData);
        }

        if (data.email || data.password) {
            await auth.updateUser(id, {
                email: data.email,
                password: data.password,
            });
        }

        await audit.register('edit', actingUserId != null ? actingUserId : id);

        const user = await db.getUser(table, id);

        if (!user) {
            throw createError('User not found', 404);
        }

        return {
            created: false,
            id: user.id,
            name: user.name,
            phoneNumber: user.phoneNumber,
        };
    }
    
    return {
        getUsers,
        getUser,
        createUser,
    };
};