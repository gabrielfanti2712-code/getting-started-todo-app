const { dbErrors } = require('../metrics');
const { log } = require('../logger');

const impl = process.env.MYSQL_HOST ? require('./mysql') : require('./sqlite');

// Compte chaque opération de base de données qui échoue
const instrument =
    (operation) =>
    async (...args) => {
        try {
            return await impl[operation](...args);
        } catch (err) {
            const code = err.code || 'UNKNOWN';
            dbErrors.inc({ operation, code });
            log('error', 'database operation failed', { operation, code });
            throw err;
        }
    };

module.exports = {
    init: impl.init,
    teardown: impl.teardown,
    getItems: instrument('getItems'),
    getItem: instrument('getItem'),
    storeItem: instrument('storeItem'),
    updateItem: instrument('updateItem'),
    removeItem: instrument('removeItem'),
};
