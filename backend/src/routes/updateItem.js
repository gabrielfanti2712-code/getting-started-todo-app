const db = require('../persistence');
const { todoOperations } = require('../metrics');

module.exports = async (req, res) => {
    await db.updateItem(req.params.id, {
        name: req.body.name,
        completed: req.body.completed,
    });
    todoOperations.inc({
        operation: req.body.completed ? 'completed' : 'reopened',
    });
    const item = await db.getItem(req.params.id);
    res.send(item);
};
