/**
 * Production-Safe Logger Utility
 * Automatically strips all console statements in production builds
 */

const isDevelopment = process.env.NODE_ENV === 'development';

const logger = {
    log: (...args) => {
        if (isDevelopment) {
            console.log(...args);
        }
    },

    debug: (...args) => {
        if (isDevelopment) {
            console.debug(...args);
        }
    },

    info: (...args) => {
        if (isDevelopment) {
            console.info(...args);
        }
    },

    warn: (...args) => {
        if (isDevelopment) {
            console.warn(...args);
        }
    },

    error: (...args) => {
        // Errors should still be logged in production for monitoring
        console.error(...args);
    },
};

export default logger;
