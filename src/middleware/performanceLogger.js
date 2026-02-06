"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceLogger = performanceLogger;
const constants_1 = require("../utils/constants");
function performanceLogger(req, res, next) {
    const startTime = Date.now();
    // Capture response finish event
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const method = req.method;
        const path = req.path;
        const statusCode = res.statusCode;
        // Log basic request info
        console.log(`${method} ${path} - ${statusCode} - ${duration}ms`);
        // Warn if response time exceeds warning threshold
        if (duration > constants_1.RESPONSE_TIME_WARNING_THRESHOLD_MS) {
            console.warn(`⚠️  Slow response detected: ${method} ${path} took ${duration}ms`);
        }
        // Error if response time exceeds threshold (constitution requirement)
        if (duration > constants_1.RESPONSE_TIME_THRESHOLD_MS) {
            console.error(`❌ Response time exceeded threshold: ${method} ${path} took ${duration}ms (limit: ${constants_1.RESPONSE_TIME_THRESHOLD_MS}ms)`);
        }
    });
    next();
}
//# sourceMappingURL=performanceLogger.js.map