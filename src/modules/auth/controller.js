const db = require('../../DB/mysql');
const table = 'auth';
const bcrypt = require('bcrypt');
const auth = require('../../auth');
const audit = require('../audit');
const { createError } = require('../../utils/errors');

module.exports = function(dbinyection) {
    let db = dbinyection;

    if (!db) {
        db = require('../../DB/mysql');
    }

    async function login(email, password) {
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!normalizedEmail || !password) {
            throw createError('Email and password are required', 400);
        }

        const user = await db.findByEmail(table, normalizedEmail);

        if (!user) {
            throw createError('Invalid credentials', 401);
        }

        if (!user.password) {
            throw createError('User has no password configured', 401);
        }

        const isValid = bcrypt.compareSync(String(password), user.password);

        if (!isValid) {
            throw createError('Invalid credentials', 401);
        }

        const { password: _, ...userWithoutPassword } = user;
        const token = auth.assignToken(userWithoutPassword);

        await audit.register('login', user.id);

        return { token, user: userWithoutPassword };
    }

    async function logout(userId, token) {
        if (token) {
            auth.revokeToken(token);
        }

        await audit.register('logout', userId);
        return { message: 'Logged out successfully' };
    }

    async function createUser(data) {
        if (!data.id) {
            throw createError('User id is required for auth', 400);
        }

        if (!data.email || !data.password) {
            throw createError('Email and password are required', 400);
        }

        const authData = {
            id: data.id,
            email: String(data.email).trim().toLowerCase(),
            password: bcrypt.hashSync(String(data.password), 10),
        };

        return db.createUser(table, authData);
    }
    
    function updateUser(id, data) {
        const authData = {};

        if (data.email) {
            authData.email = String(data.email).trim().toLowerCase();
        }

        if (data.password) {
            authData.password = bcrypt.hashSync(String(data.password), 10);
        }

        if (Object.keys(authData).length === 0) {
            return null;
        }

        return db.updateUser(table, id, authData);
    }
    
    return {
        createUser,
        updateUser,
        login,
        logout,
    };
};