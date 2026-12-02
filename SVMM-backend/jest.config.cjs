module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/setup.cjs'],
  testMatch: ['**/tests/**/*.test.js'],
  testPathIgnorePatterns: ['/node_modules/', '/tests/integration/'],
  collectCoverageFrom: ['src/**/*.js', '!src/server.js', '!src/config/swagger.js'],
  coverageDirectory: 'coverage',
};
