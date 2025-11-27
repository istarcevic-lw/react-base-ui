// Bridge config for ESLint v9+ using the existing .eslintrc.cjs rules
// See: https://eslint.org/docs/latest/use/configure/migration-guide

// eslint-disable-next-line @typescript-eslint/no-var-requires
const legacyConfig = require('./.eslintrc.cjs');

module.exports = legacyConfig;


