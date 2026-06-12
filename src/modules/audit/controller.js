const table = 'audit';

const ALLOWED_ACTIONS = ['create', 'edit', 'login', 'logout'];

module.exports = function(dbinyection) {
    let db = dbinyection;

    if (!db) {
        db = require('../../DB/mysql');
    }

    async function getAudits() {
        const audits = await db.getAll(table);

        return audits.map((item) => ({
            id: item.id,
            log: `${item.action}${item.user_id}${item.creation_datetime}`,
        }));
    }

    async function register(action, userId) {
        if (!ALLOWED_ACTIONS.includes(action)) {
            console.warn(`[audit] ignored unknown action: ${action}`);
            return;
        }

        const data = {
            action,
            user_id: userId != null ? userId : null,
            creation_datetime: new Date(),
        };

        try {
            await db.insert(table, data);
        } catch (error) {
            console.error('[audit] failed to register audit log:', error.message);
        }
    }

    return {
        getAudits,
        register,
        ALLOWED_ACTIONS,
    };
};
