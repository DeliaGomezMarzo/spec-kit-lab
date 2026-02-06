"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = exports.app = void 0;
/**
 * Server entry point
 * Starts the Express server and connects to the database
 */
const dotenv_1 = __importDefault(require("dotenv"));
const app_1 = require("./app");
// Load environment variables
dotenv_1.default.config();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
// Create Express app
const app = (0, app_1.createApp)();
exports.app = app;
// Start server
const server = app.listen(PORT, () => {
    console.log(`🚀 Dice Rolling Engine running in ${NODE_ENV} mode`);
    console.log(`📡 Server listening on port ${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
    if (NODE_ENV === 'development') {
        console.log(`📚 API Docs (coming soon): http://localhost:${PORT}/docs`);
    }
});
exports.server = server;
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
});
//# sourceMappingURL=server.js.map