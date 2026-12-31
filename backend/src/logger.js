const { AsyncLocalStorage } = require('node:async_hooks');
const { randomBytes } = require('node:crypto');

// Garde le trace_id de la requête en cours, même à travers les await
const context = new AsyncLocalStorage();

function log(level, message, fields = {}) {
    if (process.env.NODE_ENV === 'test') return;
    const line = {
        timestamp: new Date().toISOString(),
        level,
        message,
        // "system" : ligne émise hors de toute requête (démarrage, arrêt)
        trace_id: context.getStore()?.trace_id || 'system',
        ...fields,
    };
    process.stdout.write(JSON.stringify(line) + '\n');
}

function requestLogger(req, res, next) {
    // Reprend l'identifiant W3C "traceparent" s'il existe, sinon en crée un
    const incoming = /^00-([0-9a-f]{32})-[0-9a-f]{16}-[0-9a-f]{2}$/.exec(
        req.get('traceparent') || '',
    );
    const trace_id = incoming ? incoming[1] : randomBytes(16).toString('hex');
    const start = Date.now();
    res.set('X-Trace-Id', trace_id);

    context.run({ trace_id }, () => {
        log('info', 'request received', { method: req.method, path: req.path });
        res.on('close', () => {
            log(res.statusCode >= 500 ? 'error' : 'info', 'request completed', {
                trace_id,
                method: req.method,
                path: req.path,
                status: res.statusCode,
                duration_ms: Date.now() - start,
            });
        });
        next();
    });
}

// Les avertissements de Node doivent eux aussi sortir en JSON
process.removeAllListeners('warning');
process.on('warning', (warning) => log('warn', warning.message));

module.exports = { log, requestLogger };
