/**
 * Conditional logger — no-op in production.
 * Use this instead of console.log everywhere.
 */
const isDev = __DEV__;

export const logger = {
    log: (...args: unknown[]): void => {
        if (isDev) {
            console.log('[SnapFloat]', ...args);
        }
    },
    warn: (...args: unknown[]): void => {
        if (isDev) {
            console.warn('[SnapFloat]', ...args);
        }
    },
    error: (...args: unknown[]): void => {
        if (isDev) {
            console.error('[SnapFloat]', ...args);
        }
    },
};
