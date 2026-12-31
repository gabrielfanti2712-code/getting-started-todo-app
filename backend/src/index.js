const express = require('express');
const app = express();
const db = require('./persistence');
const { metricsMiddleware, metricsHandler } = require('./metrics');
const { log, requestLogger } = require('./logger');
const getGreeting = require('./routes/getGreeting');
const getItems = require('./routes/getItems');
const addItem = require('./routes/addItem');
const updateItem = require('./routes/updateItem');
const deleteItem = require('./routes/deleteItem');

// /metrics est déclarée avant le middleware pour ne pas compter les scrapes
app.get('/metrics', metricsHandler);
app.use(metricsMiddleware);
app.use(requestLogger);
app.use(express.json());
app.use(express.static(__dirname + '/static'));

app.get('/api/greeting', getGreeting);
app.get('/api/items', getItems);
app.post('/api/items', addItem);
app.put('/api/items/:id', updateItem);
app.delete('/api/items/:id', deleteItem);

// Gestionnaire d'erreurs : remplace la stack trace en texte brut d'Express.
// On ne journalise pas err.message, qui peut contenir des données saisies.
app.use((err, req, res, next) => {
    log('error', 'request failed', {
        error_type: err.name,
        code: err.code || err.type || 'UNKNOWN',
    });
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({ error: 'Request failed' });
});

db.init()
    .then(() => {
        app.listen(3000, () => log('info', 'listening', { port: 3000 }));
    })
    .catch((err) => {
        log('error', 'startup failed', { code: err.code || err.message });
        process.exit(1);
    });

const gracefulShutdown = () => {
    db.teardown()
        .catch(() => {})
        .then(() => process.exit());
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
process.on('SIGUSR2', gracefulShutdown); // Sent by nodemon
