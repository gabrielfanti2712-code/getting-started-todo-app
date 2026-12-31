const db = require('../persistence');
const { log } = require('../logger');
const { todoOperations } = require('../metrics');

module.exports = async (req, res) => {
    await db.removeItem(req.params.id);
    todoOperations.inc({ operation: 'deleted' });
    log('info', 'item deleted', { item_id: req.params.id });
    res.sendStatus(200);
};
