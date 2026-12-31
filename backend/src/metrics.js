const client = require('prom-client');

// Métriques système fournies par prom-client (CPU, mémoire, event loop...)
client.collectDefaultMetrics();

const httpRequests = new client.Counter({
    name: 'http_requests_total',
    help: 'Total HTTP requests',
    labelNames: ['method', 'route', 'status'],
});

const httpDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

// Métriques propres au projet
const todoOperations = new client.Counter({
    name: 'todo_operations_total',
    help: 'Todo items successfully processed, by operation',
    labelNames: ['operation'],
});
['created', 'completed', 'reopened', 'deleted'].forEach((operation) =>
    todoOperations.inc({ operation }, 0),
);

const dbErrors = new client.Counter({
    name: 'todo_db_errors_total',
    help: 'Failed database operations',
    labelNames: ['operation', 'code'],
});

function metricsMiddleware(req, res, next) {
    const stop = httpDuration.startTimer();
    res.on('close', () => {
        // Le modèle de route (/api/items/:id) et jamais l'URL réelle,
        // sinon chaque identifiant créerait une nouvelle série.
        const labels = {
            method: req.method,
            route: req.route ? req.route.path : 'unmatched',
            status: res.statusCode,
        };
        httpRequests.inc(labels);
        stop(labels);
    });
    next();
}

async function metricsHandler(req, res) {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
}

module.exports = {
    metricsMiddleware,
    metricsHandler,
    todoOperations,
    dbErrors,
};
