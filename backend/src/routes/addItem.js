const db = require('../persistence');
const { log } = require('../logger');
const { v4: uuid } = require('uuid');
const { todoOperations } = require('../metrics');

module.exports = async (req, res) => {
    const item = {
        id: uuid(),
        name: req.body.name,
        completed: false,
    };

    await db.storeItem(item);
    todoOperations.inc({ operation: 'created' });
    log('info', 'item created', { item_id: item.id });
    res.send(item);
};
