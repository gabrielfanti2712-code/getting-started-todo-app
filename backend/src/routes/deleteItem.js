const db = require('../persistence');
const { todoOperations } = require('../metrics');

module.exports = async (req, res) => {
    await db.removeItem(req.params.id);
    todoOperations.inc({ operation: 'deleted' });
    res.sendStatus(200);
};
