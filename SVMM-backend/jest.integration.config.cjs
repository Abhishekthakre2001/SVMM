module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/integration/setup.cjs'],
  testMatch: ['**/tests/integration/**/*.test.js'],
  testTimeout: 30000,
};
