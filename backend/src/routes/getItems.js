const db = require('../persistence');
const { log } = require('../logger');

module.exports = async (req, res) => {
    const items = await db.getItems();
    log('info', 'items listed', { count: items.length });
    res.send(items);
};
